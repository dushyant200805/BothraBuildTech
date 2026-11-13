<?php

namespace Tests\Feature;

use App\Models\Page;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CmsPageApiTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $viewer;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();

        $adminRole = Role::where('slug', 'super_admin')->first();
        $this->admin = User::factory()->create([
            'role_id' => $adminRole->id,
            'status' => 'active',
        ]);

        $viewerRole = Role::where('slug', 'viewer')->first();
        $this->viewer = User::factory()->create([
            'role_id' => $viewerRole->id,
            'status' => 'active',
        ]);
    }

    public function test_public_user_can_fetch_published_page()
    {
        $response = $this->getJson('/api/v1/public/pages/our-infrastructure');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.slug', 'our-infrastructure');
    }

    public function test_public_user_cannot_access_draft_page()
    {
        $draft = Page::create([
            'title' => 'Secret Upcoming Expansion',
            'slug' => 'secret-expansion',
            'full_path' => '/secret-expansion',
            'template_key' => 'standard',
            'status' => 'draft',
            'created_by' => $this->admin->id,
        ]);

        $response = $this->getJson('/api/v1/public/pages/secret-expansion');
        $response->assertStatus(404);
    }

    public function test_authorized_admin_can_create_cms_page_with_sections()
    {
        $payload = [
            'title' => 'New Regional HQ',
            'slug' => 'regional-hq',
            'template_key' => 'standard',
            'status' => 'draft',
            'sections' => [
                [
                    'section_type' => 'hero',
                    'section_data' => [
                        'heading' => 'New Corporate Headquarters',
                        'subheading' => 'Expansion',
                        'description' => 'Our new strategic office in Siliguri.',
                    ],
                    'display_order' => 1,
                    'is_enabled' => true,
                ],
            ],
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/pages', $payload);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.slug', 'regional-hq')
            ->assertJsonPath('data.status', 'draft');

        $this->assertDatabaseHas('pages', ['slug' => 'regional-hq']);
        $this->assertDatabaseHas('page_sections', ['section_type' => 'hero']);
        $this->assertDatabaseHas('page_revisions', ['slug' => 'regional-hq']);
    }

    public function test_viewer_role_cannot_create_page()
    {
        $payload = [
            'title' => 'Unauthorized Page',
            'template_key' => 'standard',
        ];

        $response = $this->actingAs($this->viewer, 'sanctum')
            ->postJson('/api/v1/admin/pages', $payload);

        $response->assertStatus(403);
    }

    public function test_admin_can_publish_and_unpublish_page()
    {
        $page = Page::create([
            'title' => 'Test Page',
            'slug' => 'test-page',
            'full_path' => '/test-page',
            'template_key' => 'standard',
            'status' => 'draft',
            'created_by' => $this->admin->id,
        ]);

        // Publish
        $pubResponse = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/pages/{$page->id}/publish");
        $pubResponse->assertStatus(200)
            ->assertJsonPath('data.status', 'published');

        // Verify accessible anonymously
        $anonResponse = $this->getJson('/api/v1/public/pages/test-page');
        $anonResponse->assertStatus(200);

        // Unpublish
        $unpubResponse = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/pages/{$page->id}/unpublish");
        $unpubResponse->assertStatus(200);

        // Verify now inaccessible
        $anonResponse2 = $this->getJson('/api/v1/public/pages/test-page');
        $anonResponse2->assertStatus(404);
    }

    public function test_admin_can_generate_and_use_preview_token()
    {
        $page = Page::create([
            'title' => 'Preview Draft Page',
            'slug' => 'preview-draft',
            'full_path' => '/preview-draft',
            'template_key' => 'standard',
            'status' => 'draft',
            'created_by' => $this->admin->id,
        ]);

        $prevResp = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/pages/{$page->id}/preview");

        $prevResp->assertStatus(200);
        $token = $prevResp->json('preview_token');

        $fetchDraft = $this->getJson("/api/v1/public/preview/{$token}");
        $fetchDraft->assertStatus(200)
            ->assertJsonPath('is_preview', true)
            ->assertJsonPath('data.title', 'Preview Draft Page');
    }
}
