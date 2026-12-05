<?php

namespace App\Enums;

enum GoalType: string
{
    case GainMuscle = 'gain_muscle';
    case LoseWeight = 'lose_weight';
    case LoseFat = 'lose_fat';
    case ImproveConditioning = 'improve_conditioning';
    case MaintainHealth = 'maintain_health';
    case Custom = 'custom';

    /**
     * Rótulo em pt-BR do tipo de meta.
     *
     * @return string
     */
    public function label(): string
    {
        return match ($this) {
            self::GainMuscle => 'Ganhar massa muscular',
            self::LoseWeight => 'Emagrecer',
            self::LoseFat => 'Perder gordura',
            self::ImproveConditioning => 'Melhorar o condicionamento físico',
            self::MaintainHealth => 'Manter a saúde',
            self::Custom => 'Meta personalizada',
        };
    }
}
