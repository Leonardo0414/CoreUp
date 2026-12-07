<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela profiles.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('gender', 20)->default('not_informed');
            $table->date('birth_date')->nullable();
            $table->string('location', 150)->nullable();
            $table->decimal('height_m', 3, 2)->nullable();
            $table->string('training_plan', 60)->nullable();
            $table->boolean('is_premium')->default(false);
            $table->smallInteger('daily_calorie_goal')->default(2000);
            $table->smallInteger('weekly_workout_goal')->default(5);
            $table->string('avatar_url', 500)->nullable();
            $table->timestamps();
        });

        DB::statement("ALTER TABLE profiles ADD CONSTRAINT profiles_gender_check CHECK (gender IN ('female', 'male', 'not_informed'))");
        DB::statement('ALTER TABLE profiles ADD CONSTRAINT profiles_height_m_check CHECK (height_m BETWEEN 1.00 AND 2.50)');
        DB::statement('ALTER TABLE profiles ADD CONSTRAINT profiles_daily_calorie_goal_check CHECK (daily_calorie_goal BETWEEN 1000 AND 6000)');
        DB::statement('ALTER TABLE profiles ADD CONSTRAINT profiles_weekly_workout_goal_check CHECK (weekly_workout_goal BETWEEN 1 AND 14)');
    }

    /**
     * Remove a tabela profiles.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('profiles');
    }
};
