<?php

namespace Database\Seeders;

use App\Models\Geofence;
use App\Services\MqttService;
use Illuminate\Database\Seeder;

class SchoolZoneSeeder extends Seeder
{
    public function run(): void
    {
        Geofence::truncate();

        Geofence::create([
            'name'          => 'Demo Zona Sekolah',
            'zone_category' => 'school',
            'type'          => 'circle',
            'center_lat'    => -7.428874,
            'center_lng'    => 109.336211,
            'radius_meters' => 50,
        ]);

        app(MqttService::class)->syncZonesToEsp();
    }
}