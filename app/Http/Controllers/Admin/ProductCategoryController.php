<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProductCategoryController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $normalized = trim((string) preg_replace('/\s+/', ' ', (string) $request->input('name', '')));
        $request->merge(['name' => $normalized]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:100'],
        ]);

        $name = $validated['name'];

        $duplicate = ProductCategory::query()
            ->whereRaw('LOWER(name) = ?', [mb_strtolower($name)])
            ->exists();

        if ($duplicate) {
            throw ValidationException::withMessages([
                'name' => "Category \"{$name}\" already exists.",
            ]);
        }

        $maxOrder = (int) ProductCategory::query()->max('sort_order');

        $category = ProductCategory::create([
            'name' => $name,
            'slug' => ProductCategory::generateUniqueSlug($name),
            'sort_order' => $maxOrder + 1,
        ]);

        return back()->with('success', "Product category \"{$category->name}\" created.");
    }

    public function update(Request $request, ProductCategory $productCategory): RedirectResponse
    {
        $normalized = trim((string) preg_replace('/\s+/', ' ', (string) $request->input('name', '')));
        $request->merge(['name' => $normalized]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:100'],
        ]);

        $name = $validated['name'];

        $duplicate = ProductCategory::query()
            ->where('id', '!=', $productCategory->id)
            ->whereRaw('LOWER(name) = ?', [mb_strtolower($name)])
            ->exists();

        if ($duplicate) {
            throw ValidationException::withMessages([
                'name' => "Category \"{$name}\" already exists.",
            ]);
        }

        $oldName = $productCategory->name;

        DB::transaction(function () use ($productCategory, $oldName, $name): void {
            $productCategory->update([
                'name' => $name,
                'slug' => ProductCategory::generateUniqueSlug($name, $productCategory->id),
            ]);

            if ($oldName !== $name) {
                Product::query()
                    ->where('category', $oldName)
                    ->get()
                    ->each(function (Product $product) use ($name): void {
                        $product->update(['category' => $name]);
                    });
            }
        });

        return back()->with('success', "Product category renamed to \"{$name}\".");
    }

    public function destroy(Request $request, ProductCategory $productCategory): RedirectResponse
    {
        if (ProductCategory::query()->count() <= 1) {
            throw ValidationException::withMessages([
                'category' => 'At least one product category must remain in the system. Create another category first.',
            ]);
        }

        $affectedProducts = Product::query()
            ->where('category', $productCategory->name)
            ->get();

        $itemsCount = $affectedProducts->count();
        $targetCategory = null;

        if ($itemsCount > 0) {
            $validated = $request->validate(
                [
                    'reassign_to_id' => [
                        'required',
                        'integer',
                        Rule::notIn([$productCategory->id]),
                        Rule::exists('product_categories', 'id'),
                    ],
                ],
                [
                    'reassign_to_id.required' => "This category is assigned to {$itemsCount} product(s). Please choose a target category to move them to before deleting.",
                    'reassign_to_id.not_in' => 'Please select a different category to move the products into.',
                ],
            );

            $targetCategory = ProductCategory::query()->findOrFail((int) $validated['reassign_to_id']);
        }

        $deletedName = $productCategory->name;

        DB::transaction(function () use ($productCategory, $affectedProducts, $targetCategory): void {
            if ($targetCategory !== null) {
                foreach ($affectedProducts as $product) {
                    $product->update(['category' => $targetCategory->name]);
                }
            }

            $productCategory->delete();
        });

        $message = $targetCategory !== null
            ? "Category \"{$deletedName}\" deleted and {$itemsCount} product(s) moved to \"{$targetCategory->name}\"."
            : "Product category \"{$deletedName}\" deleted.";

        return back()->with('success', $message);
    }
}
