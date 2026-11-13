<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::with('role')->where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials do not match our administrative records.'],
            ]);
        }

        if ($user->status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'This account has been deactivated. Please contact an administrator.',
            ], 403);
        }

        // Revoke older tokens for clean session
        $user->tokens()->delete();

        $token = $user->createToken('admin-dashboard', ['*'])->plainTextToken;

        ActivityLog::log('login', 'User', $user->id, "User '{$user->email}' logged into Admin Dashboard");

        return response()->json([
            'success' => true,
            'message' => 'Authentication successful.',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role?->slug ?? 'viewer',
                'role_name' => $user->role?->name ?? 'Viewer',
                'permissions' => $user->role?->slug === 'super_admin' ? ['*'] : ($user->role?->permissions ?? []),
                'avatar_url' => $user->avatar_url,
            ],
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load('role');

        return response()->json([
            'success' => true,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role?->slug ?? 'viewer',
                'role_name' => $user->role?->name ?? 'Viewer',
                'permissions' => $user->role?->slug === 'super_admin' ? ['*'] : ($user->role?->permissions ?? []),
                'avatar_url' => $user->avatar_url,
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user) {
            $user->currentAccessToken()->delete();
            ActivityLog::log('logout', 'User', $user->id, "User '{$user->email}' logged out");
        }

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully.',
        ]);
    }
}
