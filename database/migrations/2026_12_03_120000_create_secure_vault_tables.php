<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vault_entries', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->string('title', 160);
            $table->string('kind', 20)->index();
            $table->string('category', 80)->default('General')->index();
            $table->longText('payload');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('vault_attachments', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('vault_entry_id')->constrained()->cascadeOnDelete();
            $table->text('original_name');
            $table->string('path')->unique();
            $table->string('mime_type', 150);
            $table->unsignedBigInteger('size');
            $table->timestamps();
        });

        Schema::create('vault_grants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vault_entry_id')->constrained()->cascadeOnDelete();
            $table->string('role', 30)->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete();
            $table->boolean('can_view')->default(false);
            $table->boolean('can_reveal')->default(false);
            $table->boolean('can_download')->default(false);
            $table->timestamps();
            $table->unique(['vault_entry_id', 'role']);
            $table->unique(['vault_entry_id', 'user_id']);
            $table->index(['role', 'can_view']);
            $table->index(['user_id', 'can_view']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vault_grants');
        Schema::dropIfExists('vault_attachments');
        Schema::dropIfExists('vault_entries');
    }
};
