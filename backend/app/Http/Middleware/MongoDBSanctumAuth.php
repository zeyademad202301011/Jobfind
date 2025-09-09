<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\PersonalAccessToken;
use App\Models\User;

class MongoDBSanctumAuth
{
    public function handle(Request $request, Closure $next)
    {
        $token = $request->bearerToken();
        
        if (!$token) {
            return response()->json(['error' => 'No token provided'], 401);
        }

        // Parse the token format: id|plaintext
        if (strpos($token, '|') === false) {
            return response()->json(['error' => 'Invalid token format'], 401);
        }

        [$id, $plainText] = explode('|', $token, 2);
        
        // Find the token in the database
        $tokenModel = PersonalAccessToken::where('_id', $id)->first();
        if (!$tokenModel) {
            return response()->json(['error' => 'Token not found'], 401);
        }

        // Verify the token hash
        $hashed = hash('sha256', $plainText);
        if ($tokenModel->token !== $hashed) {
            return response()->json(['error' => 'Invalid token'], 401);
        }

        // Get the user
        $user = User::where('_id', $tokenModel->tokenable_id)->first();
        if (!$user) {
            return response()->json(['error' => 'User not found'], 401);
        }

        // Set the user on the request
        $request->setUserResolver(function () use ($user) {
            return $user;
        });

        return $next($request);
    }
}


