<?php

namespace App\Http\Requests\Workout;

use App\Enums\WorkoutLevel;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveWorkoutRequest extends FormRequest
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
     * Normaliza a letra (trim e maiúscula) antes da validação.
     *
     * @return void
     */
    protected function prepareForValidation(): void
    {
        if (is_string($this->letter)) {
            $this->merge(['letter' => mb_strtoupper(trim($this->letter))]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'letter' => [
                'required', 'string', 'size:1', 'regex:/^[A-Z]$/',
                Rule::unique('workouts')
                    ->where('user_id', $this->user()->id)
                    ->ignore($this->route('workout')),
            ],
            'name' => ['required', 'string', 'max:100'], // "Treino X — nome" cabe em workout_name (120)
            'description' => ['nullable', 'string', 'max:1000'],
            'level' => ['required', Rule::enum(WorkoutLevel::class)],
            'estimated_minutes' => ['required', 'integer', 'between:5,240'],
            'exercises' => ['required', 'array', 'min:1', 'max:20'],
            'exercises.*.exercise_id' => ['required', 'integer', 'distinct', 'exists:exercises,id'],
            'exercises.*.sets' => ['required', 'integer', 'between:1,10'],
            'exercises.*.reps_min' => ['required', 'integer', 'between:1,100'],
            'exercises.*.reps_max' => ['required', 'integer', 'gte:exercises.*.reps_min', 'max:100'],
            'exercises.*.rest_seconds' => ['required', 'integer', 'between:0,600'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'letter.unique' => 'Você já tem um treino com esta letra.',
            'letter.regex' => 'A letra deve ser uma única letra de A a Z.',
            'exercises.*.exercise_id.distinct' => 'O mesmo exercício não pode aparecer duas vezes no treino.',
            'exercises.*.reps_max.gte' => 'As repetições máximas devem ser maiores ou iguais às mínimas.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'letter' => 'letra',
            'name' => 'nome',
            'description' => 'descrição',
            'level' => 'nível',
            'estimated_minutes' => 'duração estimada',
            'exercises' => 'exercícios',
            'exercises.*.exercise_id' => 'exercício',
            'exercises.*.sets' => 'séries',
            'exercises.*.reps_min' => 'repetições mínimas',
            'exercises.*.reps_max' => 'repetições máximas',
            'exercises.*.rest_seconds' => 'descanso',
        ];
    }
}
