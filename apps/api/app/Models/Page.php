<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Page extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'slug',
        'full_path',
        'excerpt',
        'template_key',
        'featured_image',
        'status',
        'is_indexable',
        'seo_title',
        'seo_description',
        'og_image',
        'canonical_url',
        'navigation_label',
        'show_in_navigation',
        'navigation_menu_id',
        'navigation_order',
        'parent_id',
        'display_order',
        'is_system',
        'published_at',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'is_indexable' => 'boolean',
        'show_in_navigation' => 'boolean',
        'is_system' => 'boolean',
        'published_at' => 'datetime',
        'display_order' => 'integer',
        'navigation_order' => 'integer',
    ];

    public function sections()
    {
        return $this->hasMany(PageSection::class)->orderBy('display_order', 'asc');
    }

    public function activeSections()
    {
        return $this->hasMany(PageSection::class)->where('is_enabled', true)->orderBy('display_order', 'asc');
    }

    public function revisions()
    {
        return $this->hasMany(PageRevision::class)->orderBy('revision_number', 'desc');
    }

    public function parent()
    {
        return $this->belongsTo(Page::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(Page::class, 'parent_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function previews()
    {
        return $this->hasMany(PagePreview::class);
    }

    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }

    public function isPublished(): bool
    {
        return $this->status === 'published';
    }

    public static function buildFullPath(string $slug, ?int $parentId = null): string
    {
        $cleanSlug = trim($slug, '/');
        if (!$parentId) {
            return '/' . $cleanSlug;
        }

        $parent = static::find($parentId);
        if (!$parent) {
            return '/' . $cleanSlug;
        }

        return rtrim($parent->full_path, '/') . '/' . $cleanSlug;
    }
}
