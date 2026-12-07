<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CoreUpResourceIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_usuario_nao_visualiza_refeicoes_de_outra_conta(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $this->actingAs($userA);

        $response = $this->postJson('/api/v1/meals', [
            'type' => 'breakfast',
            'eaten_on' => now()->toDateString(),
            'eaten_at' => '08:00',
            'calories' => 350,
        ]);

        $response->assertCreated();
        $id = $response->json('data.id');

        $this->actingAs($userB);

        $this->getJson('/api/v1/meals?date=' . now()->toDateString())
            ->assertOk()
            ->assertJsonMissing(['id' => $id]);

        $this->getJson("/api/v1/meals/{$id}")
            ->assertNotFound();
    }

    public function test_usuario_nao_exclui_refeicao_de_outra_conta(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $this->actingAs($userA);

        $response = $this->postJson('/api/v1/meals', [
            'type' => 'breakfast',
            'eaten_on' => now()->toDateString(),
            'eaten_at' => '09:00',
            'calories' => 400,
        ]);

        $response->assertCreated();
        $id = $response->json('data.id');

        $this->actingAs($userB);

        $this->deleteJson("/api/v1/meals/{$id}")
            ->assertNotFound();

        $this->assertDatabaseHas('meals', [
            'id' => $id,
            'user_id' => $userA->id,
        ]);
    }

    public function test_usuario_nao_visualiza_avaliacoes_de_outra_conta(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $this->actingAs($userA);

        $response = $this->postJson('/api/v1/body-measurements', [
            'measured_at' => now()->toDateString(),
            'weight_kg' => 70,
        ]);

        $response->assertCreated();
        $id = $response->json('data.id');

        $this->actingAs($userB);

        $this->getJson('/api/v1/body-measurements')
            ->assertOk()
            ->assertJsonMissing(['id' => $id]);

        $this->deleteJson("/api/v1/body-measurements/{$id}")
            ->assertNotFound();
    }

    public function test_usuario_nao_altera_treino_de_outra_conta(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $this->actingAs($userA);

        // Criar o registro diretamente no banco de testes.
        // Este teste verifica autorização, não o cadastro de treinos.
        $id = \Illuminate\Support\Facades\DB::table('workouts')->insertGetId([
            'user_id' => $userA->id,
            'name' => 'Treino privado',
            'letter' => 'A',
            'level' => 'beginner',
            'estimated_minutes' => 45,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->actingAs($userB);

        $this->patchJson("/api/v1/workouts/{$id}", [
            'name' => 'Treino alterado',
        ])->assertNotFound();

        $this->assertDatabaseHas('workouts', [
            'id' => $id,
            'user_id' => $userA->id,
            'name' => 'Treino privado',
        ]);
    }
}
