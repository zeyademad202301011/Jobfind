<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\PropertyController;
use App\Http\Controllers\Api\V1\FavoriteController;
use App\Http\Controllers\Api\V1\MessageController;
use App\Http\Controllers\Api\V1\FileController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\AdminController;
use App\Http\Controllers\Api\V1\JobApplicationController;

    // Test route
    Route::get('/test', function () {
        return response()->json(['message' => 'API is working!']);
    });

    // Simple test route at root level
    Route::get('/debug-test', function () {
        return response()->json(['message' => 'Debug test route working!']);
    });

// V1 API routes
Route::prefix('v1')->group(function () {
    // Test route
    Route::get('/test', function () {
        return response()->json(['message' => 'V1 prefix is working!']);
    });
    
    // Simple test route for properties
    Route::get('/properties-test', function () {
        return response()->json(['message' => 'Properties route is accessible!']);
    });
    
    // Simple static test route
    Route::get('/simple-test', function () {
        return response()->json(['message' => 'Simple test route working!']);
    });
    
    // Public routes
    Route::get('/properties/filter-options', [PropertyController::class, 'getFilterOptions']);
    Route::get('/properties', [PropertyController::class, 'index']);
    Route::get('/properties/{id}', [PropertyController::class, 'show']);
    
    // Auth routes
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::get('/auth/debug-token', [AuthController::class, 'debugToken']);
    
    // Public profile route
    Route::get('/profile/{id}', [ProfileController::class, 'showPublic']);
    
    // Protected routes
    Route::middleware('auth.mongodb')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        
        // Favorites (All authenticated users)
        Route::get('/favorites', [FavoriteController::class, 'index']);
        Route::post('/favorites', [FavoriteController::class, 'store']);
        Route::delete('/favorites/{id}', [FavoriteController::class, 'destroy']);
        
        // Messages (All authenticated users)
        Route::get('/messages', [MessageController::class, 'index']);
        Route::post('/messages', [MessageController::class, 'store']);
        
        // Profile routes (All authenticated users)
        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);
        Route::post('/profile/photo', [ProfileController::class, 'uploadPhoto']);
        
        // Job posting (Employer only)
        Route::middleware('employer')->group(function () {
            Route::post('/properties', [PropertyController::class, 'store']);
            Route::put('/properties/{id}', [PropertyController::class, 'update']);
            Route::delete('/properties/{id}', [PropertyController::class, 'destroy']);
        });
        
        // Job applications (Job Seeker only)
        Route::middleware('job_seeker')->group(function () {
            Route::post('/applications', [JobApplicationController::class, 'store']);
            Route::delete('/applications/{id}/withdraw', [JobApplicationController::class, 'withdraw']);
            Route::get('/applications', [JobApplicationController::class, 'index']);
            Route::get('/applications/stats', [JobApplicationController::class, 'getStats']);
        });
        
        // Job applications (Employer only)
        Route::middleware('employer')->group(function () {
            Route::put('/applications/{id}/status', [JobApplicationController::class, 'updateStatus']);
            Route::get('/jobs/{jobId}/applications', [JobApplicationController::class, 'getJobApplications']);
        });
        
        // Admin routes (only for admin users)
        Route::middleware('admin')->group(function () {
            Route::get('/admin/test', [AdminController::class, 'test']);
            Route::get('/admin/users', [AdminController::class, 'getUsers']);
            Route::get('/admin/jobs', [AdminController::class, 'getJobs']);
            Route::get('/admin/messages', [AdminController::class, 'getMessages']);
            Route::get('/admin/favorites', [AdminController::class, 'getFavorites']);
            Route::get('/admin/stats', [AdminController::class, 'getStats']);
            Route::delete('/admin/users/{id}', [AdminController::class, 'deleteUser']);
            Route::delete('/admin/jobs/{id}', [AdminController::class, 'deleteJob']);
            Route::delete('/admin/messages/{id}', [AdminController::class, 'deleteMessage']);
            Route::delete('/admin/favorites/{id}', [AdminController::class, 'deleteFavorite']);
            Route::get('/admin/users/{id}', [AdminController::class, 'getUser']);
            Route::put('/admin/users/{id}', [AdminController::class, 'updateUser']);
            Route::get('/admin/jobs/{id}', [AdminController::class, 'getJob']);
            Route::put('/admin/jobs/{id}', [AdminController::class, 'updateJob']);
        });
        
        // File uploads (All authenticated users)
        Route::post('/files/batch', [FileController::class, 'batchUpload']);
    });
});
