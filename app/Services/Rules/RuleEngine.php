<?php

namespace App\Services\Rules;

use App\Models\NotificationLog;
use App\Models\Rule;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class RuleEngine
{
    /**
     * Evaluate if a notification should proceed based on rules.
     *
     * @param NotificationLog $log
     * @param array $data
     * @return RuleResult
     */
    public function evaluate(NotificationLog $log, array $data): RuleResult
    {
        // 1. Deduplication (Idempotency Check)
        $idempotencyKey = $data['idempotency_key'] ?? $log->trace_id;
        $lockKey = "dedup:{$log->app_id}:{$idempotencyKey}";

        if (Cache::has($lockKey)) {
            return RuleResult::stop('deduplicated', 'Duplicate notification detected (idempotency key hit)');
        }

        // Cache the key for 24h
        Cache::put($lockKey, true, now()->addHours(24));

        // 2. Wildcard & Condition Matching
        $rules = Rule::where('app_id', $log->app_id)
            ->where('is_active', true)
            ->orderBy('priority', 'desc')
            ->get();

        foreach ($rules as $rule) {
            if ($this->matchRule($rule, $log, $data)) {
                // Check Cooldown
                if ($this->isOnCooldown($rule)) {
                    return RuleResult::stop('suppressed', "Rule [{$rule->name}] is on cooldown");
                }

                // Update Rule Triggered At
                $rule->update(['last_triggered_at' => now()]);
                
                // Attach rule_id to log
                $log->update(['rule_id' => $rule->id]);
            }
        }

        return RuleResult::allow();
    }

    /**
     * Match a rule against the notification log/data.
     */
    protected function matchRule(Rule $rule, NotificationLog $log, array $data): bool
    {
        // Simple wildcard match on event type
        return \Illuminate\Support\Str::is($rule->name, $log->event_type);
    }

    /**
     * Check if a rule is in its cooldown period.
     */
    protected function isOnCooldown(Rule $rule): bool
    {
        if (!$rule->cooldown_seconds || !$rule->last_triggered_at) {
            return false;
        }

        return $rule->last_triggered_at->addSeconds($rule->cooldown_seconds)->isFuture();
    }
}
