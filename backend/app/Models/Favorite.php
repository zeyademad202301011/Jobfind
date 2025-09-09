<?php

namespace App\Models;

class Favorite extends BaseModel
{
    protected $collection = 'favorites';
    protected $fillable = ['user_id','job_id','created_at'];
    protected $casts = ['created_at'=>'datetime'];

    /**
     * Get the job that this favorite belongs to.
     */
    public function job()
    {
        return $this->belongsTo(Property::class, 'job_id', '_id');
    }

    /**
     * Get the user that owns this favorite.
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', '_id');
    }
}
