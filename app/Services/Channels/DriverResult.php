<?php

namespace App\Services\Channels;

class DriverResult
{
    protected bool $success;
    protected ?string $reason;
    protected ?array $response;
    protected ?int $latency;

    public function __construct(bool $success, ?string $reason = null, ?array $response = null, ?int $latency = null)
    {
        $this->success = $success;
        $this->reason = $reason;
        $this->response = $response;
        $this->latency = $latency;
    }

    public static function success(array $response = [], ?int $latency = null): self
    {
        return new self(true, null, $response, $latency);
    }

    public static function failure(string $reason, array $response = []): self
    {
        return new self(false, $reason, $response);
    }

    public function isSuccess(): bool { return $this->success; }
    public function reason(): ?string { return $this->reason; }
    public function response(): ?array { return $this->response; }
    public function latency(): ?int { return $this->latency; }
}
