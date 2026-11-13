<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NavigationMenu extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'menu_key',
        'description',
        'is_published',
    ];

    protected $casts = [
        'is_published' => 'boolean',
    ];

    public function items()
    {
        return $this->hasMany(NavigationItem::class, 'menu_id')
            ->whereNull('parent_id')
            ->orderBy('display_order', 'asc')
            ->with(['children', 'page']);
    }

    public function allItems()
    {
        return $this->hasMany(NavigationItem::class, 'menu_id')->orderBy('display_order', 'asc');
    }
}
