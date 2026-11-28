<?php

namespace Database\Seeders;

use App\Models\Geofence;
use App\Services\MqttService;
use Illuminate\Database\Seeder;

class HomeSchoolZoneSeeder extends Seeder
{
    public function run(): void
    {
        Geofence::truncate();

        Geofence::create([
            'name'          => 'Uji Rumah Zona Sekolah',
            'zone_category' => 'school',
            'type'          => 'circle',
            'center_lat'    => -7.432324,
            'center_lng'    => 109.339523,
            'radius_meters' => 50,
        ]);

        app(MqttService::class)->syncZonesToEsp();
    }
}