<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payroll_periods', function (Blueprint $table) {
            $table->id();
            $table->date('start_date');
            $table->date('end_date');
            $table->enum('frequency', ['monthly', 'semi_monthly', 'bi_weekly'])->default('semi_monthly');
            $table->enum('status', ['draft', 'computed', 'approved', 'paid'])->default('draft');
            $table->foreignId('computed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('computed_at')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();

            $table->unique(['start_date', 'end_date']);
        });

        Schema::create('payroll_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payroll_period_id')->constrained()->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained();

            // Earnings
            $table->decimal('basic_pay', 12, 2);
            $table->decimal('overtime_pay', 12, 2)->default(0);
            $table->decimal('holiday_pay', 12, 2)->default(0);
            $table->decimal('night_diff_pay', 12, 2)->default(0);
            $table->decimal('allowances', 12, 2)->default(0);
            $table->decimal('thirteenth_month', 12, 2)->default(0);
            $table->decimal('de_minimis', 12, 2)->default(0);
            $table->decimal('other_earnings', 12, 2)->default(0);
            $table->decimal('gross_pay', 12, 2);

            // PH mandatory deductions
            $table->decimal('sss_ee', 12, 2)->default(0);     // employee share
            $table->decimal('sss_er', 12, 2)->default(0);     // employer share
            $table->decimal('sss_ec', 12, 2)->default(0);     // EC contribution
            $table->decimal('philhealth_ee', 12, 2)->default(0);
            $table->decimal('philhealth_er', 12, 2)->default(0);
            $table->decimal('pagibig_ee', 12, 2)->default(0);
            $table->decimal('pagibig_er', 12, 2)->default(0);
            $table->decimal('withholding_tax', 12, 2)->default(0);

            // Other deductions
            $table->decimal('sss_loan', 12, 2)->default(0);
            $table->decimal('pagibig_loan', 12, 2)->default(0);
            $table->decimal('other_deductions', 12, 2)->default(0);
            $table->decimal('total_deductions', 12, 2);
            $table->decimal('net_pay', 12, 2);

            $table->text('remarks')->nullable();
            $table->timestamps();

            $table->unique(['payroll_period_id', 'employee_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payroll_records');
        Schema::dropIfExists('payroll_periods');
    }
};
