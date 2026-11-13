<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\MediaAsset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaAdminController extends Controller
{
    public const ALLOWED_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/svg+xml',
        'image/gif',
        'application/pdf',
    ];

    public function index(Request $request): JsonResponse
    {
        $search = $request->query('search');
        $media = MediaAsset::with('uploader:id,name')
            ->when($search, fn($q) => $q->where('title', 'like', "%{$search}%")->orWhere('original_name', 'like', "%{$search}%"))
            ->orderBy('created_at', 'desc')
            ->paginate(24);

        return response()->json([
            'success' => true,
            'data' => $media->items(),
            'pagination' => [
                'total' => $media->total(),
                'current_page' => $media->currentPage(),
                'last_page' => $media->lastPage(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|max:10240', // 10MB maximum
            'title' => 'nullable|string|max:150',
            'alt_text' => 'nullable|string|max:200',
        ]);

        $file = $request->file('file');
        $mime = $file->getMimeType();

        if (!in_array($mime, self::ALLOWED_MIME_TYPES, true)) {
            return response()->json([
                'success' => false,
                'message' => "Unsupported file type ({$mime}). Only images (JPEG, PNG, WebP, SVG, GIF) and PDFs are permitted.",
            ], 422);
        }

        $extension = $file->getClientOriginalExtension();
        $safeName = Str::uuid() . '.' . $extension;
        $path = $file->storeAs('media', $safeName, 'public');

        $dimensions = null;
        if (str_starts_with($mime, 'image/') && $mime !== 'image/svg+xml') {
            $info = @getimagesize($file->getPathname());
            if ($info) {
                $dimensions = ['width' => $info[0], 'height' => $info[1]];
            }
        }

        $media = MediaAsset::create([
            'file_name' => $safeName,
            'original_name' => $file->getClientOriginalName(),
            'file_path' => $path,
            'file_url' => Storage::url($path),
            'mime_type' => $mime,
            'file_size' => $file->getSize(),
            'width' => $dimensions['width'] ?? null,
            'height' => $dimensions['height'] ?? null,
            'alt_text' => $request->alt_text ?? pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
            'title' => $request->title ?? pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
            'uploaded_by' => $request->user()->id,
        ]);

        ActivityLog::log('uploaded', 'MediaAsset', $media->id, "Uploaded media asset '{$media->original_name}'");

        return response()->json([
            'success' => true,
            'message' => 'Media file uploaded successfully.',
            'data' => $media,
        ], 201);
    }

    public function destroy(int $id): JsonResponse
    {
        $media = MediaAsset::findOrFail($id);

        if (Storage::disk('public')->exists($media->file_path)) {
            Storage::disk('public')->delete($media->file_path);
        }

        $media->delete();

        ActivityLog::log('deleted', 'MediaAsset', $id, "Deleted media asset '{$media->original_name}'");

        return response()->json([
            'success' => true,
            'message' => 'Media asset removed.',
        ]);
    }
}
