<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('trending_banners', function (Blueprint $table) {
            $table->id();
            $table->string('badgeBn');
            $table->string('badgeEn');
            $table->string('seasonBn');
            $table->string('seasonEn');
            $table->string('titleBn');
            $table->string('titleEn');
            $table->string('subtitleBn');
            $table->string('subtitleEn');
            $table->string('href');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trending_banners');
    }
};
