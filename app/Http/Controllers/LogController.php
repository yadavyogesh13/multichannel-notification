<?php

namespace App\Http\Controllers;

use App\Models\NotificationLog;
use App\Models\ApiLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LogController extends Controller
{
    /**
     * Display a listing of notification logs.
     */
    public function index(Request $request): Response
    {
        $appIds = auth()->user()->apps()->pluck('id');

        $logs = NotificationLog::whereIn('app_id', $appIds)
            ->with(['app', 'channel'])
            ->when($request->search, function ($query, $search) {
                $query->where('trace_id', 'like', "%{$search}%")
                    ->orWhere('recipient_masked', 'like', "%{$search}%")
                    ->orWhere('event_type', 'like', "%{$search}%");
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->orderBy('created_at', 'desc')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('logs/index', [
            'logs' => $logs,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    /**
     * Display detailed notification timeline/info.
     */
    public function show(NotificationLog $log): Response
    {
        $this->authorize('view', $log);

        return Inertia::render('logs/show', [
            'log' => $log->load(['app', 'channel', 'rule']),
        ]);
    }
}
