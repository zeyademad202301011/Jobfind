<?php

namespace App\Models;

class Message extends BaseModel
{
    protected $collection = 'messages';
    protected $fillable = ['sender_id','receiver_id','job_id','content','created_at'];
    protected $casts = ['created_at'=>'datetime'];

    /**
     * Get the sender of the message
     */
    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    /**
     * Get the receiver of the message
     */
    public function receiver()
    {
        return $this->belongsTo(User::class, 'receiver_id');
    }

    /**
     * Get the job associated with the message
     */
    public function job()
    {
        return $this->belongsTo(Property::class, 'job_id');
    }
}
