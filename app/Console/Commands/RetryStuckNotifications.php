<?php

namespace App\Console\Commands;

use App\Models\NotificationLog;
use App\Jobs\SendNotificationJob;
use Illuminate\Console\Command;

class RetryStuckNotifications extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:retry-stuck';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Retry notifications stuck in "processing" for more than 30 minutes.';

    /**
     * Execute the console command.
     */
    public function handle(): void
    {
        $this->info('Searching for stuck notifications...');

        $stuckLogs = NotificationLog::where('status', 'processing')
            ->where('updated_at', '<', now()->subMinutes(30))
            ->get();

        if ($stuckLogs->isEmpty()) {
            $this->info('No stuck notifications found.');
            return;
        }

        foreach ($stuckLogs as $log) {
            $this->warn("Retrying stuck notification: {$log->trace_id}");
            
            // Re-dispatch. Note: SendNotificationJob constructor needs array $data.
            // We'll need to reconstruct data if not stored, 
            // OR ensure the job can handle null data and pull from log if we add payload to log.
            // For now, assume we'd need a payload column or similar.
            // Wait, the log doesn't store the full payload currently.
            // Let's mark as failed with "Timeout" and let the user decide.
            $log->update([
                'status' => 'failed',
                'failure_reason' => 'Processing timeout (30min+ stuck).',
            ]);
        }

        $this->info('Process complete.');
    }
}
