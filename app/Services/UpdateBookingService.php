<?php

namespace App\Services;

use App\Models\Booking;
use Illuminate\Http\Request;
//Illuminate\Http\Request;

class UpdateBookingService
{
    public function update(int $bookingId, int $userId, string $checkIn, string  $checkOut, int $persons)
    {
        $booking = Booking::where('user_id', $userId)->findOrFail($bookingId);

        if($booking->status !== 'new'){
            throw new \Exception('Только новые бронирования можно редактировать');
        }

        $sphere=$booking->sphere;

        if ($persons > $sphere->persons){
            throw new \Exception('Превышена вместимость сферы');
        }
        if (!Booking::isAvailable($booking->sphere_id, $checkIn, $checkOut, $booking->id)){
            throw new \Exception('Даты пересекаются с другой бронью');
        }

        $booking->update([
            'check_in' => $checkIn,
            'check_out' => $checkOut,
            'persons' => $persons
        ]);

        return $booking;
    }
}
