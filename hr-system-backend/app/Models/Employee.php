<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    use HasFactory;

    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'cin',
        'birth_date',
        'phone',
        'address',
        'hire_date',
        'department_id',
        'position_id',
        'salary',
        'status',
        'photo',
    ];

    protected $casts = [
        'birth_date' => 'date',
        'hire_date' => 'date',
        'salary' => 'decimal:2',
    ];

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function position()
    {
        return $this->belongsTo(Position::class);
    }

    public function leaves()
    {
        return $this->hasMany(Leave::class);
    }

    public function certificates()
    {
        return $this->hasMany(Certificate::class);
    }

    public function contracts()
    {
        return $this->hasMany(Contract::class);
    }

    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}
