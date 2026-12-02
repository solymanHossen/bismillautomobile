<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\RentCar;
use App\Models\RentCarBooking;
use App\Models\RentCarRoute;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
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
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/rent-car-form', [
            'car' => null,
        ]);
    }

    public function edit(RentCar $rentCar): Response
    {
        return Inertia::render('admin/rent-car-form', [
            'car' => $rentCar->toFrontendArray(),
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

        RentCar::create([
            'slug' => $slug,
            'category' => $validated['category'],
            'seat_group' => $validated['seat_group'],
            'models' => $validated['models'],
            'bengali' => $validated['bengali'] ?? null,
            'passengers' => $validated['passengers'],
            'luggage' => $validated['luggage'],
            'image' => $image,
            'description' => $validated['description'],
            'suitable' => $validated['suitable'] ?? null,
            'driver_name' => $validated['driver_name'] ?? null,
            'driver_phone' => $validated['driver_phone'] ?? null,
            'fitness_expiry' => $validated['fitness_expiry'] ?? null,
            'tax_token_expiry' => $validated['tax_token_expiry'] ?? null,
            'insurance_expiry' => $validated['insurance_expiry'] ?? null,
            'sort_order' => $validated['sort_order'] ?? ($maxOrder + 1),
            'is_active' => $validated['is_active'] ?? true,
        ]);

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

        $rentCar->update([
            'slug' => $slug,
            'category' => $validated['category'],
            'seat_group' => $validated['seat_group'],
            'models' => $validated['models'],
            'bengali' => $validated['bengali'] ?? null,
            'passengers' => $validated['passengers'],
            'luggage' => $validated['luggage'],
            'image' => $image,
            'description' => $validated['description'],
            'suitable' => $validated['suitable'] ?? null,
            'driver_name' => $validated['driver_name'] ?? $rentCar->driver_name,
            'driver_phone' => $validated['driver_phone'] ?? $rentCar->driver_phone,
            'fitness_expiry' => $validated['fitness_expiry'] ?? $rentCar->fitness_expiry,
            'tax_token_expiry' => $validated['tax_token_expiry'] ?? $rentCar->tax_token_expiry,
            'insurance_expiry' => $validated['insurance_expiry'] ?? $rentCar->insurance_expiry,
            'sort_order' => $validated['sort_order'] ?? $rentCar->sort_order,
            'is_active' => $validated['is_active'] ?? $rentCar->is_active,
        ]);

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
        $currentOrder = $rentCar->sort_order;
        $rentCar->update(['sort_order' => $swapWith->sort_order]);
        $swapWith->update(['sort_order' => $currentOrder]);

        return back()->with('success', 'Rent Car order updated.');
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
        $filename = Str::uuid()->toString() . '.' . $ext;
        $path = $file->storeAs($folder, $filename, 'public');

        return '/storage/' . $path;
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
            'category' => ['required', Rule::in(['Private Car', 'Noah Microbus', 'HiAce Van', 'SUV'])],
            'seat_group' => ['required', Rule::in(['4', '7-8', '11-14'])],
            'bengali' => ['nullable', 'string', 'max:150'],
            'passengers' => ['required', 'string', 'max:100'],
            'luggage' => ['required', 'string', 'max:100'],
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
            'is_active' => ['nullable', 'boolean'],
        ]);
    }
}
