<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\ContactInquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InquiryAdminController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status');
        $search = $request->query('search');

        $inquiries = ContactInquiry::with('assignee:id,name')
            ->when($status, fn($q) => $q->where('status', $status))
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('subject', 'like', "%{$search}%");
                });
            })
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $inquiries->items(),
            'pagination' => [
                'total' => $inquiries->total(),
                'current_page' => $inquiries->currentPage(),
                'last_page' => $inquiries->lastPage(),
            ],
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $inquiry = ContactInquiry::with('assignee:id,name')->findOrFail($id);
        return response()->json(['success' => true, 'data' => $inquiry]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $inquiry = ContactInquiry::findOrFail($id);

        $validated = $request->validate([
            'status' => 'sometimes|required|in:new,in_progress,resolved,archived',
            'internal_notes' => 'nullable|string',
            'assigned_to' => 'nullable|integer|exists:users,id',
        ]);

        $inquiry->update($validated);

        ActivityLog::log('updated', 'ContactInquiry', $inquiry->id, "Updated inquiry #{$id} status to '{$inquiry->status}'");

        return response()->json([
            'success' => true,
            'message' => 'Inquiry updated.',
            'data' => $inquiry,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $inquiry = ContactInquiry::findOrFail($id);
        $inquiry->delete();

        ActivityLog::log('deleted', 'ContactInquiry', $id, "Deleted contact inquiry #{$id}");

        return response()->json([
            'success' => true,
            'message' => 'Inquiry removed.',
        ]);
    }
}
