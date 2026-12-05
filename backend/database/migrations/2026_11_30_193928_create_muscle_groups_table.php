<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela muscle_groups.
     *
     * @return void
     */
    public function up(): void
    {
        Schema::create('muscle_groups', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 40)->unique();
            $table->string('name', 60);
            $table->timestamps();
        });
    }

    /**
     * Remove a tabela muscle_groups.
     *
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('muscle_groups');
    }
};
