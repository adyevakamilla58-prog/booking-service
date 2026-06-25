<?php

namespace App\Services;

use App\Models\Booking;

class ConfirmBookingService
{
 public function confirm(int $bookingId, int $userId): Booking
 {
     $booking = Booking::where('user_id', $userId)->findOrFail($bookingId);

     if ($booking->status === 'confirmed') {
         throw new \Exception("Бронирование уже подтверждено");
     }
     $booking->update(['status' => 'confirmed']);
     return $booking;
 }
}
