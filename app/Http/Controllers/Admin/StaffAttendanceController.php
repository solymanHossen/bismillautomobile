<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class StaffAttendanceController extends Controller
{
    public function index(Request $request): RedirectResponse
    {
        $data = $request->validate(['date' => ['sometimes', 'date_format:Y-m-d']]);

        return to_route('admin.employees.index', ['tab' => 'attendance', 'date' => $data['date'] ?? now('Asia/Dhaka')->toDateString()]);
    }
}
