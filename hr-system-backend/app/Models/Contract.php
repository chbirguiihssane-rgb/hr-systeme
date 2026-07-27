<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Contract extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'type',
        'start_date',
        'end_date',
        'status',
        'signatory_type',
        'signatory_name',
        'contract_photo',
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }
}
