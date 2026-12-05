<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkoutSessionExercise extends Model
{
    protected $fillable = [
        'exercise_id',
        'position',
        'completed',
        'sets',
        'reps',
        'load_kg',
    ];

    /**
     * Conversões de tipo dos atributos.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'position' => 'integer',
            'completed' => 'boolean',
            'sets' => 'integer',
            'reps' => 'integer',
            'load_kg' => 'decimal:1',
        ];
    }

    /**
     * WorkoutSession ao qual o registro pertence.
     *
     * @return BelongsTo<WorkoutSession, $this>
     */
    public function workoutSession(): BelongsTo
    {
        return $this->belongsTo(WorkoutSession::class);
    }

    /**
     * Exercise ao qual o registro pertence.
     *
     * @return BelongsTo<Exercise, $this>
     */
    public function exercise(): BelongsTo
    {
        return $this->belongsTo(Exercise::class);
    }
}
