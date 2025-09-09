<?php

namespace App\Models;

class Property extends BaseModel
{
    protected $collection = 'properties';
    protected $fillable = [
        'title','description','price','city','district',
        'rooms','baths','area','lat','lng',
        'images','owner_id','features','created_at','updated_at'
    ];
    protected $casts = [
        'price' => 'decimal:2',
        'rooms' => 'integer',
        'baths' => 'integer',
        'area'  => 'integer',
        'lat'   => 'float',
        'lng'   => 'float',
        'created_at'=>'datetime',
        'updated_at'=>'datetime',
    ];

    /**
     * Convert the model instance to an array.
     *
     * @return array
     */
    public function toArray()
    {
        $array = parent::toArray();
        
        // Ensure features and images are arrays
        if (isset($array['features']) && !is_array($array['features'])) {
            $array['features'] = [];
        }
        if (isset($array['images']) && !is_array($array['images'])) {
            $array['images'] = [];
        }
        
        // Convert MongoDB dates to ISO strings
        if (isset($array['created_at']) && $array['created_at'] instanceof \MongoDB\BSON\UTCDateTime) {
            $array['created_at'] = $array['created_at']->toDateTime()->format('c');
        }
        if (isset($array['updated_at']) && $array['updated_at'] instanceof \MongoDB\BSON\UTCDateTime) {
            $array['updated_at'] = $array['updated_at']->toDateTime()->format('c');
        }
        
        return $array;
    }

    /**
     * Get the features attribute.
     *
     * @param  mixed  $value
     * @return array
     */
    public function getFeaturesAttribute($value)
    {
        return is_array($value) ? $value : [];
    }

    /**
     * Get the images attribute.
     *
     * @param  mixed  $value
     * @return array
     */
    public function getImagesAttribute($value)
    {
        return is_array($value) ? $value : [];
    }
}
