<?php

use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\PromotionController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\ProfileController;
use App\Http\Controllers\Api\SphereController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

    Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/promotions', [PromotionController::class, 'index']);

Route::get('/spheres/check-availability', [SphereController::class, 'checkAvailability']);

Route::get('/spheres',[SphereController::class, 'index']);
Route::get('/spheres/{slug}',[SphereController::class, 'show']);

Route::post('/register', [RegisterController::class, 'register']);
Route::post('/login', [LoginController::class, 'login']);

Route::middleware(['auth:sanctum'])->group(function () {
    Route::apiResource('bookings', BookingController::class)
        ->only(['index', 'store', 'update', 'destroy']);
    Route::post('/logout', [LoginController::class, 'logout'])->middleware('auth:sanctum');
    Route::get('/profile', [ProfileController::class, 'show'])->middleware('auth:sanctum');

    Route::post('/bookings/{id}/confirm', [BookingController::class, 'confirm']);
});


