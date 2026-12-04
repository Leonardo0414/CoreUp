<?php

namespace App\Models;

use App\Enums\ActivityType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PlannedActivity extends Model
{
    protected $fillable = [
        'date',
        'type',
        'workout_id',
        'duration_minutes',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'type' => ActivityType::class,
            'duration_minutes' => 'integer',
            'completed_at' => 'datetime',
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
