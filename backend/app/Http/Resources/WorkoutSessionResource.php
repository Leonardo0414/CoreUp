<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WorkoutSessionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'workout_id' => $this->workout_id,
            'workout_name' => $this->workout_name,
            'status' => $this->status,
            'started_at' => $this->started_at->toIso8601String(),
            'finished_at' => $this->finished_at?->toIso8601String(),
            'duration_minutes' => $this->duration_minutes,
            'total_volume_kg' => (float) $this->total_volume_kg,
            'exercises' => WorkoutSessionExerciseResource::collection($this->whenLoaded('workoutSessionExercises')),
        ];
    }
}
