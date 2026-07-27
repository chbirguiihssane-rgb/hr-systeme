<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('contracts', function (Blueprint $table) {
            $table->string('signatory_type')->nullable()->after('status');
            $table->string('signatory_name')->nullable()->after('signatory_type');
            $table->string('contract_photo')->nullable()->after('signatory_name');
        });
    }

    public function down(): void
    {
        Schema::table('contracts', function (Blueprint $table) {
            $table->dropColumn(['signatory_type', 'signatory_name', 'contract_photo']);
        });
    }
};
