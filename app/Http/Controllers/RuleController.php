<?php

namespace App\Http\Controllers;

use App\Models\Rule;
use App\Models\App;
use App\Models\Channel;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class RuleController extends Controller
{
    /**
     * Display a listing of the rules.
     */
    public function index(): Response
    {
        return Inertia::render('rules/index', [
            'rules' => auth()->user()->rules()->with(['app', 'channel'])->get(),
            'apps' => auth()->user()->apps()->get(),
            'channels' => auth()->user()->channels()->get(),
        ]);
    }

    /**
     * Store a newly created rule.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'app_id' => 'required|exists:apps,id',
            'channel_id' => 'required|exists:channels,id',
            'name' => 'required|string|max:100',
            'priority' => 'required|integer|min:0',
            'cooldown_seconds' => 'nullable|integer|min:0',
            'is_active' => 'boolean',
        ]);

        // Ownership checks
        auth()->user()->apps()->findOrFail($validated['app_id']);
        auth()->user()->channels()->findOrFail($validated['channel_id']);

        Rule::create($validated);

        return redirect()->route('rules.index')->with('success', 'Rule created.');
    }

    /**
     * Update the specified rule.
     */
    public function update(Request $request, Rule $rule): RedirectResponse
    {
        $this->authorize('update', $rule);

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'priority' => 'required|integer|min:0',
            'cooldown_seconds' => 'nullable|integer|min:0',
            'is_active' => 'required|boolean',
        ]);

        $rule->update($validated);

        return redirect()->route('rules.index')->with('success', 'Rule updated.');
    }

    /**
     * Remove the specified rule.
     */
    public function destroy(Rule $rule): RedirectResponse
    {
        $this->authorize('delete', $rule);
        $rule->delete();

        return redirect()->route('rules.index')->with('success', 'Rule deleted.');
    }
}
