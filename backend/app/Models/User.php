<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Profile do usuário.
     *
     * @return HasOne<Profile, $this>
     */
    public function profile(): HasOne
    {
        return $this->hasOne(Profile::class);
    }

    /**
     * Registros de Goal relacionados.
     *
     * @return HasMany<Goal, $this>
     */
    public function goals(): HasMany
    {
        return $this->hasMany(Goal::class);
    }

    /**
     * Registros de BodyMeasurement relacionados.
     *
     * @return HasMany<BodyMeasurement, $this>
     */
    public function bodyMeasurements(): HasMany
    {
        return $this->hasMany(BodyMeasurement::class);
    }

    /**
     * Avaliação mais recente: peso/IMC exibidos no Perfil (RN-28).
     */
    public function latestBodyMeasurement(): HasOne
    {
        return $this->hasOne(BodyMeasurement::class)->latestOfMany('measured_at');
    }

    /**
     * Registros de Workout relacionados.
     *
     * @return HasMany<Workout, $this>
     */
    public function workouts(): HasMany
    {
        return $this->hasMany(Workout::class);
    }

    /**
     * Registros de WorkoutSession relacionados.
     *
     * @return HasMany<WorkoutSession, $this>
     */
    public function workoutSessions(): HasMany
    {
        return $this->hasMany(WorkoutSession::class);
    }

    /**
     * Registros de Meal relacionados.
     *
     * @return HasMany<Meal, $this>
     */
    public function meals(): HasMany
    {
        return $this->hasMany(Meal::class);
    }

    /**
     * Registros de PlannedActivity relacionados.
     *
     * @return HasMany<PlannedActivity, $this>
     */
    public function plannedActivities(): HasMany
    {
        return $this->hasMany(PlannedActivity::class);
    }

    /**
     * Registros de RoutineActivity relacionados.
     *
     * @return HasMany<RoutineActivity, $this>
     */
    public function routineActivities(): HasMany
    {
        return $this->hasMany(RoutineActivity::class);
    }
}
