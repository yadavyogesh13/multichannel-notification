<?php

use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AppController;
use App\Http\Controllers\ChannelController;
use App\Http\Controllers\RuleController;
use App\Http\Controllers\LogController;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::resource('apps', AppController::class);
    Route::post('apps/{app}/rotate-key', [AppController::class, 'rotateKey'])->name('apps.rotate-key');

    Route::resource('channels', ChannelController::class);
    Route::post('channels/{channel}/test', [ChannelController::class, 'test'])->name('channels.test');

    Route::resource('rules', RuleController::class);

    Route::get('logs', [LogController::class, 'index'])->name('logs.index');
    Route::get('logs/{log}', [LogController::class, 'show'])->name('logs.show');
});

require __DIR__.'/settings.php';
