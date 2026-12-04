<?php

namespace App\Models;

use App\Enums\ActivityType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RoutineActivity extends Model
{
    protected $fillable = [
        'weekday',
        'type',
        'workout_id',
        'duration_minutes',
    ];

    protected function casts(): array
    {
        return [
            'weekday' => 'integer',
            'type' => ActivityType::class,
            'duration_minutes' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function workout(): BelongsTo
    {
        return $this->belongsTo(Workout::class);
    }
}
