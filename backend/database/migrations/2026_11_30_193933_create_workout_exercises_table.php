<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela workout_exercises.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('workout_exercises', function (Blueprint $table) {
            $table->id();
            $table->foreignId('workout_id')->constrained()->cascadeOnDelete();
            $table->foreignId('exercise_id')->index()->constrained()->restrictOnDelete();
            $table->smallInteger('position');
            $table->smallInteger('sets');
            $table->smallInteger('reps_min');
            $table->smallInteger('reps_max');
            $table->smallInteger('rest_seconds')->default(60);
            $table->timestamps();

            $table->unique(['workout_id', 'position']);
            $table->unique(['workout_id', 'exercise_id']);
        });

        DB::statement('ALTER TABLE workout_exercises ADD CONSTRAINT workout_exercises_sets_check CHECK (sets BETWEEN 1 AND 10)');
        DB::statement('ALTER TABLE workout_exercises ADD CONSTRAINT workout_exercises_reps_check CHECK (reps_min <= reps_max)');
        DB::statement('ALTER TABLE workout_exercises ADD CONSTRAINT workout_exercises_rest_seconds_check CHECK (rest_seconds BETWEEN 0 AND 600)');
    }

    /**
     * Remove a tabela workout_exercises.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('workout_exercises');
    }
};
