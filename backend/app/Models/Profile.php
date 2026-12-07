<?php

namespace App\Models;

use App\Enums\Gender;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Profile extends Model
{
    protected $fillable = [
        'gender',
        'birth_date',
        'location',
        'height_m',
        'training_plan',
        'is_premium',
        'daily_calorie_goal',
        'weekly_workout_goal',
        'avatar_url',
    ];

    /**
     * Conversões de tipo dos atributos.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'gender' => Gender::class,
            'birth_date' => 'date',
            'height_m' => 'decimal:2',
            'is_premium' => 'boolean',
            'daily_calorie_goal' => 'integer',
            'weekly_workout_goal' => 'integer',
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
}
