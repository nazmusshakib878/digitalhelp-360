<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TrendingBanner extends Model
{
    protected $fillable = [
        'badgeBn',
        'badgeEn',
        'seasonBn',
        'seasonEn',
        'titleBn',
        'titleEn',
        'subtitleBn',
        'subtitleEn',
        'href',
    ];
}
