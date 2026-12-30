<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->enum('category', ['policy', 'report', 'template', 'compliance', 'media', 'other'])->default('other');
            $table->string('file_name');
            $table->string('file_path');
            $table->string('file_type', 20); // pdf, docx, xlsx, jpg, zip
            $table->unsignedBigInteger('file_size')->default(0); // bytes
            $table->foreignId('uploaded_by')->constrained('users');
            $table->foreignId('department_id')->nullable()->constrained()->nullOnDelete();
            $table->boolean('is_public')->default(false);
            $table->timestamps();
            $table->softDeletes();

            $table->index('category');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
