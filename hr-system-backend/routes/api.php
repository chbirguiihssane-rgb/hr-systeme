<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\PositionController;
use App\Http\Controllers\LeaveController;
use App\Http\Controllers\CertificateController;
use App\Http\Controllers\ContractController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\ManagerController;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);
Route::post('/contact', [ContactController::class, 'sendMessage']);

// Routes publiques pour le formulaire d'inscription
Route::get('/departments', [DepartmentController::class, 'index']);
Route::get('/positions', [PositionController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);
    Route::get('/user/employee-profile', [AuthController::class, 'getEmployeeProfile']);

    // Routes pour gérer les approbations (admin seulement)
    Route::get('/users/pending', [AuthController::class, 'getPendingUsers']);
    Route::post('/users/{userId}/approve', [AuthController::class, 'approveUser']);
    Route::post('/users/{userId}/reject', [AuthController::class, 'rejectUser']);
    Route::post('/admin/create-manager', [AuthController::class, 'createManager']);

    // Routes pour les managers
    Route::get('/manager/team', [ManagerController::class, 'getMyTeam']);
    Route::get('/manager/stats', [ManagerController::class, 'getDepartmentStats']);
    Route::get('/manager/leaves', [ManagerController::class, 'getDepartmentLeaves']);
    Route::patch('/manager/leaves/{leaveId}/status', [ManagerController::class, 'updateLeaveStatus']);
    Route::post('/manager/my-leaves', [ManagerController::class, 'createManagerLeave']);
    Route::get('/manager/my-leaves', [ManagerController::class, 'getManagerLeaves']);
    Route::get('/manager/certificates', [ManagerController::class, 'getDepartmentCertificates']);
    Route::patch('/manager/certificates/{certificateId}/status', [ManagerController::class, 'updateCertificateStatus']);
    Route::post('/manager/my-certificates', [ManagerController::class, 'createManagerCertificate']);
    Route::get('/manager/my-certificates', [ManagerController::class, 'getManagerCertificates']);

    // Managers CRUD (admin)
    Route::get('/managers', [ManagerController::class, 'listManagers']);
    Route::put('/managers/{id}', [ManagerController::class, 'updateManager']);
    Route::delete('/managers/{id}', [ManagerController::class, 'deleteManager']);

    // Resources routes
    Route::apiResource('employees', EmployeeController::class);
    Route::post('departments', [DepartmentController::class, 'store']);
    Route::put('departments/{department}', [DepartmentController::class, 'update']);
    Route::patch('departments/{department}', [DepartmentController::class, 'update']);
    Route::delete('departments/{department}', [DepartmentController::class, 'destroy']);
    Route::get('/departments/{id}/manager', [DepartmentController::class, 'getManager']);
    Route::post('positions', [PositionController::class, 'store']);
    Route::put('positions/{position}', [PositionController::class, 'update']);
    Route::patch('positions/{position}', [PositionController::class, 'update']);
    Route::delete('positions/{position}', [PositionController::class, 'destroy']);
    Route::apiResource('leaves', LeaveController::class);
    Route::patch('/leaves/{leave}/status', [LeaveController::class, 'updateStatus']);
    Route::apiResource('certificates', CertificateController::class);
    Route::patch('/certificates/{certificate}/status', [CertificateController::class, 'updateStatus']);
    Route::apiResource('contracts', ContractController::class);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::post('/notifications/mark-all-read', [NotificationController::class, 'markAllAsRead']);
    Route::apiResource('notifications', NotificationController::class);
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);

    // Messages routes
    Route::apiResource('messages', MessageController::class);
    Route::patch('/messages/{message}/read', [MessageController::class, 'markAsRead']);
});
