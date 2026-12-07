<?php

namespace App\Http\Requests\PlannedActivity;

use App\Enums\ActivityType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SavePlannedActivityRequest extends FormRequest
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
            'date' => ['required', 'date_format:Y-m-d'],
            'type' => ['required', Rule::enum(ActivityType::class)],
            'workout_id' => [
                'required_if:type,workout', 'prohibited_unless:type,workout', 'nullable', 'integer',
                Rule::exists('workouts', 'id')->where('user_id', $this->user()->id),
            ],
            'duration_minutes' => ['nullable', 'integer', 'between:5,300'],
        ];
    }

    /**
     * RN-44: um tipo por dia; descanso não coexiste com treino nem cardio.
     *
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $sameDay = $this->user()->plannedActivities()
                ->where('date', $this->input('date'))
                ->when($this->route('activity'), fn ($q, $activity) => $q->whereKeyNot($activity->id))
                ->pluck('type')
                ->map(fn (ActivityType $t) => $t->value)
                ->all();

            if ($message = RoutineRules::conflict($this->input('type'), $sameDay)) {
                $validator->errors()->add('type', $message);
            }
        }];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'workout_id.required_if' => 'Selecione o treino.',
            'workout_id.prohibited_unless' => 'Só atividades de treino têm um treino associado.',
            'workout_id.exists' => 'Treino não encontrado.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['date' => 'data', 'type' => 'tipo', 'workout_id' => 'treino', 'duration_minutes' => 'duração'];
    }
}
