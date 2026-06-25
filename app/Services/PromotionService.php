<?php

namespace App\Services;

use App\Models\Promotion;
use Carbon\Carbon;

class PromotionService
{
    /**
     * Рассчитывает итоговую стоимость и применяет акции
     *
     * @param array $bookingData ['check_in' => '...', 'check_out' => '...']
     * @param float $spherePrice Цена сферы за сутки
     * @return array Массив с расчетами
     */
    public function calculate(array $bookingData, float $spherePrice): array
    {
        $checkIn = Carbon::parse($bookingData['check_in']);
        $checkOut = Carbon::parse($bookingData['check_out']);

        // Базовое количество ночей и цена
        $baseNights = $checkIn->diffInDays($checkOut);
        $basePrice = $baseNights * $spherePrice;

        $finalPrice = $basePrice;
        $appliedPromotion = null;
        $bonusText = null;
        $newCheckOut = $bookingData['check_out'];
        $finalNights = $baseNights;

        // Ищем все активные акции, действующие на дату заезда
        $promotions = Promotion::active()->forDates($bookingData['check_in'])->get();

        foreach ($promotions as $promo) {
            if ($promo->type === 'weekday_discount') {
                // 1 = Понедельник, 7 = Воскресенье
                $dayOfWeek = $checkIn->dayOfWeekIso;
                if ($promo->isWeekdayApplicable($dayOfWeek)) {
                    $finalPrice = $basePrice * (1 - ($promo->value / 100));
                    $appliedPromotion = $promo->title;
                    $bonusText = "Скидка {$promo->value}% (будний день)";
                    break; // Применяем только одну основную скидку
                }
            }
            elseif ($promo->type === 'free_day') {
                // Дарим день: цена остается базовой, но дата выезда сдвигается
                $newCheckOut = $checkOut->copy()->addDay()->format('Y-m-d');
                $finalNights = $baseNights + 1;
                $finalPrice = $basePrice; // Платим как за baseNights, живем baseNights + 1
                $appliedPromotion = $promo->title;
                $bonusText = $promo->bonus_text;
                break;
            }
            elseif ($promo->type === 'fixed_package') {
                // Фиксированная цена (например, 10000₽ за пакет)
                $finalPrice = $promo->value;
                $appliedPromotion = $promo->title;
                $bonusText = $promo->bonus_text;
                break;
            }
        }

        return [
            'base_price' => round($basePrice, 2),
            'final_price' => round($finalPrice, 2),
            'applied_promotion' => $appliedPromotion,
            'bonus_text' => $bonusText,
            'updated_check_out' => $newCheckOut,
            'nights' => $finalNights
        ];
    }
}
