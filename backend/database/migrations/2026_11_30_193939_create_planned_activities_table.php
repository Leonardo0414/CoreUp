<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela planned_activities.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('planned_activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('date');
            $table->string('type', 10);
            $table->foreignId('workout_id')->nullable()->constrained()->cascadeOnDelete();
            $table->smallInteger('duration_minutes')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'date', 'type']);
        });

        DB::statement("ALTER TABLE planned_activities ADD CONSTRAINT planned_activities_type_check CHECK (type IN ('workout', 'cardio', 'diet', 'rest'))");
        DB::statement("ALTER TABLE planned_activities ADD CONSTRAINT planned_activities_workout_id_check CHECK ((type = 'workout') = (workout_id IS NOT NULL))");
    }

    /**
     * Remove a tabela planned_activities.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('planned_activities');
    }
};
