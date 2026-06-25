<?php
namespace App\Services;
use Illuminate\Support\Facades\Auth;
use App\Models\Sphere;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class GetBookingService{
    public function myBookings(int $user_id): Collection
    {
       return Booking::where('user_id', $user_id)
       ->with('sphere')
       ->latest('created_at')
       ->get();
    }
}

