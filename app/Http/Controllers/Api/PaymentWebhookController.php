<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class PaymentWebhookController extends Controller
{
    public function handle(Request $request)
    {
        if ($request->input('event') !== 'payment.succeeded') {
            return response()->json(['ok' => true]);
        }

        $paymentId = $request->input('object.id');
        if (!$paymentId) {
            return response()->json(['error' => 'Missing payment id'], 400);
        }

        $payment = Http::withBasicAuth(
            config('services.yookassa.shop_id'),
            config('services.yookassa.secret_key')
        )
            ->get("https://api.yookassa.ru/v3/payments/{$paymentId}")
            ->throw()
            ->json();

        if (($payment['status'] ?? null) !== 'succeeded') {
            return response()->json(['ok' => true]);
        }

        $booking = Booking::with('sphere')->where('payment_id', $paymentId)->first();
        if (!$booking) {
            return response()->json(['error' => 'Booking not found'], 404);
        }

        if ($booking->payment_status !== 'succeeded') {
            $booking->update([
                'payment_status' => 'succeeded',
                'status'         => 'confirmed',
                'paid_at'        => now(),
            ]);
        }

        return response()->json(['ok' => true]);
    }
}
