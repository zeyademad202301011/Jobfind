<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Property;
use App\Models\Favorite;
use App\Models\Message;
use App\Models\JobApplication;

class AdminController extends Controller
{
    /**
     * Test endpoint to check if admin controller is working
     */
    public function test()
    {
        return response()->json([
            'message' => 'Admin controller is working',
            'timestamp' => now()
        ]);
    }

    /**
     * Get all users for admin dashboard
     */
    public function getUsers()
    {
        try {
            \Log::info('Admin getUsers called');
            $users = User::all();
            \Log::info('Users retrieved: ' . $users->count());
            
            // Convert to array and handle potential serialization issues
            $usersArray = $users->map(function ($user) {
                $userData = $user->toArray();
                // Ensure _id is properly handled
                if (isset($userData['_id'])) {
                    $userData['_id'] = (string) $userData['_id'];
                }
                return $userData;
            })->toArray();
            
            return response()->json([
                'data' => $usersArray,
                'message' => 'Users retrieved successfully'
            ]);
        } catch (\Exception $e) {
            \Log::error('Error in getUsers: ' . $e->getMessage());
            \Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'message' => 'Failed to retrieve users',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all jobs for admin dashboard
     */
    public function getJobs()
    {
        try {
            \Log::info('Admin getJobs called');
            $jobs = Property::all();
            \Log::info('Jobs retrieved: ' . $jobs->count());
            
            // Convert to array and handle potential serialization issues
            $jobsArray = $jobs->map(function ($job) {
                $jobData = $job->toArray();
                // Ensure _id is properly handled
                if (isset($jobData['_id'])) {
                    $jobData['_id'] = (string) $jobData['_id'];
                }
                return $jobData;
            })->toArray();
            
            return response()->json([
                'data' => $jobsArray,
                'message' => 'Jobs retrieved successfully'
            ]);
        } catch (\Exception $e) {
            \Log::error('Error in getJobs: ' . $e->getMessage());
            \Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'message' => 'Failed to retrieve jobs',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all messages for admin dashboard
     */
    public function getMessages()
    {
        try {
            $messages = Message::all();
            
            // Convert to array and handle potential serialization issues
            $messagesArray = $messages->map(function ($message) {
                $messageData = $message->toArray();
                // Ensure _id is properly handled
                if (isset($messageData['_id'])) {
                    $messageData['_id'] = (string) $messageData['_id'];
                }
                return $messageData;
            })->toArray();
            
            return response()->json([
                'data' => $messagesArray,
                'message' => 'Messages retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve messages',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all favorites for admin dashboard
     */
    public function getFavorites()
    {
        try {
            $favorites = Favorite::all();
            
            // Convert to array and handle potential serialization issues
            $favoritesArray = $favorites->map(function ($favorite) {
                $favoriteData = $favorite->toArray();
                // Ensure _id is properly handled
                if (isset($favoriteData['_id'])) {
                    $favoriteData['_id'] = (string) $favoriteData['_id'];
                }
                return $favoriteData;
            })->toArray();
            
            return response()->json([
                'data' => $favoritesArray,
                'message' => 'Favorites retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve favorites',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get dashboard statistics
     */
    public function getStats()
    {
        try {
            $stats = [
                'total_users' => User::count(),
                'total_jobs' => Property::count(),
                'total_messages' => Message::count(),
                'total_favorites' => Favorite::count(),
                'total_applications' => JobApplication::count(),
                'job_seekers' => User::where('role', 'job_seeker')->count(),
                'employers' => User::where('role', 'employer')->count(),
                'admins' => User::where('role', 'admin')->count(),
            ];
            
            return response()->json([
                'data' => $stats,
                'message' => 'Statistics retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve statistics',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete a user
     */
    public function deleteUser($id)
    {
        try {
            $user = User::find($id);
            if (!$user) {
                return response()->json([
                    'message' => 'User not found'
                ], 404);
            }

            // Don't allow admin to delete themselves
            if ($user->_id === request()->user()->_id) {
                return response()->json([
                    'message' => 'Cannot delete your own account'
                ], 400);
            }

            $user->delete();

            return response()->json([
                'message' => 'User deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete user',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete a job
     */
    public function deleteJob($id)
    {
        try {
            $job = Property::find($id);
            if (!$job) {
                return response()->json([
                    'message' => 'Job not found'
                ], 404);
            }

            $job->delete();

            return response()->json([
                'message' => 'Job deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete job',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete a message
     */
    public function deleteMessage($id)
    {
        try {
            $message = Message::find($id);
            if (!$message) {
                return response()->json([
                    'message' => 'Message not found'
                ], 404);
            }

            $message->delete();

            return response()->json([
                'message' => 'Message deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete message',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete a favorite
     */
    public function deleteFavorite($id)
    {
        try {
            $favorite = Favorite::find($id);
            if (!$favorite) {
                return response()->json([
                    'message' => 'Favorite not found'
                ], 404);
            }

            $favorite->delete();

            return response()->json([
                'message' => 'Favorite deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete favorite',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get a specific user for admin
     */
    public function getUser($id)
    {
        try {
            $user = User::find($id);
            if (!$user) {
                return response()->json([
                    'message' => 'User not found'
                ], 404);
            }

            return response()->json([
                'data' => $user,
                'message' => 'User retrieved successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve user',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update a user
     */
    public function updateUser(Request $request, $id)
    {
        try {
            $user = User::find($id);
            if (!$user) {
                return response()->json([
                    'message' => 'User not found'
                ], 404);
            }

            $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:users,email,' . $id . ',_id',
                'title' => 'nullable|string|max:255',
                'phone' => 'nullable|string|max:20',
                'location' => 'nullable|string|max:255',
                'bio' => 'nullable|string|max:1000',
                'linkedin' => 'nullable|url|max:255',
                'github' => 'nullable|url|max:255',
                'website' => 'nullable|url|max:255',
                'role' => 'required|in:job_seeker,employer,admin',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user->update($request->all());

            return response()->json([
                'data' => $user,
                'message' => 'User updated successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to update user',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get a specific job for admin
     */
    public function getJob($id)
    {
        try {
            $job = Property::find($id);
            if (!$job) {
                return response()->json([
                    'message' => 'Job not found'
                ], 404);
            }

            return response()->json([
                'data' => $job,
                'message' => 'Job retrieved successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve job',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update a job
     */
    public function updateJob(Request $request, $id)
    {
        try {
            $job = Property::find($id);
            if (!$job) {
                return response()->json([
                    'message' => 'Job not found'
                ], 404);
            }

            $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
                'title' => 'required|string|max:255',
                'description' => 'required|string|max:2000',
                'price' => 'required|numeric|min:0',
                'city' => 'required|string|max:255',
                'company' => 'nullable|string|max:255',
                'type' => 'nullable|string|in:full-time,part-time,contract,internship',
                'experience' => 'nullable|string|in:entry,mid,senior,executive',
                'requirements' => 'nullable|string|max:1000',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $job->update($request->all());

            return response()->json([
                'data' => $job,
                'message' => 'Job updated successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to update job',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
