<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela routine_activities.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('routine_activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->smallInteger('weekday');
            $table->string('type', 10);
            $table->foreignId('workout_id')->nullable()->constrained()->cascadeOnDelete();
            $table->smallInteger('duration_minutes')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'weekday', 'type']);
        });

        DB::statement('ALTER TABLE routine_activities ADD CONSTRAINT routine_activities_weekday_check CHECK (weekday BETWEEN 1 AND 7)');
        DB::statement("ALTER TABLE routine_activities ADD CONSTRAINT routine_activities_type_check CHECK (type IN ('workout', 'cardio', 'diet', 'rest'))");
        DB::statement("ALTER TABLE routine_activities ADD CONSTRAINT routine_activities_workout_id_check CHECK ((type = 'workout') = (workout_id IS NOT NULL))");
    }

    /**
     * Remove a tabela routine_activities.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('routine_activities');
    }
};
