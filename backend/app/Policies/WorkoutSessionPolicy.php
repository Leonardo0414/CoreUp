<?php

namespace App\Policies;

use App\Enums\SessionStatus;
use App\Models\User;
use App\Models\WorkoutSession;
use Illuminate\Auth\Access\Response;

/**
 * Posse já é garantida pelo binding (404). Aqui só a regra de estado: alterar apenas sessão em andamento.
 */
class WorkoutSessionPolicy
{
    /**
     * Permite alterar só sessão em andamento; finalizada ou cancelada → 409.
     *
     * @param User $user
     * @param WorkoutSession $session
     * @return Response
     */
    public function update(User $user, WorkoutSession $session): Response
    {
        return match ($session->status) {
            SessionStatus::InProgress => Response::allow(),
            SessionStatus::Completed => Response::denyWithStatus(409, 'Esta sessão já foi finalizada.'),
            SessionStatus::Canceled => Response::denyWithStatus(409, 'Esta sessão foi cancelada.'),
        };
    }
}
