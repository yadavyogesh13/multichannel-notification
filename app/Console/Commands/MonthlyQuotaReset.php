<?php

namespace App\Console\Commands;

use App\Models\App;
use Illuminate\Console\Command;

class MonthlyQuotaReset extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:monthly-quota-reset';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Reset monthly quota usage for all applications.';

    /**
     * Execute the console command.
     */
    public function handle(): void
    {
        $this->info('Resetting monthly quotas...');
        
        App::query()->update(['monthly_quota_used' => 0]);

        $this->info('All monthly quotas have been reset to 0.');
    }
}
