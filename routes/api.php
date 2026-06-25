<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\MessageController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::get('/messages/search', [MessageController::class, 'search']);
Route::post('/messages/store', [MessageController::class, 'store']);
