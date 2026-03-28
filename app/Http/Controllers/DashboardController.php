<?php

namespace App\Http\Controllers;

use App\Models\NotificationLog;
use App\Models\UsageLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Render the dashboard overview with analytics.
     */
    public function index(): Response
    {
        $appIds = auth()->user()->apps()->pluck('id');

        // Total Stats
        $stats = [
            'total_sent' => NotificationLog::whereIn('app_id', $appIds)->where('status', 'sent')->count(),
            'total_failed' => NotificationLog::whereIn('app_id', $appIds)->where('status', 'failed')->count(),
            'total_queued' => NotificationLog::whereIn('app_id', $appIds)->where('status', 'queued')->count(),
            'success_rate' => 0,
        ];

        if ($stats['total_sent'] + $stats['total_failed'] > 0) {
            $stats['success_rate'] = round(($stats['total_sent'] / ($stats['total_sent'] + $stats['total_failed'])) * 100, 1);
        }

        // Recent Activity
        $recentNotifications = NotificationLog::whereIn('app_id', $appIds)
            ->with('app')
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentNotifications' => $recentNotifications,
        ]);
    }
}
