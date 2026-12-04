<?php

namespace App\Http\Requests;

use App\Services\Vault\VaultUploadLimits;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

class VaultEntryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isSuperAdmin() === true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:160'],
            'kind' => ['required', Rule::in(['credential', 'document', 'note'])],
            'category' => ['nullable', 'string', 'max:80'],
            'username' => ['nullable', 'string', 'max:500'],
            'password' => ['nullable', 'string', 'max:2000'],
            'clear_password' => ['sometimes', 'boolean'],
            'website' => ['nullable', 'url:http,https', 'max:2048'],
            'notes' => ['required_if:kind,note', 'nullable', 'string', 'max:20000'],
            'files' => [Rule::requiredIf($this->input('kind') === 'document' && ! $this->route('entry')), 'array', 'max:'.config('vault.max_files')],
            'files.*' => [File::types(config('vault.allowed_extensions'))->max(VaultUploadLimits::fileKilobytes()), 'extensions:'.implode(',', config('vault.allowed_extensions'))],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        // Never flash credentials, private notes, or uploads into session old-input data.
        $this->rejectSensitiveInput($validator->errors()->toArray());
    }

    public function rejectSensitiveInput(array $errors): never
    {
        $response = $this->expectsJson()
            ? response()->json(['message' => 'Please review the highlighted fields.', 'errors' => $errors], 422)
            : redirect($this->getRedirectUrl())->withErrors($errors, $this->errorBag);

        throw new HttpResponseException($response);
    }
}
