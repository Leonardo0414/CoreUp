<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GoalResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'target_value' => $this->target_value === null ? null : (float) $this->target_value,
            'is_primary' => $this->is_primary,
            'is_continuous' => $this->is_continuous,
            'due_date' => $this->due_date?->toDateString(),
            'achieved_at' => $this->achieved_at?->toIso8601String(),
        ];
    }
}
