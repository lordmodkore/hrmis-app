<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->string('employee_no', 20)->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('department_id')->constrained();
            $table->foreignId('position_id')->constrained();

            // Personal info
            $table->string('first_name');
            $table->string('middle_name')->nullable();
            $table->string('last_name');
            $table->string('suffix', 10)->nullable(); // Jr, Sr, III
            $table->enum('gender', ['male', 'female', 'other'])->nullable();
            $table->date('birth_date')->nullable();
            $table->enum('civil_status', ['single', 'married', 'widowed', 'separated', 'divorced'])->nullable();
            $table->string('nationality', 50)->default('Filipino');
            $table->text('address')->nullable();
            $table->string('city')->nullable();
            $table->string('province')->nullable();
            $table->string('zip_code', 10)->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('email')->nullable();

            // PH government IDs
            $table->string('sss_no', 20)->nullable();
            $table->string('philhealth_no', 20)->nullable();
            $table->string('pagibig_no', 20)->nullable();
            $table->string('tin', 20)->nullable();

            // Employment
            $table->date('date_hired');
            $table->date('date_regularized')->nullable();
            $table->date('date_separated')->nullable();
            $table->enum('employment_status', ['probation', 'regular', 'contractual', 'project_based'])->default('probation');
            $table->enum('status', ['active', 'on_leave', 'suspended', 'separated'])->default('active');
            $table->decimal('basic_salary', 12, 2);

            // Emergency contact
            $table->string('emergency_contact_name')->nullable();
            $table->string('emergency_contact_phone', 20)->nullable();
            $table->string('emergency_contact_relationship', 50)->nullable();

            $table->string('avatar_url')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'department_id']);
            $table->index('date_hired');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};
