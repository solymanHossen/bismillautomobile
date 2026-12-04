# Secure Vault

Open `/admin/vault` from the dashboard sidebar. Super Admins can create, edit, delete and share items. Other users see the sidebar entry only when at least one item has been shared with their role or account.

## Unlocking

Users confirm their current account password before entering. This creates a separate, fixed ten-minute vault session; ordinary login or password confirmation does not unlock it. The session is tied to the account and its current password hash. Changing the account password, expiry, logout, or **Lock Vault** requires another unlock.

The timeout and upload limits are configured in `config/vault.php`. Password attempts, detail reveals and lock actions use separate rate-limit buckets. The existing optional email-verification policy also applies.

## Access

Each item starts private to Super Admins. **Access** provides role grants for Staff and Customer, and grants for individual accounts:

- **View item:** name, category, type and attachment names.
- **Credentials & notes:** explicitly reveal the protected username, password, website and notes.
- **File contents:** preview supported images and download attachments.

Role and individual permissions combine additively. Remove a role grant when access should be limited to selected people. Only Super Admins can change items or grants; sharing does not grant editing or access-management rights. Super Admins retain full access.

Every request checks the current permissions. Removing a grant prevents subsequent access; it cannot retract information someone has already viewed, copied or downloaded.

## Storage and responses

The `vault_entries.payload` and attachment filenames use Laravel encrypted casts. Uploaded file bytes are encrypted with Laravel's authenticated encrypter before writing to the dedicated private `vault` disk at `storage/app/vault`. No public storage link or public file URL is created. Uploads use an extension/MIME allowlist and size limits; SVG, HTML and executable uploads are excluded. No antivirus scanning service is configured.

Listing and item metadata never include credentials or private notes. Protected details are returned only by the authorized reveal endpoint and are held in component memory. They are cleared when hidden, the dialog closes, the tab becomes hidden, or the vault session expires. They are not saved in local storage or Inertia page props. Vault pages use encrypted Inertia history; vault responses use `Cache-Control: no-store`. Locking or logging out clears the encrypted browser history state.

Images are previewed only through the authenticated file endpoint. Other documents download as attachments. File contents require the same permission for preview and download.

Audit logs record the acting account, unlock attempts, item changes, permission changes, reveals, and file access. Protected field values, document contents and uploaded filenames are not included in audit payloads. Sensitive validation errors do not flash the submitted values into session old-input data.

## Installation and backups

Apply the additive migration:

```sh
php artisan migrate --path=database/migrations/2026_12_03_120000_create_secure_vault_tables.php --force
npm run build
```

Keep a recoverable, protected backup of the database, `storage/app/vault`, and the application's existing encryption key. Losing the encryption key makes encrypted credentials and documents unreadable. Do not regenerate `APP_KEY` on an existing installation. Follow Laravel's previous-key procedure when rotating keys. Serve the application over HTTPS with production debugging disabled.

Upload hints and validation automatically respect PHP's `upload_max_filesize` and `post_max_size` when they are below the configured vault limit. The browser checks individual and combined upload sizes before submission. To allow larger documents, raise the PHP/web-server limits as well as `config/vault.php`; the application does not change global server settings.

## Validation

Run the focused feature tests using an isolated testing database, never the live business database:

```sh
APP_ENV=testing APP_CONFIG_CACHE=/tmp/bismillah-vault-tests-no-cached-config.php \
  DB_CONNECTION=sqlite DB_DATABASE=:memory: DB_URL= CACHE_STORE=array SESSION_DRIVER=array MAIL_MAILER=array \
  ./vendor/bin/phpunit --do-not-cache-result tests/Feature/Admin/SecureVaultTest.php
```

The implementation follows [Laravel encryption](https://laravel.com/php/docs/13.x/encryption), [password confirmation](https://laravel.com/php/docs/13.x/authentication#password-confirmation), and [OWASP file upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).
