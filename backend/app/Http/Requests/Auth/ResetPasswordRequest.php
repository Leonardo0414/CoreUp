<?php

namespace App\Http\Requests\Auth;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class ResetPasswordRequest extends FormRequest
{
    /**
     * Autoriza a requisição (rota pública).
     *
     * @return bool
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Normaliza o e-mail (trim e minúsculas) antes da validação.
     *
     * @return void
     */
    protected function prepareForValidation(): void
    {
        if (is_string($this->email)) {
            $this->merge(['email' => mb_strtolower(trim($this->email))]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'token' => ['required', 'string'],
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string', 'max:72', Password::defaults()],
            'password_confirmation' => ['required', 'same:password'],
        ];
    }

    /**
     * @return array<string, string>
     */
    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'password.required' => 'Crie uma senha.',
            'password_confirmation.required' => 'Repita sua senha.',
            'password_confirmation.same' => 'As senhas não coincidem.',
        ];
    }

    /**
     * Nomes amigáveis dos campos nas mensagens de erro.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'token' => 'código de redefinição',
            'password_confirmation' => 'confirmação de senha',
        ];
    }
}
