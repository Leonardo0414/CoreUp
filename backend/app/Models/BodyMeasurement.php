<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BodyMeasurement extends Model
{
    protected $fillable = [
        'measured_at',
        'weight_kg',
        'waist_cm',
        'arm_cm',
        'thigh_cm',
    ];

    /**
     * Conversões de tipo dos atributos.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'measured_at' => 'date',
            'weight_kg' => 'decimal:1',
            'waist_cm' => 'decimal:1',
            'arm_cm' => 'decimal:1',
            'thigh_cm' => 'decimal:1',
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
