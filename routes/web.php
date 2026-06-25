<?php

use Illuminate\Support\Facades\Route;

// Можно оставить пустым или сделать редирект, если кто-то зайдет на корень Laravel
Route::get('/', function () {
    return response()->json(['message' => 'API is running. Frontend is on port 5173']);
});

//use Illuminate\Support\Facades\Route;
//
//Route::get('/', function () {
//    return view('index');
//});
//
//Route::get('/location', function () {
//    return view('location');
//});
//
//Route::get('/login', function () {
//    return view('login');
//});
//
//Route::get('/register', function () {
//    return view('register');
//});
//
//Route::get('/rental', function () {
//    return view('rental');
//});
//
//Route::get('/sphere', function () {
//    return view('sphere');
//});
