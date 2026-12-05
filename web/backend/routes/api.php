<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CommandController;
use App\Http\Controllers\Api\PackageController;
use App\Http\Controllers\Api\TelemetryController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Telemetri, Geofence, & Riwayat Riset CSV
    Route::get('/telemetries', [TelemetryController::class, 'index']);
    Route::get('/telemetries/sessions', [TelemetryController::class, 'sessions']);
    Route::get('/telemetries/export-csv', [TelemetryController::class, 'exportCsv']);
    Route::get('/geofences', [TelemetryController::class, 'geofences']);
    Route::get('/activities', [TelemetryController::class, 'activities']);

    // Reset sesi (tersedia di kedua dashboard)
    Route::post('/command/reset', [CommandController::class, 'reset']);

    // Khusus Operator: Lock/Unlock Servo & Tuning/Mode PID
    Route::middleware('role:operator')->group(function () {
        Route::post('/command/lock', [CommandController::class, 'lock']);
        Route::post('/command/unlock', [CommandController::class, 'unlock']);
        Route::post('/command/pid', [CommandController::class, 'setPid']);
        Route::post('/command/pid-mode', [CommandController::class, 'setPidMode']);
    });

    // Manajemen SCM QR Code
    Route::get('/packages', [PackageController::class, 'index']);
    Route::post('/packages', [PackageController::class, 'store']);
    Route::post('/packages/verify-scan', [PackageController::class, 'verifyScan']);
    Route::delete('/packages/{package}', [PackageController::class, 'destroy']);
});