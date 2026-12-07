<?php

namespace App\Http\Requests\Meal;

use App\Enums\MealType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveMealRequest extends FormRequest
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
            'type' => ['required', Rule::enum(MealType::class)],
            'eaten_on' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'eaten_at' => ['required', 'date_format:H:i'],
            'description' => ['nullable', 'string', 'max:255'],
            'calories' => ['required', 'bail', 'integer', 'between:1,5000'],
            'protein_g' => ['nullable', 'bail', 'numeric', 'between:0,1000', 'decimal:0,1'],
            'carbs_g' => ['nullable', 'bail', 'numeric', 'between:0,1000', 'decimal:0,1'],
            'fat_g' => ['nullable', 'bail', 'numeric', 'between:0,1000', 'decimal:0,1'],
        ];
    }

    /**
     * Macros nulos viram 0 (06 §7).
     *
     * @return array<string, mixed>
     */
    public function mealData(): array
    {
        $data = $this->validated();

        foreach (['protein_g', 'carbs_g', 'fat_g'] as $macro) {
            $data[$macro] ??= 0;
        }

        return $data;
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'eaten_at.date_format' => 'Informe o horário no formato HH:MM.',
            'eaten_on.before_or_equal' => 'A data da refeição não pode ser futura.',
            '*.decimal' => 'Informe no máximo 1 casa decimal.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'type' => 'tipo de refeição',
            'eaten_on' => 'data',
            'eaten_at' => 'horário',
            'description' => 'descrição',
            'calories' => 'calorias',
            'protein_g' => 'proteínas',
            'carbs_g' => 'carboidratos',
            'fat_g' => 'gorduras',
        ];
    }
}
