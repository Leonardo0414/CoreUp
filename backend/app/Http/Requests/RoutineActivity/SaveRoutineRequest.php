<?php

namespace App\Http\Requests\RoutineActivity;

use App\Enums\ActivityType;
use App\Http\Requests\PlannedActivity\RoutineRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveRoutineRequest extends FormRequest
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
            'activities' => ['present', 'array', 'max:28'],
            'activities.*.weekday' => ['required', 'integer', 'between:1,7'],
            'activities.*.type' => ['required', Rule::enum(ActivityType::class)],
            'activities.*.workout_id' => [
                'required_if:activities.*.type,workout', 'prohibited_unless:activities.*.type,workout', 'nullable', 'integer',
                Rule::exists('workouts', 'id')->where('user_id', $this->user()->id),
            ],
            'activities.*.duration_minutes' => ['nullable', 'integer', 'between:5,300'],
        ];
    }

    /**
     * RN-44 por dia da semana.
     *
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $seen = [];

            foreach ($this->input('activities') as $index => $activity) {
                $day = (int) $activity['weekday'];

                if ($message = RoutineRules::conflict($activity['type'], $seen[$day] ?? [])) {
                    $validator->errors()->add("activities.{$index}.type", $message);
                }

                $seen[$day][] = $activity['type'];
            }
        }];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'activities.*.workout_id.required_if' => 'Selecione o treino.',
            'activities.*.workout_id.prohibited_unless' => 'Só atividades de treino têm um treino associado.',
            'activities.*.workout_id.exists' => 'Treino não encontrado.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'activities' => 'atividades',
            'activities.*.weekday' => 'dia da semana',
            'activities.*.type' => 'tipo',
            'activities.*.workout_id' => 'treino',
            'activities.*.duration_minutes' => 'duração',
        ];
    }
}
