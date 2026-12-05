<?php

namespace App\Http\Requests\Planning;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class PlanWeekRequest extends FormRequest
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
     * RN-45: a semana não pode estar inteiramente no passado (domingo >= hoje ⇔ segunda > hoje − 7).
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'week_start' => ['required', 'date_format:Y-m-d', new Monday, 'after:'.today()->subDays(7)->toDateString()],
            'replace' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['week_start.after' => 'Não é possível planejar uma semana que já passou.'];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['week_start' => 'início da semana', 'replace' => 'substituir'];
    }
}
