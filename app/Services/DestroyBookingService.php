<?php

namespace App\Services;

use App\Models\Booking;

class DestroyBookingService
{
    public function destroy(int $userId, int $bookingId):void
    {
        $booking = Booking::where('user_id', $userId)->findOrFail($bookingId);
        if ($booking -> status !== 'new') {
            throw new \Exception("Отменить можно только новые записи");
    }
        $booking->delete();
    }
}
