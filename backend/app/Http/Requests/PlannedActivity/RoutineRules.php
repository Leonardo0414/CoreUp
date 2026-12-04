<?php

namespace App\Http\Requests\PlannedActivity;

/**
 * RN-44 compartilhada entre calendário (por data) e rotina (por dia da semana).
 */
final class RoutineRules
{
    /**
     * @param  array<int, string>  $existingTypes  tipos já presentes no mesmo dia
     */
    public static function conflict(string $type, array $existingTypes): ?string
    {
        if (in_array($type, $existingTypes, true)) {
            return 'Já existe uma atividade deste tipo neste dia.';
        }

        $blocksRest = array_intersect(['workout', 'cardio'], $existingTypes) !== [];

        if (($type === 'rest' && $blocksRest) || (in_array($type, ['workout', 'cardio'], true) && in_array('rest', $existingTypes, true))) {
            return 'Dia de descanso não pode ter treino nem cardio.';
        }

        return null;
    }
}
