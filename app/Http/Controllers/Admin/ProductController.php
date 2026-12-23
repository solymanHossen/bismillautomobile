<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PosInvoice;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductOrder;
use App\Models\StockMovement;
use App\Notifications\OrderConfirmationMail;
use App\Services\AuditLogger;
use App\Services\PaymentSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/products', [
            'products' => Product::query()->ordered()->get()->map->toFrontendArray()->values(),
            'categories' => ProductCategory::listForAdmin(),
        ]);
    }

    public function ordersIndex(): Response
    {
        request()->user()?->markNotificationCategorySeen('orders');

        $orders = ProductOrder::query()->with(['items', 'user:id,email'])->latest()->get();
        $paidRevenue = (int) $orders->where('payment_status', 'paid')->sum('total_amount');
        $pendingDue = (int) $orders
            ->where('payment_status', '!=', 'paid')
            ->where('order_status', '!=', 'cancelled')
            ->sum('total_amount');

        $linkedInvoices = PosInvoice::query()
            ->with('items')
            ->where('source_type', 'product_order')
            ->whereIn('source_id', $orders->pluck('id'))
            ->latest()
            ->get()
            ->unique('source_id')
            ->mapWithKeys(fn (PosInvoice $inv): array => [$inv->source_id => $inv->toFrontendArray()])
            ->all();

        return Inertia::render('admin/product-orders', [
            'orders' => $orders->map->toFrontendArray()->values(),
            'linkedInvoices' => $linkedInvoices,
            'products' => Product::query()->ordered()->get()->map->toFrontendArray()->values(),
            'stats' => [
                'paidRevenue' => $paidRevenue,
                'pendingDue' => $pendingDue,
            ],
            'paymentSettings' => PaymentSettings::getPublicConfig(),
        ]);
    }

    public function updatePaymentSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'cod_enabled' => ['required', 'boolean'],
            'cod_label' => ['required', 'string', 'max:80'],
            'cod_instructions' => ['nullable', 'string', 'max:300'],
            'bkash_enabled' => ['required', 'boolean'],
            'bkash_number' => ['nullable', 'string', 'max:30'],
            'bkash_account_type' => ['required', Rule::in(['Merchant', 'Personal', 'Agent'])],
            'bkash_instructions' => ['nullable', 'string', 'max:300'],
            'nagad_enabled' => ['required', 'boolean'],
            'nagad_number' => ['nullable', 'string', 'max:30'],
            'nagad_account_type' => ['required', Rule::in(['Merchant', 'Personal', 'Agent'])],
            'nagad_instructions' => ['nullable', 'string', 'max:300'],
            'delivery_fee' => ['required', 'integer', 'min:0', 'max:50000'],
        ]);

        if (! $validated['cod_enabled'] && ! $validated['bkash_enabled'] && ! $validated['nagad_enabled']) {
            return back()->withErrors([
                'cod_enabled' => 'At least one payment method must remain enabled.',
            ]);
        }

        if ($validated['bkash_enabled'] && trim((string) ($validated['bkash_number'] ?? '')) === '') {
            return back()->withErrors([
                'bkash_number' => 'Please enter your bKash number before enabling bKash.',
            ]);
        }

        if ($validated['nagad_enabled'] && trim((string) ($validated['nagad_number'] ?? '')) === '') {
            return back()->withErrors([
                'nagad_number' => 'Please enter your Nagad number before enabling Nagad.',
            ]);
        }

        PaymentSettings::saveFromValidated($validated);

        AuditLogger::log(
            event: 'updated',
            module: 'payment_settings',
            description: 'Updated Order Payment Settings',
            newValues: [
                'cod_enabled' => $validated['cod_enabled'],
                'bkash_enabled' => $validated['bkash_enabled'],
                'nagad_enabled' => $validated['nagad_enabled'],
                'delivery_fee' => $validated['delivery_fee'],
            ],
        );

        return back()->with('success', 'Payment settings updated successfully.');
    }

    public function stockIndex(): Response
    {
        $products = Product::query()->ordered()->get();

        $stockMovements = StockMovement::query()
            ->with('product:id,name,sku')
            ->latest()
            ->limit(50)
            ->get()
            ->map->toFrontendArray()
            ->values();

        $stockSummary = [
            'totalUnits' => (int) $products->sum('stock_qty'),
            'lowStockCount' => $products->filter(fn (Product $p) => $p->stock_qty > 0 && $p->stock_qty <= 5)->count(),
            'outOfStockCount' => $products->filter(fn (Product $p) => $p->stock_qty <= 0 || $p->stock_status === 'Out of Stock')->count(),
            'inventoryValue' => (int) $products->sum(fn (Product $p) => $p->price * max(0, $p->stock_qty)),
        ];

        return Inertia::render('admin/stock', [
            'products' => $products->map->toFrontendArray()->values(),
            'stockMovements' => $stockMovements,
            'stockSummary' => $stockSummary,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/product-form', [
            'product' => null,
            'categories' => ProductCategory::listForAdmin(),
        ]);
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('admin/product-form', [
            'product' => $product->toFrontendArray(),
            'categories' => ProductCategory::listForAdmin(),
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
            'cost_price' => $validated['cost_price'] ?? 0,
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
            'cost_price' => $validated['cost_price'] ?? $product->cost_price,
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
        $ordered[$index] = $swapWith;
        $ordered[$targetIndex] = $product;

        DB::transaction(function () use ($ordered): void {
            foreach ($ordered as $position => $item) {
                Product::query()->whereKey($item->id)->update(['sort_order' => $position + 1]);
            }
        });

        return back()->with('success', 'Product order updated.');
    }

    public function reorder(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['required', 'integer', 'distinct', 'exists:products,id'],
        ]);

        DB::transaction(function () use ($validated): void {
            $submittedIds = array_values(array_map('intval', $validated['ids']));
            $allIds = Product::query()->ordered()->pluck('id')->map(fn ($id) => (int) $id)->all();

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
                Product::query()->whereKey($id)->update(['sort_order' => $position + 1]);
            }
        });

        if ($request->expectsJson()) {
            return response()->json(['ok' => true]);
        }

        return back()->with('success', 'Product order updated.');
    }

    public function adjustStock(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'mode' => ['required', Rule::in(['add', 'reduce', 'set'])],
            'quantity' => ['required', 'integer', 'min:0', 'max:100000'],
            'reason' => ['nullable', 'string', 'max:160'],
        ]);

        $qty = (int) $validated['quantity'];
        $delta = match ($validated['mode']) {
            'add' => $qty,
            'reduce' => -$qty,
            'set' => $qty - (int) $product->stock_qty,
        };

        $defaultReason = match ($validated['mode']) {
            'add' => 'Stock Replenishment',
            'reduce' => 'Manual Stock Reduction',
            'set' => 'Stock Count Correction',
        };

        $type = $validated['mode'] === 'add' ? 'in' : ($validated['mode'] === 'reduce' ? 'out' : 'adjustment');

        $movement = $product->adjustStock(
            delta: $delta,
            reason: trim((string) ($validated['reason'] ?? '')) ?: $defaultReason,
            actorName: $request->user()?->name,
            type: $type,
        );

        return back()->with('success', "Stock updated for {$product->name}: {$movement->previous_qty} → {$movement->new_qty}.");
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
            'customer_email' => ['nullable', 'email', 'max:255'],
            'send_email' => ['nullable', 'boolean'],
            'delivery_address' => ['nullable', 'string', 'max:255'],
            'order_status' => ['required', Rule::in(['pending', 'confirmed', 'delivered', 'cancelled'])],
            'payment_status' => ['required', Rule::in(['unpaid', 'pending_verification', 'paid'])],
            'payment_method' => ['sometimes', 'required', Rule::in(['cod', 'bkash', 'nagad'])],
            'payment_sender_number' => ['nullable', 'string', 'max:30'],
            'payment_trx_id' => ['nullable', 'string', 'max:80'],
        ]);

        $product = ! empty($validated['product_id']) ? Product::find($validated['product_id']) : null;
        $orderCode = 'ORD-'.strtoupper(Str::random(6));
        $unitPrice = (int) $validated['unit_price'];
        $qty = (int) $validated['quantity'];
        $totalAmount = $unitPrice * $qty;
        $customerEmail = trim((string) ($validated['customer_email'] ?? '')) ?: null;

        /** @var ProductOrder $order */
        $order = DB::transaction(function () use ($product, $orderCode, $unitPrice, $qty, $totalAmount, $customerEmail, $validated): ProductOrder {
            $created = ProductOrder::create([
                'order_code' => $orderCode,
                'product_id' => $product?->id,
                'product_name' => $product?->name ?? ($validated['product_name'] ?: 'Custom Product'),
                'product_sku' => $product?->sku,
                'item_type' => $product?->item_type ?? 'part',
                'unit_price' => $unitPrice,
                'cost_price' => (int) ($product?->cost_price ?? 0),
                'delivery_fee' => 0,
                'quantity' => $qty,
                'total_amount' => $totalAmount,
                'paid_amount' => $validated['payment_status'] === 'paid' ? $totalAmount : 0,
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['customer_phone'],
                'customer_email' => $customerEmail,
                'delivery_address' => $validated['delivery_address'] ?? null,
                'order_status' => $validated['order_status'],
                'payment_status' => $validated['payment_status'],
                'payment_method' => $validated['payment_method'] ?? 'cod',
                'payment_sender_number' => $validated['payment_sender_number'] ?? null,
                'payment_trx_id' => $validated['payment_trx_id'] ?? null,
            ]);

            if ($product && $validated['order_status'] !== 'cancelled' && $product->stock_qty > 0) {
                $product->adjustStock(
                    delta: -min($qty, (int) $product->stock_qty),
                    reason: "Counter Order ({$validated['customer_name']})",
                    referenceCode: $orderCode,
                    type: 'out',
                );
            }

            return $created;
        });

        $shouldSendEmail = array_key_exists('send_email', $validated) ? (bool) $validated['send_email'] : true;
        $emailed = false;
        if ($shouldSendEmail && filled($customerEmail)) {
            try {
                Notification::route('mail', $customerEmail)->notify(new OrderConfirmationMail($order));
                $emailed = true;
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return back()->with('success', "Order {$orderCode} recorded".($emailed ? " and emailed to {$customerEmail}." : '.'));
    }

    public function updateOrder(Request $request, ProductOrder $productOrder): RedirectResponse
    {
        $validated = $request->validate([
            'order_status' => ['sometimes', 'required', Rule::in(['pending', 'confirmed', 'delivered', 'cancelled'])],
            'payment_status' => ['sometimes', 'required', Rule::in(['unpaid', 'pending_verification', 'paid'])],
            'total_amount' => ['sometimes', 'required', 'integer', 'min:0'],
        ]);

        $previousStatus = $productOrder->order_status;
        if (array_key_exists('payment_status', $validated)) {
            $nextTotal = (int) ($validated['total_amount'] ?? $productOrder->total_amount);
            $validated['paid_amount'] = $validated['payment_status'] === 'paid' ? $nextTotal : 0;
        }
        $productOrder->update($validated);

        if (array_key_exists('payment_status', $validated)) {
            $isPaid = $validated['payment_status'] === 'paid';
            PosInvoice::query()
                ->where('source_type', 'product_order')
                ->where('source_id', $productOrder->id)
                ->get()
                ->each(function (PosInvoice $inv) use ($isPaid): void {
                    $inv->update([
                        'paid_amount' => $isPaid ? $inv->total_amount : 0,
                        'payment_status' => $isPaid ? 'paid' : 'unpaid',
                    ]);
                });
        }

        if (isset($validated['order_status'])) {
            $this->syncOrderStockOnStatusChange($productOrder, $previousStatus, $validated['order_status']);
        }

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

        if (in_array($validated['action'], ['confirm', 'deliver', 'cancel'], true)) {
            $newStatus = match ($validated['action']) {
                'confirm' => 'confirmed',
                'deliver' => 'delivered',
                'cancel' => 'cancelled',
            };
            $orders = ProductOrder::query()->with(['product', 'items.product'])->whereIn('id', $ids)->get();
            foreach ($orders as $order) {
                $previousStatus = $order->order_status;
                if ($previousStatus !== $newStatus) {
                    $order->update(['order_status' => $newStatus]);
                    $this->syncOrderStockOnStatusChange($order, $previousStatus, $newStatus);
                }
            }
        } else {
            match ($validated['action']) {
                'mark_paid' => $query->update(['payment_status' => 'paid']),
                'mark_unpaid' => $query->update(['payment_status' => 'unpaid']),
                'delete' => $query->delete(),
            };
        }

        AuditLogger::log(
            event: 'bulk_action',
            module: 'product_orders',
            description: "Bulk order action ({$validated['action']}) on {$count} order(s)",
            newValues: ['ids' => $ids, 'action' => $validated['action']],
        );

        return back()->with('success', "{$count} order(s) updated.");
    }

    private function syncOrderStockOnStatusChange(ProductOrder $order, string $previousStatus, string $newStatus): void
    {
        $order->loadMissing(['product', 'items.product']);

        if ($order->items->isNotEmpty()) {
            foreach ($order->items as $item) {
                $product = $item->product;
                if (! $product) {
                    continue;
                }

                if ($previousStatus !== 'cancelled' && $newStatus === 'cancelled') {
                    $product->adjustStock(
                        delta: (int) $item->quantity,
                        reason: "Order Cancelled ({$order->order_code})",
                        referenceCode: $order->order_code,
                        type: 'in',
                    );
                } elseif ($previousStatus === 'cancelled' && $newStatus !== 'cancelled' && $product->stock_qty > 0) {
                    $product->adjustStock(
                        delta: -min((int) $item->quantity, (int) $product->stock_qty),
                        reason: "Order Re-activated ({$order->order_code})",
                        referenceCode: $order->order_code,
                        type: 'out',
                    );
                }
            }

            return;
        }

        $product = $order->product;
        if (! $product) {
            return;
        }

        if ($previousStatus !== 'cancelled' && $newStatus === 'cancelled') {
            $product->adjustStock(
                delta: (int) $order->quantity,
                reason: "Order Cancelled ({$order->order_code})",
                referenceCode: $order->order_code,
                type: 'in',
            );
        } elseif ($previousStatus === 'cancelled' && $newStatus !== 'cancelled' && $product->stock_qty > 0) {
            $product->adjustStock(
                delta: -min((int) $order->quantity, (int) $product->stock_qty),
                reason: "Order Re-activated ({$order->order_code})",
                referenceCode: $order->order_code,
                type: 'out',
            );
        }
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
            'category' => ['required', 'string', 'min:2', 'max:100', Rule::exists('product_categories', 'name')],
            'brand' => ['required', 'string', 'max:100'],
            'sku' => ['required', 'string', 'max:60', Rule::unique('products', 'sku')->ignore($ignoreId)],
            'price' => ['required', 'integer', 'min:0'],
            'cost_price' => ['nullable', 'integer', 'min:0'],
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
