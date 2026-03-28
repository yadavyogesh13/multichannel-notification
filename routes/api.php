<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\NotifyController;


Route::prefix('v1')->middleware([
    'auth.api',             // AuthenticateApiKey Middleware
    'log.api.request',      // LogApiRequest Middleware
    'rate_limit'            // RateLimitByApp Middleware
])->group(function () {
    Route::post('/notify', [NotifyController::class, 'notify']);
});

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
