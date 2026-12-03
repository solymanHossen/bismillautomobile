<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class EmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    } // Permission middleware protects every route.

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:160'], 'phone' => ['nullable', 'string', 'max:30', 'regex:/^[+0-9()\s-]+$/'],
            'designation' => ['nullable', 'string', 'max:100'], 'joined_on' => ['required', 'date_format:Y-m-d'],
            'ended_on' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:joined_on'],
            'salary_type' => ['required', Rule::in(['daily', 'monthly'])], 'salary_amount' => ['required', 'integer', 'min:0', 'max:10000000'],
            'weekly_off' => ['nullable', 'integer', 'between:0,6'],
            'casual_allowance' => ['required', 'integer', 'between:0,366'], 'sick_allowance' => ['required', 'integer', 'between:0,366'], 'annual_allowance' => ['required', 'integer', 'between:0,366'],
            'emergency_contact' => ['nullable', 'string', 'max:160'], 'address' => ['nullable', 'string', 'max:500'],
        ];
    }
}
