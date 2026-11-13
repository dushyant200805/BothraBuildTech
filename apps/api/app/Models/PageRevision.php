<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PageRevision extends Model
{
    use HasFactory;

    protected $fillable = [
        'page_id',
        'revision_number',
        'title',
        'slug',
        'snapshot',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'snapshot' => 'array',
        'revision_number' => 'integer',
    ];

    public function page()
    {
        return $this->belongsTo(Page::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
