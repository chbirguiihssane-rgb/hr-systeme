<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Certificate extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'employee_name',
        'user_id',
        'type',
        'request_date',
        'start_date',
        'end_date',
        'issue_date',
        'status',
        'purpose',
        'notes',
        'photo_url',
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }

    public function user()
    {
        return $this->belongsTo(\App\Models\User::class);
    }
}
