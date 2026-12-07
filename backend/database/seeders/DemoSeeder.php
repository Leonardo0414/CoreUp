<?php

namespace Database\Seeders;

use App\Enums\ActivityType;
use App\Enums\Gender;
use App\Enums\GoalType;
use App\Enums\MealType;
use App\Enums\SessionStatus;
use App\Enums\WorkoutLevel;
use App\Models\Exercise;
use App\Models\User;
use App\Models\Workout;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use Illuminate\Database\Seeder;

class DemoSeeder extends Seeder
{
    public const REFERENCE_DATE = '2025-01-15';

    private const WORKOUTS = [
        'A' => ['Peito, Ombro e Tríceps', 50, 'Foco no desenvolvimento de peito, ombros e tríceps, com exercícios compostos e isoladores.', [
            ['supino-reto', 4, 8, 12, 90],
            ['supino-inclinado', 4, 8, 12, 90],
            ['desenvolvimento-militar', 3, 8, 12, 60],
            ['elevacao-lateral', 3, 12, 15, 45],
            ['crucifixo-com-halteres', 3, 10, 12, 60],
            ['triceps-na-polia', 3, 10, 12, 60],
            ['triceps-frances', 3, 10, 12, 60],
        ]],
        'B' => ['Costas e Bíceps', 45, null, [
            ['puxada-frontal', 4, 8, 12, 90],
            ['remada-curvada', 4, 8, 12, 90],
            ['remada-unilateral', 3, 10, 12, 60],
            ['pulldown-com-bracos-estendidos', 3, 12, 15, 45],
            ['rosca-direta', 3, 10, 12, 60],
            ['rosca-martelo', 3, 10, 12, 60],
        ]],
        'C' => ['Pernas e Glúteos', 60, null, [
            ['agachamento', 4, 8, 12, 90],
            ['leg-press', 4, 10, 12, 90],
            ['elevacao-pelvica', 4, 10, 12, 60],
            ['stiff', 3, 10, 12, 60],
            ['cadeira-extensora', 3, 12, 15, 45],
            ['mesa-flexora', 3, 12, 15, 45],
            ['cadeira-abdutora', 3, 15, 20, 45],
            ['panturrilha-em-pe', 3, 15, 20, 45],
        ]],
        'D' => ['Core e Mobilidade', 30, null, [
            ['prancha', 3, 30, 45, 45],
            ['abdominal-crunch', 3, 15, 20, 45],
            ['prancha-lateral', 3, 20, 30, 45],
            ['perdigueiro', 3, 10, 12, 30],
            ['mobilidade-de-quadril', 2, 8, 10, 30],
        ]],
    ];

    private const MEASUREMENTS = [
        ['2024-10-10', 73.0, 78.0, 29.5, 60.0],
        ['2024-11-10', 71.8, 75.5, 29.8, 58.5],
        ['2024-12-10', 70.6, 74.0, 30.0, 57.5],
        ['2025-01-10', 69.5, 73.0, 30.5, 56.5],
        ['2025-01-15', 68.4, 72.0, 31.0, 56.0],
    ];

    /**
     * Day of January 2025 => activity ('A'/'B' = workout letter).
     */
    private const CALENDAR = [
        1 => 'A', 2 => 'cardio', 3 => 'B', 4 => 'rest', 5 => 'A', 6 => 'B', 7 => 'cardio',
        8 => 'A', 9 => 'rest', 10 => 'B', 11 => 'cardio', 12 => 'rest', 13 => 'A', 14 => 'cardio',
        15 => 'B', 16 => 'A', 17 => 'rest', 18 => 'cardio', 19 => 'B', 20 => 'A', 21 => 'rest',
        22 => 'B', 23 => 'cardio', 24 => 'A', 25 => 'B', 26 => 'rest', 27 => 'cardio', 28 => 'A',
        29 => 'B', 30 => 'cardio', 31 => 'A',
    ];

    /**
     * ISO weekday => activity.
     */
    private const ROUTINE = [1 => 'A', 2 => 'cardio', 3 => 'B', 4 => 'A', 5 => 'rest', 6 => 'cardio', 7 => 'B'];

    /**
     * Type, time, calories, protein, carbs, fat (today, as in the image).
     */
    private const MEALS = [
        [MealType::Breakfast, '07:30', 450, 20, 70, 10],
        [MealType::Lunch, '12:30', 750, 50, 90, 21],
        [MealType::AfternoonSnack, '16:30', 300, 20, 35, 8],
        [MealType::Dinner, '20:00', 650, 45, 75, 21],
    ];

    private const CARDIO_MINUTES = 30;

    private int $offsetDays;

    /**
     * @var array<string, Workout>
     */
    private array $workouts = [];

    /**
     * Popula o banco com os dados do seeder.
     *
     * @return void
     */
    public function run(): void
    {
        $this->offsetDays = (int) CarbonImmutable::parse(self::REFERENCE_DATE)->diffInDays(CarbonImmutable::today());

        $user = User::create([
            'name' => 'Tainara Klaus',
            'email' => 'tainara.klaus@coreup.com',
            'password' => 'password',
        ]);

        $user->profile()->create([
            'gender' => Gender::Female,
            'birth_date' => '1994-03-14',
            'location' => 'Florianópolis, SC – Brasil',
            'height_m' => 1.68,
            'training_plan' => 'Hipertrofia',
            'is_premium' => true,
            'daily_calorie_goal' => 2700,
            'weekly_workout_goal' => 5,
        ]);

        $this->seedGoals($user);
        $this->seedMeasurements($user);
        $this->seedWorkouts($user);
        $this->seedPlanning($user);
        $this->seedRoutine($user);
        $this->seedSessions($user);
        $this->seedMeals($user);
    }

    /**
     * Desloca a data de referência pelo deslocamento de dias da demo.
     *
     * @param  string  $date
     *
     * @return CarbonImmutable
     */
    private function shift(string $date): CarbonImmutable
    {
        return CarbonImmutable::parse($date)->addDays($this->offsetDays);
    }

    /**
     * Indica se a data deslocada está no futuro.
     *
     * @param  string  $date
     *
     * @return bool
     */
    private function isFuture(string $date): bool
    {
        return $this->shift($date)->isAfter(CarbonImmutable::today());
    }

    /**
     * Cria as metas do usuário de demonstração.
     *
     * @param  User  $user
     *
     * @return void
     */
    private function seedGoals(User $user): void
    {
        $user->goals()->createMany([
            ['title' => 'Ganhar massa muscular', 'type' => GoalType::GainMuscle, 'is_primary' => true, 'is_continuous' => true],
            ['title' => 'Reduzir 4 kg de gordura', 'type' => GoalType::LoseFat, 'is_continuous' => false, 'due_date' => $this->shift('2025-04-30'), 'target_value' => 4.0],
            ['title' => 'Melhorar o condicionamento físico', 'type' => GoalType::ImproveConditioning, 'is_continuous' => true],
        ]);
    }

    /**
     * Cria as medidas corporais do usuário de demonstração.
     *
     * @param  User  $user
     *
     * @return void
     */
    private function seedMeasurements(User $user): void
    {
        foreach (self::MEASUREMENTS as [$date, $weight, $waist, $arm, $thigh]) {
            if ($this->isFuture($date)) {
                continue;
            }

            $user->bodyMeasurements()->create([
                'measured_at' => $this->shift($date),
                'weight_kg' => $weight,
                'waist_cm' => $waist,
                'arm_cm' => $arm,
                'thigh_cm' => $thigh,
            ]);
        }
    }

    /**
     * Cria os treinos do usuário de demonstração.
     *
     * @param  User  $user
     *
     * @return void
     */
    private function seedWorkouts(User $user): void
    {
        $exerciseIds = Exercise::pluck('id', 'slug');

        foreach (self::WORKOUTS as $letter => [$name, $minutes, $description, $exercises]) {
            $workout = $user->workouts()->create([
                'letter' => $letter,
                'name' => $name,
                'description' => $description,
                'level' => WorkoutLevel::Intermediate,
                'estimated_minutes' => $minutes,
            ]);

            foreach ($exercises as $index => [$slug, $sets, $repsMin, $repsMax, $rest]) {
                $workout->workoutExercises()->create([
                    'exercise_id' => $exerciseIds[$slug],
                    'position' => $index + 1,
                    'sets' => $sets,
                    'reps_min' => $repsMin,
                    'reps_max' => $repsMax,
                    'rest_seconds' => $rest,
                ]);
            }

            $this->workouts[$letter] = $workout->load('workoutExercises');
        }
    }

    /**
     * Cria as atividades planejadas do usuário de demonstração.
     *
     * @param  User  $user
     *
     * @return void
     */
    private function seedPlanning(User $user): void
    {
        $reference = CarbonImmutable::parse(self::REFERENCE_DATE);

        foreach (self::CALENDAR as $day => $activity) {
            $date = $reference->setDay($day);
            $completed = $date->lt($reference) && ! $this->isFuture($date->toDateString())
                ? $this->shift($date->toDateString())->setTime(19, 0)
                : null;

            $user->plannedActivities()->create(['date' => $this->shift($date->toDateString()), 'type' => ActivityType::Diet]);
            $user->plannedActivities()->create([
                'date' => $this->shift($date->toDateString()),
                ...$this->activityAttributes($activity),
                'completed_at' => in_array($activity, ['cardio', 'rest']) ? $completed : null,
            ]);
        }
    }

    /**
     * Cria a rotina semanal do usuário de demonstração.
     *
     * @param  User  $user
     *
     * @return void
     */
    private function seedRoutine(User $user): void
    {
        foreach (self::ROUTINE as $weekday => $activity) {
            $user->routineActivities()->create(['weekday' => $weekday, 'type' => ActivityType::Diet]);
            $user->routineActivities()->create(['weekday' => $weekday, ...$this->activityAttributes($activity)]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function activityAttributes(string $activity): array
    {
        return match ($activity) {
            'cardio' => ['type' => ActivityType::Cardio, 'duration_minutes' => self::CARDIO_MINUTES],
            'rest' => ['type' => ActivityType::Rest],
            default => ['type' => ActivityType::Workout, 'workout_id' => $this->workouts[$activity]->id],
        };
    }

    /**
     * Cria as sessões de treino do usuário de demonstração.
     *
     * @param  User  $user
     *
     * @return void
     */
    private function seedSessions(User $user): void
    {
        $sessions = [];
        $letter = 'A';

        foreach (CarbonPeriod::create('2024-10-01', '2024-12-31') as $date) {
            if (! in_array($date->dayOfWeekIso, [1, 3, 5]) || $date->toDateString() === '2024-12-27') {
                continue;
            }

            $sessions[] = [$date->toDateString(), $letter];
            $letter = $letter === 'A' ? 'B' : 'A';
        }

        foreach (self::CALENDAR as $day => $activity) {
            if ($day < 15 && in_array($activity, ['A', 'B'])) {
                $sessions[] = [sprintf('2025-01-%02d', $day), $activity];
            }
        }

        foreach ($sessions as [$date, $letter]) {
            if ($this->isFuture($date)) {
                continue;
            }

            $this->createSession($user, $date, $this->workouts[$letter]);
        }
    }

    /**
     * Cria uma sessão de treino concluída com seus exercícios.
     *
     * @param  User  $user
     * @param  string  $date
     * @param  Workout  $workout
     *
     * @return void
     */
    private function createSession(User $user, string $date, Workout $workout): void
    {
        $startedAt = $this->shift($date)->setTime(18, 0);
        $monthsSinceStart = CarbonImmutable::parse('2024-10-01')->diffInMonths(CarbonImmutable::parse($date)->startOfMonth());
        $firstLoad = 20.0 + 2.5 * (int) $monthsSinceStart;

        $session = $user->workoutSessions()->create([
            'workout_id' => $workout->id,
            'workout_name' => "Treino {$workout->letter} — {$workout->name}",
            'status' => SessionStatus::Completed,
            'started_at' => $startedAt,
            'finished_at' => $startedAt->addMinutes($workout->estimated_minutes),
            'duration_minutes' => $workout->estimated_minutes,
        ]);

        $volume = 0.0;

        foreach ($workout->workoutExercises as $prescription) {
            $load = $prescription->position === 1 ? $firstLoad : max(4.0, round($firstLoad * 0.5, 1));
            $volume += $prescription->sets * $prescription->reps_max * $load;

            $session->workoutSessionExercises()->create([
                'exercise_id' => $prescription->exercise_id,
                'position' => $prescription->position,
                'completed' => true,
                'sets' => $prescription->sets,
                'reps' => $prescription->reps_max,
                'load_kg' => $load,
            ]);
        }

        $session->update(['total_volume_kg' => $volume]);
    }

    /**
     * Cria as refeições do usuário de demonstração.
     *
     * @param  User  $user
     *
     * @return void
     */
    private function seedMeals(User $user): void
    {
        $dailyTotals = [];

        foreach (CarbonPeriod::create('2024-12-13', '2025-01-15') as $date) {
            $dailyTotals[$date->toDateString()] = match (true) {
                $date->lte(CarbonImmutable::parse('2024-12-26')) => 2000,
                $date->lte(CarbonImmutable::parse('2024-12-28')) => null,
                $date->lte(CarbonImmutable::parse('2025-01-12')) => 2028,
                $date->toDateString() === '2025-01-13' => 2248,
                $date->toDateString() === '2025-01-14' => 2052,
                default => 2150,
            };
        }

        $baseTotal = array_sum(array_column(self::MEALS, 2));

        foreach (array_filter($dailyTotals) as $date => $total) {
            if ($this->isFuture($date)) {
                continue;
            }

            $factor = $total / $baseTotal;
            $remaining = $total;

            foreach (self::MEALS as $index => [$type, $time, $calories, $protein, $carbs, $fat]) {
                $mealCalories = $index === array_key_last(self::MEALS) ? $remaining : (int) round($calories * $factor);
                $remaining -= $mealCalories;

                $user->meals()->create([
                    'type' => $type,
                    'eaten_on' => $this->shift($date),
                    'eaten_at' => $time,
                    'calories' => $mealCalories,
                    'protein_g' => round($protein * $factor, 1),
                    'carbs_g' => round($carbs * $factor, 1),
                    'fat_g' => round($fat * $factor, 1),
                ]);
            }
        }
    }
}
