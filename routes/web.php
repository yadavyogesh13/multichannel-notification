<?php

use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

use App\Http\Controllers\AppController;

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
