<?php

namespace App\Http\Resources;

use App\Enums\ActivityType;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Calendário (`completed`, RN-49) e Próximas atividades (`days_from_today`, M29) via ->additional no controller.
 */
class PlannedActivityResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $isWorkout = $this->type === ActivityType::Workout;

        return [
            'id' => $this->id,
            'date' => $this->date->toDateString(),
            'type' => $this->type,
            'workout' => $this->when($isWorkout, fn () => $this->workout ? [
                'id' => $this->workout->id,
                'letter' => $this->workout->letter,
                'name' => $this->workout->name,
                'estimated_minutes' => $this->workout->estimated_minutes,
            ] : null, null),
            // D-63: duração do treino vem do treino.
            'duration_minutes' => $isWorkout ? $this->workout?->estimated_minutes : $this->duration_minutes,
            'completed' => $this->when(isset($this->completed), fn () => (bool) $this->completed),
            'days_from_today' => $this->when(
                $request->routeIs('v1.planning.upcoming'),
                fn () => (int) CarbonImmutable::today()->diffInDays($this->date),
            ),
        ];
    }
}
