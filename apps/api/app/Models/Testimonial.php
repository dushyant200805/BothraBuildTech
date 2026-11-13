<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    use HasFactory;

    protected $fillable = [
        'author_name',
        'role',
        'content',
        'rating',
        'avatar_url',
        'project_tag',
        'display_order',
        'is_published',
    ];

    protected $casts = [
        'rating' => 'integer',
        'display_order' => 'integer',
        'is_published' => 'boolean',
    ];

    public function scopePublished($query)
    {
        return $query->where('is_published', true);
    }
}
