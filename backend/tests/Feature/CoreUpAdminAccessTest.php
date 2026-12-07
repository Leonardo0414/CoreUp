<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CoreUpAdminAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_visitante_nao_acessa_administracao(): void
    {
        $this->getJson('/api/v1/admin/overview')
            ->assertUnauthorized();
    }

    public function test_aluno_nao_acessa_administracao(): void
    {
        $user = User::factory()->create(['role' => 'student']);

        $this->actingAs($user)
            ->getJson('/api/v1/admin/overview')
            ->assertForbidden();
    }

    public function test_administrador_acessa_administracao(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/overview')
            ->assertOk()
            ->assertJsonStructure([
                'data' => ['users_count', 'exercises_count'],
            ]);
    }
}
