<?php

namespace App\Services;

use App\Models\Sphere;
use App\Models\Booking;

class CreateBookingService
{
    private PromotionService $promotionService;
    private Bitrix24Service $bitrix24Service;

    public function __construct(PromotionService $promotionService, Bitrix24Service $bitrix24Service)
    {
        $this->promotionService = $promotionService;
        $this->bitrix24Service = $bitrix24Service;
    }

    public function store(int $userId, int $sphereId, string $checkIn, string $checkOut, int $persons, string $phone): array
    {
        $sphere = Sphere::findOrFail($sphereId);

        if ($persons > $sphere->persons) {
            throw new \Exception('Превышена вместимость сферы');
        }

        $calculation = $this->promotionService->calculate([
            'check_in' => $checkIn,
            'check_out' => $checkOut
        ], $sphere->price);

        if (!Booking::isAvailable($sphereId, $checkIn, $calculation['updated_check_out'])) {
            throw new \Exception('На эти даты сфера уже забронирована');
        }

        $booking = Booking::create([
            'user_id'     => $userId,
            'phone'       => $phone,
            'sphere_id'   => $sphereId,
            'check_in'    => $checkIn,
            'check_out'   => $calculation['updated_check_out'],
            'persons'     => $persons,
            'total_price' => $calculation['final_price'],
            'status'      => 'new',
        ]);

        $this->bitrix24Service->createLeadFromBooking($booking);

        return [
            'booking' => $booking,
            'pricing' => $calculation
        ];
    }
}
