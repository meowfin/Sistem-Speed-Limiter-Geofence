<?php

namespace Database\Seeders;

use App\Models\Geofence;
use App\Services\MqttService;
use Illuminate\Database\Seeder;

class FreeZoneSeeder extends Seeder
{
    public function run(): void
    {
        Geofence::truncate();

        app(MqttService::class)->syncZonesToEsp();
    }
}