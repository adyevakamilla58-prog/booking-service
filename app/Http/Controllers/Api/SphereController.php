<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Sphere;
use App\Models\Booking;
use Illuminate\Http\Request;

class SphereController extends Controller
{
    public function checkAvailability(Request $request)
    {
        $request->validate([
            'check_in' => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
        ]);

        $spheres = Sphere::all();
        $availableSpheres = [];

        foreach ($spheres as $sphere) {
            if (Booking::isAvailable($sphere->id, $request->check_in, $request->check_out)) {
                $availableSpheres[] = $sphere;
            }
        }

        return response()->json($availableSpheres);
    }

    public function index(){
        $spheres = Sphere::where('is_active', true)
            ->orderBy('price')
            ->get();
        return response()->json($spheres);
    }
    public function show($slug){
        $sphere = Sphere::where('slug', $slug)->where("is_active", true)->firstOrFail();
        return response()->json($sphere);
    }
}
