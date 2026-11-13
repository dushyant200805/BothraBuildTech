<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\PagePreview;
use App\Models\PageRedirect;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class PagePublicController extends Controller
{
    public function showBySlug(string $slug): JsonResponse
    {
        $cleanSlug = trim($slug, '/');

        // Check if there is a redirect configured for this path
        $redirect = PageRedirect::where('source_path', '/' . $cleanSlug)
            ->where('is_active', true)
            ->first();

        if ($redirect) {
            return response()->json([
                'success' => false,
                'redirect' => true,
                'destination' => $redirect->destination_path,
                'status_code' => $redirect->status_code,
            ], $redirect->status_code);
        }

        $page = Page::published()
            ->where('slug', $cleanSlug)
            ->with(['activeSections'])
            ->first();

        if (!$page) {
            return response()->json([
                'success' => false,
                'message' => 'Page not found or not published.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $page,
        ]);
    }

    public function resolveByPath(Request $request): JsonResponse
    {
        $path = $request->query('path', '/');
        $cleanPath = '/' . trim($path, '/');
        if ($cleanPath === '//') {
            $cleanPath = '/';
        }

        // Check for redirects
        $redirect = PageRedirect::where('source_path', $cleanPath)
            ->where('is_active', true)
            ->first();

        if ($redirect) {
            return response()->json([
                'success' => false,
                'redirect' => true,
                'destination' => $redirect->destination_path,
                'status_code' => $redirect->status_code,
            ], $redirect->status_code);
        }

        $page = Page::published()
            ->where('full_path', $cleanPath)
            ->with(['activeSections'])
            ->first();

        if (!$page) {
            return response()->json([
                'success' => false,
                'message' => 'Page not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $page,
        ]);
    }

    public function preview(string $token): JsonResponse
    {
        $preview = PagePreview::where('token', $token)->first();

        if (!$preview || !$preview->isValid()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired preview token.',
            ], 403);
        }

        $page = $preview->page()->with(['sections'])->first();

        if (!$page) {
            return response()->json([
                'success' => false,
                'message' => 'Draft page not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'is_preview' => true,
            'data' => $page,
        ]);
    }

    public function sitemap(): Response
    {
        $pages = Page::published()
            ->where('is_indexable', true)
            ->select(['slug', 'full_path', 'updated_at'])
            ->get();

        $xml = '<?xml version="1.0" encoding="UTF-8"?>';
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';

        // Standard static routes
        $baseUrl = config('app.url', 'https://bothrabuildtech.com');
        $staticRoutes = ['/', '/about-us', '/projects', '/founders', '/businesses', '/contact', '/legal'];

        foreach ($staticRoutes as $route) {
            $xml .= '<url>';
            $xml .= '<loc>' . htmlspecialchars($baseUrl . $route) . '</loc>';
            $xml .= '<changefreq>monthly</changefreq>';
            $xml .= '<priority>0.8</priority>';
            $xml .= '</url>';
        }

        // Dynamic CMS published pages
        foreach ($pages as $p) {
            $xml .= '<url>';
            $xml .= '<loc>' . htmlspecialchars($baseUrl . $p->full_path) . '</loc>';
            $xml .= '<lastmod>' . $p->updated_at->toAtomString() . '</lastmod>';
            $xml .= '<changefreq>weekly</changefreq>';
            $xml .= '<priority>0.7</priority>';
            $xml .= '</url>';
        }

        $xml .= '</urlset>';

        return response($xml, 200)->header('Content-Type', 'text/xml');
    }
}
