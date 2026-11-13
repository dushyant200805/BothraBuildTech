<?php

namespace Tests\Security;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();

        $adminRole = Role::where('slug', 'super_admin')->first();
        $this->admin = User::factory()->create([
            'role_id' => $adminRole->id,
            'status' => 'active',
        ]);
    }

    public function test_unauthenticated_request_to_admin_is_blocked()
    {
        $response = $this->getJson('/api/v1/admin/pages');
        $response->assertStatus(401);
    }

    public function test_script_injection_in_section_is_sanitized()
    {
        $payload = [
            'title' => 'Injected Page',
            'slug' => 'injected-page',
            'template_key' => 'standard',
            'sections' => [
                [
                    'section_type' => 'rich_text',
                    'section_data' => [
                        'content' => '<script>alert("XSS")</script><p>Clean content</p>',
                        'buttonUrl' => 'javascript:evil()',
                    ],
                ],
            ],
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/pages', $payload);

        $response->assertStatus(201);
        $savedSection = $response->json('data.sections.0.section_data');

        $this->assertStringNotContainsString('<script>', $savedSection['content']);
        $this->assertStringNotContainsString('javascript:', $savedSection['buttonUrl']);
    }

    public function test_reserved_routes_cannot_be_overridden_by_slug()
    {
        $payload = [
            'title' => 'Admin Hijack',
            'slug' => 'admin',
            'template_key' => 'standard',
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/pages', $payload);

        $response->assertStatus(201);
        $this->assertNotEquals('admin', $response->json('data.slug'));
        $this->assertEquals('admin-page', $response->json('data.slug'));
    }

    public function test_sql_injection_attempt_in_search_is_safe()
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson("/api/v1/admin/pages?search=' OR 1=1 --");

        $response->assertStatus(200);
    }
}
