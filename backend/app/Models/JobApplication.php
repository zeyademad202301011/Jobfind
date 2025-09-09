<?php

namespace App\Models;

class JobApplication extends BaseModel
{
    protected $collection = 'job_applications';
    protected $fillable = [
        'job_id',
        'applicant_id',
        'employer_id',
        'status',
        'cover_letter',
        'resume_url',
        'applied_at',
        'reviewed_at',
        'interview_date',
        'notes',
        'rejection_reason'
    ];
    
    protected $casts = [
        'applied_at' => 'datetime',
        'reviewed_at' => 'datetime',
        'interview_date' => 'datetime',
    ];

    /**
     * Get the job that this application is for.
     */
    public function job()
    {
        return $this->belongsTo(Property::class, 'job_id', '_id');
    }

    /**
     * Get the applicant (user who applied).
     */
    public function applicant()
    {
        return $this->belongsTo(User::class, 'applicant_id', '_id');
    }

    /**
     * Get the employer (job owner).
     */
    public function employer()
    {
        return $this->belongsTo(User::class, 'employer_id', '_id');
    }

    /**
     * Scope to get applications by status
     */
    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope to get applications for a specific job
     */
    public function scopeForJob($query, $jobId)
    {
        return $query->where('job_id', $jobId);
    }

    /**
     * Scope to get applications by an applicant
     */
    public function scopeByApplicant($query, $applicantId)
    {
        return $query->where('applicant_id', $applicantId);
    }

    /**
     * Scope to get applications for an employer
     */
    public function scopeForEmployer($query, $employerId)
    {
        return $query->where('employer_id', $employerId);
    }
}
