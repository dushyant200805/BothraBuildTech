<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\WebsiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebsiteContentAdminController extends Controller
{
    public function index(): JsonResponse
    {
        $content = WebsiteContent::all();
        return response()->json(['success' => true, 'data' => $content]);
    }

    public function update(Request $request, string $key): JsonResponse
    {
        $request->validate([
            'value' => 'required',
        ]);

        $content = WebsiteContent::where('key', $key)->firstOrFail();
        $content->update([
            'value' => $request->value,
        ]);

        ActivityLog::log('updated', 'WebsiteContent', $content->id, "Updated website content configuration for '{$key}'");

        return response()->json([
            'success' => true,
            'message' => "Content key '{$key}' updated successfully.",
            'data' => $content,
        ]);
    }
}
