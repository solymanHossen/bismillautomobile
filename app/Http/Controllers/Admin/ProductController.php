<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $orders = ProductOrder::query()->latest()->get();
        $paidRevenue = (int) $orders->where('payment_status', 'paid')->sum('total_amount');
        $pendingDue = (int) $orders
            ->where('payment_status', '!=', 'paid')
            ->where('order_status', '!=', 'cancelled')
            ->sum('total_amount');

        $tab = $request->query('tab', 'products');
        if (! in_array($tab, ['products', 'orders'], true)) {
            $tab = 'products';
        }

        return Inertia::render('admin/products', [
            'products' => Product::query()->ordered()->get()->map->toFrontendArray()->values(),
            'orders' => $orders->map->toFrontendArray()->values(),
            'stats' => [
                'paidRevenue' => $paidRevenue,
                'pendingDue' => $pendingDue,
            ],
            'initialTab' => $tab,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/product-form', [
            'product' => null,
        ]);
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('admin/product-form', [
            'product' => $product->toFrontendArray(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateProduct($request);
        $slug = $validated['slug'];

        $image = ($validated['image'] ?? null) ?: null;
        if ($request->hasFile('image_file')) {
            $image = $this->storeInFolder($request->file('image_file'), "products/{$slug}/main");
        }

        $gallery = $validated['gallery'] ?? [];
        if ($request->hasFile('gallery_files')) {
            foreach ($request->file('gallery_files') as $file) {
                if ($file instanceof UploadedFile) {
                    $gallery[] = $this->storeInFolder($file, "products/{$slug}/gallery");
                }
            }
        }
        if ($image && ! in_array($image, $gallery, true)) {
            array_unshift($gallery, $image);
        }

        $maxOrder = (int) Product::query()->max('sort_order');

        Product::create([
            'slug' => $slug,
            'name' => $validated['name'],
            'item_type' => $validated['item_type'],
            'condition' => $validated['condition'],
            'category' => $validated['category'],
            'brand' => $validated['brand'],
            'sku' => $validated['sku'],
            'price' => $validated['price'],
            'stock_qty' => $validated['stock_qty'] ?? 10,
            'stock_status' => $validated['stock_status'],
            'warranty' => $validated['warranty'],
            'compatibility' => $validated['compatibility'],
            'short_desc' => $validated['short_desc'],
            'description' => $validated['description'],
            'image' => $image,
            'gallery' => $gallery,
            'specs' => $validated['specs'] ?? [],
            'highlights' => $validated['highlights'] ?? [],
            'sort_order' => $validated['sort_order'] ?? ($maxOrder + 1),
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return redirect()
            ->route('admin.products.index')
            ->with('success', "Product \"{$validated['name']}\" added.");
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $this->validateProduct($request, $product->id);
        $slug = $validated['slug'];

        $image = ($validated['image'] ?? null) ?: $product->image;
        if ($request->hasFile('image_file')) {
            $this->deleteLocalStorageFile($product->image);
            $image = $this->storeInFolder($request->file('image_file'), "products/{$slug}/main");
        }

        $gallery = $validated['gallery'] ?? ($product->gallery ?? []);
        if ($request->hasFile('gallery_files')) {
            foreach ($request->file('gallery_files') as $file) {
                if ($file instanceof UploadedFile) {
                    $gallery[] = $this->storeInFolder($file, "products/{$slug}/gallery");
                }
            }
        }

        $product->update([
            'slug' => $slug,
            'name' => $validated['name'],
            'item_type' => $validated['item_type'],
            'condition' => $validated['condition'],
            'category' => $validated['category'],
            'brand' => $validated['brand'],
            'sku' => $validated['sku'],
            'price' => $validated['price'],
            'stock_qty' => $validated['stock_qty'] ?? $product->stock_qty,
            'stock_status' => $validated['stock_status'],
            'warranty' => $validated['warranty'],
            'compatibility' => $validated['compatibility'],
            'short_desc' => $validated['short_desc'],
            'description' => $validated['description'],
            'image' => $image,
            'gallery' => $gallery,
            'specs' => $validated['specs'] ?? $product->specs,
            'highlights' => $validated['highlights'] ?? $product->highlights,
            'sort_order' => $validated['sort_order'] ?? $product->sort_order,
            'is_active' => $validated['is_active'] ?? $product->is_active,
        ]);

        return redirect()
            ->route('admin.products.index')
            ->with('success', "Product \"{$product->name}\" updated.");
    }

    public function toggle(Product $product): RedirectResponse
    {
        $product->update(['is_active' => ! $product->is_active]);
        $state = $product->is_active ? 'activated' : 'hidden';

        return back()->with('success', "Product \"{$product->name}\" {$state}.");
    }

    public function move(Request $request, Product $product): RedirectResponse
    {
        $request->validate(['direction' => ['required', Rule::in(['up', 'down'])]]);

        $ordered = Product::query()->ordered()->get()->values();
        $index = $ordered->search(fn (Product $item) => $item->id === $product->id);

        if ($index === false) {
            return back();
        }

        $targetIndex = $request->string('direction')->toString() === 'up' ? $index - 1 : $index + 1;
        if ($targetIndex < 0 || $targetIndex >= $ordered->count()) {
            return back();
        }

        $swapWith = $ordered->get($targetIndex);
        $currentOrder = $product->sort_order;
        $product->update(['sort_order' => $swapWith->sort_order]);
        $swapWith->update(['sort_order' => $currentOrder]);

        return back()->with('success', 'Product order updated.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        $this->deleteLocalStorageFile($product->image);
        foreach ($product->gallery ?? [] as $url) {
            $this->deleteLocalStorageFile($url);
        }

        $name = $product->name;
        $product->delete();

        return back()->with('success', "Product \"{$name}\" deleted.");
    }

    public function storeOrder(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['nullable', 'exists:products,id'],
            'product_name' => ['nullable', 'string', 'max:200'],
            'unit_price' => ['required', 'integer', 'min:0'],
            'quantity' => ['required', 'integer', 'min:1'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'delivery_address' => ['nullable', 'string', 'max:255'],
            'order_status' => ['required', Rule::in(['pending', 'confirmed', 'delivered', 'cancelled'])],
            'payment_status' => ['required', Rule::in(['unpaid', 'paid'])],
        ]);

        $product = ! empty($validated['product_id']) ? Product::find($validated['product_id']) : null;
        $orderCode = 'ORD-' . strtoupper(Str::random(6));
        $unitPrice = (int) $validated['unit_price'];
        $qty = (int) $validated['quantity'];

        ProductOrder::create([
            'order_code' => $orderCode,
            'product_id' => $product?->id,
            'product_name' => $product?->name ?? ($validated['product_name'] ?: 'Custom Product'),
            'product_sku' => $product?->sku,
            'item_type' => $product?->item_type ?? 'part',
            'unit_price' => $unitPrice,
            'quantity' => $qty,
            'total_amount' => $unitPrice * $qty,
            'customer_name' => $validated['customer_name'],
            'customer_phone' => $validated['customer_phone'],
            'delivery_address' => $validated['delivery_address'] ?? null,
            'order_status' => $validated['order_status'],
            'payment_status' => $validated['payment_status'],
        ]);

        return back()->with('success', "Order {$orderCode} recorded.");
    }

    public function updateOrder(Request $request, ProductOrder $productOrder): RedirectResponse
    {
        $validated = $request->validate([
            'order_status' => ['sometimes', 'required', Rule::in(['pending', 'confirmed', 'delivered', 'cancelled'])],
            'payment_status' => ['sometimes', 'required', Rule::in(['unpaid', 'paid'])],
            'total_amount' => ['sometimes', 'required', 'integer', 'min:0'],
        ]);

        $productOrder->update($validated);

        return back()->with('success', "Order {$productOrder->order_code} updated.");
    }

    public function destroyOrder(ProductOrder $productOrder): RedirectResponse
    {
        $code = $productOrder->order_code;
        $productOrder->delete();

        return back()->with('success', "Order {$code} deleted.");
    }

    public function bulkOrderAction(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:product_orders,id'],
            'action' => ['required', Rule::in(['confirm', 'deliver', 'cancel', 'mark_paid', 'mark_unpaid', 'delete'])],
        ]);

        $ids = $validated['ids'];
        $count = count($ids);
        $query = ProductOrder::query()->whereIn('id', $ids);

        match ($validated['action']) {
            'confirm' => $query->update(['order_status' => 'confirmed']),
            'deliver' => $query->update(['order_status' => 'delivered']),
            'cancel' => $query->update(['order_status' => 'cancelled']),
            'mark_paid' => $query->update(['payment_status' => 'paid']),
            'mark_unpaid' => $query->update(['payment_status' => 'unpaid']),
            'delete' => $query->delete(),
        };

        AuditLogger::log(
            event: 'bulk_action',
            module: 'product_orders',
            description: "Bulk order action ({$validated['action']}) on {$count} order(s)",
            newValues: ['ids' => $ids, 'action' => $validated['action']],
        );

        return back()->with('success', "{$count} order(s) updated.");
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
    private function validateProduct(Request $request, ?int $ignoreId = null): array
    {
        $rawSlug = $request->input('slug') ?: $request->input('name', '');
        $request->merge([
            'slug' => Str::slug((string) $rawSlug),
        ]);

        return $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'slug' => ['required', 'string', 'max:180', 'alpha_dash', Rule::unique('products', 'slug')->ignore($ignoreId)],
            'item_type' => ['required', Rule::in(['part', 'car'])],
            'condition' => ['required', Rule::in(['new', 'reconditioned', 'used'])],
            'category' => ['required', 'string', 'max:100'],
            'brand' => ['required', 'string', 'max:100'],
            'sku' => ['required', 'string', 'max:60', Rule::unique('products', 'sku')->ignore($ignoreId)],
            'price' => ['required', 'integer', 'min:0'],
            'stock_qty' => ['nullable', 'integer', 'min:0'],
            'stock_status' => ['required', Rule::in(['In Stock', 'Limited Stock', 'Out of Stock'])],
            'warranty' => ['required', 'string', 'max:120'],
            'compatibility' => ['required', 'string', 'max:255'],
            'short_desc' => ['required', 'string', 'max:500'],
            'description' => ['required', 'string', 'max:3000'],
            'image' => ['nullable', 'string', 'max:500'],
            'image_file' => ['nullable', 'image', 'max:6144'],
            'gallery' => ['nullable', 'array'],
            'gallery.*' => ['string', 'max:500'],
            'gallery_files' => ['nullable', 'array'],
            'gallery_files.*' => ['image', 'max:6144'],
            'specs' => ['nullable', 'array'],
            'highlights' => ['nullable', 'array'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);
    }
}
