<?php

namespace App\Http\Requests\Search;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class SearchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'q' => ['required', 'string', 'min:1', 'max:100'],
        ];
    }

    /**
     * Termo já aparado e com os curingas do LIKE escapados.
     */
    public function likeTerm(): string
    {
        return '%'.addcslashes($this->string('q')->trim()->toString(), '\\%_').'%';
    }
}
