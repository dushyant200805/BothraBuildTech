<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\NavigationItem;
use App\Models\NavigationMenu;
use App\Models\Page;
use InvalidArgumentException;

class NavigationService
{
    public function getPublicMenu(string $menuKey): ?array
    {
        $menu = NavigationMenu::where('menu_key', $menuKey)
            ->where('is_published', true)
            ->first();

        if (!$menu) {
            return null;
        }

        $items = NavigationItem::where('menu_id', $menu->id)
            ->whereNull('parent_id')
            ->where('is_visible', true)
            ->orderBy('display_order', 'asc')
            ->with(['children' => function ($q) {
                $q->where('is_visible', true)
                  ->orderBy('display_order', 'asc')
                  ->with('page');
            }, 'page'])
            ->get();

        return [
            'id' => $menu->id,
            'name' => $menu->name,
            'menu_key' => $menu->menu_key,
            'items' => $this->filterAndFormatItems($items),
        ];
    }

    protected function filterAndFormatItems($items): array
    {
        $result = [];

        foreach ($items as $item) {
            // If item links to a CMS page, verify that the page exists and is published
            if ($item->destination_type === 'cms_page') {
                if (!$item->page || !$item->page->isPublished()) {
                    continue; // Skip unpublished or missing pages from public view
                }
                $destinationUrl = $item->page->full_path;
            } else {
                $destinationUrl = $item->url ?? '/';
            }

            $children = [];
            if ($item->relationLoaded('children') && $item->children->isNotEmpty()) {
                $children = $this->filterAndFormatItems($item->children);
            }

            $result[] = [
                'id' => $item->id,
                'label' => $item->label,
                'destination_type' => $item->destination_type,
                'url' => $destinationUrl,
                'target' => $item->target ?? '_self',
                'children' => $children,
            ];
        }

        return $result;
    }

    public function syncMenuItems(NavigationMenu $menu, array $itemsTree): void
    {
        // Delete existing items and rebuild cleanly to prevent orphan or circular references
        $menu->allItems()->delete();

        $this->saveItemsRecursive($menu->id, null, $itemsTree);

        ActivityLog::log('updated', 'NavigationMenu', $menu->id, "Updated navigation menu '{$menu->name}' items");
    }

    protected function saveItemsRecursive(int $menuId, ?int $parentId, array $items): void
    {
        foreach ($items as $index => $itemData) {
            // Validate URL to prevent unsafe javascript: schemes
            $url = $itemData['url'] ?? '';
            if (preg_match('/^\s*(javascript|vbscript|data):/i', (string)$url)) {
                $url = '#';
            }

            $createdItem = NavigationItem::create([
                'menu_id' => $menuId,
                'parent_id' => $parentId,
                'label' => $itemData['label'] ?? 'Link',
                'destination_type' => $itemData['destination_type'] ?? 'cms_page',
                'page_id' => $itemData['page_id'] ?? null,
                'url' => $url,
                'target' => $itemData['target'] ?? '_self',
                'display_order' => (int) ($itemData['display_order'] ?? ($index + 1)),
                'is_visible' => (bool) ($itemData['is_visible'] ?? true),
            ]);

            if (!empty($itemData['children']) && is_array($itemData['children'])) {
                $this->saveItemsRecursive($menuId, $createdItem->id, $itemData['children']);
            }
        }
    }
}
