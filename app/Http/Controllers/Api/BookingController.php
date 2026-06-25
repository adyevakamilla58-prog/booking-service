<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\CreateBookingService;
use App\Services\GetBookingService;
use App\Services\UpdateBookingService;
use App\Services\ConfirmBookingService;
use App\Services\DestroyBookingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
class BookingController extends Controller
{
    private CreateBookingService $createBookingService;
    private GetBookingService $getBookingService;
    private UpdateBookingService $updateBookingService;
    private DestroyBookingService $destroyBookingService;
    private ConfirmBookingService $confirmBookingService;

    public function __construct(
        CreateBookingService  $createBookingService,
        GetBookingService     $getBookingService,
        UpdateBookingService  $updateBookingService,
        DestroyBookingService $destroyBookingService,
        ConfirmBookingService $confirmBookingService
    )
    {
        $this->createBookingService = $createBookingService;
        $this->getBookingService = $getBookingService;
        $this->updateBookingService = $updateBookingService;
        $this->destroyBookingService = $destroyBookingService;
        $this->confirmBookingService = $confirmBookingService;
    }

    public function store(Request $request)
    {
        $request->validate([
            'sphere_id' => 'required|integer|exists:spheres,id',
            'check_in' => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
            'persons' => 'required|integer|min:1',
        ]);

        try {
            $result = $this->createBookingService->store(
                Auth::id(),
                $request->sphere_id,
                $request->check_in,
                $request->check_out,
                $request->persons
            );

            return response()->json([
                'message' => 'Бронирование успешно создано',
                'data' => $result['booking'],
                'pricing' => $result['pricing']
            ], 201);

        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 422);
        }
    }

    public function index()
    {
        try {
            $bookings = $this->getBookingService->myBookings(Auth::id());
            return response()->json($bookings, 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 422);
        }
    }

    public function update(Request $request, int $id)
    {
        $request->validate([
            'check_in' => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
            'persons' => 'required|integer|min:1',
        ]);
        try {
            $booking = $this->updateBookingService->update(
                $id, Auth::id(),
                $request->check_in,
                $request->check_out,
                $request->persons
            );
            return response()->json($booking, 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 422);
        }
    }

    public function confirm(int $id)
    {
        try {
            $booking = $this->confirmBookingService->confirm($id, Auth::id());
            return response()->json([
                'message' => 'Бронирование подтверждено',
                'data' => $booking
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 422);
        }
    }
    public function destroy(int $id){
        try {
            $this->destroyBookingService->destroy(Auth::id(), $id);
            return response()->json([
                'message' => 'Бронирование удалено'
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 422);
        }
    }
}
