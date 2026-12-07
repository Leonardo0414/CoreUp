<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela exercise_muscle_group.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('exercise_muscle_group', function (Blueprint $table) {
            $table->foreignId('exercise_id')->constrained()->cascadeOnDelete();
            $table->foreignId('muscle_group_id')->constrained()->restrictOnDelete();
            $table->string('role', 10)->default('primary');
            $table->unsignedTinyInteger('position')->default(1);

            $table->primary(['exercise_id', 'muscle_group_id']);
        });

        DB::statement("ALTER TABLE exercise_muscle_group ADD CONSTRAINT exercise_muscle_group_role_check CHECK (role IN ('primary', 'secondary'))");
    }

    /**
     * Remove a tabela exercise_muscle_group.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('exercise_muscle_group');
    }
};
