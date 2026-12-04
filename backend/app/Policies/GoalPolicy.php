<?php

namespace App\Policies;

use App\Models\Goal;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Posse já é garantida pelo binding (404). Aqui só RN-41.
 */
class GoalPolicy
{
    public function delete(User $user, Goal $goal): Response
    {
        return $goal->is_primary
            ? Response::denyWithStatus(403, 'Não é possível excluir a meta principal.')
            : Response::allow();
    }
}
