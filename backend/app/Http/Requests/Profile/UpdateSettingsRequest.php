<?php

namespace App\Http\Requests\Profile;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingsRequest extends FormRequest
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
        return [
            'daily_calorie_goal' => ['sometimes', 'required', 'integer', 'between:1000,6000'],
            'weekly_workout_goal' => ['sometimes', 'required', 'integer', 'between:1,14'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['daily_calorie_goal' => 'meta calórica diária', 'weekly_workout_goal' => 'meta semanal de treinos'];
    }
}
