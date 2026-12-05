<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela exercises.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('exercises', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 80)->unique();
            $table->string('name', 100);
            $table->text('description')->nullable();
            $table->string('unit', 10)->default('reps');
            $table->smallInteger('suggested_sets_min')->default(3);
            $table->smallInteger('suggested_sets_max')->default(4);
            $table->smallInteger('suggested_reps_min')->default(8);
            $table->smallInteger('suggested_reps_max')->default(12);
            $table->jsonb('tips')->default('[]');
            $table->string('thumbnail_url', 500)->nullable();
            $table->string('female_image_url', 500)->nullable();
            $table->string('male_image_url', 500)->nullable();
            $table->string('female_video_url', 500)->nullable();
            $table->string('male_video_url', 500)->nullable();
            $table->timestamps();
        });

        DB::statement("ALTER TABLE exercises ADD CONSTRAINT exercises_unit_check CHECK (unit IN ('reps', 'seconds'))");
        DB::statement('ALTER TABLE exercises ADD CONSTRAINT exercises_suggested_sets_check CHECK (suggested_sets_min <= suggested_sets_max)');
        DB::statement('ALTER TABLE exercises ADD CONSTRAINT exercises_suggested_reps_check CHECK (suggested_reps_min <= suggested_reps_max)');
    }

    /**
     * Remove a tabela exercises.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('exercises');
    }
};
