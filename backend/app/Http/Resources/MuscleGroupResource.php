<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MuscleGroupResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->when(! isset($this->pivot), $this->id),
            'slug' => $this->slug,
            'name' => $this->name,
            'role' => $this->whenPivotLoaded('exercise_muscle_group', fn () => $this->pivot->role),
        ];
    }
}
