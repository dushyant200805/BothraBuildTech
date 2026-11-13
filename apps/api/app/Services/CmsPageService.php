<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\NavigationItem;
use App\Models\Page;
use App\Models\PagePreview;
use App\Models\PageRedirect;
use App\Models\PageRevision;
use App\Models\PageSection;
use App\Models\User;
use Illuminate\Support\Str;
use InvalidArgumentException;

class CmsPageService
{
    public const RESERVED_ROUTES = [
        'admin',
        'api',
        'login',
        'logout',
        'projects',
        'founders',
        'businesses',
        'contact',
        'about-us',
        'legal',
        'dashboard',
        'storage',
        'assets',
        'media',
        'sitemap.xml',
        'robots.txt',
    ];

    public function __construct(
        protected SectionValidationService $sectionValidator
    ) {}

    public function createPage(array $data, User $author): Page
    {
        $slug = $this->generateUniqueSlug($data['slug'] ?? $data['title'], null, $data['parent_id'] ?? null);
        $fullPath = Page::buildFullPath($slug, $data['parent_id'] ?? null);

        $page = Page::create([
            'title' => $data['title'],
            'slug' => $slug,
            'full_path' => $fullPath,
            'excerpt' => $data['excerpt'] ?? null,
            'template_key' => $data['template_key'] ?? 'standard',
            'featured_image' => $data['featured_image'] ?? null,
            'status' => $data['status'] ?? 'draft',
            'is_indexable' => $data['is_indexable'] ?? true,
            'seo_title' => $data['seo_title'] ?? $data['title'],
            'seo_description' => $data['seo_description'] ?? ($data['excerpt'] ?? null),
            'og_image' => $data['og_image'] ?? ($data['featured_image'] ?? null),
            'canonical_url' => $data['canonical_url'] ?? null,
            'navigation_label' => $data['navigation_label'] ?? $data['title'],
            'show_in_navigation' => $data['show_in_navigation'] ?? false,
            'navigation_menu_id' => $data['navigation_menu_id'] ?? null,
            'navigation_order' => $data['navigation_order'] ?? 0,
            'parent_id' => $data['parent_id'] ?? null,
            'display_order' => $data['display_order'] ?? 0,
            'is_system' => false,
            'published_at' => ($data['status'] ?? '') === 'published' ? now() : null,
            'created_by' => $author->id,
            'updated_by' => $author->id,
        ]);

        if (!empty($data['sections']) && is_array($data['sections'])) {
            $this->syncSections($page, $data['sections']);
        }

        // Add to navigation menu if requested
        if (!empty($data['show_in_navigation']) && !empty($data['navigation_menu_id'])) {
            NavigationItem::create([
                'menu_id' => $data['navigation_menu_id'],
                'label' => $data['navigation_label'] ?? $page->title,
                'destination_type' => 'cms_page',
                'page_id' => $page->id,
                'url' => $page->full_path,
                'display_order' => $data['navigation_order'] ?? 0,
                'is_visible' => true,
            ]);
        }

        // Create initial revision
        $this->createRevision($page, $author, 'Initial page creation');

        ActivityLog::log('created', 'Page', $page->id, "Created page '{$page->title}' ({$page->full_path})");

        return $page->fresh(['sections', 'parent', 'creator']);
    }

    public function updatePage(Page $page, array $data, User $updater): Page
    {
        $oldSlug = $page->slug;
        $oldFullPath = $page->full_path;

        $newSlug = isset($data['slug']) 
            ? $this->generateUniqueSlug($data['slug'], $page->id, $data['parent_id'] ?? $page->parent_id) 
            : $page->slug;

        $parentId = array_key_exists('parent_id', $data) ? $data['parent_id'] : $page->parent_id;
        $newFullPath = Page::buildFullPath($newSlug, $parentId);

        // If path changed, record redirect to preserve SEO traffic
        if ($oldFullPath !== $newFullPath && $page->isPublished()) {
            PageRedirect::updateOrCreate(
                ['source_path' => $oldFullPath],
                [
                    'destination_path' => $newFullPath,
                    'status_code' => 301,
                    'is_active' => true,
                    'created_by' => $updater->id,
                ]
            );

            // Also update associated navigation items
            NavigationItem::where('page_id', $page->id)->update(['url' => $newFullPath]);
        }

        $page->update([
            'title' => $data['title'] ?? $page->title,
            'slug' => $newSlug,
            'full_path' => $newFullPath,
            'excerpt' => $data['excerpt'] ?? $page->excerpt,
            'template_key' => $data['template_key'] ?? $page->template_key,
            'featured_image' => $data['featured_image'] ?? $page->featured_image,
            'is_indexable' => $data['is_indexable'] ?? $page->is_indexable,
            'seo_title' => $data['seo_title'] ?? $page->seo_title,
            'seo_description' => $data['seo_description'] ?? $page->seo_description,
            'og_image' => $data['og_image'] ?? $page->og_image,
            'canonical_url' => $data['canonical_url'] ?? $page->canonical_url,
            'navigation_label' => $data['navigation_label'] ?? $page->navigation_label,
            'show_in_navigation' => $data['show_in_navigation'] ?? $page->show_in_navigation,
            'navigation_menu_id' => $data['navigation_menu_id'] ?? $page->navigation_menu_id,
            'navigation_order' => $data['navigation_order'] ?? $page->navigation_order,
            'parent_id' => $parentId,
            'display_order' => $data['display_order'] ?? $page->display_order,
            'updated_by' => $updater->id,
        ]);

        if (array_key_exists('sections', $data) && is_array($data['sections'])) {
            $this->syncSections($page, $data['sections']);
        }

        // Create revision snapshot
        $this->createRevision($page, $updater, $data['revision_notes'] ?? 'Updated content and configuration');

        ActivityLog::log('updated', 'Page', $page->id, "Updated page '{$page->title}' ({$page->full_path})");

        return $page->fresh(['sections', 'parent', 'creator', 'updater']);
    }

    public function publishPage(Page $page, User $actor): Page
    {
        $page->update([
            'status' => 'published',
            'published_at' => $page->published_at ?? now(),
            'updated_by' => $actor->id,
        ]);

        // Re-enable navigation item visibility if linked
        NavigationItem::where('page_id', $page->id)->update(['is_visible' => true]);

        ActivityLog::log('published', 'Page', $page->id, "Published page '{$page->title}'");

        return $page;
    }

    public function unpublishPage(Page $page, User $actor): Page
    {
        $page->update([
            'status' => 'draft',
            'updated_by' => $actor->id,
        ]);

        // Hide from public navigation
        NavigationItem::where('page_id', $page->id)->update(['is_visible' => false]);

        ActivityLog::log('unpublished', 'Page', $page->id, "Unpublished page '{$page->title}'");

        return $page;
    }

    public function archivePage(Page $page, User $actor): Page
    {
        $page->update([
            'status' => 'archived',
            'updated_by' => $actor->id,
        ]);

        // Hide from public navigation
        NavigationItem::where('page_id', $page->id)->update(['is_visible' => false]);

        ActivityLog::log('archived', 'Page', $page->id, "Archived page '{$page->title}'");

        return $page;
    }

    public function deletePage(Page $page, User $actor, bool $force = false): array
    {
        if ($page->is_system) {
            throw new InvalidArgumentException("Protected system page cannot be deleted.");
        }

        $navReferences = NavigationItem::where('page_id', $page->id)->count();
        $childPages = Page::where('parent_id', $page->id)->count();

        if (($navReferences > 0 || $childPages > 0) && !$force) {
            return [
                'success' => false,
                'has_dependencies' => true,
                'navigation_references' => $navReferences,
                'child_pages' => $childPages,
                'message' => "Page has {$navReferences} navigation links and {$childPages} child pages. Confirm force delete to proceed.",
            ];
        }

        // Clean navigation references safely
        NavigationItem::where('page_id', $page->id)->delete();

        // Nullify child page parent IDs so they don't break
        Page::where('parent_id', $page->id)->update(['parent_id' => null]);

        $pageTitle = $page->title;
        $pageId = $page->id;

        $page->delete();

        ActivityLog::log('deleted', 'Page', $pageId, "Deleted page '{$pageTitle}'");

        return [
            'success' => true,
            'message' => "Page '{$pageTitle}' successfully removed.",
        ];
    }

    public function restorePage(int $id, User $actor): Page
    {
        $page = Page::withTrashed()->findOrFail($id);
        $page->restore();

        $page->update([
            'status' => 'draft', // Restore as draft for safety
            'updated_by' => $actor->id,
        ]);

        ActivityLog::log('restored', 'Page', $page->id, "Restored soft-deleted page '{$page->title}' as draft");

        return $page;
    }

    public function duplicatePage(Page $page, User $actor): Page
    {
        $page->load('sections');

        $duplicateTitle = $page->title . ' (Copy)';
        $duplicateSlug = $this->generateUniqueSlug($page->slug . '-copy', null, $page->parent_id);
        $fullPath = Page::buildFullPath($duplicateSlug, $page->parent_id);

        $duplicate = Page::create([
            'title' => $duplicateTitle,
            'slug' => $duplicateSlug,
            'full_path' => $fullPath,
            'excerpt' => $page->excerpt,
            'template_key' => $page->template_key,
            'featured_image' => $page->featured_image,
            'status' => 'draft', // Duplicates always start as draft
            'is_indexable' => $page->is_indexable,
            'seo_title' => $duplicateTitle,
            'seo_description' => $page->seo_description,
            'og_image' => $page->og_image,
            'canonical_url' => null,
            'navigation_label' => $duplicateTitle,
            'show_in_navigation' => false,
            'navigation_menu_id' => null,
            'navigation_order' => 0,
            'parent_id' => $page->parent_id,
            'display_order' => $page->display_order + 1,
            'is_system' => false,
            'published_at' => null,
            'created_by' => $actor->id,
            'updated_by' => $actor->id,
        ]);

        foreach ($page->sections as $sec) {
            PageSection::create([
                'page_id' => $duplicate->id,
                'section_type' => $sec->section_type,
                'section_data' => $sec->section_data,
                'display_order' => $sec->display_order,
                'is_enabled' => $sec->is_enabled,
            ]);
        }

        $this->createRevision($duplicate, $actor, "Duplicated from page '{$page->title}' (ID: {$page->id})");

        ActivityLog::log('duplicated', 'Page', $duplicate->id, "Duplicated page '{$page->title}' as '{$duplicate->title}'");

        return $duplicate->fresh(['sections']);
    }

    public function createDraftPreview(Page $page): PagePreview
    {
        // Clean expired previews for this page
        PagePreview::where('page_id', $page->id)->delete();

        $token = Str::random(48);
        return PagePreview::create([
            'page_id' => $page->id,
            'token' => $token,
            'expires_at' => now()->addHours(2), // 2 hour valid preview window
        ]);
    }

    public function restoreRevision(Page $page, int $revisionId, User $actor): Page
    {
        $revision = PageRevision::where('page_id', $page->id)->findOrFail($revisionId);
        $snapshot = $revision->snapshot;

        $page->update([
            'title' => $snapshot['title'] ?? $page->title,
            'excerpt' => $snapshot['excerpt'] ?? $page->excerpt,
            'template_key' => $snapshot['template_key'] ?? $page->template_key,
            'featured_image' => $snapshot['featured_image'] ?? $page->featured_image,
            'seo_title' => $snapshot['seo_title'] ?? $page->seo_title,
            'seo_description' => $snapshot['seo_description'] ?? $page->seo_description,
            'og_image' => $snapshot['og_image'] ?? $page->og_image,
            'updated_by' => $actor->id,
        ]);

        if (!empty($snapshot['sections']) && is_array($snapshot['sections'])) {
            $this->syncSections($page, $snapshot['sections']);
        }

        $this->createRevision($page, $actor, "Restored to revision #{$revision->revision_number}");

        ActivityLog::log('revision_restored', 'Page', $page->id, "Restored revision #{$revision->revision_number} on page '{$page->title}'");

        return $page->fresh(['sections']);
    }

    public function syncSections(Page $page, array $rawSections): void
    {
        $cleanSections = $this->sectionValidator->validateAndSanitize($rawSections);

        $page->sections()->delete();

        foreach ($cleanSections as $sec) {
            PageSection::create([
                'page_id' => $page->id,
                'section_type' => $sec['section_type'],
                'section_data' => $sec['section_data'],
                'display_order' => $sec['display_order'],
                'is_enabled' => $sec['is_enabled'],
            ]);
        }
    }

    public function createRevision(Page $page, User $author, string $notes = ''): PageRevision
    {
        $page->load('sections');

        $latestRev = PageRevision::where('page_id', $page->id)->max('revision_number') ?? 0;

        $snapshot = [
            'id' => $page->id,
            'title' => $page->title,
            'slug' => $page->slug,
            'full_path' => $page->full_path,
            'excerpt' => $page->excerpt,
            'template_key' => $page->template_key,
            'featured_image' => $page->featured_image,
            'status' => $page->status,
            'is_indexable' => $page->is_indexable,
            'seo_title' => $page->seo_title,
            'seo_description' => $page->seo_description,
            'og_image' => $page->og_image,
            'canonical_url' => $page->canonical_url,
            'sections' => $page->sections->map(fn($s) => [
                'section_type' => $s->section_type,
                'section_data' => $s->section_data,
                'display_order' => $s->display_order,
                'is_enabled' => $s->is_enabled,
            ])->toArray(),
        ];

        return PageRevision::create([
            'page_id' => $page->id,
            'revision_number' => $latestRev + 1,
            'title' => $page->title,
            'slug' => $page->slug,
            'snapshot' => $snapshot,
            'notes' => $notes,
            'created_by' => $author->id,
        ]);
    }

    public function generateUniqueSlug(string $titleOrSlug, ?int $ignorePageId = null, ?int $parentId = null): string
    {
        $baseSlug = Str::slug($titleOrSlug);
        if (empty($baseSlug)) {
            $baseSlug = 'page';
        }

        // Prevent colliding with reserved system routes
        if (in_array(strtolower($baseSlug), self::RESERVED_ROUTES, true)) {
            $baseSlug .= '-page';
        }

        $slug = $baseSlug;
        $counter = 1;

        while ($this->slugExists($slug, $ignorePageId, $parentId)) {
            $counter++;
            $slug = "{$baseSlug}-{$counter}";
        }

        return $slug;
    }

    protected function slugExists(string $slug, ?int $ignorePageId = null, ?int $parentId = null): bool
    {
        $path = Page::buildFullPath($slug, $parentId);

        return Page::withTrashed()
            ->where('full_path', $path)
            ->when($ignorePageId, fn($q) => $q->where('id', '!=', $ignorePageId))
            ->exists();
    }
}
