<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('usage_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('app_id')->constrained();
            $table->date('period');
            $table->integer('notifications_sent')->default(0);
            $table->integer('notifications_failed')->default(0);
            $table->integer('sms_count')->default(0);
            $table->integer('email_count')->default(0);
            $table->integer('slack_count')->default(0);
            $table->integer('api_requests')->default(0);
            $table->integer('plan_limit_snapshot');
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->unique(['app_id', 'period']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('usage_logs');
    }
};
