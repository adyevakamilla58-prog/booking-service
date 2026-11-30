<?php

namespace App\Services;

use App\Models\Booking;
use Illuminate\Support\Collection;

class GetBookingService
{
    public function myBookings(int $user_id): Collection
    {
        return Booking::where('user_id', $user_id)
            ->where('status', '!=', 'cancelled')
            ->with('sphere')
            ->latest('created_at')
            ->get();
    }
}
