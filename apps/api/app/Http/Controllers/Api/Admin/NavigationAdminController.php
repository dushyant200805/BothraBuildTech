<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\NavigationItem;
use App\Models\NavigationMenu;
use App\Services\NavigationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class NavigationAdminController extends Controller
{
    public function __construct(
        protected NavigationService $navigationService
    ) {}

    public function index(): JsonResponse
    {
        $menus = NavigationMenu::withCount('allItems')->get();
        return response()->json(['success' => true, 'data' => $menus]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'menu_key' => 'nullable|string|max:50|unique:navigation_menus,menu_key',
            'description' => 'nullable|string|max:255',
            'is_published' => 'boolean',
        ]);

        $key = !empty($validated['menu_key']) ? Str::slug($validated['menu_key']) : Str::slug($validated['name']);

        $menu = NavigationMenu::create([
            'name' => $validated['name'],
            'menu_key' => $key,
            'description' => $validated['description'] ?? null,
            'is_published' => $validated['is_published'] ?? true,
        ]);

        ActivityLog::log('created', 'NavigationMenu', $menu->id, "Created navigation menu '{$menu->name}'");

        return response()->json([
            'success' => true,
            'message' => "Navigation menu '{$menu->name}' created successfully.",
            'data' => $menu,
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $menu = NavigationMenu::with('items')->findOrFail($id);
        return response()->json(['success' => true, 'data' => $menu]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $menu = NavigationMenu::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'menu_key' => 'required|string|max:50|unique:navigation_menus,menu_key,' . $menu->id,
            'description' => 'nullable|string|max:255',
            'is_published' => 'boolean',
        ]);

        $menu->update($validated);

        ActivityLog::log('updated', 'NavigationMenu', $menu->id, "Updated navigation menu details '{$menu->name}'");

        return response()->json([
            'success' => true,
            'message' => "Navigation menu '{$menu->name}' updated.",
            'data' => $menu,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $menu = NavigationMenu::findOrFail($id);
        $name = $menu->name;
        $menu->delete();

        ActivityLog::log('deleted', 'NavigationMenu', $id, "Deleted navigation menu '{$name}'");

        return response()->json([
            'success' => true,
            'message' => "Navigation menu '{$name}' deleted.",
        ]);
    }

    public function getItems(int $id): JsonResponse
    {
        $menu = NavigationMenu::findOrFail($id);

        $items = NavigationItem::where('menu_id', $menu->id)
            ->whereNull('parent_id')
            ->orderBy('display_order', 'asc')
            ->with(['children' => function ($q) {
                $q->orderBy('display_order', 'asc')->with('page:id,title,full_path');
            }, 'page:id,title,full_path'])
            ->get();

        return response()->json([
            'success' => true,
            'menu' => $menu,
            'items' => $items,
        ]);
    }

    public function updateItems(Request $request, int $id): JsonResponse
    {
        $menu = NavigationMenu::findOrFail($id);

        $validated = $request->validate([
            'items' => 'required|array',
        ]);

        $this->navigationService->syncMenuItems($menu, $validated['items']);

        return response()->json([
            'success' => true,
            'message' => "Navigation items for '{$menu->name}' saved successfully.",
        ]);
    }
}
