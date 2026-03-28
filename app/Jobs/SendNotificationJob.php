<?php

namespace App\Jobs;

use App\Models\NotificationLog;
use App\Services\Channels\ChannelDispatcher;
use App\Services\Rules\RuleEngine;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Exception;

class SendNotificationJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * @var NotificationLog
     */
    public NotificationLog $log;

    /**
     * @var array
     */
    public array $data;

    /**
     * Number of times to retry before failing.
     */
    public int $tries = 3;

    /**
     * Exponential backoff.
     */
    public array $backoff = [60, 300, 1800];

    /**
     * Create a new job instance.
     */
    public function __construct(NotificationLog $log, array $data)
    {
        $this->log = $log;
        $this->data = $data;
    }

    /**
     * Execute the job.
     */
    public function handle(ChannelDispatcher $dispatcher, RuleEngine $rules): void
    {
        // 1. Update status to processing
        $this->log->update(['status' => 'processing']);

        try {
            // 2. Evaluate rules (Wildcard, Cooldown, Deduplication)
            $ruleResult = $rules->evaluate($this->log, $this->data);
            
            if (!$ruleResult->shouldProceed()) {
                $this->log->update([
                    'status' => $ruleResult->status(),
                    'failure_reason' => $ruleResult->reason(),
                ]);
                return;
            }

            // 3. Dispatch to the correct channel via the Dispatcher
            $result = $dispatcher->send($this->log, $this->data);

            if ($result->isSuccess()) {
                $this->log->update([
                    'status' => 'sent',
                    'sent_at' => now(),
                    'provider_response' => $result->response(),
                    'latency_ms' => $result->latency(),
                ]);
            } else {
                throw new Exception($result->reason());
            }

        } catch (Exception $e) {
            $this->log->update([
                'status' => 'failed',
                'failure_reason' => $e->getMessage(),
                'retry_count' => $this->attempts(),
            ]);

            throw $e;
        }
    }
}
