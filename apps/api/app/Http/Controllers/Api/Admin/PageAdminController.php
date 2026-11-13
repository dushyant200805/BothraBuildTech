<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\NavigationItem;
use App\Models\Page;
use App\Models\PageRevision;
use App\Services\CmsPageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PageAdminController extends Controller
{
    public function __construct(
        protected CmsPageService $cmsPageService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status');
        $template = $request->query('template');
        $navVisibility = $request->query('navigation_visibility');
        $search = $request->query('search');
        $perPage = (int) $request->query('per_page', 15);

        $query = Page::withTrashed()
            ->with(['creator:id,name', 'updater:id,name'])
            ->withCount(['sections'])
            ->when($status, function ($q) use ($status) {
                if ($status === 'deleted') {
                    $q->onlyTrashed();
                } else {
                    $q->whereNull('deleted_at')->where('status', $status);
                }
            }, function ($q) {
                $q->whereNull('deleted_at');
            })
            ->when($template, fn($q) => $q->where('template_key', $template))
            ->when($navVisibility !== null, fn($q) => $q->where('show_in_navigation', filter_var($navVisibility, FILTER_VALIDATE_BOOLEAN)))
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('title', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%")
                        ->orWhere('full_path', 'like', "%{$search}%");
                });
            })
            ->orderBy('display_order', 'asc')
            ->orderBy('updated_at', 'desc');

        $pages = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $pages->items(),
            'pagination' => [
                'total' => $pages->total(),
                'per_page' => $pages->perPage(),
                'current_page' => $pages->currentPage(),
                'last_page' => $pages->lastPage(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:200',
            'slug' => 'nullable|string|max:200',
            'excerpt' => 'nullable|string|max:1000',
            'template_key' => 'required|string|max:50',
            'featured_image' => 'nullable|string|max:500',
            'status' => 'nullable|in:draft,published,archived',
            'is_indexable' => 'boolean',
            'seo_title' => 'nullable|string|max:200',
            'seo_description' => 'nullable|string|max:500',
            'og_image' => 'nullable|string|max:500',
            'canonical_url' => 'nullable|string|max:500',
            'navigation_label' => 'nullable|string|max:100',
            'show_in_navigation' => 'boolean',
            'navigation_menu_id' => 'nullable|integer',
            'navigation_order' => 'integer',
            'parent_id' => 'nullable|integer|exists:pages,id',
            'display_order' => 'integer',
            'sections' => 'nullable|array',
        ]);

        $page = $this->cmsPageService->createPage($validated, $request->user());

        return response()->json([
            'success' => true,
            'message' => "Page '{$page->title}' created successfully.",
            'data' => $page,
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $page = Page::withTrashed()
            ->with(['sections', 'revisions.creator:id,name', 'parent', 'creator:id,name', 'updater:id,name'])
            ->findOrFail($id);

        $dependencies = [
            'navigation_references' => NavigationItem::where('page_id', $page->id)->count(),
            'child_pages' => Page::where('parent_id', $page->id)->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $page,
            'dependencies' => $dependencies,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $page = Page::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:200',
            'slug' => 'sometimes|nullable|string|max:200',
            'excerpt' => 'nullable|string|max:1000',
            'template_key' => 'sometimes|required|string|max:50',
            'featured_image' => 'nullable|string|max:500',
            'is_indexable' => 'boolean',
            'seo_title' => 'nullable|string|max:200',
            'seo_description' => 'nullable|string|max:500',
            'og_image' => 'nullable|string|max:500',
            'canonical_url' => 'nullable|string|max:500',
            'navigation_label' => 'nullable|string|max:100',
            'show_in_navigation' => 'boolean',
            'navigation_menu_id' => 'nullable|integer',
            'navigation_order' => 'integer',
            'parent_id' => 'nullable|integer|exists:pages,id',
            'display_order' => 'integer',
            'sections' => 'nullable|array',
            'revision_notes' => 'nullable|string|max:255',
        ]);

        $updatedPage = $this->cmsPageService->updatePage($page, $validated, $request->user());

        return response()->json([
            'success' => true,
            'message' => "Page '{$updatedPage->title}' updated successfully.",
            'data' => $updatedPage,
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $page = Page::findOrFail($id);
        $force = filter_var($request->query('force', false), FILTER_VALIDATE_BOOLEAN);

        $result = $this->cmsPageService->deletePage($page, $request->user(), $force);

        if (!$result['success']) {
            return response()->json($result, 422);
        }

        return response()->json($result);
    }

    public function publish(Request $request, int $id): JsonResponse
    {
        $page = Page::findOrFail($id);
        $this->cmsPageService->publishPage($page, $request->user());

        return response()->json([
            'success' => true,
            'message' => "Page '{$page->title}' published. It is now live on the public website.",
            'data' => $page->fresh(),
        ]);
    }

    public function unpublish(Request $request, int $id): JsonResponse
    {
        $page = Page::findOrFail($id);
        $this->cmsPageService->unpublishPage($page, $request->user());

        return response()->json([
            'success' => true,
            'message' => "Page '{$page->title}' unpublished. Anonymous visitors can no longer access it.",
            'data' => $page->fresh(),
        ]);
    }

    public function archive(Request $request, int $id): JsonResponse
    {
        $page = Page::findOrFail($id);
        $this->cmsPageService->archivePage($page, $request->user());

        return response()->json([
            'success' => true,
            'message' => "Page '{$page->title}' archived.",
            'data' => $page->fresh(),
        ]);
    }

    public function restore(Request $request, int $id): JsonResponse
    {
        $page = $this->cmsPageService->restorePage($id, $request->user());

        return response()->json([
            'success' => true,
            'message' => "Page '{$page->title}' restored as draft.",
            'data' => $page,
        ]);
    }

    public function duplicate(Request $request, int $id): JsonResponse
    {
        $page = Page::findOrFail($id);
        $duplicate = $this->cmsPageService->duplicatePage($page, $request->user());

        return response()->json([
            'success' => true,
            'message' => "Page duplicated successfully as '{$duplicate->title}'.",
            'data' => $duplicate,
        ], 201);
    }

    public function revisions(int $id): JsonResponse
    {
        $page = Page::findOrFail($id);
        $revisions = PageRevision::where('page_id', $page->id)
            ->with('creator:id,name,email')
            ->orderBy('revision_number', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $revisions,
        ]);
    }

    public function restoreRevision(Request $request, int $id): JsonResponse
    {
        $request->validate(['revision_id' => 'required|integer']);

        $page = Page::findOrFail($id);
        $restored = $this->cmsPageService->restoreRevision($page, (int)$request->revision_id, $request->user());

        return response()->json([
            'success' => true,
            'message' => "Page restored to revision #{$request->revision_id}.",
            'data' => $restored,
        ]);
    }

    public function preview(int $id): JsonResponse
    {
        $page = Page::findOrFail($id);
        $preview = $this->cmsPageService->createDraftPreview($page);

        return response()->json([
            'success' => true,
            'preview_token' => $preview->token,
            'preview_url' => "/preview?token={$preview->token}",
            'expires_at' => $preview->expires_at->toIso8601String(),
        ]);
    }
}
