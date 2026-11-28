<?php

namespace Database\Seeders;

use App\Models\Geofence;
use App\Services\MqttService;
use Illuminate\Database\Seeder;

class DestinationZoneSeeder extends Seeder
{
    public function run(): void
    {
        Geofence::truncate();

        Geofence::create([
            'name'          => 'Demo Tujuan (Unlock)',
            'zone_category' => 'destination',
            'type'          => 'circle',
            'center_lat'    => -7.428687,
            'center_lng'    => 109.337354,
            'radius_meters' => 50,
        ]);

        app(MqttService::class)->syncZonesToEsp();
    }
}