<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Business;
use App\Models\Faq;
use App\Models\Founder;
use App\Models\GroupCompany;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ContentModulesAdminController extends Controller
{
    // ================= GROUP COMPANIES =================
    public function getCompanies(): JsonResponse
    {
        return response()->json(['success' => true, 'data' => GroupCompany::orderBy('display_order', 'asc')->get()]);
    }

    public function saveCompany(Request $request, ?int $id = null): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:150',
            'slug' => 'nullable|string|max:150',
            'category' => 'nullable|string|max:100',
            'description' => 'nullable|string',
            'logo_url' => 'nullable|string|max:500',
            'website_url' => 'nullable|string|max:500',
            'image_url' => 'nullable|string|max:500',
            'display_order' => 'integer',
            'is_published' => 'boolean',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $company = GroupCompany::updateOrCreate(['id' => $id], $validated);
        ActivityLog::log($id ? 'updated' : 'created', 'GroupCompany', $company->id, "Saved group company '{$company->name}'");

        return response()->json(['success' => true, 'data' => $company]);
    }

    public function deleteCompany(int $id): JsonResponse
    {
        GroupCompany::destroy($id);
        ActivityLog::log('deleted', 'GroupCompany', $id, "Deleted group company #{$id}");
        return response()->json(['success' => true, 'message' => 'Company deleted.']);
    }

    // ================= FOUNDERS =================
    public function getFounders(): JsonResponse
    {
        return response()->json(['success' => true, 'data' => Founder::orderBy('display_order', 'asc')->get()]);
    }

    public function saveFounder(Request $request, ?int $id = null): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:150',
            'designation' => 'required|string|max:150',
            'biography' => 'nullable|string',
            'image_url' => 'nullable|string|max:500',
            'display_order' => 'integer',
            'social_links' => 'nullable|array',
            'is_published' => 'boolean',
        ]);

        $founder = Founder::updateOrCreate(['id' => $id], $validated);
        ActivityLog::log($id ? 'updated' : 'created', 'Founder', $founder->id, "Saved founder profile '{$founder->name}'");

        return response()->json(['success' => true, 'data' => $founder]);
    }

    public function deleteFounder(int $id): JsonResponse
    {
        Founder::destroy($id);
        ActivityLog::log('deleted', 'Founder', $id, "Deleted founder #{$id}");
        return response()->json(['success' => true, 'message' => 'Founder deleted.']);
    }

    // ================= BUSINESSES =================
    public function getBusinesses(): JsonResponse
    {
        return response()->json(['success' => true, 'data' => Business::orderBy('display_order', 'asc')->get()]);
    }

    public function saveBusiness(Request $request, ?int $id = null): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:150',
            'slug' => 'nullable|string|max:150',
            'description' => 'nullable|string',
            'logo_url' => 'nullable|string|max:500',
            'image_url' => 'nullable|string|max:500',
            'website_url' => 'nullable|string|max:500',
            'display_order' => 'integer',
            'is_published' => 'boolean',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $business = Business::updateOrCreate(['id' => $id], $validated);
        ActivityLog::log($id ? 'updated' : 'created', 'Business', $business->id, "Saved business showcase '{$business->name}'");

        return response()->json(['success' => true, 'data' => $business]);
    }

    public function deleteBusiness(int $id): JsonResponse
    {
        Business::destroy($id);
        ActivityLog::log('deleted', 'Business', $id, "Deleted business #{$id}");
        return response()->json(['success' => true, 'message' => 'Business deleted.']);
    }

    // ================= TESTIMONIALS =================
    public function getTestimonials(): JsonResponse
    {
        return response()->json(['success' => true, 'data' => Testimonial::orderBy('display_order', 'asc')->get()]);
    }

    public function saveTestimonial(Request $request, ?int $id = null): JsonResponse
    {
        $validated = $request->validate([
            'author_name' => 'required|string|max:150',
            'role' => 'nullable|string|max:150',
            'content' => 'required|string',
            'rating' => 'integer|min:1|max:5',
            'avatar_url' => 'nullable|string|max:500',
            'project_tag' => 'nullable|string|max:100',
            'display_order' => 'integer',
            'is_published' => 'boolean',
        ]);

        $testimonial = Testimonial::updateOrCreate(['id' => $id], $validated);
        ActivityLog::log($id ? 'updated' : 'created', 'Testimonial', $testimonial->id, "Saved testimonial from '{$testimonial->author_name}'");

        return response()->json(['success' => true, 'data' => $testimonial]);
    }

    public function deleteTestimonial(int $id): JsonResponse
    {
        Testimonial::destroy($id);
        ActivityLog::log('deleted', 'Testimonial', $id, "Deleted testimonial #{$id}");
        return response()->json(['success' => true, 'message' => 'Testimonial deleted.']);
    }

    // ================= FAQS =================
    public function getFaqs(): JsonResponse
    {
        return response()->json(['success' => true, 'data' => Faq::orderBy('display_order', 'asc')->get()]);
    }

    public function saveFaq(Request $request, ?int $id = null): JsonResponse
    {
        $validated = $request->validate([
            'question' => 'required|string',
            'answer' => 'required|string',
            'category' => 'nullable|string|max:100',
            'display_order' => 'integer',
            'is_published' => 'boolean',
        ]);

        $faq = Faq::updateOrCreate(['id' => $id], $validated);
        ActivityLog::log($id ? 'updated' : 'created', 'Faq', $faq->id, "Saved FAQ '{$faq->question}'");

        return response()->json(['success' => true, 'data' => $faq]);
    }

    public function deleteFaq(int $id): JsonResponse
    {
        Faq::destroy($id);
        ActivityLog::log('deleted', 'Faq', $id, "Deleted FAQ #{$id}");
        return response()->json(['success' => true, 'message' => 'FAQ deleted.']);
    }
}
