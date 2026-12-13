<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\RentCar;
use App\Models\RentCarCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class RentCarCategoryController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $normalized = trim((string) preg_replace('/\s+/', ' ', (string) $request->input('name', '')));
        $request->merge(['name' => $normalized]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:60'],
        ]);

        $name = $validated['name'];

        $duplicate = RentCarCategory::query()
            ->whereRaw('LOWER(name) = ?', [mb_strtolower($name)])
            ->exists();

        if ($duplicate) {
            throw ValidationException::withMessages([
                'name' => "Category \"{$name}\" already exists.",
            ]);
        }

        $maxOrder = (int) RentCarCategory::query()->max('sort_order');

        $category = RentCarCategory::create([
            'name' => $name,
            'slug' => RentCarCategory::generateUniqueSlug($name),
            'sort_order' => $maxOrder + 1,
        ]);

        return back()->with('success', "Category \"{$category->name}\" created.");
    }

    public function update(Request $request, RentCarCategory $rentCarCategory): RedirectResponse
    {
        $normalized = trim((string) preg_replace('/\s+/', ' ', (string) $request->input('name', '')));
        $request->merge(['name' => $normalized]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:60'],
        ]);

        $name = $validated['name'];

        $duplicate = RentCarCategory::query()
            ->where('id', '!=', $rentCarCategory->id)
            ->whereRaw('LOWER(name) = ?', [mb_strtolower($name)])
            ->exists();

        if ($duplicate) {
            throw ValidationException::withMessages([
                'name' => "Category \"{$name}\" already exists.",
            ]);
        }

        $oldName = $rentCarCategory->name;

        DB::transaction(function () use ($rentCarCategory, $oldName, $name): void {
            $rentCarCategory->update([
                'name' => $name,
                'slug' => RentCarCategory::generateUniqueSlug($name, $rentCarCategory->id),
            ]);

            if ($oldName !== $name) {
                RentCar::query()
                    ->where('category', $oldName)
                    ->get()
                    ->each(function (RentCar $car) use ($name): void {
                        $car->update(['category' => $name]);
                    });
            }
        });

        return back()->with('success', "Category renamed to \"{$name}\".");
    }

    public function destroy(Request $request, RentCarCategory $rentCarCategory): RedirectResponse
    {
        if (RentCarCategory::query()->count() <= 1) {
            throw ValidationException::withMessages([
                'category' => 'At least one category must remain in the system. Create another category first.',
            ]);
        }

        $affectedCars = RentCar::query()
            ->where('category', $rentCarCategory->name)
            ->get();

        $carsCount = $affectedCars->count();
        $targetCategory = null;

        if ($carsCount > 0) {
            $validated = $request->validate(
                [
                    'reassign_to_id' => [
                        'required',
                        'integer',
                        Rule::notIn([$rentCarCategory->id]),
                        Rule::exists('rent_car_categories', 'id'),
                    ],
                ],
                [
                    'reassign_to_id.required' => "This category is assigned to {$carsCount} vehicle(s). Please choose a target category to move them to before deleting.",
                    'reassign_to_id.not_in' => 'Please select a different category to move the vehicles into.',
                ],
            );

            $targetCategory = RentCarCategory::query()->findOrFail((int) $validated['reassign_to_id']);
        }

        $deletedName = $rentCarCategory->name;

        DB::transaction(function () use ($rentCarCategory, $affectedCars, $targetCategory): void {
            if ($targetCategory !== null) {
                foreach ($affectedCars as $car) {
                    $car->update(['category' => $targetCategory->name]);
                }
            }

            $rentCarCategory->delete();
        });

        $message = $targetCategory !== null
            ? "Category \"{$deletedName}\" deleted and {$carsCount} vehicle(s) moved to \"{$targetCategory->name}\"."
            : "Category \"{$deletedName}\" deleted.";

        return back()->with('success', $message);
    }
}
