<?php

namespace App\Http\Requests\Evolution;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Valida `period` conforme o endpoint (06 §8): cada rota informa os valores aceitos.
 */
class EvolutionPeriodRequest extends FormRequest
{
    /** @var array<string, array{0: list<string>, 1: string}> nome da rota => [aceitos, padrão] */
    public const PERIODS = [
        'v1.evolution.overview' => [['3m', '6m', '12m', 'all'], '3m'],
        'v1.evolution.weight-chart' => [['3m', '6m', '12m', 'all'], '3m'],
        'v1.evolution.workout-frequency' => [['4w', '8w', '12w'], '4w'],
        'v1.evolution.monthly-performance' => [['3m', '6m', '12m'], '3m'],
    ];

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
            'period' => ['nullable', 'in:'.implode(',', self::PERIODS[$this->route()->getName()][0])],
        ];
    }

    /**
     * Período validado ou o padrão da rota atual.
     *
     * @return string
     */
    public function period(): string
    {
        return $this->validated('period') ?? self::PERIODS[$this->route()->getName()][1];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['period' => 'período'];
    }
}
