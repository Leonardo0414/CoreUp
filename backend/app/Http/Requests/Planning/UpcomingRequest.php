<?php

namespace App\Http\Requests\Planning;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpcomingRequest extends FormRequest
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
        return ['limit' => ['nullable', 'integer', 'between:1,10']];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['limit' => 'limite'];
    }
}
