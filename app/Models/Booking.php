<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'reference_code',
        'division',
        'service_or_vehicle',
        'full_name',
        'phone',
        'email',
        'vehicle_model_or_pickup',
        'preferred_date',
        'notes',
        'status',
    ];
}
