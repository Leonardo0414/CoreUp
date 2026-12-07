<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela goals.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('goals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title', 100);
            $table->string('type', 30)->default('custom');
            $table->decimal('target_value', 6, 1)->nullable();
            $table->boolean('is_primary')->default(false);
            $table->boolean('is_continuous')->default(false);
            $table->date('due_date')->nullable();
            $table->timestamp('achieved_at')->nullable();
            $table->timestamps();
        });

        DB::statement("ALTER TABLE goals ADD CONSTRAINT goals_type_check CHECK (type IN ('gain_muscle', 'lose_weight', 'lose_fat', 'improve_conditioning', 'maintain_health', 'custom'))");
        DB::statement('ALTER TABLE goals ADD CONSTRAINT goals_due_date_check CHECK ((is_continuous AND due_date IS NULL) OR (NOT is_continuous AND due_date IS NOT NULL))');
        DB::statement('CREATE UNIQUE INDEX goals_user_id_primary_unique ON goals (user_id) WHERE is_primary');
    }

    /**
     * Remove a tabela goals.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('goals');
    }
};
