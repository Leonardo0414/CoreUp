<?php

namespace App\Models;

use App\Enums\ExerciseUnit;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Exercise extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'description',
        'unit',
        'suggested_sets_min',
        'suggested_sets_max',
        'suggested_reps_min',
        'suggested_reps_max',
        'tips',
        'thumbnail_url',
        'female_image_url',
        'male_image_url',
        'female_video_url',
        'male_video_url',
    ];

    /**
     * Conversões de tipo dos atributos.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'unit' => ExerciseUnit::class,
            'suggested_sets_min' => 'integer',
            'suggested_sets_max' => 'integer',
            'suggested_reps_min' => 'integer',
            'suggested_reps_max' => 'integer',
            'tips' => 'array',
        ];
    }

    /**
     * Registros de MuscleGroup relacionados.
     *
     * @return BelongsToMany<MuscleGroup, $this>
     */
    public function muscleGroups(): BelongsToMany
    {
        return $this->belongsToMany(MuscleGroup::class)
            ->withPivot('role', 'position')
            ->orderByPivot('role')
            ->orderByPivot('position');
    }

    /**
     * Registros de WorkoutExercise relacionados.
     *
     * @return HasMany<WorkoutExercise, $this>
     */
    public function workoutExercises(): HasMany
    {
        return $this->hasMany(WorkoutExercise::class);
    }

    /**
     * Busca por nome sem diferenciar maiúsculas; curingas do termo são escapados.
     *
     * @param  Builder<$this>  $query
     */
    #[Scope]
    protected function nameLike(Builder $query, string $term): void
    {
        $query->whereLike('name', '%'.addcslashes($term, '\\%_').'%');
    }
}
