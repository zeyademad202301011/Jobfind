<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function index(Request $r)
    {
        try {
            // Check if user is authenticated
            if (!$r->user()) {
                return response()->json([
                    'error' => 'User not authenticated',
                    'message' => 'Please log in to access messages'
                ], 401);
            }

            $uid = (string)$r->user()->_id;
            \Log::info('Fetching messages for user: ' . $uid);
            
            $q = Message::query()->where(function($qq) use($uid){
                $qq->where('receiver_id',$uid)->orWhere('sender_id',$uid);
            });
            $page = $q->orderByDesc('_id')->paginate(20);
            
            \Log::info('Found ' . $page->count() . ' messages for user: ' . $uid);
            
            return response()->json($page);
        } catch (\Exception $e) {
            \Log::error('Error in messages index: ' . $e->getMessage());
            \Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ], 500);
        }
    }

    public function store(Request $r)
    {
        try {
            $data = $r->validate([
                'receiver_id'=>'required|string',
                'job_id'=>'nullable|string',
                'content'=>'required|string|max:2000'
            ]);
            $data['sender_id'] = (string)$r->user()->_id;
            $data['created_at'] = now();
            $m = Message::create($data);
            return response()->json($m, 201);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ], 500);
        }
    }
}
