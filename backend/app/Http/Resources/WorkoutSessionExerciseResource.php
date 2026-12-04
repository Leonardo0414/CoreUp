<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WorkoutSessionExerciseResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'position' => $this->position,
            'exercise' => [
                'id' => $this->exercise->id,
                'name' => $this->exercise->name,
                'unit' => $this->exercise->unit,
            ],
            'completed' => $this->completed,
            'sets' => $this->sets,
            'reps' => $this->reps,
            'load_kg' => $this->load_kg === null ? null : (float) $this->load_kg,
        ];
    }
}
