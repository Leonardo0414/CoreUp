<?php

namespace Database\Seeders;

use App\Enums\ExerciseUnit;
use App\Enums\MuscleRole;
use App\Models\Exercise;
use App\Models\MuscleGroup;
use Illuminate\Database\Seeder;

class CatalogSeeder extends Seeder
{
    public const MUSCLE_GROUPS = [
        'chest' => 'Peitoral',
        'shoulders' => 'Ombro',
        'triceps' => 'Tríceps',
        'back' => 'Costas',
        'biceps' => 'Bíceps',
        'glutes' => 'Glúteos',
        'quadriceps' => 'Quadríceps',
        'hamstrings' => 'Posterior',
        'calves' => 'Panturrilha',
        'abs' => 'Abdômen',
        'lower_back' => 'Lombar',
    ];

    /**
     * slug => [name, primary muscle, secondary muscles, extra attributes]
     */
    public const EXERCISES = [
        'supino-reto' => ['Supino reto', 'chest', ['triceps', 'shoulders'], [
            'description' => 'Exercício para o desenvolvimento da força e da massa do peitoral, com atuação do tríceps e dos ombros como músculos secundários.',
            'tips' => [
                'Mantenha as escápulas (omoplatas) retraídas e apoiadas no banco durante todo o movimento.',
                'Segure a barra com as mãos um pouco mais afastadas que a largura dos ombros.',
                'Desça a barra de forma controlada até a altura do meio do peito.',
                'Empurre a barra de volta ao topo, estendendo os braços sem travar os cotovelos.',
                'Mantenha o core firme e os pés bem apoiados no chão.',
            ],
            'female_image_url' => '/images/exercises/supino-reto-female.png',
            'male_image_url' => '/images/exercises/supino-reto-male.png',
        ]],
        'supino-inclinado' => ['Supino inclinado', 'chest', ['shoulders', 'triceps'], []],
        'desenvolvimento-militar' => ['Desenvolvimento militar', 'shoulders', ['triceps'], []],
        'elevacao-lateral' => ['Elevação lateral', 'shoulders', [], []],
        'crucifixo-com-halteres' => ['Crucifixo com halteres', 'chest', ['shoulders'], []],
        'triceps-na-polia' => ['Tríceps na polia', 'triceps', [], []],
        'triceps-frances' => ['Tríceps francês', 'triceps', [], []],
        'puxada-frontal' => ['Puxada frontal', 'back', ['biceps'], []],
        'remada-curvada' => ['Remada curvada', 'back', ['biceps', 'lower_back'], []],
        'remada-unilateral' => ['Remada unilateral', 'back', ['biceps'], []],
        'pulldown-com-bracos-estendidos' => ['Pulldown com braços estendidos', 'back', [], []],
        'rosca-direta' => ['Rosca direta', 'biceps', [], []],
        'rosca-martelo' => ['Rosca martelo', 'biceps', [], []],
        'agachamento' => ['Agachamento', 'glutes', ['quadriceps', 'hamstrings'], [
            'description' => 'Exercício composto para membros inferiores, com foco nos glúteos e atuação de quadríceps e posteriores de coxa como músculos secundários.',
            'tips' => [
                'Mantenha a coluna neutra e o tronco levemente inclinado à frente.',
                'Apoie bem os pés no chão, na largura dos ombros.',
                'Desça controlando o movimento, até os quadris ficarem na altura do joelho (ou um pouco abaixo, se confortável).',
                'Suba contraindo os glúteos, sem travar os joelhos.',
            ],
            'female_image_url' => '/images/exercises/agachamento-female.png',
        ]],
        'leg-press' => ['Leg press', 'quadriceps', ['glutes'], []],
        'elevacao-pelvica' => ['Elevação pélvica', 'glutes', ['hamstrings'], []],
        'stiff' => ['Stiff', 'hamstrings', ['glutes', 'lower_back'], []],
        'cadeira-extensora' => ['Cadeira extensora', 'quadriceps', [], []],
        'mesa-flexora' => ['Mesa flexora', 'hamstrings', [], []],
        'cadeira-abdutora' => ['Cadeira abdutora', 'glutes', [], []],
        'panturrilha-em-pe' => ['Panturrilha em pé', 'calves', [], []],
        'prancha' => ['Prancha', 'abs', ['lower_back'], [
            'unit' => ExerciseUnit::Seconds,
            'suggested_reps_min' => 30,
            'suggested_reps_max' => 45,
        ]],
        'abdominal-crunch' => ['Abdominal crunch', 'abs', [], []],
        'prancha-lateral' => ['Prancha lateral', 'abs', [], [
            'unit' => ExerciseUnit::Seconds,
            'suggested_reps_min' => 20,
            'suggested_reps_max' => 30,
        ]],
        'perdigueiro' => ['Perdigueiro (bird dog)', 'lower_back', ['abs', 'glutes'], []],
        'mobilidade-de-quadril' => ['Mobilidade de quadril', 'glutes', ['hamstrings'], []],
    ];

    /**
     * Popula o banco com os dados do seeder.
     *
     * @return void
     */
    public function run(): void
    {
        $muscleIds = [];

        foreach (self::MUSCLE_GROUPS as $slug => $name) {
            $muscleIds[$slug] = MuscleGroup::create(['slug' => $slug, 'name' => $name])->id;
        }

        foreach (self::EXERCISES as $slug => [$name, $primary, $secondaries, $attributes]) {
            $exercise = Exercise::create(['slug' => $slug, 'name' => $name, ...$attributes]);

            $exercise->muscleGroups()->attach($muscleIds[$primary], ['role' => MuscleRole::Primary->value, 'position' => 1]);

            // Ordem das secundárias = ordem das imagens (ex.: Supino: Tríceps, Ombro).
            foreach (array_values($secondaries) as $index => $secondary) {
                $exercise->muscleGroups()->attach($muscleIds[$secondary], ['role' => MuscleRole::Secondary->value, 'position' => $index + 1]);
            }
        }
    }
}
