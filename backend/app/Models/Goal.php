<?php

namespace App\Models;

use App\Enums\GoalType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Goal extends Model
{
    protected $fillable = [
        'title',
        'type',
        'target_value',
        'is_primary',
        'is_continuous',
        'due_date',
        'achieved_at',
    ];

    protected function casts(): array
    {
        return [
            'type' => GoalType::class,
            'target_value' => 'decimal:1',
            'is_primary' => 'boolean',
            'is_continuous' => 'boolean',
            'due_date' => 'date',
            'achieved_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
