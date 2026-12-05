<?php

namespace App\Http\Requests\Goal;

use App\Enums\GoalType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveGoalRequest extends FormRequest
{
    public const MAX_ACTIVE = 5;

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
     * RN-42.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:3', 'max:100'],
            'type' => ['required', Rule::enum(GoalType::class)],
            'target_value' => ['nullable', 'numeric', 'between:0,999.9', 'decimal:0,1'],
            'is_continuous' => ['required', 'boolean'],
            'due_date' => ['required_if:is_continuous,false', 'prohibited_if:is_continuous,true', 'nullable', 'date_format:Y-m-d', 'after:today'],
            'is_primary' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [function (Validator $validator) {
            if ($this->route('goal') !== null) {
                return;
            }

            if ($this->user()->goals()->whereNull('achieved_at')->count() >= self::MAX_ACTIVE) {
                $validator->errors()->add('title', 'Você pode ter no máximo 5 metas ativas.');
            }
        }];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'due_date.required_if' => 'Informe o prazo ou marque a meta como contínua.',
            'due_date.prohibited_if' => 'Meta contínua não tem prazo.',
            'due_date.after' => 'O prazo deve ser uma data futura.',
            'target_value.decimal' => 'Informe no máximo 1 casa decimal.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'title' => 'título',
            'type' => 'tipo',
            'target_value' => 'valor-alvo',
            'is_continuous' => 'contínua',
            'due_date' => 'prazo',
            'is_primary' => 'meta principal',
        ];
    }
}
