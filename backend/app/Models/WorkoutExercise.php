<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkoutExercise extends Model
{
    protected $fillable = [
        'exercise_id',
        'position',
        'sets',
        'reps_min',
        'reps_max',
        'rest_seconds',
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
            'sets' => 'integer',
            'reps_min' => 'integer',
            'reps_max' => 'integer',
            'rest_seconds' => 'integer',
        ];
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
     * Exercise ao qual o registro pertence.
     *
     * @return BelongsTo<Exercise, $this>
     */
    public function exercise(): BelongsTo
    {
        return $this->belongsTo(Exercise::class);
    }
}
