<?php

namespace App\Services;

use App\Models\Booking;

class DestroyBookingService
{
    private Bitrix24Service $bitrix24Service;

    public function __construct(Bitrix24Service $bitrix24Service)
    {
        $this->bitrix24Service = $bitrix24Service;
    }

    public function destroy(int $userId, int $bookingId): void
    {
        $booking = Booking::where('user_id', $userId)->findOrFail($bookingId);

        if ($booking->status === 'cancelled') {
            throw new \Exception("Бронирование уже отменено");
        }

        $booking->update([
            'status'        => 'cancelled',
            'cancel_reason' => 'Отменено пользователем',
        ]);

        $this->bitrix24Service->cancelDeal($booking);
    }
}
