# CoreUp

Aplicação web acadêmica para gerenciamento de treinos, alimentação, evolução corporal, planejamento semanal e metas pessoais.

## Tecnologias

- Frontend: React, TypeScript e Vite
- Backend: PHP e Laravel
- API REST: rotas `/api/v1`
- Banco de dados: PostgreSQL 17
- Ambiente: Docker Compose
- Testes do backend: PHPUnit

## Funcionalidades

- Cadastro e autenticação de usuários
- Gerenciamento de treinos e exercícios
- Registro de refeições, calorias e macronutrientes
- Avaliações corporais e gráficos de evolução
- Planejamento e rotina semanal
- Cadastro de metas e objetivos
- Edição de dados pessoais e preferências
- Formulário de alteração de senha
- Interface responsiva para computador, tablet e celular

## Executar o backend

Na raiz do projeto, com Docker instalado e configurado:

```bash
docker compose up -d --build
```

O serviço Laravel está configurado para a porta 8000.

É necessário configurar o ambiente Laravel, suas dependências e as migrations conforme a configuração do projeto.

## Executar o frontend

Entre na pasta `frontend`:

```bash
cd frontend
npm install
npm run dev
```

O endereço local padrão utilizado durante o desenvolvimento é:

http://localhost:5173

O frontend precisa estar configurado para acessar a API Laravel.

## Compilação de produção

```bash
cd frontend
npm run build
```

## Testes automatizados

O projeto utiliza um banco PostgreSQL separado chamado `coreup_test`.

Após configurar o ambiente de testes:

```bash
docker compose run --rm --no-deps app php artisan test
```

Na última execução validada:

- 9 testes aprovados
- 25 verificações realizadas
- Nenhuma falha

Os cenários incluem autenticação básica e isolamento de registros entre usuários.

## Estrutura do projeto

- `frontend/`: interface React
- `backend/`: aplicação Laravel
- `docker/`: configuração dos containers
- `projeto/docs/`: documentação técnica e acadêmica
- `docker-compose.yml`: orquestração local

## Segurança e limitações

As rotas privadas utilizam autenticação e possuem verificações de acesso aos recursos do usuário.

A suíte automatizada cobre cenários selecionados, mas não substitui testes completos de segurança, desempenho e implantação em produção.

O projeto foi desenvolvido para fins acadêmicos.
