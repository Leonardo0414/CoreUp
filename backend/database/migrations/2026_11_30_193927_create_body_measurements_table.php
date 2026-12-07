<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela body_measurements.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('body_measurements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('measured_at');
            $table->decimal('weight_kg', 4, 1);
            $table->decimal('waist_cm', 4, 1)->nullable();
            $table->decimal('arm_cm', 4, 1)->nullable();
            $table->decimal('thigh_cm', 4, 1)->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'measured_at']);
        });

        DB::statement('ALTER TABLE body_measurements ADD CONSTRAINT body_measurements_weight_kg_check CHECK (weight_kg BETWEEN 30.0 AND 300.0)');
        DB::statement('ALTER TABLE body_measurements ADD CONSTRAINT body_measurements_waist_cm_check CHECK (waist_cm BETWEEN 40 AND 200)');
        DB::statement('ALTER TABLE body_measurements ADD CONSTRAINT body_measurements_arm_cm_check CHECK (arm_cm BETWEEN 15 AND 70)');
        DB::statement('ALTER TABLE body_measurements ADD CONSTRAINT body_measurements_thigh_cm_check CHECK (thigh_cm BETWEEN 25 AND 100)');
    }

    /**
     * Remove a tabela body_measurements.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('body_measurements');
    }
};
