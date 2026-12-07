<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela workout_session_exercises.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('workout_session_exercises', function (Blueprint $table) {
            $table->id();
            $table->foreignId('workout_session_id')->constrained()->cascadeOnDelete();
            $table->foreignId('exercise_id')->constrained()->restrictOnDelete();
            $table->smallInteger('position');
            $table->boolean('completed')->default(false);
            $table->smallInteger('sets');
            $table->smallInteger('reps');
            $table->decimal('load_kg', 5, 1)->nullable();
            $table->timestamps();

            $table->unique(['workout_session_id', 'exercise_id']);
        });
    }

    /**
     * Remove a tabela workout_session_exercises.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('workout_session_exercises');
    }
};
