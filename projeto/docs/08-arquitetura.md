# 08 — Arquitetura

> Como o código do CoreUp será organizado. Princípio: **o mais simples que atende às telas**, seguindo as convenções oficiais do Laravel e do React. Contrato da API em `06-api.md`; modelo em `05-modelo-de-dados.md`; regras em `07-regras-de-negocio.md`; dúvidas em `09-duvidas-e-inconsistencias.md`.

## 1. Visão geral

```mermaid
flowchart LR
  subgraph Browser
    SPA["React + Vite + TS<br/>localhost:5173"]
  end
  subgraph Servidor
    API["Laravel 13 API<br/>localhost:8000/api/v1"]
    DB[("PostgreSQL")]
  end
  SPA -- "HTTP JSON + cookie de sessão (Sanctum SPA)" --> API
  API --> DB
```

Dois projetos independentes no mesmo repositório: `backend/` (Laravel, só API, sem Blade de telas) e `frontend/` (SPA). Comunicação somente pela API REST de `06-api.md`.

## 2. Backend (Laravel)

### 2.1 Versões e situação atual do repositório

| Item | Encontrado em `backend/` | Alvo | Ajuste na etapa de setup (não executado agora) |
|---|---|---|---|
| Laravel | `laravel/framework ^13.17` | pedido citava 12 | Manter 13 (D-39); nenhuma API usada aqui é exclusiva de uma das versões |
| PHP | `^8.3` | 8.3+ | Nenhum |
| Banco | `.env` com `DB_CONNECTION=sqlite` | PostgreSQL | Trocar `.env` e `.env.example` para `pgsql` (D-40) e habilitar a extensão `unaccent` numa migration |
| Sanctum | não instalado | Sanctum SPA | `php artisan install:api` (D-41) |
| Pint | `laravel/pint ^1.27` instalado | formatação | Usar `vendor/bin/pint` antes de cada commit |
| Testes | `phpunit` no skeleton | sem testes unitários | Manter o pacote (vem do skeleton), não escrever testes (decisão do projeto) |
| `backend/CLAUDE.md` | gerado pelo Laravel Boost | — | Não alterar; o `CLAUDE.md` da raiz aponta para ele (D-42) |
| Script `composer setup` | roda `npm install`/`npm run build` no backend | backend sem frontend próprio | Avaliar remover a parte npm do script e o Vite do backend (D-67) |

### 2.2 Estrutura de pastas

Só as pastas que serão criadas ou usadas; o restante é o padrão do skeleton.

```text
backend/
├── app/
│   ├── Enums/                 # Gender, MealType, ActivityType, GoalType, WorkoutLevel, SessionStatus, MuscleRole, ExerciseUnit (D-56)
│   ├── Http/
│   │   ├── Controllers/Api/V1/
│   │   │   ├── AuthController.php
│   │   │   ├── DashboardController.php
│   │   │   ├── WorkoutController.php
│   │   │   ├── ExerciseController.php
│   │   │   ├── MuscleGroupController.php
│   │   │   ├── WorkoutSessionController.php
│   │   │   ├── WorkoutSessionExerciseController.php
│   │   │   ├── NutritionSummaryController.php
│   │   │   ├── MealController.php
│   │   │   ├── EvolutionController.php
│   │   │   ├── BodyMeasurementController.php
│   │   │   ├── PlannedActivityController.php
│   │   │   ├── PlanningController.php
│   │   │   ├── RoutineActivityController.php
│   │   │   ├── ProfileController.php
│   │   │   ├── GoalController.php
│   │   │   └── SearchController.php
│   │   ├── Requests/          # um Form Request por ação de escrita (StoreMealRequest, UpdateProfileRequest...)
│   │   └── Resources/         # UserResource, WorkoutResource, ExerciseResource, MealResource...
│   ├── Models/                # um Model por tabela de 05
│   ├── Policies/              # WorkoutPolicy, MealPolicy, GoalPolicy...
│   └── Services/              # só lógica real de cálculo (ver 2.5)
├── database/
│   ├── migrations/
│   ├── factories/             # só se ajudarem os seeders
│   └── seeders/               # CatalogSeeder, DemoSeeder (05 §4)
├── lang/pt_BR/                # validation.php, auth.php, passwords.php
└── routes/api.php
```

### 2.3 Rotas (`routes/api.php`)

- Grupo `Route::prefix('v1')`; dentro dele, rotas públicas de auth e um grupo `middleware('auth:sanctum')`.
- `Route::apiResource` onde o CRUD é padrão (workouts, meals, goals, body-measurements, planned-activities), com `->only()`/`->except()` conforme `06-api.md`.
- Ações fora do CRUD como rotas nomeadas explícitas: `POST workout-sessions/{session}/finish`, `POST goals/{goal}/make-primary`.
- Nomes de rota no padrão `v1.<recurso>.<ação>` (ex.: `v1.workouts.index`, `v1.meals.store`). Route model binding implícito com **scoping pelo usuário** (ver 2.7).
- Em `bootstrap/app.php`: `->withMiddleware(fn ($m) => $m->statefulApi())` para o Sanctum SPA e `throttle` de login.

### 2.4 Camadas e responsabilidades

```mermaid
flowchart LR
  Req["HTTP Request"] --> FR["Form Request<br/>validação + authorize"]
  FR --> C["Controller<br/>(enxuto)"]
  C --> M["Eloquent Model"]
  C --> S["Service<br/>(só cálculos)"]
  S --> M
  M --> DB[("PostgreSQL")]
  C --> R["API Resource<br/>formato JSON"]
  R --> Res["HTTP Response"]
```

| Camada | Faz | Não faz |
|---|---|---|
| Controller | Recebe o Form Request, chama Model/Service, devolve Resource. Métodos com poucas linhas. | Regra de negócio longa, formatação de JSON, query complexa repetida |
| Form Request | Regras de validação de `06-api.md`, mensagens pt-BR, `after()` para regras entre campos (RN-44), `prepareForValidation()` para normalizar e-mail | Gravar dados |
| API Resource | Formato do JSON, campos calculados simples (IMC de uma linha, `exercises_count` via `whenCounted`) | Consultas extras ao banco (usar eager loading no controller) |
| Model | `$fillable`, `casts()` (enums, `decimal:1`, `date`), relacionamentos, scopes simples (`scopeCompleted`, `scopeBetween`) | Cálculos de dashboard |
| Service | Agregações com várias tabelas e regras de `05 §3` | CRUD simples |
| Policy | Permissões além da posse (ex.: `delete` da meta principal → false) | Checar posse em toda rota (isso é feito pelo scoping) |

### 2.5 Services (somente onde há lógica real)

| Service | Métricas / regras | Usado por |
|---|---|---|
| `DashboardService` | M11–M17, M20, M21, RN-36 | `DashboardController` |
| `EvolutionService` | M01, M03–M05, M22–M26 | `EvolutionController`, `BodyMeasurementController@index` |
| `NutritionSummaryService` | M06–M10 | `NutritionSummaryController` |
| `PlanningService` | M18, M19, M29, RN-45, RN-49 | `PlanningController`, `PlannedActivityController@index` |
| `WorkoutSessionService` | RN-32 a RN-35 (iniciar/retomar, finalizar, volume, abandono de 4h) | `WorkoutSessionController` |
| `BmiCalculator` (classe pequena, métodos estáticos ou `final`) | M01, M02 | `ProfileResource`, `EvolutionService` |

CRUD de meals, goals, workouts, body-measurements, planned-activities e profile fica direto no controller com Eloquent. "Hoje" vem sempre de `now('America/Sao_Paulo')` (definir `APP_TIMEZONE=America/Sao_Paulo` no `.env`, RN-50).

### 2.6 Autenticação: Sanctum SPA (cookie) em vez de token Bearer

**Escolha: cookie de sessão do Sanctum (modo SPA).**

| Critério | Cookie SPA | Token Bearer |
|---|---|---|
| Onde fica a credencial | Cookie `HttpOnly` (JavaScript não lê) | `localStorage` no front (exposto a XSS) |
| Logout/expiração | Sessão do Laravel, `Auth::logoutOtherDevices` (RN-14, RN-20) | Precisa revogar tokens manualmente |
| Código no front | axios com `withCredentials` e `withXSRFToken`; nada de guardar token | Interceptor que lê/grava token |
| Requisito | Front e API no mesmo domínio de nível superior (`localhost` em dev; `app.coreup...` e `api.coreup...` em produção) | Nenhum |
| Alinhamento | RN-11 já define cookie | — |

Como só existe um cliente (a SPA própria) e ele roda no mesmo domínio, o cookie é mais seguro e tem menos código. Token Bearer só faria sentido para app mobile ou terceiros (fora do escopo, 01 §4); a tabela `personal_access_tokens` fica criada e vazia.

Redefinição de senha (RN-14): o reset apaga as linhas do usuário na tabela `sessions` para encerrar as demais sessões, logo depende de `SESSION_DRIVER=database`.

Configuração (na etapa de setup): `.env` com `SANCTUM_STATEFUL_DOMAINS=localhost:5173`, `SESSION_DOMAIN=localhost`, `SESSION_DRIVER=database`, `FRONTEND_URL=http://localhost:5173`.

```mermaid
sequenceDiagram
  participant B as Navegador (SPA)
  participant L as Laravel
  B->>L: GET /sanctum/csrf-cookie
  L-->>B: Set-Cookie XSRF-TOKEN
  B->>L: POST /api/v1/auth/login (X-XSRF-TOKEN)
  L-->>B: 200 + Set-Cookie laravel_session (HttpOnly)
  B->>L: GET /api/v1/dashboard (cookie)
  L-->>B: 200 JSON
```

### 2.7 Autorização e isolamento (RN-57)

- Recursos do usuário são buscados **sempre pela relação**: `$request->user()->meals()->findOrFail($id)` ou binding com `Route::scopeBindings()` aninhado em `user`. Registro de outro usuário → 404 naturalmente.
- Policies (`php artisan make:policy`) para regras extras: `GoalPolicy@delete` (não é a principal), `WorkoutSessionPolicy@update` (status `in_progress`). Controllers usam `Gate::authorize()` ou `$this->authorize()` só nesses casos.

### 2.8 Eloquent e relacionamentos

| Model | Relações |
|---|---|
| `User` | `hasOne Profile`; `hasMany Goal, BodyMeasurement, Workout, WorkoutSession, Meal, PlannedActivity, RoutineActivity` |
| `Exercise` | `belongsToMany MuscleGroup` (pivot `role`); `hasMany WorkoutExercise` |
| `Workout` | `belongsTo User`; `hasMany WorkoutExercise` (ordenado por `position`); `belongsToMany Exercise` via `workout_exercises` |
| `WorkoutSession` | `belongsTo User, Workout`; `hasMany WorkoutSessionExercise` |
| `PlannedActivity` / `RoutineActivity` | `belongsTo User, Workout` |

Regras: eager loading (`with`, `withCount('exercises')`) para evitar N+1; habilitar `Model::preventLazyLoading(! app()->isProduction())` no `AppServiceProvider`; `casts()` com enums PHP para `type`, `gender`, `status`.

### 2.9 CORS

`config/cors.php` (publicado por `install:api`): `paths => ['api/*', 'sanctum/csrf-cookie']`, `allowed_origins => [env('FRONTEND_URL')]`, `supports_credentials => true`. Nenhum `*` com credenciais.

### 2.10 PostgreSQL

- `.env`: `DB_CONNECTION=pgsql`, `DB_HOST=127.0.0.1`, `DB_PORT=5432`, `DB_DATABASE=coreup`, `DB_USERNAME`, `DB_PASSWORD`.
- Migrations com recursos do Postgres citados no 05: `jsonb` (`$table->jsonb('tips')`), índices parciais e `check` via `DB::statement` (único lugar com SQL cru), extensão `unaccent` (`CREATE EXTENSION IF NOT EXISTS unaccent`).
- Valores decimais como `decimal` no schema e `casts` `'decimal:1'`; o Resource converte para `float` para o JSON sair número, não string.

## 3. Frontend (React + Vite + TypeScript)

### 3.1 Situação atual e ajustes de setup

| Item | Encontrado em `frontend/` | Ajuste na etapa de setup (não executado agora) |
|---|---|---|
| Linguagem | JavaScript (`App.jsx`, `main.jsx`) | Converter para TypeScript: `typescript`, `tsconfig.json` (`strict: true`), renomear para `.tsx`, `vite-env.d.ts` (D-43) |
| React | 19 | Manter |
| Vite | `^8` | Manter |
| Lint | `oxlint` | Manter oxlint (rápido, já configurado); `npm run lint` |
| Formatação | nenhuma | Prettier opcional (D-68) |
| Dependências novas | — | `react-router`, `@tanstack/react-query`, `axios`, `recharts`, `lucide-react`, `tailwindcss` + `@tailwindcss/vite` |

### 3.2 Estrutura de pastas (por feature)

```text
frontend/src/
├── main.tsx                 # providers (QueryClient, AuthProvider, Router)
├── router.tsx               # rotas de 04-telas.md
├── lib/
│   ├── api.ts               # cliente HTTP único (axios)
│   ├── format.ts            # Intl pt-BR (números, datas, kcal, kg)
│   └── query-client.ts
├── components/
│   ├── layout/              # AppLayout, AuthLayout, Sidebar, Topbar
│   └── ui/                  # Button, Card, StatCard, Badge, TrendBadge, ProgressBar, ProgressRing, Input, Select...
├── features/
│   ├── auth/                # LoginPage, RegisterPage, AuthContext, api.ts
│   ├── dashboard/           # DashboardPage, componentes, api.ts
│   ├── workouts/            # WorkoutsPage, WorkoutCard, ExerciseListItem, api.ts
│   ├── exercises/           # ExerciseDetailPage, MuscleMap, VersionSelect, api.ts
│   ├── nutrition/           # NutritionPage, MealItem, MacroRow, MealFormModal, api.ts
│   ├── evolution/           # EvolutionPage, gráficos, MeasurementsTable, api.ts
│   ├── planning/            # PlanningPage, Calendar, UpcomingList, api.ts
│   ├── profile/             # ProfilePage, InfoRow, GoalItem, BmiScale, api.ts
│   └── search/              # SearchInput da Topbar, api.ts
├── types/api.ts             # tipos TypeScript espelhando 06-api.md
└── index.css                # @import "tailwindcss" + @theme com tokens
```

Cada `features/*/api.ts` exporta funções (`getWorkouts()`) e hooks (`useWorkouts()`) com TanStack Query. Componente usado por duas features ou mais sobe para `components/ui`.

### 3.3 Roteamento

React Router (modo declarativo/data simples) com as rotas de `04-telas.md`: `/login`, `/cadastro` dentro de `AuthLayout`; demais dentro de `AppLayout` envolvido por `RequireAuth` (redireciona para `/login` se `/auth/me` der 401). Abas de Planejamento e Perfil via `?aba=` (`useSearchParams`).

### 3.4 Cliente HTTP único

`lib/api.ts` cria uma instância axios: `baseURL = import.meta.env.VITE_API_URL` (`http://localhost:8000`), `withCredentials: true`, `withXSRFToken: true`, `Accept: application/json`. Interceptor de resposta: 401 → limpa cache e vai para `/login`; 419 → chama `/sanctum/csrf-cookie` e repete uma vez. Nenhum componente chama `fetch`/axios direto.

### 3.5 Estado

**Escolha: TanStack Query para dados do servidor + um único React Context para a sessão (usuário logado).** Nada de Redux/Zustand.

- Quase todo estado do app é cópia de dados da API (treinos, refeições, métricas). TanStack Query resolve cache, loading, erro e recarga após mutação (`invalidateQueries(['meals'])`) sem código próprio.
- O único estado global de cliente é "quem está logado"; `AuthContext` guarda o resultado de `/auth/me` e expõe `login`, `logout`.
- Estado de tela (aba ativa, modal aberto, período do gráfico) fica em `useState` ou na URL. A versão do exercício (RN-37) fica em `localStorage`.

### 3.6 Gráficos

**Recharts**: cobre os quatro tipos das imagens com componentes declarativos: barras (Atividade semanal, Frequência), linha com área (Evolução do peso), combinado barra + linha com dois eixos Y (Desempenho mensal, `ComposedChart`) e anel (`PieChart` com `innerRadius`) para ProgressRing. Cores vindas dos tokens do Tailwind (CSS variables).

### 3.7 Ícones

**lucide-react** (traço fino outline, igual às imagens). Mapeamento principal:

| Uso nas imagens | Ícone lucide |
|---|---|
| Início | `House` |
| Treinos, "Treinos personalizados" | `Dumbbell` |
| Alimentação, maçã | `Apple` |
| Evolução, "Evolução real" | `ChartColumn` / `TrendingUp` |
| Planejamento | `CalendarDays` |
| Perfil, campo nome | `User` |
| Sair | `LogOut` |
| Busca | `Search` |
| Sino | `Bell` |
| E-mail / Senha / Olho | `Mail` / `Lock` / `Eye`, `EyeOff` |
| Objetivo | `Target` |
| Iniciar treino | `Play` |
| Duração | `Clock` |
| Dicas (check) | `CircleCheck` |
| Cardio | `HeartPulse` |
| Descanso | `Moon` (D-30) |
| Meta principal / Contínuo | `Star` / `Infinity` |
| Premium | `Crown` |
| Editar | `Pencil` |
| Setas de tendência | `ArrowUp`, `ArrowDown` |
| Proteínas / Carboidratos / Gorduras | `Beef` / `Wheat` / `Droplet` |
| Versão Feminina / Masculina | `Venus` / `Mars` |

### 3.8 Tailwind e tokens do design system

Tailwind v4 com `@theme` em `index.css`, mapeando os tokens de `03-design-system.md` (mesmos nomes, sem o prefixo `--color-`, viram classes `bg-primary-500`, `text-text-muted`):

```css
@import "tailwindcss";

@theme {
  --color-primary-50: #EEF5FF;
  --color-primary-100: #DCEBFF;
  --color-primary-200: #BFDBFE;
  --color-primary-300: #93C5FD;
  --color-primary-500: #1F7BFF;
  --color-primary-600: #0B63F6;
  --color-primary-700: #0A4FD1;
  --color-bg-app: #F5F8FD;
  --color-bg-sidebar: #F8FAFE;
  --color-surface: #FFFFFF;
  --color-surface-muted: #F3F6FB;
  --color-border: #E4EAF3;
  --color-border-strong: #CBD5E1;
  --color-text-strong: #0B1220;
  --color-text: #1E293B;
  --color-text-muted: #64748B;
  --color-text-disabled: #A0AEC0;
  --color-track: #E6ECF4;
  --color-success-50: #E9F8EE;
  --color-success-500: #22A55A;
  --color-success-600: #178A47;
  --color-warning-50: #FFF6DB;
  --color-warning-500: #F5B400;
  --color-danger-50: #FDE8EA;
  --color-danger-400: #F47C86;
  --color-cardio-50: #F1ECFF;
  --color-cardio-500: #7C5CFA;
  --color-carb-50: #FFF1E2;
  --color-carb-500: #F59A23;
  --color-rest-50: #F1F3F7;
  --color-rest-500: #475569;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;

  --shadow-xs: 0 1px 2px rgba(15, 40, 90, .05);
  --shadow-card: 0 4px 20px rgba(15, 60, 140, .06);
  --shadow-raised: 0 10px 30px rgba(15, 60, 140, .10);
  --shadow-button: 0 6px 16px rgba(11, 99, 246, .30);
}
```

Fonte e escala tipográfica conforme `03 §3`. Espaçamento usa a escala padrão do Tailwind (4px), que coincide com `--space-*` de 03 (`p-6` = 24px). Somente tema claro (D-29).

### 3.9 Formatação pt-BR

`lib/format.ts` centraliza tudo com `Intl` (nenhum componente formata número à mão):

| Função | Exemplo de entrada → saída |
|---|---|
| `formatNumber(v, casas)` | `68.4, 1` → "68,4"; `2150, 0` → "2.150" |
| `formatKcal(v)` | `2150` → "2.150 kcal" |
| `formatSigned(v, casas, unidade)` | `-4.6, 1, 'kg'` → "−4,6 kg" (U+2212) |
| `formatPercent(v, casas)` | `-6.3, 1` → "−6,3%" |
| `formatDateLong(iso)` | "1994-03-14" → "14 de março de 1994" |
| `formatDateShort(iso)` | "2025-02-10" → "10 fev 2025" |
| `formatMonthYear(iso)` | "2025-01-01" → "Janeiro de 2025" |
| `formatDuration(min)` | `200` → "3h 20min" |

Datas ISO sem hora são lidas como data local (`new Date(y, m-1, d)`), nunca `new Date("2025-01-15")` (que vira UTC e pode mostrar o dia anterior).

## 4. Padrões de código e nomenclatura

| Onde | Convenção | Exemplo |
|---|---|---|
| Tabelas/colunas | inglês, snake_case, plural | `body_measurements.weight_kg` |
| Models | singular PascalCase | `BodyMeasurement` |
| Controllers | `{Model}Controller`, métodos REST | `MealController@store` |
| Form Requests | `{Ação}{Model}Request` | `StoreMealRequest`, `UpdateProfileRequest` |
| Resources | `{Model}Resource` | `MealResource` |
| Rotas API | inglês, kebab-case, plural | `/api/v1/planned-activities` |
| Rotas do front | pt-BR | `/alimentacao` |
| Componentes React | PascalCase, um por arquivo `.tsx` | `StatCard.tsx` |
| Hooks | `use` + camelCase | `useDailySummary` |
| Tipos TS | PascalCase, espelho do JSON (campos snake_case como vêm da API) | `type Meal = { eaten_at: string }` |
| Textos de interface | pt-BR, literais das imagens | "Registrar refeição" |
| Comentários | pt-BR, só quando o "porquê" não é óbvio | — |

Regras gerais:
- PHP formatado por Pint (preset `laravel`); TS checado por `oxlint` e `tsc --noEmit` (via `npm run build`).
- Valores monetários/medidas nunca em `float` no banco; JSON sempre número.
- Toda string de enum traduzida em um único mapa por feature (`mealTypeLabels`).
- Sem testes unitários (decisão do projeto); verificação é visual contra `projeto/telas/` e manual pela API.

## 5. O que NÃO fazer

- **Sem Repository pattern**, sem interfaces de serviço, sem DTOs genéricos: Eloquent já é a camada de acesso a dados.
- Sem Services para CRUD simples; Service só onde a tabela 2.5 indica.
- Sem Actions/CQRS/eventos de domínio, sem filas na v1 (exceto o e-mail de reset se D-60 for aprovado, que pode ir síncrono).
- Sem lógica de cálculo no front (IMC, médias, %): o front só formata (RN-58).
- Sem Redux/Zustand/MobX; sem biblioteca de componentes pronta (MUI, Chakra): os componentes seguem o 03.
- Sem `localStorage` para token ou dados de negócio.
- Sem rota fora de `/api/v1` além de `/sanctum/csrf-cookie`.
- Sem texto inventado nas telas: usar os literais de `04-telas.md`; o que faltar vai para o 09.
- Não alterar `backend/CLAUDE.md`.
