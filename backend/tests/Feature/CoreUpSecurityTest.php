<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CoreUpSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_rotas_privadas_exigem_login(): void
    {
        $this->getJson('/api/v1/profile')->assertUnauthorized();
        $this->getJson('/api/v1/goals')->assertUnauthorized();
        $this->getJson('/api/v1/meals')->assertUnauthorized();
    }

    public function test_usuario_nao_visualiza_metas_de_outra_conta(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $this->actingAs($userA);

        $response = $this->postJson('/api/v1/goals', [
            'title' => 'Meta privada de teste',
            'type' => 'gain_muscle',
            'target_value' => null,
            'is_continuous' => true,
            'is_primary' => false,
        ]);

        $response->assertCreated();
        $id = $response->json('data.id');

        $this->actingAs($userB);

        $this->getJson('/api/v1/goals')
            ->assertOk()
            ->assertJsonMissing(['id' => $id]);

        // A API não disponibiliza GET individual para metas.
        // Uma tentativa de usar esse método deve retornar 405.
        $this->getJson("/api/v1/goals/{$id}")
            ->assertStatus(405);
    }

    public function test_usuario_nao_altera_meta_de_outra_conta(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $this->actingAs($userA);

        $response = $this->postJson('/api/v1/goals', [
            'title' => 'Meta protegida',
            'type' => 'gain_muscle',
            'target_value' => null,
            'is_continuous' => true,
            'is_primary' => false,
        ]);

        $response->assertCreated();
        $id = $response->json('data.id');

        $this->actingAs($userB);

        $this->patchJson("/api/v1/goals/{$id}", [
            'title' => 'Alteracao indevida',
            'type' => 'gain_muscle',
            'is_continuous' => true,
            'is_primary' => false,
        ])->assertNotFound();

        $this->assertDatabaseHas('goals', [
            'id' => $id,
            'user_id' => $userA->id,
            'title' => 'Meta protegida',
        ]);
    }
}
