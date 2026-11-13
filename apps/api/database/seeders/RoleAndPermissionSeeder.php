<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            ['name' => 'View Pages', 'slug' => 'pages.view', 'category' => 'pages'],
            ['name' => 'Create Pages', 'slug' => 'pages.create', 'category' => 'pages'],
            ['name' => 'Edit Pages', 'slug' => 'pages.edit', 'category' => 'pages'],
            ['name' => 'Publish Pages', 'slug' => 'pages.publish', 'category' => 'pages'],
            ['name' => 'Archive Pages', 'slug' => 'pages.archive', 'category' => 'pages'],
            ['name' => 'Delete Pages', 'slug' => 'pages.delete', 'category' => 'pages'],
            ['name' => 'Manage Navigation', 'slug' => 'navigation.manage', 'category' => 'navigation'],
            ['name' => 'Manage Projects', 'slug' => 'projects.manage', 'category' => 'content'],
            ['name' => 'Manage Companies', 'slug' => 'companies.manage', 'category' => 'content'],
            ['name' => 'Manage Founders', 'slug' => 'founders.manage', 'category' => 'content'],
            ['name' => 'Manage Businesses', 'slug' => 'businesses.manage', 'category' => 'content'],
            ['name' => 'Manage Testimonials', 'slug' => 'testimonials.manage', 'category' => 'content'],
            ['name' => 'Manage FAQs', 'slug' => 'faqs.manage', 'category' => 'content'],
            ['name' => 'Manage Inquiries', 'slug' => 'inquiries.manage', 'category' => 'inquiries'],
            ['name' => 'Manage Media', 'slug' => 'media.manage', 'category' => 'media'],
            ['name' => 'Manage Content', 'slug' => 'content.manage', 'category' => 'content'],
            ['name' => 'Manage Users', 'slug' => 'users.manage', 'category' => 'system'],
            ['name' => 'Manage Settings', 'slug' => 'settings.manage', 'category' => 'system'],
            ['name' => 'View Activity Logs', 'slug' => 'logs.view', 'category' => 'system'],
        ];

        foreach ($permissions as $perm) {
            Permission::updateOrCreate(['slug' => $perm['slug']], $perm);
        }

        $allPermissionSlugs = array_column($permissions, 'slug');

        $superAdminRole = Role::updateOrCreate(
            ['slug' => 'super_admin'],
            [
                'name' => 'Super Administrator',
                'description' => 'Unrestricted access to all system features and administration controls.',
                'permissions' => $allPermissionSlugs,
            ]
        );

        $editorPermissions = [
            'pages.view',
            'pages.create',
            'pages.edit',
            'pages.publish',
            'pages.archive',
            'navigation.manage',
            'projects.manage',
            'companies.manage',
            'founders.manage',
            'businesses.manage',
            'testimonials.manage',
            'faqs.manage',
            'inquiries.manage',
            'media.manage',
            'content.manage',
            'logs.view',
        ];

        $editorRole = Role::updateOrCreate(
            ['slug' => 'editor'],
            [
                'name' => 'Content Editor',
                'description' => 'Can manage website content, pages, projects, and media, but cannot manage users or system settings.',
                'permissions' => $editorPermissions,
            ]
        );

        $viewerPermissions = [
            'pages.view',
            'logs.view',
        ];

        $viewerRole = Role::updateOrCreate(
            ['slug' => 'viewer'],
            [
                'name' => 'Read-Only Viewer',
                'description' => 'Can review drafts, inspect pages, and view analytics without editing privileges.',
                'permissions' => $viewerPermissions,
            ]
        );

        // Seed default administrator
        User::updateOrCreate(
            ['email' => 'admin@bothrabuildtech.com'],
            [
                'name' => 'Executive Administrator',
                'password' => Hash::make('Admin@12345'),
                'role_id' => $superAdminRole->id,
                'status' => 'active',
            ]
        );

        // Seed editor user
        User::updateOrCreate(
            ['email' => 'editor@bothrabuildtech.com'],
            [
                'name' => 'Editorial Staff',
                'password' => Hash::make('Editor@12345'),
                'role_id' => $editorRole->id,
                'status' => 'active',
            ]
        );

        // Seed viewer user
        User::updateOrCreate(
            ['email' => 'viewer@bothrabuildtech.com'],
            [
                'name' => 'Audit Viewer',
                'password' => Hash::make('Viewer@12345'),
                'role_id' => $viewerRole->id,
                'status' => 'active',
            ]
        );
    }
}
