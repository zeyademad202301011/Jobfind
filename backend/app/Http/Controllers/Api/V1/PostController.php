<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(['success' => true, 'message' => 'Posts index working']);
    }

    public function store(Request $request)
    {
        return response()->json(['success' => true, 'message' => 'Post store working']);
    }

    public function show(string $id)
    {
        return response()->json(['success' => true, 'message' => 'Post show working', 'id' => $id]);
    }

    public function update(Request $request, string $id)
    {
        return response()->json(['success' => true, 'message' => 'Post update working', 'id' => $id]);
    }

    public function destroy(Request $request, string $id)
    {
        return response()->json(['success' => true, 'message' => 'Post destroy working', 'id' => $id]);
    }
}
