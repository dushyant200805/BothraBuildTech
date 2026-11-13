<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Services\NavigationService;
use Illuminate\Http\JsonResponse;

class NavigationPublicController extends Controller
{
    public function __construct(
        protected NavigationService $navigationService
    ) {}

    public function show(string $menuKey): JsonResponse
    {
        $menu = $this->navigationService->getPublicMenu($menuKey);

        if (!$menu) {
            return response()->json([
                'success' => false,
                'message' => "Menu '{$menuKey}' not found or not published.",
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $menu,
        ]);
    }
}
