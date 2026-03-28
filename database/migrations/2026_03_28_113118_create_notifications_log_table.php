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
        Schema::create('notifications_log', function (Blueprint $table) {
            $table->id();
            $table->uuid('trace_id')->unique();
            $table->foreignId('app_id')->constrained();
            $table->foreignId('rule_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('channel_id')->nullable()->constrained()->nullOnDelete();
            $table->enum('channel_type', ['sms','email','slack','whatsapp','discord','push'])->nullable();
            $table->string('event_type', 100);
            $table->string('recipient_masked');
            $table->enum('status', [
                'queued','processing','sent','failed',
                'deduplicated','suppressed','circuit_open'
            ]);
            $table->string('failure_reason')->nullable();
            $table->json('provider_response')->nullable();
            $table->tinyInteger('retry_count')->default(0);
            $table->integer('latency_ms')->nullable();
            $table->char('idempotency_key', 64)->unique();
            $table->timestamp('sent_at')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['app_id', 'created_at']);
});
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications_log');
    }
};
