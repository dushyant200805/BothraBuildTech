<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PagePreview extends Model
{
    use HasFactory;

    protected $fillable = [
        'token',
        'page_id',
        'expires_at',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
    ];

    public function page()
    {
        return $this->belongsTo(Page::class);
    }

    public function isValid(): bool
    {
        return $this->expires_at->isFuture();
    }
}
