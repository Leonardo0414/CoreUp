<?php

namespace App\Models;

use App\Enums\SessionStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkoutSession extends Model
{
    protected $fillable = [
        'workout_id',
        'workout_name',
        'status',
        'started_at',
        'finished_at',
        'duration_minutes',
        'total_volume_kg',
    ];

    /**
     * Conversões de tipo dos atributos.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => SessionStatus::class,
            'started_at' => 'datetime',
            'finished_at' => 'datetime',
            'duration_minutes' => 'integer',
            'total_volume_kg' => 'decimal:1',
        ];
    }

    /**
     * User ao qual o registro pertence.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Workout ao qual o registro pertence.
     *
     * @return BelongsTo<Workout, $this>
     */
    public function workout(): BelongsTo
    {
        return $this->belongsTo(Workout::class);
    }

    /**
     * Registros de WorkoutSessionExercise relacionados.
     *
     * @return HasMany<WorkoutSessionExercise, $this>
     */
    public function workoutSessionExercises(): HasMany
    {
        return $this->hasMany(WorkoutSessionExercise::class)->orderBy('position');
    }
}
