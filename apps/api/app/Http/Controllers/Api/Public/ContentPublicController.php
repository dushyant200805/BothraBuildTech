<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Business;
use App\Models\ContactInquiry;
use App\Models\Faq;
use App\Models\Founder;
use App\Models\GroupCompany;
use App\Models\Testimonial;
use App\Models\WebsiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContentPublicController extends Controller
{
    public function groupCompanies(): JsonResponse
    {
        $companies = GroupCompany::published()->orderBy('display_order', 'asc')->get();
        return response()->json(['success' => true, 'data' => $companies]);
    }

    public function founders(): JsonResponse
    {
        $founders = Founder::published()->orderBy('display_order', 'asc')->get();
        return response()->json(['success' => true, 'data' => $founders]);
    }

    public function businesses(): JsonResponse
    {
        $businesses = Business::published()->orderBy('display_order', 'asc')->get();
        return response()->json(['success' => true, 'data' => $businesses]);
    }

    public function testimonials(): JsonResponse
    {
        $testimonials = Testimonial::published()->orderBy('display_order', 'asc')->get();
        return response()->json(['success' => true, 'data' => $testimonials]);
    }

    public function faqs(): JsonResponse
    {
        $faqs = Faq::published()->orderBy('display_order', 'asc')->get();
        return response()->json(['success' => true, 'data' => $faqs]);
    }

    public function websiteContent(): JsonResponse
    {
        $content = WebsiteContent::all()->pluck('value', 'key');
        return response()->json(['success' => true, 'data' => $content]);
    }

    public function submitInquiry(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:150',
            'phone' => 'nullable|string|max:30',
            'subject' => 'nullable|string|max:150',
            'message' => 'required|string|max:3000',
            'project_interest' => 'nullable|string|max:100',
        ]);

        $inquiry = ContactInquiry::create([
            'name' => strip_tags($validated['name']),
            'email' => filter_var($validated['email'], FILTER_SANITIZE_EMAIL),
            'phone' => strip_tags($validated['phone'] ?? ''),
            'subject' => strip_tags($validated['subject'] ?? 'Website Inquiry'),
            'message' => strip_tags($validated['message']),
            'project_interest' => strip_tags($validated['project_interest'] ?? ''),
            'status' => 'new',
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Thank you for reaching out. Our relationship team will contact you shortly.',
            'inquiry_id' => $inquiry->id,
        ], 201);
    }
}
