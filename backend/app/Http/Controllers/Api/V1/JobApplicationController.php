<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\JobApplication;
use App\Models\Property;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

class JobApplicationController extends Controller
{
    /**
     * Get all applications for the authenticated user (as applicant)
     */
    public function index(Request $request)
    {
        try {
            $user = $request->user();
            $status = $request->query('status');
            
            $query = JobApplication::with(['job', 'employer'])
                ->where('applicant_id', $user->_id);
            
            if ($status) {
                $query->where('status', $status);
            }
            
            $applications = $query->orderBy('applied_at', 'desc')->get();
            
            return response()->json([
                'data' => $applications,
                'message' => 'Applications retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve applications',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all applications for a job (as employer)
     */
    public function getJobApplications(Request $request, $jobId)
    {
        try {
            $user = $request->user();
            
            // Verify the user owns this job
            $job = Property::find($jobId);
            if (!$job || $job->owner_id !== $user->_id) {
                return response()->json([
                    'message' => 'Access denied'
                ], 403);
            }
            
            $status = $request->query('status');
            $query = JobApplication::with(['applicant', 'job'])
                ->where('job_id', $jobId);
            
            if ($status) {
                $query->where('status', $status);
            }
            
            $applications = $query->orderBy('applied_at', 'desc')->get();
            
            return response()->json([
                'data' => $applications,
                'message' => 'Job applications retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve job applications',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Submit a job application
     */
    public function store(Request $request)
    {
        try {
            $user = $request->user();
            
            // Debug logging
            \Log::info('Job application submission attempt', [
                'user_id' => $user?->_id,
                'user_role' => $user?->role,
                'request_data' => $request->all(),
                'files' => $request->allFiles()
            ]);
            
            $validator = Validator::make($request->all(), [
                'job_id' => 'required|string',
                'cover_letter' => 'required|string|max:2000',
                'resume' => 'required|file|mimes:pdf,doc,docx|max:2048'
            ]);

            if ($validator->fails()) {
                \Log::error('Validation failed', [
                    'errors' => $validator->errors()
                ]);
                return response()->json([
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Check if job exists manually since MongoDB validation is tricky
            $job = Property::find($request->job_id);
            if (!$job) {
                \Log::error('Job not found', [
                    'job_id' => $request->job_id,
                    'available_jobs' => Property::pluck('_id')->toArray()
                ]);
                return response()->json([
                    'message' => 'Job not found',
                    'errors' => ['job_id' => ['The selected job does not exist.']]
                ], 422);
            }

            // Check if user already applied for this job
            $existingApplication = JobApplication::where('applicant_id', $user->_id)
                ->where('job_id', $request->job_id)
                ->first();

            if ($existingApplication) {
                return response()->json([
                    'message' => 'You have already applied for this job'
                ], 400);
            }

            // Upload resume
            $resumeFile = $request->file('resume');
            $resumeFileName = 'resume_' . $user->_id . '_' . time() . '.' . $resumeFile->getClientOriginalExtension();
            $resumePath = $resumeFile->storeAs('resumes', $resumeFileName, 'public');
            $resumeUrl = asset('storage/' . $resumePath);

            // Create application
            $application = JobApplication::create([
                'job_id' => $request->job_id,
                'applicant_id' => $user->_id,
                'employer_id' => $job->owner_id,
                'status' => 'pending',
                'cover_letter' => $request->cover_letter,
                'resume_url' => $resumeUrl,
                'applied_at' => now(),
            ]);

            // Load relationships for response
            $application->load(['job', 'employer']);

            return response()->json([
                'data' => $application,
                'message' => 'Application submitted successfully'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to submit application',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update application status (employer only)
     */
    public function updateStatus(Request $request, $applicationId)
    {
        try {
            $user = $request->user();
            
            $validator = Validator::make($request->all(), [
                'status' => 'required|in:pending,reviewed,shortlisted,interviewed,accepted,rejected',
                'notes' => 'nullable|string|max:1000',
                'interview_date' => 'nullable|date|after:today',
                'rejection_reason' => 'nullable|string|max:500'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $application = JobApplication::find($applicationId);
            if (!$application) {
                return response()->json([
                    'message' => 'Application not found'
                ], 404);
            }

            // Verify the user is the employer for this application
            if ($application->employer_id !== $user->_id) {
                return response()->json([
                    'message' => 'Access denied'
                ], 403);
            }

            $updateData = [
                'status' => $request->status,
                'notes' => $request->notes,
                'reviewed_at' => now(),
            ];

            if ($request->interview_date) {
                $updateData['interview_date'] = $request->interview_date;
            }

            if ($request->rejection_reason) {
                $updateData['rejection_reason'] = $request->rejection_reason;
            }

            $application->update($updateData);
            $application->load(['job', 'applicant']);

            return response()->json([
                'data' => $application,
                'message' => 'Application status updated successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to update application status',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get a specific application
     */
    public function show(Request $request, $applicationId)
    {
        try {
            $user = $request->user();
            
            $application = JobApplication::with(['job', 'applicant', 'employer'])
                ->find($applicationId);

            if (!$application) {
                return response()->json([
                    'message' => 'Application not found'
                ], 404);
            }

            // Check if user has access to this application
            if ($application->applicant_id !== $user->_id && $application->employer_id !== $user->_id) {
                return response()->json([
                    'message' => 'Access denied'
                ], 403);
            }

            return response()->json([
                'data' => $application,
                'message' => 'Application retrieved successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve application',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Withdraw application (applicant only)
     */
    public function withdraw(Request $request, $applicationId)
    {
        try {
            $user = $request->user();
            
            $application = JobApplication::find($applicationId);
            if (!$application) {
                return response()->json([
                    'message' => 'Application not found'
                ], 404);
            }

            // Verify the user is the applicant
            if ($application->applicant_id !== $user->_id) {
                return response()->json([
                    'message' => 'Access denied'
                ], 403);
            }

            // Only allow withdrawal if status is pending or reviewed
            if (!in_array($application->status, ['pending', 'reviewed'])) {
                return response()->json([
                    'message' => 'Cannot withdraw application at this stage'
                ], 400);
            }

            $application->update(['status' => 'withdrawn']);

            return response()->json([
                'message' => 'Application withdrawn successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to withdraw application',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get application statistics for employer
     */
    public function getStats(Request $request)
    {
        try {
            $user = $request->user();
            
            $stats = [
                'total_applications' => JobApplication::where('employer_id', $user->_id)->count(),
                'pending_applications' => JobApplication::where('employer_id', $user->_id)->where('status', 'pending')->count(),
                'shortlisted_applications' => JobApplication::where('employer_id', $user->_id)->where('status', 'shortlisted')->count(),
                'accepted_applications' => JobApplication::where('employer_id', $user->_id)->where('status', 'accepted')->count(),
                'rejected_applications' => JobApplication::where('employer_id', $user->_id)->where('status', 'rejected')->count(),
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
}
