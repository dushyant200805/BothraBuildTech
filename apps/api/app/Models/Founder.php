<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Founder extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'designation',
        'biography',
        'image_url',
        'display_order',
        'social_links',
        'is_published',
    ];

    protected $casts = [
        'social_links' => 'array',
        'is_published' => 'boolean',
        'display_order' => 'integer',
    ];

    public function scopePublished($query)
    {
        return $query->where('is_published', true);
    }
}
