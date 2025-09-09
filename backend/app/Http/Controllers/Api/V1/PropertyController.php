<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Property;
use Illuminate\Http\Request;

class PropertyController extends Controller
{
    public function index(Request $r)
    {
        try {
            // Use raw MongoDB query to bypass Eloquent casting issues
            $collection = \DB::connection('mongodb')->getCollection('properties');
            
            // Basic filtering - start simple
            $query = [];
            
            // Only add city filter if provided
            if ($r->has('city') && $r->get('city')) {
                $query['city'] = ['$regex' => $r->get('city'), '$options' => 'i'];
            }
            
            // Only add search filter if provided
            if ($r->has('search') && $r->get('search')) {
                $searchTerm = $r->get('search');
                $query['$or'] = [
                    ['title' => ['$regex' => $searchTerm, '$options' => 'i']],
                    ['description' => ['$regex' => $searchTerm, '$options' => 'i']]
                ];
            }
            
            // Add price range filtering
            if ($r->has('min_price') && $r->get('min_price') !== '') {
                $query['price']['$gte'] = (float)$r->get('min_price');
            }
            if ($r->has('max_price') && $r->get('max_price') !== '') {
                if (!isset($query['price'])) {
                    $query['price'] = [];
                }
                $query['price']['$lte'] = (float)$r->get('max_price');
            }
            
            // Add rooms range filtering
            if ($r->has('min_rooms') && $r->get('min_rooms') !== '') {
                $query['rooms']['$gte'] = (int)$r->get('min_rooms');
            }
            if ($r->has('max_rooms') && $r->get('max_rooms') !== '') {
                if (!isset($query['rooms'])) {
                    $query['rooms'] = [];
                }
                $query['rooms']['$lte'] = (int)$r->get('max_rooms');
            }
            
            // Get pagination parameters
            $perPage = (int)($r->get('per_page', 12));
            $page = (int)($r->get('page', 1));
            $skip = ($page - 1) * $perPage;
            
            // Get all properties first, then apply pagination
            $allProperties = $collection->find($query)->toArray();
            $total = count($allProperties);
            
            // Apply pagination manually
            $properties = array_slice($allProperties, $skip, $perPage);
            
            // Convert MongoDB objects to arrays
            $propertiesArray = [];
            foreach ($properties as $property) {
                $propertiesArray[] = [
                    '_id' => (string)$property['_id'],
                    'title' => $property['title'] ?? '',
                    'description' => $property['description'] ?? '',
                    'price' => $property['price'] ?? 0,
                    'city' => $property['city'] ?? '',
                    'district' => $property['district'] ?? '',
                    'rooms' => $property['rooms'] ?? 0,
                    'baths' => $property['baths'] ?? 0,
                    'area' => $property['area'] ?? 0,
                    'lat' => $property['lat'] ?? null,
                    'lng' => $property['lng'] ?? null,
                    'images' => $property['images'] ?? [],
                    'features' => $property['features'] ?? [],
                    'owner_id' => $property['owner_id'] ?? '',
                    'created_at' => $property['created_at'] ? (is_object($property['created_at']) ? $property['created_at']->toDateTime()->format('c') : $property['created_at']) : null,
                    'updated_at' => $property['updated_at'] ? (is_object($property['updated_at']) ? $property['updated_at']->toDateTime()->format('c') : $property['updated_at']) : null,
                ];
            }
            
            return response()->json([
                'data' => $propertiesArray,
                'total' => $total,
                'per_page' => $perPage,
                'current_page' => $page,
                'last_page' => ceil($total / $perPage)
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ], 500);
        }
    }

    public function store(Request $r)
    {
        $data = $r->validate([
            'title'=>'required|string|max:160',
            'description'=>'nullable|string',
            'price'=>'required|numeric|min:0',
            'city'=>'required|string|max:100',
            'district'=>'nullable|string|max:120',
            'rooms'=>'required|integer|min:0',
            'baths'=>'required|integer|min:0',
            'area'=>'required|integer|min:0',
            'lat'=>'nullable|numeric',
            'lng'=>'nullable|numeric',
            'images'=>'array',
            'features'=>'array'
        ]);
        $data['owner_id'] = (string)$r->user()->_id;
        $prop = Property::create($data);
        return response()->json($prop, 201);
    }

    public function show(string $id)
    {
        try {
            $prop = Property::find($id);
            
            if (!$prop) {
                return response()->json([
                    'message' => 'Job not found',
                    'error' => 'NOT_FOUND'
                ], 404);
            }
            
            // Convert to array and ensure _id is present
            $jobData = $prop->toArray();
            if (isset($jobData['id'])) {
                $jobData['_id'] = $jobData['id'];
                unset($jobData['id']);
            }
            
            return response()->json([
                'data' => $jobData,
                'message' => 'Job retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to retrieve job',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $r, string $id)
    {
        $prop = Property::findOrFail($id);
        if ((string)$r->user()->_id !== ($prop->owner_id ?? '')) {
            return response()->json(['success'=>false,'error'=>['code'=>'FORBIDDEN','message'=>'Not owner']], 403);
        }
        $data = $r->validate([
            'title'=>'sometimes|required|string|max:160',
            'description'=>'nullable|string',
            'price'=>'nullable|numeric|min:0',
            'city'=>'sometimes|required|string|max:100',
            'district'=>'nullable|string|max:120',
            'rooms'=>'nullable|integer|min:0',
            'baths'=>'nullable|integer|min:0',
            'area'=>'nullable|integer|min:0',
            'lat'=>'nullable|numeric',
            'lng'=>'nullable|numeric',
            'images'=>'array',
            'features'=>'array'
        ]);
        $prop->update($data);
        return response()->json($prop);
    }

    public function destroy(Request $r, string $id)
    {
        $prop = Property::findOrFail($id);
        if ((string)$r->user()->_id !== ($prop->owner_id ?? '')) {
            return response()->json(['success'=>false,'error'=>['code'=>'FORBIDDEN','message'=>'Not owner']], 403);
        }
        $prop->delete();
        return response()->json(['message' => 'Property deleted successfully']);
    }

    /**
     * Get filter options for the frontend
     */
    public function getFilterOptions()
    {
        try {
            $collection = \DB::connection('mongodb')->getCollection('properties');
            
            // Get unique cities
            $cities = $collection->distinct('city');
            $cities = array_filter($cities); // Remove empty values
            
            // Get price range
            $priceStats = $collection->aggregate([
                [
                    '$group' => [
                        '_id' => null,
                        'min_price' => ['$min' => '$price'],
                        'max_price' => ['$max' => '$price']
                    ]
                ]
            ])->toArray();
            
            $priceRange = [
                'min' => $priceStats[0]['min_price'] ?? 0,
                'max' => $priceStats[0]['max_price'] ?? 1000000
            ];
            
            // Get rooms range
            $roomsStats = $collection->aggregate([
                [
                    '$group' => [
                        '_id' => null,
                        'min_rooms' => ['$min' => '$rooms'],
                        'max_rooms' => ['$max' => '$rooms']
                    ]
                ]
            ])->toArray();
            
            $roomsRange = [
                'min' => $roomsStats[0]['min_rooms'] ?? 0,
                'max' => $roomsStats[0]['max_rooms'] ?? 10
            ];
            
            return response()->json([
                'cities' => array_values($cities),
                'price_range' => $priceRange,
                'rooms_range' => $roomsRange
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
