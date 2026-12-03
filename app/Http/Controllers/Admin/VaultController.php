<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\VaultEntryRequest;
use App\Models\VaultEntry;
use App\Services\AuditLogger;
use App\Services\Vault\VaultAccess;
use App\Services\Vault\VaultFiles;
use App\Services\Vault\VaultPresenter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\HeaderUtils;
use Symfony\Component\HttpFoundation\Response as HttpResponse;
use Throwable;

class VaultController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate(['q' => ['nullable', 'string', 'max:100'], 'kind' => ['nullable', Rule::in(['all', 'credential', 'document', 'note'])]]);
        $user = $request->user();
        $base = VaultAccess::visibleEntries($user);
        $counts = (clone $base)->selectRaw('kind, COUNT(*) as total')->groupBy('kind')->pluck('total', 'kind');
        $entries = $base->select(['id', 'public_id', 'title', 'kind', 'category', 'created_at', 'updated_at'])
            ->withCount('attachments')
            ->with(['grants' => fn ($query) => $user->isSuperAdmin() ? $query->whereNotNull('role') : $query->forUser($user)])
            ->when($user->isSuperAdmin(), fn (Builder $query) => $query->withCount(['grants as shared_users_count' => fn ($q) => $q->whereNotNull('user_id')->where('can_view', true)]))
            ->when(filled($filters['q'] ?? null), fn (Builder $query) => $query->where(fn (Builder $q) => $q
                ->where('title', 'like', '%'.$filters['q'].'%')->orWhere('category', 'like', '%'.$filters['q'].'%')))
            ->when(($filters['kind'] ?? 'all') !== 'all', fn (Builder $query) => $query->where('kind', $filters['kind']))
            ->latest('updated_at')->orderByDesc('id')->paginate(20)->withQueryString();

        return Inertia::render('admin/vault/index', [
            'entries' => [
                'data' => $entries->getCollection()->map(fn (VaultEntry $entry) => VaultPresenter::entry($entry, $user)),
                'total' => $entries->total(),
                'currentPage' => $entries->currentPage(),
                'lastPage' => $entries->lastPage(),
                'prevPageUrl' => $entries->previousPageUrl(),
                'nextPageUrl' => $entries->nextPageUrl(),
            ],
            'filters' => ['q' => $filters['q'] ?? '', 'kind' => $filters['kind'] ?? 'all'],
            'counts' => ['all' => $counts->sum(), 'credential' => (int) ($counts['credential'] ?? 0), 'document' => (int) ($counts['document'] ?? 0), 'note' => (int) ($counts['note'] ?? 0)],
            'canManage' => $user->isSuperAdmin(),
            'vaultExpiresAt' => $request->session()->get('vault.expires_at'),
            'uploadLimits' => ['maxFiles' => (int) config('vault.max_files'), 'maxMegabytes' => (int) config('vault.max_file_kilobytes') / 1024],
        ]);
    }

    public function show(Request $request, string $entry): JsonResponse
    {
        $record = $this->findEntry($entry);
        Gate::authorize('view', $record);
        $record->load('attachments')->loadCount('attachments');
        $permissions = VaultAccess::permissions($request->user(), $record);
        AuditLogger::log(event: 'viewed', module: 'vault', description: 'Opened a vault item', auditable: $record);

        return response()->json([
            'entry' => VaultPresenter::entry($record, $request->user()),
            'attachments' => $record->attachments->map(fn ($file) => VaultPresenter::attachment($file, $record, $permissions['download'])),
        ]);
    }

    public function reveal(string $entry): JsonResponse
    {
        $record = $this->findEntry($entry);
        Gate::authorize('reveal', $record);
        AuditLogger::log(event: 'revealed', module: 'vault', description: 'Revealed protected vault details', auditable: $record);

        return response()->json(['details' => $record->payload]);
    }

    public function store(VaultEntryRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $written = [];
        try {
            DB::transaction(function () use ($request, $data, &$written): void {
                $entry = VaultEntry::create([
                    'title' => $data['title'], 'kind' => $data['kind'], 'category' => ($data['category'] ?? null) ?: 'General',
                    'payload' => VaultFiles::payload($data), 'created_by' => $request->user()->id,
                ]);
                foreach ($request->file('files', []) as $file) {
                    $written[] = VaultFiles::add($entry, $file)->path;
                }
                AuditLogger::log(event: 'created', module: 'vault', description: 'Created a vault item', auditable: $entry, newValues: ['files_count' => count($written)]);
            });
        } catch (Throwable $exception) {
            Storage::disk('vault')->delete($written);
            throw $exception;
        }

        return to_route('admin.vault.index')->with('success', 'Vault item added. It is private until you share access.');
    }

    public function update(VaultEntryRequest $request, string $entry): RedirectResponse
    {
        $record = $this->findEntry($entry);
        Gate::authorize('update', $record);
        $data = $request->validated();
        $written = [];
        try {
            DB::transaction(function () use ($request, $record, $data, &$written): void {
                $record = VaultEntry::query()->lockForUpdate()->findOrFail($record->id);
                if ($record->attachments()->count() + count($request->file('files', [])) > config('vault.max_files')) {
                    $request->rejectSensitiveInput(['files' => 'An item can contain up to '.config('vault.max_files').' files.']);
                }
                $record->update([
                    'title' => $data['title'], 'kind' => $data['kind'], 'category' => ($data['category'] ?? null) ?: 'General',
                    'payload' => VaultFiles::payload($data, $record),
                ]);
                foreach ($request->file('files', []) as $file) {
                    $written[] = VaultFiles::add($record, $file)->path;
                }
                AuditLogger::log(event: 'updated', module: 'vault', description: 'Updated a vault item', auditable: $record, newValues: ['files_added' => count($written)]);
            });
        } catch (Throwable $exception) {
            Storage::disk('vault')->delete($written);
            throw $exception;
        }

        return to_route('admin.vault.index')->with('success', 'Vault item updated.');
    }

    public function destroy(string $entry): RedirectResponse
    {
        $record = $this->findEntry($entry);
        Gate::authorize('delete', $record);
        $paths = DB::transaction(function () use ($record): array {
            $record = VaultEntry::query()->lockForUpdate()->findOrFail($record->id);
            $paths = $record->attachments()->pluck('path')->all();
            AuditLogger::log(event: 'deleted', module: 'vault', description: 'Deleted a vault item', auditable: $record);
            $record->delete();

            return $paths;
        });
        Storage::disk('vault')->delete($paths);

        return to_route('admin.vault.index')->with('success', 'Vault item deleted.');
    }

    public function file(Request $request, string $entry, string $attachment): HttpResponse
    {
        $record = $this->findEntry($entry);
        Gate::authorize('download', $record);
        $file = $record->attachments()->where('public_id', $attachment)->firstOrFail();
        $inline = $request->boolean('preview') && in_array($file->mime_type, ['image/jpeg', 'image/png', 'image/webp'], true);
        $content = VaultFiles::read($file);
        AuditLogger::log(event: 'downloaded', module: 'vault', description: $inline ? 'Previewed a vault image' : 'Downloaded a vault file', auditable: $record, newValues: ['attachment_id' => $file->public_id]);

        return response($content)->withHeaders([
            'Content-Type' => $file->mime_type,
            'Content-Disposition' => HeaderUtils::makeDisposition($inline ? 'inline' : 'attachment', $file->original_name, 'vault-file'),
            'Content-Security-Policy' => "default-src 'none'; sandbox",
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function destroyFile(string $entry, string $attachment): HttpResponse
    {
        $record = $this->findEntry($entry);
        Gate::authorize('update', $record);
        $path = DB::transaction(function () use ($record, $attachment): string {
            VaultEntry::query()->lockForUpdate()->findOrFail($record->id);
            $file = $record->attachments()->where('public_id', $attachment)->firstOrFail();
            $path = $file->path;
            $file->delete();
            $record->touch();
            AuditLogger::log(event: 'updated', module: 'vault', description: 'Removed a vault attachment', auditable: $record);

            return $path;
        });
        Storage::disk('vault')->delete($path);

        return response()->noContent();
    }

    private function findEntry(string $id): VaultEntry
    {
        return VaultEntry::query()->where('public_id', $id)->firstOrFail();
    }
}
