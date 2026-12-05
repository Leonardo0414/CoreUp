<?php

namespace App\Http\Requests\Auth;

use App\Enums\GoalType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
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
     * Normaliza nome (espaços) e e-mail (trim e minúsculas) antes da validação.
     *
     * @return void
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->name) ? preg_replace('/\s+/', ' ', trim($this->name)) : $this->name,
            'email' => is_string($this->email) ? mb_strtolower(trim($this->email)) : $this->email,
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:3', 'max:100', 'regex:/^\S+(\s\S+)+$/u'],
            'email' => ['required', 'string', 'email:rfc', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'max:72', Password::defaults()],
            'password_confirmation' => ['required', 'same:password'],
            'goal' => ['required', Rule::enum(GoalType::class)->only([
                GoalType::GainMuscle,
                GoalType::LoseWeight,
                GoalType::ImproveConditioning,
                GoalType::MaintainHealth,
            ])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Informe seu nome completo.',
            'name.regex' => 'Informe nome e sobrenome.',
            'email.required' => 'Informe seu e-mail.',
            'email.unique' => 'Este e-mail já está cadastrado.',
            'password.required' => 'Crie uma senha.',
            'password_confirmation.required' => 'Repita sua senha.',
            'password_confirmation.same' => 'As senhas não coincidem.',
            'goal.required' => 'Selecione seu objetivo.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'nome completo',
            'password_confirmation' => 'confirmação de senha',
            'goal' => 'objetivo',
        ];
    }
}
