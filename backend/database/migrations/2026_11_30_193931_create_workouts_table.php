<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela workouts.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('workouts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->char('letter', 1);
            $table->string('name', 100);
            $table->text('description')->nullable();
            $table->string('level', 15)->default('intermediate');
            $table->smallInteger('estimated_minutes');
            $table->string('image_url', 500)->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'letter']);
        });

        DB::statement("ALTER TABLE workouts ADD CONSTRAINT workouts_letter_check CHECK (letter ~ '^[A-Z]$')");
        DB::statement("ALTER TABLE workouts ADD CONSTRAINT workouts_level_check CHECK (level IN ('beginner', 'intermediate', 'advanced'))");
    }

    /**
     * Remove a tabela workouts.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('workouts');
    }
};
