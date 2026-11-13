<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProjectAdminController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status');
        $category = $request->query('category');
        $search = $request->query('search');

        $projects = Project::withTrashed()
            ->when($status, fn($q) => $q->where('status', $status))
            ->when($category, fn($q) => $q->where('category', $category))
            ->when($search, fn($q) => $q->where('title', 'like', "%{$search}%"))
            ->orderBy('display_order', 'asc')
            ->get();

        return response()->json(['success' => true, 'data' => $projects]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:200',
            'slug' => 'nullable|string|max:200|unique:projects,slug',
            'category' => 'required|in:completed,ongoing,upcoming',
            'location' => 'required|string|max:200',
            'area' => 'nullable|string|max:100',
            'completion_year' => 'nullable|string|max:50',
            'description' => 'nullable|string',
            'image_url' => 'required|string|max:500',
            'is_featured' => 'boolean',
            'status' => 'required|in:published,draft,archived',
            'display_order' => 'integer',
            'gallery' => 'nullable|array',
            'features' => 'nullable|array',
            'seo_title' => 'nullable|string|max:200',
            'seo_description' => 'nullable|string|max:500',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['title']);
        }

        $project = Project::create($validated);

        ActivityLog::log('created', 'Project', $project->id, "Created project '{$project->title}'");

        return response()->json([
            'success' => true,
            'message' => "Project '{$project->title}' created successfully.",
            'data' => $project,
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $project = Project::withTrashed()->findOrFail($id);
        return response()->json(['success' => true, 'data' => $project]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $project = Project::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:200',
            'slug' => 'sometimes|required|string|max:200|unique:projects,slug,' . $project->id,
            'category' => 'sometimes|required|in:completed,ongoing,upcoming',
            'location' => 'sometimes|required|string|max:200',
            'area' => 'nullable|string|max:100',
            'completion_year' => 'nullable|string|max:50',
            'description' => 'nullable|string',
            'image_url' => 'sometimes|required|string|max:500',
            'is_featured' => 'boolean',
            'status' => 'sometimes|required|in:published,draft,archived',
            'display_order' => 'integer',
            'gallery' => 'nullable|array',
            'features' => 'nullable|array',
            'seo_title' => 'nullable|string|max:200',
            'seo_description' => 'nullable|string|max:500',
        ]);

        $project->update($validated);

        ActivityLog::log('updated', 'Project', $project->id, "Updated project '{$project->title}'");

        return response()->json([
            'success' => true,
            'message' => "Project '{$project->title}' updated.",
            'data' => $project,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $project = Project::findOrFail($id);
        $title = $project->title;
        $project->delete();

        ActivityLog::log('deleted', 'Project', $id, "Deleted project '{$title}'");

        return response()->json([
            'success' => true,
            'message' => "Project '{$title}' removed.",
        ]);
    }
}
