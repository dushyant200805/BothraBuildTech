<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ActivityLogAdminController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $action = $request->query('action');
        $entityType = $request->query('entity_type');

        $logs = ActivityLog::with('user:id,name,email')
            ->when($action, fn($q) => $q->where('action', $action))
            ->when($entityType, fn($q) => $q->where('entity_type', $entityType))
            ->orderBy('created_at', 'desc')
            ->paginate(30);

        return response()->json([
            'success' => true,
            'data' => $logs->items(),
            'pagination' => [
                'total' => $logs->total(),
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
            ],
        ]);
    }
}
