<?php

namespace App\Http\Requests\Planning;

use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Semanas começam na segunda (RN-48, D-73).
 */
class Monday implements ValidationRule
{
    /**
     * Falha se a data informada não for uma segunda-feira.
     *
     * @param string $attribute
     * @param mixed $value
     * @param Closure $fail
     * @return void
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $date = CarbonImmutable::createFromFormat('!Y-m-d', (string) $value);

        if ($date !== false && ! $date->isMonday()) {
            $fail('A semana deve começar numa segunda-feira.');
        }
    }
}
