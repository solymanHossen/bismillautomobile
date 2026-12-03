<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\AuditLog;
use App\Models\User;
use App\Models\VaultEntry;
use App\Services\Vault\VaultAccess;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SecureVaultTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $staff;

    private User $customer;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('vault');
        $this->admin = User::factory()->create(['role' => UserRole::SuperAdmin]);
        $this->staff = User::factory()->create(['role' => UserRole::Staff]);
        $this->customer = User::factory()->create(['role' => UserRole::Customer]);
    }

    private function entry(array $payload = []): VaultEntry
    {
        return VaultEntry::create([
            'title' => 'Business mailbox', 'kind' => 'credential', 'category' => 'Business', 'created_by' => $this->admin->id,
            'payload' => array_merge(['username' => 'private@example.test', 'password' => 'Never-Log-This-Secret!', 'website' => 'https://example.test', 'notes' => 'Confidential vault notes'], $payload),
        ]);
    }

    private function share(VaultEntry $entry, User $user, array $permissions = []): void
    {
        $entry->grants()->create(array_merge(['user_id' => $user->id, 'can_view' => true, 'can_reveal' => false, 'can_download' => false], $permissions));
    }

    private function unlock(?User $user = null): void
    {
        $this->actingAs($user ?? $this->admin)->post('/admin/vault/unlock', ['password' => 'password'])
            ->assertSessionHasNoErrors()->assertRedirect('/admin/vault');
    }

    public function test_guests_and_unshared_users_cannot_enter_the_vault(): void
    {
        $this->get('/admin/vault')->assertRedirect('/login');
        foreach ([$this->staff, $this->customer] as $user) {
            $this->actingAs($user)->get('/admin/vault')->assertForbidden();
            $this->get('/admin/vault/unlock')->assertForbidden();
            $this->post('/admin/vault/unlock', ['password' => 'password'])->assertForbidden();
        }
    }

    public function test_a_missing_role_never_matches_other_users_individual_grants(): void
    {
        $entry = $this->entry();
        $this->share($entry, $this->staff, ['can_reveal' => true]);
        $user = User::factory()->create();
        $user->setAttribute('role', null);
        $this->assertFalse(VaultAccess::canEnter($user));
        $this->assertFalse(VaultAccess::permissions($user, $entry)['view']);
        $entry->load('grants');
        $this->assertFalse(VaultAccess::permissions($user, $entry)['reveal']);
    }

    public function test_general_password_confirmation_does_not_unlock_the_vault(): void
    {
        $entry = $this->entry();
        $this->actingAs($this->admin)->withSession(['auth.password_confirmed_at' => time()]);
        $this->get('/admin/vault')->assertRedirect('/admin/vault/unlock');
        $this->postJson('/admin/vault/entries/'.$entry->public_id.'/reveal')->assertStatus(423);
        $this->post('/admin/vault/entries', ['title' => 'Blocked', 'kind' => 'credential'])->assertRedirect('/admin/vault/unlock');
        $this->assertDatabaseCount('vault_entries', 1);
    }

    public function test_unlock_requires_the_current_password_and_is_rate_limited(): void
    {
        $this->actingAs($this->admin);
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->from('/admin/vault/unlock')->post('/admin/vault/unlock', ['password' => 'incorrect-secret'])
                ->assertSessionHasErrors('password')->assertSessionMissing('vault');
        }
        $this->post('/admin/vault/unlock', ['password' => 'incorrect-secret'])->assertTooManyRequests();
        $this->assertStringNotContainsString('incorrect-secret', AuditLog::query()->where('module', 'vault')->get()->toJson());
    }

    public function test_successful_unlock_expires_and_lock_clears_the_vault_session(): void
    {
        $this->unlock();
        $response = $this->get('/admin/vault')->assertOk()->assertHeader('Referrer-Policy', 'no-referrer');
        $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
        $response->assertInertia(fn (Assert $page) => $page->component('admin/vault/index')->where('canManage', true));
        $this->travel(11)->minutes();
        $this->get('/admin/vault')->assertRedirect('/admin/vault/unlock')->assertSessionMissing('vault');
        $this->unlock();
        $this->post('/admin/vault/lock')->assertRedirect('/admin/vault/unlock')->assertSessionMissing('vault');
    }

    public function test_reveals_and_locking_do_not_consume_password_attempts(): void
    {
        $entry = $this->entry();
        $this->unlock();
        for ($count = 0; $count < 10; $count++) {
            $this->postJson('/admin/vault/entries/'.$entry->public_id.'/reveal')->assertOk();
        }
        $this->post('/admin/vault/lock')->assertRedirect('/admin/vault/unlock');
        $this->unlock();
    }

    public function test_upload_hints_respect_the_actual_php_upload_limit(): void
    {
        $this->unlock();
        $phpLimit = (int) ini_parse_quantity((string) ini_get('upload_max_filesize'));
        $this->get('/admin/vault')->assertInertia(fn (Assert $page) => $page
            ->where('uploadLimits.maxFiles', 10)
            ->where('uploadLimits.maxMegabytes', fn ($value) => $value > 0 && $value <= 10 && ($phpLimit <= 0 || $value * 1024 * 1024 <= $phpLimit))
            ->where('uploadLimits.maxTotalMegabytes', fn ($value) => $value > 0)
        );
    }

    public function test_unlock_is_bound_to_the_user_and_password_version(): void
    {
        $this->share($this->entry(), $this->staff);
        $this->unlock();
        $this->actingAs($this->staff)->get('/admin/vault')->assertRedirect('/admin/vault/unlock');
        $this->unlock();
        $this->admin->update(['password' => Hash::make('Changed-account-password')]);
        $this->actingAs($this->admin->fresh())->get('/admin/vault')->assertRedirect('/admin/vault/unlock');
    }

    public function test_logout_clears_vault_confirmation_and_private_browser_history(): void
    {
        $this->unlock();
        $this->post('/logout')->assertRedirect('/')->assertSessionMissing('vault');
        $this->assertGuest();
        $this->get('/')->assertInertia(function (Assert $page): void {
            $this->assertTrue($page->toArray()['clearHistory'] ?? false);
        });
    }

    public function test_credentials_are_encrypted_and_never_in_index_or_metadata_responses(): void
    {
        $entry = $this->entry();
        $raw = $entry->getRawOriginal('payload');
        foreach (['private@example.test', 'Never-Log-This-Secret!', 'Confidential vault notes'] as $secret) {
            $this->assertStringNotContainsString($secret, $raw);
            $this->assertStringNotContainsString($secret, $entry->toJson());
        }
        $this->unlock();
        $this->get('/admin/vault')->assertOk()->assertDontSee('Never-Log-This-Secret!', false)->assertDontSee('private@example.test', false);
        $this->getJson('/admin/vault/entries/'.$entry->public_id)->assertOk()->assertJsonMissingPath('entry.payload')->assertDontSee('Never-Log-This-Secret!', false);
        $this->postJson('/admin/vault/entries/'.$entry->public_id.'/reveal')->assertOk()->assertJsonPath('details.password', 'Never-Log-This-Secret!');
        $logs = AuditLog::query()->where('module', 'vault')->get()->toJson();
        $this->assertStringNotContainsString('Never-Log-This-Secret!', $logs);
        $this->assertStringNotContainsString('private@example.test', $logs);
    }

    public function test_super_admin_can_create_edit_preserve_and_remove_a_saved_password(): void
    {
        $this->unlock();
        $this->post('/admin/vault/entries', ['title' => 'Company email', 'kind' => 'credential', 'username' => 'mail@example.test', 'password' => 'Original-secret'])
            ->assertSessionHasNoErrors()->assertRedirect('/admin/vault');
        $entry = VaultEntry::query()->sole();
        $this->assertSame('General', $entry->category);
        $this->assertSame('Original-secret', $entry->payload['password']);
        $url = '/admin/vault/entries/'.$entry->public_id;
        $this->put($url, ['title' => 'Updated email', 'kind' => 'credential', 'password' => '', 'notes' => 'Changed notes'])->assertSessionHasNoErrors();
        $this->assertSame('Original-secret', $entry->fresh()->payload['password']);
        $this->put($url, ['title' => 'Updated email', 'kind' => 'credential', 'clear_password' => true])->assertSessionHasNoErrors();
        $this->assertSame('', $entry->fresh()->payload['password']);
    }

    public function test_invalid_sensitive_input_is_not_flashed_into_the_session(): void
    {
        $this->unlock();
        $this->from('/admin/vault')->post('/admin/vault/entries', ['title' => '', 'kind' => 'credential', 'username' => 'DoNotFlashUsername', 'password' => 'DoNotFlashPassword', 'notes' => 'DoNotFlashNotes'])
            ->assertSessionHasErrors('title')->assertSessionMissing('_old_input');
        $this->assertDatabaseCount('vault_entries', 0);
        $this->postJson('/admin/vault/entries', ['title' => 'Unsafe URL', 'kind' => 'credential', 'website' => 'javascript:alert(1)'])->assertUnprocessable();
    }

    public function test_files_and_filenames_are_encrypted_and_download_is_authenticated(): void
    {
        $this->unlock();
        $bytes = "%PDF-1.7\nPrivate registration document\n%%EOF";
        $this->post('/admin/vault/entries', ['title' => 'Registration', 'kind' => 'document', 'files' => [UploadedFile::fake()->createWithContent('registration.pdf', $bytes)]])->assertSessionHasNoErrors();
        $entry = VaultEntry::query()->sole();
        $file = $entry->attachments()->sole();
        $ciphertext = Storage::disk('vault')->get($file->path);
        $this->assertStringNotContainsString('Private registration', $ciphertext);
        $this->assertSame($bytes, Crypt::decryptString($ciphertext));
        $this->assertNotSame('registration.pdf', $file->getRawOriginal('original_name'));
        $url = '/admin/vault/entries/'.$entry->public_id.'/files/'.$file->public_id;
        $response = $this->get($url)->assertOk()->assertHeader('Content-Type', 'application/pdf');
        $this->assertSame($bytes, $response->getContent());
        $this->assertStringContainsString('attachment;', $response->headers->get('Content-Disposition'));
        $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
        $this->post('/admin/vault/lock');
        $this->get($url)->assertRedirect('/admin/vault/unlock');
    }

    public function test_unsafe_and_oversized_uploads_are_rejected(): void
    {
        $this->unlock();
        foreach ([UploadedFile::fake()->createWithContent('script.svg', '<svg><script>alert(1)</script></svg>'), UploadedFile::fake()->create('large.pdf', 10241, 'application/pdf'), UploadedFile::fake()->createWithContent('disguised.php', UploadedFile::fake()->image('image.jpg', 8, 8)->getContent())] as $file) {
            $this->postJson('/admin/vault/entries', ['title' => 'Rejected', 'kind' => 'document', 'files' => [$file]])->assertUnprocessable()->assertJsonValidationErrors('files.0');
        }
        $this->assertDatabaseCount('vault_entries', 0);
        $this->assertSame([], Storage::disk('vault')->allFiles());
    }

    public function test_file_limit_failure_also_does_not_flash_credentials(): void
    {
        config(['vault.max_files' => 1]);
        $this->unlock();
        $entry = $this->entry();
        $entry->attachments()->create(['original_name' => 'existing.pdf', 'path' => 'existing.enc', 'mime_type' => 'application/pdf', 'size' => 10]);
        $this->from('/admin/vault')->post('/admin/vault/entries/'.$entry->public_id, ['_method' => 'put', 'title' => 'Changed', 'kind' => 'credential', 'username' => 'PrivateUsername', 'notes' => 'PrivateNotes', 'files' => [UploadedFile::fake()->createWithContent('extra.pdf', "%PDF-1.7\nExtra\n%%EOF")]])
            ->assertSessionHasErrors('files')->assertSessionMissing('_old_input');
        $this->assertSame('Business mailbox', $entry->fresh()->title);
        $this->assertDatabaseCount('vault_attachments', 1);
    }

    public function test_view_only_access_cannot_reveal_download_modify_or_share(): void
    {
        $entry = $this->entry();
        $this->share($entry, $this->staff);
        $file = $entry->attachments()->create(['original_name' => 'private.pdf', 'path' => 'private.enc', 'mime_type' => 'application/pdf', 'size' => 10]);
        $this->unlock($this->staff);
        $url = '/admin/vault/entries/'.$entry->public_id;
        $this->getJson($url)->assertOk()->assertJsonPath('entry.permissions.reveal', false)->assertJsonPath('attachments.0.downloadUrl', null);
        $this->postJson($url.'/reveal')->assertForbidden();
        $this->get($url.'/files/'.$file->public_id)->assertForbidden();
        $this->post('/admin/vault/entries', ['title' => 'Unauthorized', 'kind' => 'note', 'notes' => 'x'])->assertForbidden();
        $this->put($url, ['title' => 'Unauthorized', 'kind' => 'credential'])->assertForbidden();
        $this->delete($url)->assertForbidden();
        $this->getJson($url.'/access')->assertForbidden();
        $this->patchJson($url.'/access', ['roles' => [], 'users' => []])->assertForbidden();
        $this->getJson('/admin/vault/users')->assertForbidden();
    }

    public function test_role_and_individual_permissions_are_combined_without_leaking_other_entries(): void
    {
        $entry = $this->entry();
        $other = $this->entry();
        $other->update(['title' => 'Unshared business item']);
        $entry->grants()->create(['role' => 'staff', 'can_view' => true, 'can_reveal' => true, 'can_download' => false]);
        $this->share($entry, $this->staff, ['can_download' => true]);
        $this->unlock($this->staff);
        $this->get('/admin/vault')->assertInertia(fn (Assert $page) => $page->has('entries.data', 1)->where('entries.data.0.permissions.reveal', true)->where('entries.data.0.permissions.download', true)->where('auth.vaultAccess', true));
        $this->postJson('/admin/vault/entries/'.$entry->public_id.'/reveal')->assertOk();
        $this->getJson('/admin/vault/entries/'.$other->public_id)->assertForbidden();
        $this->get('/admin/vault?q=Unshared')->assertInertia(fn (Assert $page) => $page->has('entries.data', 0)->where('counts.all', 1));
    }

    public function test_customer_specific_sharing_works_and_revocation_is_immediate(): void
    {
        $entry = $this->entry();
        $this->share($entry, $this->customer, ['can_reveal' => true]);
        $this->unlock($this->customer);
        $this->postJson('/admin/vault/entries/'.$entry->public_id.'/reveal')->assertOk();
        $entry->grants()->delete();
        $this->get('/admin/vault')->assertForbidden();
        $this->postJson('/admin/vault/entries/'.$entry->public_id.'/reveal')->assertForbidden();
    }

    public function test_super_admin_controls_role_and_user_access_without_granting_edit_access(): void
    {
        $entry = $this->entry();
        $this->unlock();
        $url = '/admin/vault/entries/'.$entry->public_id.'/access';
        $this->patchJson($url, ['roles' => [['role' => 'staff', 'can_view' => true, 'can_reveal' => false, 'can_download' => false]], 'users' => [['id' => $this->customer->id, 'can_view' => true, 'can_reveal' => true, 'can_download' => true]]])->assertOk();
        $this->assertDatabaseCount('vault_grants', 2);
        $this->getJson($url)->assertOk()->assertJsonPath('roles.0.role', 'staff')->assertJsonPath('users.0.user.id', $this->customer->id);
        $this->patchJson($url, ['roles' => [], 'users' => []])->assertOk();
        $this->assertDatabaseCount('vault_grants', 0);
    }

    public function test_grant_validation_rejects_invalid_subjects_and_missing_arrays(): void
    {
        $entry = $this->entry();
        $this->unlock();
        $url = '/admin/vault/entries/'.$entry->public_id.'/access';
        $this->patchJson($url, [])->assertUnprocessable();
        $this->patchJson($url, ['roles' => [['role' => 'super-admin', 'can_view' => false, 'can_reveal' => false, 'can_download' => false]], 'users' => []])->assertUnprocessable();
        $this->patchJson($url, ['roles' => [], 'users' => [['id' => 999999, 'can_view' => true, 'can_reveal' => false, 'can_download' => false]]])->assertUnprocessable();
        $this->assertDatabaseCount('vault_grants', 0);
    }

    public function test_attachments_are_bound_to_their_parent_and_deleted_with_the_item(): void
    {
        $this->unlock();
        $this->post('/admin/vault/entries', ['title' => 'File owner', 'kind' => 'document', 'files' => [UploadedFile::fake()->image('photo.jpg', 8, 8)]])->assertSessionHasNoErrors();
        $entry = VaultEntry::query()->sole();
        $file = $entry->attachments()->sole();
        $other = $this->entry();
        $this->get('/admin/vault/entries/'.$other->public_id.'/files/'.$file->public_id)->assertNotFound();
        $this->get('/admin/vault/entries/'.$entry->public_id.'/files/'.$file->public_id.'?preview=1')->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');
        $this->delete('/admin/vault/entries/'.$entry->public_id)->assertRedirect('/admin/vault');
        Storage::disk('vault')->assertMissing($file->path);
        $this->assertDatabaseMissing('vault_attachments', ['id' => $file->id]);
    }
}
