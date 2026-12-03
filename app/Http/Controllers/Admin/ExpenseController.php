<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EmployeePayment;
use App\Models\Expense;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    public function index(Request $request): Response
    {
        $category = (string) $request->query('category', 'all');
        $query = Expense::query()->withExists('employeePayment')->latest('expense_date')->latest('id');

        if ($category !== 'all' && in_array($category, ['shop_rent', 'utility', 'salary', 'parts_purchase', 'maintenance', 'other'], true)) {
            $query->where('category', $category);
        }

        $expenses = $query->get();

        $thisMonthTotal = (int) Expense::query()
            ->whereBetween('expense_date', [now()->startOfMonth()->toDateString(), now()->endOfMonth()->toDateString()])
            ->sum('amount');

        $todayTotal = (int) Expense::query()
            ->whereDate('expense_date', today()->toDateString())
            ->sum('amount');

        return Inertia::render('admin/expenses', [
            'expenses' => $expenses->map->toFrontendArray()->values(),
            'summary' => [
                'todayTotal' => $todayTotal,
                'thisMonthTotal' => $thisMonthTotal,
                'filteredTotal' => (int) $expenses->sum('amount'),
            ],
            'activeCategory' => $category,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'category' => ['required', Rule::in(['shop_rent', 'utility', 'salary', 'parts_purchase', 'maintenance', 'other'])],
            'amount' => ['required', 'integer', 'min:1'],
            'expense_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:400'],
        ]);

        Expense::create([
            'title' => trim($validated['title']),
            'category' => $validated['category'],
            'amount' => (int) $validated['amount'],
            'expense_date' => $validated['expense_date'],
            'notes' => $validated['notes'] ?? null,
            'actor_name' => $request->user()?->name ?? 'Admin',
        ]);

        return back()->with('success', 'Expense recorded successfully.');
    }

    public function destroy(Expense $expense): RedirectResponse
    {
        if (EmployeePayment::query()->where('expense_id', $expense->id)->exists()) {
            throw ValidationException::withMessages(['expense' => 'This expense is linked to payroll. Void the employee transaction from Employees to correct both records.']);
        }
        $title = $expense->title;
        $expense->delete();

        return back()->with('success', "Expense \"{$title}\" deleted.");
    }
}
