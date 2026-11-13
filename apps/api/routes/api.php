<?php

use App\Http\Controllers\Api\Admin\ActivityLogAdminController;
use App\Http\Controllers\Api\Admin\AuthController;
use App\Http\Controllers\Api\Admin\ContentModulesAdminController;
use App\Http\Controllers\Api\Admin\InquiryAdminController;
use App\Http\Controllers\Api\Admin\MediaAdminController;
use App\Http\Controllers\Api\Admin\NavigationAdminController;
use App\Http\Controllers\Api\Admin\PageAdminController;
use App\Http\Controllers\Api\Admin\ProjectAdminController;
use App\Http\Controllers\Api\Admin\UserAdminController;
use App\Http\Controllers\Api\Admin\WebsiteContentAdminController;
use App\Http\Controllers\Api\Public\ContentPublicController;
use App\Http\Controllers\Api\Public\NavigationPublicController;
use App\Http\Controllers\Api\Public\PagePublicController;
use App\Http\Controllers\Api\Public\ProjectPublicController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| BOTHRA BUILDTECH REST API (v1)
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    // ==========================================
    // PUBLIC ENDPOINTS (Read-only / Guest inquiries)
    // ==========================================
    Route::prefix('public')->group(function () {
        // Dynamic CMS Pages
        Route::get('/pages/resolve', [PagePublicController::class, 'resolveByPath']);
        Route::get('/pages', [PagePublicController::class, 'resolveByPath']);
        Route::get('/pages/{slug}', [PagePublicController::class, 'showBySlug']);
        Route::get('/preview/{token}', [PagePublicController::class, 'preview']);
        Route::get('/sitemap', [PagePublicController::class, 'sitemap']);

        // Navigation Menus
        Route::get('/navigation/{menuKey}', [NavigationPublicController::class, 'show']);

        // Projects
        Route::get('/projects', [ProjectPublicController::class, 'index']);
        Route::get('/projects/{slug}', [ProjectPublicController::class, 'show']);

        // Structured Group Entities
        Route::get('/group-companies', [ContentPublicController::class, 'groupCompanies']);
        Route::get('/founders', [ContentPublicController::class, 'founders']);
        Route::get('/businesses', [ContentPublicController::class, 'businesses']);
        Route::get('/testimonials', [ContentPublicController::class, 'testimonials']);
        Route::get('/faqs', [ContentPublicController::class, 'faqs']);
        Route::get('/content', [ContentPublicController::class, 'websiteContent']);

        // Public Contact Inquiry Submission
        Route::post('/inquiries', [ContentPublicController::class, 'submitInquiry'])
            ->middleware('throttle:10,1'); // Rate limit submissions: max 10/min per IP
    });

    // ==========================================
    // ADMIN AUTHENTICATION
    // ==========================================
    Route::prefix('admin/auth')->group(function () {
        Route::post('/login', [AuthController::class, 'login'])
            ->middleware('throttle:60,1'); // Rate limit login: max 60/min per IP
        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    // ==========================================
    // ADMIN PROTECTED MANAGEMENT ENDPOINTS
    // ==========================================
    Route::prefix('admin')->middleware(['auth:sanctum'])->group(function () {

        // CMS PAGE MANAGEMENT
        Route::get('/pages', [PageAdminController::class, 'index'])->middleware('permission:pages.view');
        Route::post('/pages', [PageAdminController::class, 'store'])->middleware('permission:pages.create');
        Route::get('/pages/{id}', [PageAdminController::class, 'show'])->middleware('permission:pages.view');
        Route::put('/pages/{id}', [PageAdminController::class, 'update'])->middleware('permission:pages.edit');
        Route::delete('/pages/{id}', [PageAdminController::class, 'destroy'])->middleware('permission:pages.delete');
        Route::post('/pages/{id}/publish', [PageAdminController::class, 'publish'])->middleware('permission:pages.publish');
        Route::post('/pages/{id}/unpublish', [PageAdminController::class, 'unpublish'])->middleware('permission:pages.publish');
        Route::post('/pages/{id}/archive', [PageAdminController::class, 'archive'])->middleware('permission:pages.archive');
        Route::post('/pages/{id}/restore', [PageAdminController::class, 'restore'])->middleware('permission:pages.create');
        Route::post('/pages/{id}/duplicate', [PageAdminController::class, 'duplicate'])->middleware('permission:pages.create');
        Route::get('/pages/{id}/revisions', [PageAdminController::class, 'revisions'])->middleware('permission:pages.view');
        Route::post('/pages/{id}/restore-revision', [PageAdminController::class, 'restoreRevision'])->middleware('permission:pages.edit');
        Route::post('/pages/{id}/preview', [PageAdminController::class, 'preview'])->middleware('permission:pages.view');

        // NAVIGATION MENUS MANAGEMENT
        Route::get('/navigation-menus', [NavigationAdminController::class, 'index'])->middleware('permission:navigation.manage');
        Route::post('/navigation-menus', [NavigationAdminController::class, 'store'])->middleware('permission:navigation.manage');
        Route::get('/navigation-menus/{id}', [NavigationAdminController::class, 'show'])->middleware('permission:navigation.manage');
        Route::put('/navigation-menus/{id}', [NavigationAdminController::class, 'update'])->middleware('permission:navigation.manage');
        Route::delete('/navigation-menus/{id}', [NavigationAdminController::class, 'destroy'])->middleware('permission:navigation.manage');
        Route::get('/navigation-menus/{id}/items', [NavigationAdminController::class, 'getItems'])->middleware('permission:navigation.manage');
        Route::put('/navigation-menus/{id}/items', [NavigationAdminController::class, 'updateItems'])->middleware('permission:navigation.manage');

        // PROJECTS MANAGEMENT
        Route::get('/projects', [ProjectAdminController::class, 'index'])->middleware('permission:projects.manage');
        Route::post('/projects', [ProjectAdminController::class, 'store'])->middleware('permission:projects.manage');
        Route::get('/projects/{id}', [ProjectAdminController::class, 'show'])->middleware('permission:projects.manage');
        Route::put('/projects/{id}', [ProjectAdminController::class, 'update'])->middleware('permission:projects.manage');
        Route::delete('/projects/{id}', [ProjectAdminController::class, 'destroy'])->middleware('permission:projects.manage');

        // GROUP COMPANIES
        Route::get('/group-companies', [ContentModulesAdminController::class, 'getCompanies'])->middleware('permission:companies.manage');
        Route::post('/group-companies', [ContentModulesAdminController::class, 'saveCompany'])->middleware('permission:companies.manage');
        Route::put('/group-companies/{id}', [ContentModulesAdminController::class, 'saveCompany'])->middleware('permission:companies.manage');
        Route::delete('/group-companies/{id}', [ContentModulesAdminController::class, 'deleteCompany'])->middleware('permission:companies.manage');

        // FOUNDERS
        Route::get('/founders', [ContentModulesAdminController::class, 'getFounders'])->middleware('permission:founders.manage');
        Route::post('/founders', [ContentModulesAdminController::class, 'saveFounder'])->middleware('permission:founders.manage');
        Route::put('/founders/{id}', [ContentModulesAdminController::class, 'saveFounder'])->middleware('permission:founders.manage');
        Route::delete('/founders/{id}', [ContentModulesAdminController::class, 'deleteFounder'])->middleware('permission:founders.manage');

        // BUSINESSES
        Route::get('/businesses', [ContentModulesAdminController::class, 'getBusinesses'])->middleware('permission:businesses.manage');
        Route::post('/businesses', [ContentModulesAdminController::class, 'saveBusiness'])->middleware('permission:businesses.manage');
        Route::put('/businesses/{id}', [ContentModulesAdminController::class, 'saveBusiness'])->middleware('permission:businesses.manage');
        Route::delete('/businesses/{id}', [ContentModulesAdminController::class, 'deleteBusiness'])->middleware('permission:businesses.manage');

        // TESTIMONIALS
        Route::get('/testimonials', [ContentModulesAdminController::class, 'getTestimonials'])->middleware('permission:testimonials.manage');
        Route::post('/testimonials', [ContentModulesAdminController::class, 'saveTestimonial'])->middleware('permission:testimonials.manage');
        Route::put('/testimonials/{id}', [ContentModulesAdminController::class, 'saveTestimonial'])->middleware('permission:testimonials.manage');
        Route::delete('/testimonials/{id}', [ContentModulesAdminController::class, 'deleteTestimonial'])->middleware('permission:testimonials.manage');

        // FAQS
        Route::get('/faqs', [ContentModulesAdminController::class, 'getFaqs'])->middleware('permission:faqs.manage');
        Route::post('/faqs', [ContentModulesAdminController::class, 'saveFaq'])->middleware('permission:faqs.manage');
        Route::put('/faqs/{id}', [ContentModulesAdminController::class, 'saveFaq'])->middleware('permission:faqs.manage');
        Route::delete('/faqs/{id}', [ContentModulesAdminController::class, 'deleteFaq'])->middleware('permission:faqs.manage');

        // CONTACT INQUIRIES
        Route::get('/inquiries', [InquiryAdminController::class, 'index'])->middleware('permission:inquiries.manage');
        Route::get('/inquiries/{id}', [InquiryAdminController::class, 'show'])->middleware('permission:inquiries.manage');
        Route::put('/inquiries/{id}', [InquiryAdminController::class, 'update'])->middleware('permission:inquiries.manage');
        Route::delete('/inquiries/{id}', [InquiryAdminController::class, 'destroy'])->middleware('permission:inquiries.manage');

        // MEDIA LIBRARY
        Route::get('/media', [MediaAdminController::class, 'index'])->middleware('permission:media.manage');
        Route::post('/media', [MediaAdminController::class, 'store'])->middleware('permission:media.manage');
        Route::delete('/media/{id}', [MediaAdminController::class, 'destroy'])->middleware('permission:media.manage');

        // WEBSITE CONTENT / SETTINGS
        Route::get('/content', [WebsiteContentAdminController::class, 'index'])->middleware('permission:content.manage');
        Route::put('/content/{key}', [WebsiteContentAdminController::class, 'update'])->middleware('permission:content.manage');

        // USERS & ROLES
        Route::get('/users', [UserAdminController::class, 'index'])->middleware('permission:users.manage');
        Route::post('/users', [UserAdminController::class, 'store'])->middleware('permission:users.manage');
        Route::put('/users/{id}', [UserAdminController::class, 'update'])->middleware('permission:users.manage');
        Route::delete('/users/{id}', [UserAdminController::class, 'destroy'])->middleware('permission:users.manage');

        // AUDIT ACTIVITY LOGS
        Route::get('/activity-logs', [ActivityLogAdminController::class, 'index'])->middleware('permission:logs.view');
    });
});
