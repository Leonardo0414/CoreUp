<?php

namespace App\Http\Resources;

use App\Enums\Gender;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'first_name' => Str::before($this->name, ' '),
            'avatar_url' => $this->profile?->avatar_url,
            'gender' => $this->profile?->gender ?? Gender::NotInformed,
            'is_premium' => (bool) $this->profile?->is_premium,
        ];
    }
}
