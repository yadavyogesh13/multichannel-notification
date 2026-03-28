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
        Schema::create('api_logs', function (Blueprint $table) {
            $table->id();
            $table->uuid('trace_id')->index();
            $table->unsignedBigInteger('app_id')->nullable()->index();
            $table->string('method');
            $table->string('endpoint');
            $table->string('ip_address', 45);
            $table->json('request_headers_sanitized')->nullable();
            $table->json('request_body')->nullable();
            $table->smallInteger('response_status')->index();
            $table->json('response_body')->nullable();
            $table->integer('duration_ms');
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('api_logs');
    }
};
