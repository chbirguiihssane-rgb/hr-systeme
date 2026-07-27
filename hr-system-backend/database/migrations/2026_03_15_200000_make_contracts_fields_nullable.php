<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('contracts', function (Blueprint $table) {
            // Rendre employee_id nullable (sans contrainte FK obligatoire)
            $table->unsignedBigInteger('employee_id')->nullable()->change();
            // Rendre salary et position nullable
            $table->decimal('salary', 10, 2)->nullable()->change();
            $table->string('position')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('contracts', function (Blueprint $table) {
            $table->unsignedBigInteger('employee_id')->nullable(false)->change();
            $table->decimal('salary', 10, 2)->nullable(false)->change();
            $table->string('position')->nullable(false)->change();
        });
    }
};
