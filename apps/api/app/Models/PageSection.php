<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PageSection extends Model
{
    use HasFactory;

    protected $fillable = [
        'page_id',
        'section_type',
        'section_data',
        'display_order',
        'is_enabled',
    ];

    protected $casts = [
        'section_data' => 'array',
        'is_enabled' => 'boolean',
        'display_order' => 'integer',
    ];

    public function page()
    {
        return $this->belongsTo(Page::class);
    }
}
