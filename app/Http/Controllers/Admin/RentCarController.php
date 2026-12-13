<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\RentCar;
use App\Models\RentCarCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RentCarController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/rent-cars', [
            'cars' => RentCar::query()
                ->ordered()
                ->get()
                ->map
                ->toFrontendArray()
                ->values(),
            'homeCars' => RentCar::homeFeatured(3)
                ->map(fn (RentCar $car, int $index) => [
                    'slot' => $index + 1,
                    'id' => $car->id,
                    'models' => $car->models,
                    'category' => $car->category,
                    'image' => $car->image ?: '/images/stock/photo-1549399542-7e3f8b79c341.webp',
                    'isPinned' => $car->home_slot !== null,
                    'homeSlot' => $car->home_slot,
                ])
                ->values(),
            'categories' => RentCarCategory::listForAdmin(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/rent-car-form', [
            'car' => null,
            'categories' => RentCarCategory::listForAdmin(),
        ]);
    }

    public function edit(RentCar $rentCar): Response
    {
        return Inertia::render('admin/rent-car-form', [
            'car' => $rentCar->toFrontendArray(),
            'categories' => RentCarCategory::listForAdmin(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateCar($request);
        $slug = $validated['slug'];

        $image = ($validated['image'] ?? null) ?: null;
        if ($request->hasFile('image_file')) {
            $image = $this->storeInFolder($request->file('image_file'), "rent-cars/{$slug}");
        }

        $maxOrder = (int) RentCar::query()->max('sort_order');
        $homeSlot = isset($validated['home_slot']) ? (int) $validated['home_slot'] : null;

        DB::transaction(function () use ($validated, $slug, $image, $maxOrder, $homeSlot): void {
            if ($homeSlot !== null) {
                RentCar::query()
                    ->where('home_slot', $homeSlot)
                    ->update(['home_slot' => null]);
            }

            RentCar::create([
                'slug' => $slug,
                'category' => $validated['category'],
                'seat_group' => $validated['seat_group'],
                'models' => $validated['models'],
                'bengali' => $validated['bengali'] ?? null,
                'passengers' => $validated['passengers'],
                'luggage' => $validated['luggage'],
                'ac_label' => ($validated['ac_label'] ?? null) ?: null,
                'image' => $image,
                'description' => $validated['description'],
                'suitable' => $validated['suitable'] ?? null,
                'driver_name' => $validated['driver_name'] ?? null,
                'driver_phone' => $validated['driver_phone'] ?? null,
                'fitness_expiry' => $validated['fitness_expiry'] ?? null,
                'tax_token_expiry' => $validated['tax_token_expiry'] ?? null,
                'insurance_expiry' => $validated['insurance_expiry'] ?? null,
                'sort_order' => $validated['sort_order'] ?? ($maxOrder + 1),
                'home_slot' => $homeSlot,
                'is_active' => $validated['is_active'] ?? true,
            ]);
        });

        return redirect()
            ->route('admin.rent-cars.index')
            ->with('success', "Rent Car \"{$validated['models']}\" added successfully.");
    }

    public function update(Request $request, RentCar $rentCar): RedirectResponse
    {
        $validated = $this->validateCar($request, $rentCar->id);
        $slug = $validated['slug'];

        $image = ($validated['image'] ?? null) ?: $rentCar->image;
        if ($request->hasFile('image_file')) {
            $this->deleteLocalStorageFile($rentCar->image);
            $image = $this->storeInFolder($request->file('image_file'), "rent-cars/{$slug}");
        }

        $hasHomeSlot = $request->exists('home_slot');
        $newHomeSlot = $hasHomeSlot
            ? (isset($validated['home_slot']) ? (int) $validated['home_slot'] : null)
            : $rentCar->home_slot;

        DB::transaction(function () use ($request, $rentCar, $validated, $slug, $image, $newHomeSlot): void {
            $previousHomeSlot = $rentCar->home_slot;

            if ($newHomeSlot !== null && $newHomeSlot !== $previousHomeSlot) {
                $occupant = RentCar::query()
                    ->where('home_slot', $newHomeSlot)
                    ->where('id', '!=', $rentCar->id)
                    ->first();

                if ($occupant) {
                    $occupant->update(['home_slot' => $previousHomeSlot]);
                }
            }

            $rentCar->update([
                'slug' => $slug,
                'category' => $validated['category'],
                'seat_group' => $validated['seat_group'],
                'models' => $validated['models'],
                'bengali' => $validated['bengali'] ?? null,
                'passengers' => $validated['passengers'],
                'luggage' => $validated['luggage'],
                'ac_label' => $request->exists('ac_label')
                    ? (($validated['ac_label'] ?? null) ?: null)
                    : $rentCar->ac_label,
                'image' => $image,
                'description' => $validated['description'],
                'suitable' => $validated['suitable'] ?? null,
                'driver_name' => $validated['driver_name'] ?? $rentCar->driver_name,
                'driver_phone' => $validated['driver_phone'] ?? $rentCar->driver_phone,
                'fitness_expiry' => $validated['fitness_expiry'] ?? $rentCar->fitness_expiry,
                'tax_token_expiry' => $validated['tax_token_expiry'] ?? $rentCar->tax_token_expiry,
                'insurance_expiry' => $validated['insurance_expiry'] ?? $rentCar->insurance_expiry,
                'sort_order' => $validated['sort_order'] ?? $rentCar->sort_order,
                'home_slot' => $newHomeSlot,
                'is_active' => $validated['is_active'] ?? $rentCar->is_active,
            ]);
        });

        return redirect()
            ->route('admin.rent-cars.index')
            ->with('success', "Rent Car \"{$rentCar->models}\" updated successfully.");
    }

    public function toggle(RentCar $rentCar): RedirectResponse
    {
        $rentCar->update([
            'is_active' => ! $rentCar->is_active,
        ]);

        $state = $rentCar->is_active ? 'activated' : 'hidden';

        return back()->with('success', "Rent Car \"{$rentCar->models}\" {$state}.");
    }

    public function move(Request $request, RentCar $rentCar): RedirectResponse
    {
        $request->validate([
            'direction' => ['required', Rule::in(['up', 'down'])],
        ]);

        $ordered = RentCar::query()->ordered()->get()->values();
        $index = $ordered->search(fn (RentCar $item) => $item->id === $rentCar->id);

        if ($index === false) {
            return back();
        }

        $targetIndex = $request->string('direction')->toString() === 'up' ? $index - 1 : $index + 1;
        if ($targetIndex < 0 || $targetIndex >= $ordered->count()) {
            return back();
        }

        $swapWith = $ordered->get($targetIndex);
        $ordered[$index] = $swapWith;
        $ordered[$targetIndex] = $rentCar;

        DB::transaction(function () use ($ordered): void {
            foreach ($ordered as $position => $item) {
                RentCar::query()->whereKey($item->id)->update(['sort_order' => $position + 1]);
            }
        });

        return back()->with('success', 'Rent Car order updated.');
    }

    public function reorder(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['required', 'integer', 'distinct', 'exists:rent_cars,id'],
        ]);

        DB::transaction(function () use ($validated): void {
            $submittedIds = array_values(array_map('intval', $validated['ids']));
            $allIds = RentCar::query()->ordered()->pluck('id')->map(fn ($id) => (int) $id)->all();

            $submittedSet = array_flip($submittedIds);
            $finalIds = [];
            $subIndex = 0;

            foreach ($allIds as $existingId) {
                if (isset($submittedSet[$existingId])) {
                    $finalIds[] = $submittedIds[$subIndex++];
                } else {
                    $finalIds[] = $existingId;
                }
            }

            foreach ($finalIds as $position => $id) {
                RentCar::query()->whereKey($id)->update(['sort_order' => $position + 1]);
            }
        });

        if ($request->expectsJson()) {
            return response()->json(['ok' => true]);
        }

        return back()->with('success', 'Rent Car order updated.');
    }

    public function updateHomeSlot(Request $request, RentCar $rentCar): RedirectResponse
    {
        $validated = $request->validate([
            'home_slot' => ['nullable', 'integer', Rule::in([1, 2, 3])],
        ]);

        $newSlot = isset($validated['home_slot']) ? (int) $validated['home_slot'] : null;

        DB::transaction(function () use ($rentCar, $newSlot): void {
            $previousSlot = $rentCar->home_slot;

            if ($newSlot !== null && $newSlot !== $previousSlot) {
                $occupant = RentCar::query()
                    ->where('home_slot', $newSlot)
                    ->where('id', '!=', $rentCar->id)
                    ->first();

                if ($occupant) {
                    $occupant->update(['home_slot' => $previousSlot]);
                }
            }

            $rentCar->update(['home_slot' => $newSlot]);
        });

        $message = $newSlot !== null
            ? "Rent Car \"{$rentCar->models}\" set to Home Card #{$newSlot}."
            : "Rent Car \"{$rentCar->models}\" reset to auto homepage order.";

        return back()->with('success', $message);
    }

    public function destroy(RentCar $rentCar): RedirectResponse
    {
        $this->deleteLocalStorageFile($rentCar->image);
        $models = $rentCar->models;
        $rentCar->delete();

        return back()->with('success', "Rent Car \"{$models}\" removed.");
    }

    private function storeInFolder(UploadedFile $file, string $folder): string
    {
        $ext = strtolower($file->getClientOriginalExtension() ?: 'webp');
        $filename = Str::uuid()->toString().'.'.$ext;
        $path = $file->storeAs($folder, $filename, 'public');

        return '/storage/'.$path;
    }

    private function deleteLocalStorageFile(?string $url): void
    {
        if ($url && str_starts_with($url, '/storage/')) {
            Storage::disk('public')->delete(str_replace('/storage/', '', $url));
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function validateCar(Request $request, ?int $ignoreId = null): array
    {
        $rawSlug = $request->input('slug') ?: $request->input('models', '');
        $request->merge([
            'slug' => Str::slug((string) $rawSlug),
        ]);

        return $request->validate([
            'models' => ['required', 'string', 'max:120'],
            'slug' => [
                'required',
                'string',
                'max:120',
                'alpha_dash',
                Rule::unique('rent_cars', 'slug')->ignore($ignoreId),
            ],
            'category' => ['required', 'string', 'max:60', Rule::exists('rent_car_categories', 'name')],
            'seat_group' => ['required', Rule::in(['4', '7-8', '11-14'])],
            'bengali' => ['nullable', 'string', 'max:150'],
            'passengers' => ['required', 'string', 'max:100'],
            'luggage' => ['required', 'string', 'max:100'],
            'ac_label' => ['nullable', 'string', 'max:60'],
            'image' => ['nullable', 'string', 'max:500'],
            'image_file' => ['nullable', 'image', 'max:6144'],
            'description' => ['required', 'string', 'max:1000'],
            'suitable' => ['nullable', 'string', 'max:255'],
            'driver_name' => ['nullable', 'string', 'max:120'],
            'driver_phone' => ['nullable', 'string', 'max:30'],
            'fitness_expiry' => ['nullable', 'date'],
            'tax_token_expiry' => ['nullable', 'date'],
            'insurance_expiry' => ['nullable', 'date'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'home_slot' => ['nullable', 'integer', Rule::in([1, 2, 3])],
            'is_active' => ['nullable', 'boolean'],
        ]);
    }
}
