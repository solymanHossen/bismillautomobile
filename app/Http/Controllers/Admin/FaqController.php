<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AuditLogger;
use App\Services\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FaqController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/faqs', [
            'faqs' => SiteSettings::getAllFaqs(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'question' => ['required', 'string', 'max:250'],
            'answer' => ['required', 'string', 'max:1000'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $faqs = SiteSettings::getAllFaqs();
        $faqs[] = [
            'question' => trim($validated['question']),
            'answer' => trim($validated['answer']),
            'isActive' => (bool) ($validated['is_active'] ?? true),
        ];

        SiteSettings::saveFaqs($faqs);

        AuditLogger::log(
            event: 'created',
            module: 'faqs',
            description: "Added FAQ: {$validated['question']}",
        );

        return back()->with('success', 'FAQ added successfully.');
    }

    public function update(Request $request, int $index): RedirectResponse
    {
        $validated = $request->validate([
            'question' => ['required', 'string', 'max:250'],
            'answer' => ['required', 'string', 'max:1000'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $faqs = SiteSettings::getAllFaqs();
        abort_unless(isset($faqs[$index]), 404);

        $faqs[$index] = [
            'question' => trim($validated['question']),
            'answer' => trim($validated['answer']),
            'isActive' => array_key_exists('is_active', $validated)
                ? (bool) $validated['is_active']
                : $faqs[$index]['isActive'],
        ];

        SiteSettings::saveFaqs($faqs);

        AuditLogger::log(
            event: 'updated',
            module: 'faqs',
            description: "Updated FAQ #{$index}: {$validated['question']}",
        );

        return back()->with('success', 'FAQ updated successfully.');
    }

    public function toggle(int $index): RedirectResponse
    {
        $faqs = SiteSettings::getAllFaqs();
        abort_unless(isset($faqs[$index]), 404);

        $faqs[$index]['isActive'] = ! $faqs[$index]['isActive'];
        SiteSettings::saveFaqs($faqs);

        $state = $faqs[$index]['isActive'] ? 'visible' : 'hidden';

        AuditLogger::log(
            event: 'toggled',
            module: 'faqs',
            description: "Marked FAQ \"{$faqs[$index]['question']}\" as {$state}",
        );

        return back()->with('success', "FAQ marked as {$state}.");
    }

    public function move(Request $request, int $index): RedirectResponse
    {
        $validated = $request->validate([
            'direction' => ['required', Rule::in(['up', 'down'])],
        ]);

        $faqs = SiteSettings::getAllFaqs();
        abort_unless(isset($faqs[$index]), 404);

        $targetIndex = $validated['direction'] === 'up' ? $index - 1 : $index + 1;
        if (isset($faqs[$targetIndex])) {
            [$faqs[$index], $faqs[$targetIndex]] = [$faqs[$targetIndex], $faqs[$index]];
            SiteSettings::saveFaqs($faqs);
        }

        return back()->with('success', 'FAQ order updated.');
    }

    public function destroy(int $index): RedirectResponse
    {
        $faqs = SiteSettings::getAllFaqs();
        abort_unless(isset($faqs[$index]), 404);

        $question = $faqs[$index]['question'];
        array_splice($faqs, $index, 1);
        SiteSettings::saveFaqs($faqs);

        AuditLogger::log(
            event: 'deleted',
            module: 'faqs',
            description: "Deleted FAQ: {$question}",
        );

        return back()->with('success', 'FAQ deleted.');
    }
}
