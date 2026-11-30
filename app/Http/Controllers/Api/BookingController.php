<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\CreateBookingService;
use App\Services\GetBookingService;
use App\Services\UpdateBookingService;
use App\Services\ConfirmBookingService;
use App\Services\DestroyBookingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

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
            'check_in'  => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
            'persons'   => 'required|integer|min:1',
            'phone'     => 'required|string|max:30',
        ]);

        try {
            $result = $this->createBookingService->store(
                Auth::id(),
                $request->sphere_id,
                $request->check_in,
                $request->check_out,
                $request->persons,
                $request->phone
            );

            return response()->json([
                'message' => 'Бронирование успешно создано',
                'data'    => $result['booking'],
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

    public function pay(Request $request, int $id)
    {
        try {
            $booking = Booking::with('sphere')->where('id', $id)->firstOrFail();

            if ($booking->user_id !== Auth::id()) {
                return response()->json(['error' => 'Доступ запрещён'], 403);
            }

            if ($booking->payment_status === 'succeeded') {
                return response()->json(['error' => 'Бронь уже оплачена'], 409);
            }

            // Берём сумму из total_price, либо из сферы * кол-во ночей как запасной вариант
            $amountValue = $booking->total_price;
            if (!$amountValue) {
                $nights = max(1, \Illuminate\Support\Carbon::parse($booking->check_in)->diffInDays($booking->check_out));
                $amountValue = ($booking->sphere->price ?? 0) * $nights;
                $booking->total_price = $amountValue;
            }

            $response = Http::withBasicAuth(
                config('services.yookassa.shop_id'),
                config('services.yookassa.secret_key')
            )
                ->withHeaders([
                    'Idempotence-Key' => (string) Str::uuid(),
                ])
                ->post('https://api.yookassa.ru/v3/payments', [
                    'amount' => [
                        'value'    => number_format((float) $amountValue, 2, '.', ''),
                        'currency' => 'RUB',
                    ],
                    'capture' => true,
                    'confirmation' => [
                        'type'       => 'redirect',
                        'return_url' => rtrim(config('app.url'), '/') . '/my-bookings',

//                        'return_url' => rtrim(config('app.url'), '/') . '/booking/success?booking_id=' . $booking->id,
                    ],
                    'description' => "Оплата брони #{$booking->id} (" . ($booking->sphere->name ?? "Сфера #{$booking->sphere_id}") . ")",
                    'metadata' => [
                        'booking_id' => $booking->id,
                        'user_id'    => $booking->user_id,
                    ],
                ]);

            $payment = $response->throw()->json();
            $confirmationUrl = $payment['confirmation']['confirmation_url'] ?? null;

            $booking->update([
                'total_price'    => $amountValue,
                'payment_id'     => $payment['id'],
                'payment_status' => $payment['status'] ?? 'pending',
                'payment_url'    => $confirmationUrl,
            ]);

            return response()->json([
                'booking_id'       => $booking->id,
                'payment_id'       => $payment['id'],
                'confirmation_url' => $confirmationUrl,
                'booking'          => $booking->fresh(),
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 422);
        }
    }
}
