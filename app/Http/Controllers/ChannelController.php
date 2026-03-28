<?php

namespace App\Http\Controllers;

use App\Models\Channel;
use App\Models\App;
use App\Models\NotificationLog;
use App\Jobs\SendNotificationJob;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;

class ChannelController extends Controller
{
    /**
     * Display a listing of the channels.
     */
    public function index(): Response
    {
        return Inertia::render('channels/index', [
            'channels' => auth()->user()->channels()->with('app')->get(),
            'apps' => auth()->user()->apps()->get(),
        ]);
    }

    /**
     * Store a newly created channel.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'app_id' => 'required|exists:apps,id',
            'type' => 'required|in:sms,email,slack',
            'name' => 'required|string|max:255',
            'config' => 'required|array',
            'is_active' => 'boolean',
        ]);

        // Basic ownership check for app\_id
        $app = auth()->user()->apps()->findOrFail($validated['app_id']);

        $app->channels()->create($validated);

        return redirect()->route('channels.index')->with('success', 'Channel created.');
    }

    /**
     * Update the specified channel.
     */
    public function update(Request $request, Channel $channel): RedirectResponse
    {
        $this->authorize('update', $channel);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'config' => 'required|array',
            'is_active' => 'required|boolean',
        ]);

        $channel->update($validated);

        return redirect()->route('channels.index')->with('success', 'Channel updated.');
    }

    /**
     * Test the channel with a real notification.
     */
    public function test(Request $request, Channel $channel): RedirectResponse
    {
        $this->authorize('update', $channel);

        $validated = $request->validate([
            'recipient' => 'required|string',
            'message' => 'required|string',
        ]);

        $traceId = (string) Str::uuid();

        // Create log entry specifically for this channel
        $log = NotificationLog::create([
            'trace_id' => $traceId,
            'app_id' => $channel->app_id,
            'channel_id' => $channel->id,
            'channel_type' => $channel->type,
            'event_type' => 'system.test',
            'recipient_masked' => $validated['recipient'], // Mask it if sensitive
            'status' => 'queued',
        ]);

        // Dispatch job
        SendNotificationJob::dispatch($log, [
            'type' => 'system.test',
            'recipient' => $validated['recipient'],
            'message' => $validated['message'],
        ]);

        return redirect()->back()->with('success', 'Test notification dispatched. Trace ID: ' . $traceId);
    }

    /**
     * Remove the specified channel.
     */
    public function destroy(Channel $channel): RedirectResponse
    {
        $this->authorize('delete', $channel);
        $channel->delete();

        return redirect()->route('channels.index')->with('success', 'Channel deleted.');
    }
}
