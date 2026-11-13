<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectPublicController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $category = $request->query('category');
        $featured = $request->query('featured');

        $projects = Project::published()
            ->when($category && $category !== 'all', fn($q) => $q->where('category', $category))
            ->when($featured, fn($q) => $q->where('is_featured', true))
            ->orderBy('display_order', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $projects,
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $project = Project::published()
            ->where('slug', $slug)
            ->first();

        if (!$project) {
            return response()->json([
                'success' => false,
                'message' => 'Project not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $project,
        ]);
    }
}
