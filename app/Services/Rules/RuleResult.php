<?php

namespace App\Services\Rules;

class RuleResult
{
    protected bool $proceed;
    protected ?string $status;
    protected ?string $reason;

    public function __construct(bool $proceed, ?string $status = null, ?string $reason = null)
    {
        $this->proceed = $proceed;
        $this->status = $status;
        $this->reason = $reason;
    }

    public static function allow(): self { return new self(true); }
    public static function stop(string $status, string $reason): self { return new self(false, $status, $reason); }

    public function shouldProceed(): bool { return $this->proceed; }
    public function status(): ?string { return $this->status; }
    public function reason(): ?string { return $this->reason; }
}
