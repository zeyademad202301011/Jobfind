<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use MongoDB\Laravel\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use App\Models\PersonalAccessToken;
use Illuminate\Support\Str;

class User extends Authenticatable
{
    use Notifiable, HasApiTokens;

    protected $connection = 'mongodb';
    protected $collection = 'users';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'email_verified_at',
        // Extended profile fields
        'title',
        'phone',
        'location',
        'bio',
        'linkedin',
        'github',
        'website',
        'profilePhoto',
        'skills',
        'experiences',
        'education',
        'certificates',
        'projects',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
    /**
     * Override tokens relationship to point to Mongo collection.
     */
    public function tokens()
    {
        return $this->hasMany(PersonalAccessToken::class, 'tokenable_id');
    }

    /**
     * Create a Sanctum-compatible personal access token stored in MongoDB.
     */
    public function issueToken(string $name = 'api', array $abilities = ['*']): array
    {
        $plainText = Str::random(40);
        $hashed = hash('sha256', $plainText);

        $token = new PersonalAccessToken();
        $token->forceFill([
            'name' => $name,
            'token' => $hashed,
            'abilities' => $abilities,
            'tokenable_type' => static::class,
            'tokenable_id' => (string) $this->_id,
        ]);
        
        // Save the token first to get the _id
        $token->save();
        
        // Refresh the model to ensure _id is loaded
        $token->refresh();
        
        // Now get the _id after saving
        $accessTokenId = (string) $token->_id;
        
        // Debug: check if _id is set
        if (empty($accessTokenId)) {
            // Try alternative approach - get the token from database
            $savedToken = PersonalAccessToken::where('token', $hashed)->first();
            if ($savedToken) {
                $accessTokenId = (string) $savedToken->_id;
            } else {
                // Last resort - use a timestamp-based ID
                $accessTokenId = time() . '_' . Str::random(10);
                $token->_id = $accessTokenId;
                $token->save();
            }
        }
        
        return [
            'model' => $token,
            'plainTextToken' => $accessTokenId.'|'.$plainText,
        ];
    }
}
