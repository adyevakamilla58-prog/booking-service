<?php

namespace App\Services;

use App\Models\Booking;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class Bitrix24Service
{
    public function createLeadFromBooking(Booking $booking): void
    {
        $webhookUrl = config('services.bitrix24.webhook_url');
        if (!$webhookUrl) {
            return;
        }

        $booking->loadMissing(['user', 'sphere']);

        $baseUrl = rtrim($webhookUrl, '/');
        $checkIn = $booking->check_in?->format('d.m.Y');
        $checkOut = $booking->check_out?->format('d.m.Y');
        $sphereName = $booking->sphere->name ?? "Сфера #{$booking->sphere_id}";

        try {
            $contactResponse = Http::timeout(10)->post("{$baseUrl}/crm.contact.add.json", [
                'fields' => [
                    'NAME'        => $booking->user->name ?? 'Клиент',
                    'LAST_NAME'   => $booking->user->surname ?? '',
                    'SECOND_NAME' => $booking->user->patronymic ?? '',
                    'PHONE'       => [
                        [
                            'VALUE'      => $booking->phone,
                            'VALUE_TYPE' => 'WORK',
                        ],
                    ],
                    'EMAIL'       => $booking->user?->email ? [
                        [
                            'VALUE'      => $booking->user->email,
                            'VALUE_TYPE' => 'WORK',
                        ],
                    ] : [],
                ],
            ]);

            $contactId = $contactResponse->json('result');

            $dealResponse = Http::timeout(10)->post("{$baseUrl}/crm.deal.add.json", [
                'fields' => [
                    'TITLE'       => "Бронь #{$booking->id}: {$sphereName}",
                    'CONTACT_ID'  => $contactId,
                    'OPPORTUNITY' => (float) $booking->total_price,
                    'CURRENCY_ID' => 'RUB',
                    'COMMENTS'    => "Сфера: {$sphereName}\nТелефон: {$booking->phone}\nЗаезд: {$checkIn}\nВыезд: {$checkOut}\nСумма: {$booking->total_price} ₽",
                ],
                'params' => [
                    'REGISTER_SONET_EVENT' => 'Y',
                ],
            ]);

            if ($dealResponse->failed()) {
                Log::error('Ошибка отправки сделки в Bitrix24', [
                    'booking_id' => $booking->id,
                    'response'   => $dealResponse->body(),
                ]);
                return;
            }

            $dealId = $dealResponse->json('result');
            if ($dealId) {
                $booking->update(['bitrix_deal_id' => (string) $dealId]);
            }
        } catch (\Throwable $e) {
            Log::error('Исключение при отправке в Bitrix24: ' . $e->getMessage());
        }
    }

    public function cancelDeal(Booking $booking): void
    {
        $webhookUrl = config('services.bitrix24.webhook_url');
        if (!$webhookUrl || !$booking->bitrix_deal_id) {
            return;
        }

        $baseUrl = rtrim($webhookUrl, '/');

        try {
            $stageId = $this->findStageIdByKeyword($baseUrl, 'отмен') ?? 'LOSE';

            $response = Http::timeout(10)->post("{$baseUrl}/crm.deal.update.json", [
                'id'     => $booking->bitrix_deal_id,
                'fields' => [
                    'STAGE_ID' => $stageId,
                ],
            ]);

            if ($response->failed()) {
                Log::error('Ошибка смены стадии сделки в Bitrix24', [
                    'booking_id' => $booking->id,
                    'deal_id'    => $booking->bitrix_deal_id,
                    'response'   => $response->body(),
                ]);
                return;
            }

            Http::timeout(10)->post("{$baseUrl}/crm.timeline.comment.add.json", [
                'fields' => [
                    'ENTITY_ID'   => $booking->bitrix_deal_id,
                    'ENTITY_TYPE' => 'deal',
                    'COMMENT'     => 'Клиент отменил бронирование на сайте.',
                ],
            ]);
        } catch (\Throwable $e) {
            Log::error('Исключение при отмене сделки в Bitrix24: ' . $e->getMessage());
        }
    }

    private function findStageIdByKeyword(string $baseUrl, string $keyword): ?string
    {
        $response = Http::timeout(10)->get("{$baseUrl}/crm.status.list.json", [
            'filter' => ['ENTITY_ID' => 'DEAL_STAGE'],
        ]);

        if ($response->failed()) {
            return null;
        }

        foreach ($response->json('result', []) as $stage) {
            if (isset($stage['NAME']) && mb_stripos($stage['NAME'], $keyword) !== false) {
                return $stage['STATUS_ID'];
            }
        }

        return null;
    }
}
