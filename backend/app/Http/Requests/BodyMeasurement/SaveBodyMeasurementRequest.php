<?php

namespace App\Http\Requests\BodyMeasurement;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveBodyMeasurementRequest extends FormRequest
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
        $measuredAt = ['required', 'date_format:Y-m-d', 'before_or_equal:today'];

        // POST com data existente substitui (RN-23); no PUT, mudar para uma data já usada é conflito.
        if ($measurement = $this->route('measurement')) {
            $measuredAt[] = Rule::unique('body_measurements')
                ->where('user_id', $this->user()->id)
                ->ignore($measurement);
        }

        return [
            'measured_at' => $measuredAt,
            'weight_kg' => ['required', 'bail', 'numeric', 'between:30,300', 'decimal:0,1'],
            'waist_cm' => ['nullable', 'bail', 'numeric', 'between:40,200', 'decimal:0,1'],
            'arm_cm' => ['nullable', 'bail', 'numeric', 'between:15,70', 'decimal:0,1'],
            'thigh_cm' => ['nullable', 'bail', 'numeric', 'between:25,100', 'decimal:0,1'],
            'height_m' => ['nullable', 'bail', 'numeric', 'between:1,2.5', 'decimal:0,2'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'measured_at.before_or_equal' => 'A data da avaliação não pode ser futura.',
            'measured_at.unique' => 'Já existe uma avaliação nesta data.',
            'height_m.decimal' => 'Informe a altura com no máximo 2 casas decimais.',
            '*.decimal' => 'Informe no máximo 1 casa decimal.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'measured_at' => 'data da avaliação',
            'weight_kg' => 'peso',
            'waist_cm' => 'cintura',
            'arm_cm' => 'braço',
            'thigh_cm' => 'coxa',
            'height_m' => 'altura',
        ];
    }
}
