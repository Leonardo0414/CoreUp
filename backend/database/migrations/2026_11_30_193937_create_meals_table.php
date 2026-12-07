<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela meals.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('meals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20);
            $table->date('eaten_on');
            $table->time('eaten_at', 0);
            $table->string('description')->nullable();
            $table->smallInteger('calories');
            $table->decimal('protein_g', 5, 1)->default(0);
            $table->decimal('carbs_g', 5, 1)->default(0);
            $table->decimal('fat_g', 5, 1)->default(0);
            $table->string('image_url', 500)->nullable();
            $table->timestamps();

            $table->index(['user_id', 'eaten_on']);
        });

        DB::statement("ALTER TABLE meals ADD CONSTRAINT meals_type_check CHECK (type IN ('breakfast', 'morning_snack', 'lunch', 'afternoon_snack', 'dinner', 'supper'))");
        DB::statement('ALTER TABLE meals ADD CONSTRAINT meals_calories_check CHECK (calories BETWEEN 1 AND 5000)');
        DB::statement('ALTER TABLE meals ADD CONSTRAINT meals_macros_check CHECK (protein_g BETWEEN 0 AND 1000 AND carbs_g BETWEEN 0 AND 1000 AND fat_g BETWEEN 0 AND 1000)');
    }

    /**
     * Remove a tabela meals.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('meals');
    }
};
