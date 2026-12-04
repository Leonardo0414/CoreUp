<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RoutineActivityResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'weekday' => $this->weekday,
            'type' => $this->type,
            'workout' => $this->workout ? ['id' => $this->workout->id, 'letter' => $this->workout->letter] : null,
            'duration_minutes' => $this->duration_minutes,
        ];
    }
}
