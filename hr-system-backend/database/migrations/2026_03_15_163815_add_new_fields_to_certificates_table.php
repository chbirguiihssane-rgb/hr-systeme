<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('certificates', function (Blueprint $table) {
            $table->string('employee_name')->nullable()->after('employee_id');
            $table->date('start_date')->nullable()->after('request_date');
            $table->date('end_date')->nullable()->after('start_date');
            $table->string('photo_url')->nullable()->after('notes');
        });
    }

    public function down(): void
    {
        Schema::table('certificates', function (Blueprint $table) {
            $table->dropColumn(['employee_name', 'start_date', 'end_date', 'photo_url']);
        });
    }
};
