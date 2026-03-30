<?php

namespace App\Http\Controllers;

use App\Models\App;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;

class AppController extends Controller
{
    /**
     * Display a listing of the apps.
     */
    public function index(): Response
    {
        return Inertia::render('apps/index', [
            'apps' => auth()->user()->apps()->withCount(['channels', 'rules'])->get(),
        ]);
    }

    /**
     * Store a newly created app.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'timezone' => 'required|string|max:50',
        ]);

        $rawKey = App::generateApiKey();

        // Create the instance without saving
        $app = new App($validated);
        $app->user_id = auth()->id();
        $app->api_key = $rawKey; // This triggers the setter in the model
        $app->save();


        return redirect()->route('apps.index')
            ->with('success', 'App created successfully. Your API Key is: ' . $rawKey);
    }

    /**
     * Show the form for editing the specified app.
     */
    public function edit(App $app): Response
    {
        $this->authorize('view', $app);
        return Inertia::render('apps/edit', [
            'app' => $app,
        ]);
    }

    /**
     * Update the specified app.
     */
    public function update(Request $request, App $app): RedirectResponse
    {
        $this->authorize('update', $app);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'timezone' => 'required|string|max:50',
            'is_active' => 'required|boolean',
        ]);

        $app->update($validated);

        return redirect()->route('apps.index')->with('success', 'App updated.');
    }

    /**
     * Rotate the API key.
     */
    public function rotateKey(App $app): RedirectResponse
    {
        $this->authorize('update', $app);

        $rawKey = App::generateApiKey();
        $app->api_key = $rawKey;
        $app->save();

        return redirect()->route('apps.index')
            ->with('success', 'API Key rotated. New Key: ' . $rawKey);
    }

    /**
     * Remove the specified app.
     */
    public function destroy(App $app): RedirectResponse
    {
        $this->authorize('delete', $app);
        $app->delete();

        return redirect()->route('apps.index')->with('success', 'App deleted.');
    }
}
