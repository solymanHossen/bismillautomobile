<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\WorkshopService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/services', [
            'services' => WorkshopService::query()
                ->ordered()
                ->get()
                ->map
                ->toFrontendArray()
                ->values(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/service-form', [
            'service' => null,
        ]);
    }

    public function edit(WorkshopService $service): Response
    {
        return Inertia::render('admin/service-form', [
            'service' => $service->toFrontendArray(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateService($request);
        $slug = $validated['slug'];

        $iconImage = $validated['icon_image'] ?? null;
        if ($request->hasFile('icon_image_file')) {
            $iconImage = $this->storeInFolder($request->file('icon_image_file'), "services/{$slug}/icons");
        }

        $heroImage = ($validated['hero_image'] ?? null) ?: null;
        if ($request->hasFile('hero_image_file')) {
            $heroImage = $this->storeInFolder($request->file('hero_image_file'), "services/{$slug}/hero");
        }

        $gallery = $validated['gallery'] ?? [];
        if ($request->hasFile('gallery_files')) {
            foreach ($request->file('gallery_files') as $idx => $file) {
                if ($file instanceof UploadedFile) {
                    $storedUrl = $this->storeInFolder($file, "services/{$slug}/gallery");
                    $caption = $request->input("gallery_captions.{$idx}") ?: "{$validated['title']} — Workshop Gallery";
                    $gallery[] = [
                        'url' => $storedUrl,
                        'caption' => $caption,
                    ];
                }
            }
        }

        $maxOrder = (int) WorkshopService::query()->max('sort_order');

        WorkshopService::create([
            'slug' => $slug,
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'],
            'service_key' => ($validated['service_key'] ?? null) ?: $validated['title'],
            'icon_name' => $validated['icon_name'],
            'icon_image' => $iconImage,
            'headline_main' => $validated['headline_main'],
            'headline_accent' => $validated['headline_accent'],
            'description' => $validated['description'],
            'hero_image' => $heroImage,
            'gallery' => $gallery,
            'turnaround' => $validated['turnaround'],
            'warranty' => $validated['warranty'],
            'bay_spec' => $validated['bay_spec'],
            'vehicle_scope' => $validated['vehicle_scope'],
            'included_checks' => $validated['included_checks'] ?? [],
            'equipment' => $validated['equipment'] ?? [],
            'faqs' => $validated['faqs'] ?? [],
            'sort_order' => $validated['sort_order'] ?? ($maxOrder + 1),
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return redirect()
            ->route('admin.services.index')
            ->with('success', "Service \"{$validated['title']}\" created successfully.");
    }

    public function update(Request $request, WorkshopService $service): RedirectResponse
    {
        $validated = $this->validateService($request, $service->id);
        $slug = $validated['slug'];

        $iconImage = $validated['icon_image'] ?? $service->icon_image;
        if ($request->hasFile('icon_image_file')) {
            $this->deleteLocalStorageFile($service->icon_image);
            $iconImage = $this->storeInFolder($request->file('icon_image_file'), "services/{$slug}/icons");
        }

        $heroImage = ($validated['hero_image'] ?? null) ?: $service->hero_image;
        if ($request->hasFile('hero_image_file')) {
            $this->deleteLocalStorageFile($service->hero_image);
            $heroImage = $this->storeInFolder($request->file('hero_image_file'), "services/{$slug}/hero");
        }

        $gallery = $validated['gallery'] ?? ($service->gallery ?? []);
        if ($request->hasFile('gallery_files')) {
            foreach ($request->file('gallery_files') as $idx => $file) {
                if ($file instanceof UploadedFile) {
                    $storedUrl = $this->storeInFolder($file, "services/{$slug}/gallery");
                    $caption = $request->input("gallery_captions.{$idx}") ?: "{$validated['title']} — Workshop Gallery";
                    $gallery[] = [
                        'url' => $storedUrl,
                        'caption' => $caption,
                    ];
                }
            }
        }

        $service->update([
            'slug' => $slug,
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'],
            'service_key' => ($validated['service_key'] ?? null) ?: $validated['title'],
            'icon_name' => $validated['icon_name'],
            'icon_image' => $iconImage,
            'headline_main' => $validated['headline_main'],
            'headline_accent' => $validated['headline_accent'],
            'description' => $validated['description'],
            'hero_image' => $heroImage,
            'gallery' => $gallery,
            'turnaround' => $validated['turnaround'],
            'warranty' => $validated['warranty'],
            'bay_spec' => $validated['bay_spec'],
            'vehicle_scope' => $validated['vehicle_scope'],
            'included_checks' => $validated['included_checks'] ?? $service->included_checks,
            'equipment' => $validated['equipment'] ?? $service->equipment,
            'faqs' => $validated['faqs'] ?? $service->faqs,
            'sort_order' => $validated['sort_order'] ?? $service->sort_order,
            'is_active' => $validated['is_active'] ?? $service->is_active,
        ]);

        return redirect()
            ->route('admin.services.index')
            ->with('success', "Service \"{$service->title}\" updated successfully.");
    }

    public function toggle(WorkshopService $service): RedirectResponse
    {
        $service->update([
            'is_active' => ! $service->is_active,
        ]);

        $state = $service->is_active ? 'activated' : 'hidden';

        return back()->with('success', "Service \"{$service->title}\" {$state}.");
    }

    public function move(Request $request, WorkshopService $service): RedirectResponse
    {
        $request->validate([
            'direction' => ['required', Rule::in(['up', 'down'])],
        ]);

        $ordered = WorkshopService::query()->ordered()->get()->values();
        $index = $ordered->search(fn (WorkshopService $item) => $item->id === $service->id);

        if ($index === false) {
            return back();
        }

        $targetIndex = $request->string('direction')->toString() === 'up' ? $index - 1 : $index + 1;
        if ($targetIndex < 0 || $targetIndex >= $ordered->count()) {
            return back();
        }

        $swapWith = $ordered->get($targetIndex);
        $currentOrder = $service->sort_order;
        $service->update(['sort_order' => $swapWith->sort_order]);
        $swapWith->update(['sort_order' => $currentOrder]);

        return back()->with('success', 'Service order updated.');
    }

    public function destroy(WorkshopService $service): RedirectResponse
    {
        $this->deleteLocalStorageFile($service->icon_image);
        $this->deleteLocalStorageFile($service->hero_image);

        foreach ($service->gallery ?? [] as $item) {
            $this->deleteLocalStorageFile($item['url'] ?? null);
        }

        $title = $service->title;
        $service->delete();

        return back()->with('success', "Service \"{$title}\" deleted.");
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
    private function validateService(Request $request, ?int $ignoreId = null): array
    {
        $rawSlug = $request->input('slug') ?: $request->input('title', '');
        $request->merge([
            'slug' => Str::slug((string) $rawSlug),
        ]);

        return $request->validate([
            'title' => ['required', 'string', 'max:80'],
            'slug' => [
                'required',
                'string',
                'max:100',
                'alpha_dash',
                Rule::unique('workshop_services', 'slug')->ignore($ignoreId),
            ],
            'subtitle' => ['required', 'string', 'max:100'],
            'service_key' => ['nullable', 'string', 'max:100'],
            'icon_name' => ['required', 'string', Rule::in([
                'hammer',
                'spray-can',
                'cpu',
                'cog',
                'droplets',
                'wrench',
                'car',
                'shield-check',
                'sparkles',
                'gauge',
            ])],
            'icon_image' => ['nullable', 'string', 'max:500'],
            'icon_image_file' => ['nullable', 'image', 'max:4096'],
            'headline_main' => ['required', 'string', 'max:120'],
            'headline_accent' => ['required', 'string', 'max:120'],
            'description' => ['required', 'string', 'max:1000'],
            'hero_image' => ['nullable', 'string', 'max:500'],
            'hero_image_file' => ['nullable', 'image', 'max:6144'],
            'gallery_files' => ['nullable', 'array'],
            'gallery_files.*' => ['image', 'max:6144'],
            'gallery_captions' => ['nullable', 'array'],
            'gallery_captions.*' => ['nullable', 'string', 'max:255'],
            'turnaround' => ['required', 'string', 'max:80'],
            'warranty' => ['required', 'string', 'max:80'],
            'bay_spec' => ['required', 'string', 'max:100'],
            'vehicle_scope' => ['required', 'string', 'max:120'],
            'included_checks' => ['nullable', 'array'],
            'included_checks.*' => ['string', 'max:255'],
            'equipment' => ['nullable', 'array'],
            'equipment.*' => ['string', 'max:255'],
            'faqs' => ['nullable', 'array'],
            'faqs.*.q' => ['required_with:faqs', 'string', 'max:255'],
            'faqs.*.a' => ['required_with:faqs', 'string', 'max:1000'],
            'gallery' => ['nullable', 'array'],
            'gallery.*.url' => ['required_with:gallery', 'string', 'max:500'],
            'gallery.*.caption' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);
    }
}
