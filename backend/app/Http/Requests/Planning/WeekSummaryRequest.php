<?php

namespace App\Http\Requests\Planning;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class WeekSummaryRequest extends FormRequest
{
    /**
     * Autoriza a requisição (usuário já autenticado pela rota).
     *
     * @return bool
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return ['week_start' => ['nullable', 'date_format:Y-m-d', new Monday]];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['week_start' => 'início da semana'];
    }
}
