<?php

use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\PaymentWebhookController;
use App\Http\Controllers\Api\PromotionController;
use App\Http\Controllers\Api\SphereController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\ProfileController;
use App\Http\Controllers\Auth\RegisterController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Admin\AdminSphereController;
use App\Http\Middleware\IsAdmin;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/promotions', [PromotionController::class, 'index']);

Route::get('/spheres/check-availability', [SphereController::class, 'checkAvailability']);
Route::get('/spheres', [SphereController::class, 'index']);
Route::get('/spheres/{slug}', [SphereController::class, 'show']);

Route::post('/register', [RegisterController::class, 'register']);
Route::post('/login', [LoginController::class, 'login']);

Route::post('/webhooks/payment', [PaymentWebhookController::class, 'handle']);

Route::middleware(['auth:sanctum'])->group(function () {
    Route::apiResource('bookings', BookingController::class)
        ->only(['index', 'store', 'update', 'destroy']);

    Route::post('/bookings/{id}/pay', [BookingController::class, 'pay']);
    Route::post('/bookings/{id}/confirm', [BookingController::class, 'confirm']);

    Route::get('/profile', [ProfileController::class, 'show']);
    Route::post('/logout', [LoginController::class, 'logout']);
});

Route::middleware(['auth:sanctum', IsAdmin::class])
    ->prefix('admin')
    ->group(function () {
        Route::get('/spheres', [AdminSphereController::class, 'index']);
        Route::post('/spheres', [AdminSphereController::class, 'store']);
        Route::post('/spheres/{id}', [AdminSphereController::class, 'update']);
        Route::patch('/spheres/{id}/toggle', [AdminSphereController::class, 'toggleActive']);
    });
