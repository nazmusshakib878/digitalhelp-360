<?php

use App\Http\Controllers\ApiController;
use Illuminate\Support\Facades\Route;

Route::get('/health', [ApiController::class, 'health']);
Route::get('/requests', [ApiController::class, 'getRequests']);
Route::post('/requests', [ApiController::class, 'storeRequest']);
Route::patch('/requests/{id}', [ApiController::class, 'updateRequest']);
Route::delete('/requests/{id}', [ApiController::class, 'deleteRequest']);
Route::get('/trending', [ApiController::class, 'getTrending']);
Route::put('/trending', [ApiController::class, 'updateTrending']);
