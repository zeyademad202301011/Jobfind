<?php

namespace App\Models;

use App\Models\BaseModel;

class Post extends BaseModel
{
    protected $collection = 'posts';
    protected $fillable = ['title','body','author_id','attachments','created_at','updated_at'];
    protected $casts = [
        'attachments' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];
}
