<?php

namespace Database\Seeders;

use App\Models\Geofence;
use App\Services\MqttService;
use Illuminate\Database\Seeder;

class GeofenceSeeder extends Seeder
{
    public function run(): void
    {
        Geofence::truncate();

        // 1. Jalur Simulasi Tol (Polyline)
        Geofence::create([
            'name'          => 'Zona Tol',
            'zone_category' => 'toll',
            'type'          => 'polyline',
            'radius_meters' => 15,
            'path_points'   => [
                ['lat' => -7.432459, 'lng' => 109.340260],
                ['lat' => -7.432418, 'lng' => 109.339793],
            ],
        ]);

        // 2. Zona Sekolah
        Geofence::create([
            'name'          => 'Zona Sekolah 2',
            'zone_category' => 'school',
            'type'          => 'circle',
            'center_lat'    => -7.432419,
            'center_lng'    => 109.339589,
            'radius_meters' => 10,
        ]);

        // 3. Tujuan (Zona Unlock)
        Geofence::create([
            'name'          => 'Tujuan (Zona Unlock)',
            'zone_category' => 'destination',
            'type'          => 'circle',
            'center_lat'    => -7.432395,
            'center_lng'    => 109.339322,
            'radius_meters' => 10,
        ]);

        app(MqttService::class)->syncZonesToEsp();
    }
}