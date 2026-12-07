<?php

namespace App\Http\Requests\WorkoutSession;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSessionExerciseRequest extends FormRequest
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
            'completed' => ['sometimes', 'boolean'],
            'sets' => ['sometimes', 'integer', 'between:1,10'],
            'reps' => ['sometimes', 'integer', 'between:1,100'],
            'load_kg' => ['sometimes', 'nullable', 'numeric', 'between:0,500', 'decimal:0,1'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'load_kg.decimal' => 'A carga deve ter no máximo 1 casa decimal.',
            'load_kg.between' => 'A carga deve estar entre 0 e 500 kg.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'completed' => 'concluído',
            'sets' => 'séries',
            'reps' => 'repetições',
            'load_kg' => 'carga',
        ];
    }
}
