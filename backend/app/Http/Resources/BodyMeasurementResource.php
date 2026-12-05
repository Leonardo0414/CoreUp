<?php

namespace App\Http\Resources;

use App\Services\BmiCalculator;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Avaliação com IMC (M01, altura atual do perfil — D-49) e variação vs. anterior (M05).
 * Espera `previous_weight_kg` e `latest_measured_at` (EvolutionService::history) quando listado
 * e o perfil do usuário carregado (loadMissing no controller).
 */
class BodyMeasurementResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $weight = (float) $this->weight_kg;
        $previous = $this->previous_weight_kg;

        return [
            'id' => $this->id,
            'measured_at' => $this->measured_at->toDateString(),
            'weight_kg' => $weight,
            'waist_cm' => $this->decimal($this->waist_cm),
            'arm_cm' => $this->decimal($this->arm_cm),
            'thigh_cm' => $this->decimal($this->thigh_cm),
            'bmi' => BmiCalculator::calculate($weight, $request->user()->profile?->height_m),
            'weight_change' => $previous === null ? null : [
                'absolute' => round($weight - (float) $previous, 1),
                'percent' => round(($weight - (float) $previous) / (float) $previous * 100, 1),
            ],
            'is_latest' => $this->when(
                $this->latest_measured_at !== null,
                fn () => substr((string) $this->latest_measured_at, 0, 10) === $this->measured_at->toDateString(),
            ),
        ];
    }

    /**
     * Converte o valor decimal para float, mantendo null.
     *
     * @param mixed $value
     * @return float|null
     */
    private function decimal(mixed $value): ?float
    {
        return $value === null ? null : (float) $value;
    }
}
