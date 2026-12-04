<?php

namespace App\Models;

use App\Enums\WorkoutLevel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Workout extends Model
{
    protected $fillable = [
        'letter',
        'name',
        'description',
        'level',
        'estimated_minutes',
        'image_url',
    ];

    protected function casts(): array
    {
        return [
            'level' => WorkoutLevel::class,
            'estimated_minutes' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function workoutExercises(): HasMany
    {
        return $this->hasMany(WorkoutExercise::class)->orderBy('position');
    }

    public function exercises(): BelongsToMany
    {
        return $this->belongsToMany(Exercise::class, 'workout_exercises')
            ->withPivot('position', 'sets', 'reps_min', 'reps_max', 'rest_seconds')
            ->withTimestamps()
            ->orderByPivot('position');
    }
}
