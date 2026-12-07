<?php

namespace App\Http\Requests\Profile;

use App\Enums\Gender;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
{
    /**
     * Autoriza a requisição (usuário já autenticado pela rota).
     *
     * @return bool
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Edição parcial (D-26). Idade 13–100 (RN-16).
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'min:3', 'max:100', 'regex:/^\S+(\s\S+)+$/u'],
            'email' => ['sometimes', 'required', 'string', 'email:rfc', 'max:255', Rule::unique('users', 'email')->ignore($this->user()->id)],
            'current_password' => ['required_with:email', 'current_password'],
            'birth_date' => [
                'sometimes', 'nullable', 'date_format:Y-m-d', 'before:today',
                'before_or_equal:'.today()->subYears(13)->toDateString(),
                'after:'.today()->subYears(101)->toDateString(),
            ],
            'gender' => ['sometimes', 'required', Rule::enum(Gender::class)],
            'location' => ['sometimes', 'nullable', 'string', 'max:150'],
            'height_m' => ['sometimes', 'nullable', 'numeric', 'between:1,2.5', 'decimal:0,2'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.regex' => 'Informe nome e sobrenome.',
            'email.unique' => 'Este e-mail já está cadastrado.',
            'current_password.required_with' => 'Informe sua senha atual para trocar o e-mail.',
            'birth_date.before' => 'A data de nascimento deve estar no passado.',
            'birth_date.before_or_equal' => 'A idade deve estar entre 13 e 100 anos.',
            'birth_date.after' => 'A idade deve estar entre 13 e 100 anos.',
            'height_m.decimal' => 'Informe a altura com no máximo 2 casas decimais.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'nome',
            'email' => 'e-mail',
            'birth_date' => 'data de nascimento',
            'gender' => 'gênero',
            'location' => 'localização',
            'height_m' => 'altura',
        ];
    }
}
