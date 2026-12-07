<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela workout_sessions.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('workout_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('workout_id')->nullable()->constrained()->nullOnDelete();
            $table->string('workout_name', 120);
            $table->string('status', 15)->default('in_progress');
            $table->timestamp('started_at');
            $table->timestamp('finished_at')->nullable();
            $table->smallInteger('duration_minutes')->nullable();
            $table->decimal('total_volume_kg', 10, 1)->default(0);
            $table->timestamps();

            $table->index(['user_id', 'started_at']);
        });

        DB::statement("ALTER TABLE workout_sessions ADD CONSTRAINT workout_sessions_status_check CHECK (status IN ('in_progress', 'completed', 'canceled'))");
        DB::statement("CREATE UNIQUE INDEX workout_sessions_user_id_in_progress_unique ON workout_sessions (user_id) WHERE status = 'in_progress'");
    }

    /**
     * Remove a tabela workout_sessions.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('workout_sessions');
    }
};
