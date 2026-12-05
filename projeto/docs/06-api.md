# 06 — API REST

> Contrato entre o frontend (React SPA) e o backend (Laravel). Regras `RN-xx` em `07-regras-de-negocio.md`; métricas `M-xx` em `05-modelo-de-dados.md` §3; dúvidas `D-xx` em `09-duvidas-e-inconsistencias.md`. Exemplos usam os dados das imagens (usuária "Tainara Klaus"); quando a imagem diverge do seed, vale o cálculo (ver 05 §4.12).

## 1. Convenções gerais

| Item | Decisão |
|---|---|
| Base | `/api/v1` (prefixo `api` padrão do Laravel + versão no grupo de rotas). Exemplo: `GET /api/v1/workouts`. |
| Formato | JSON (`Content-Type: application/json`, `Accept: application/json` obrigatório para erros virem em JSON). |
| Autenticação | Laravel Sanctum, **SPA com cookie de sessão** (RN-11, justificativa em `08-arquitetura.md` §2.6). Antes do login/cadastro o front chama `GET /sanctum/csrf-cookie`; depois envia o cabeçalho `X-XSRF-TOKEN` (o axios faz isso sozinho). Rotas protegidas usam `auth:sanctum`. |
| Nomes | Rotas em inglês, kebab-case, recursos no plural. Campos JSON em `snake_case` (igual às colunas). |
| Datas | ISO 8601. Data pura: `"2025-01-15"`. Data e hora: `"2025-01-15T18:00:00-03:00"` (fuso `America/Sao_Paulo`, RN-50). Horário isolado: `"07:30"`. |
| Números | Crus, com ponto, sem unidade e sem formatação: `68.4`, `2150`. Nada de `"68,4 kg"` na API; o front formata com `Intl` (RN-58). Variações vêm com sinal numérico (`-4.6`); a seta e o "−" são do front. Decimais com fração zero podem vir como inteiro (`72` em vez de `72.0`); o front sempre formata com a precisão da métrica. |
| Enums | Valores em inglês (`female`, `breakfast`, `workout`). O front traduz para os rótulos pt-BR. |
| Envelope | Respostas de API Resource vêm em `{"data": ...}` (padrão do Laravel). Endpoints de agregação (dashboard, resumos) também usam `{"data": {...}}` para manter um único padrão. |
| Paginação | Só onde a lista cresce sem limite: `GET /body-measurements`, `GET /meals` (com período), `GET /workout-sessions`. Padrão do Laravel (`paginate(15)`), query `page` e `per_page` (máx. 50). Resposta com `data`, `links` e `meta`. |
| Isolamento | Recurso de outro usuário → **404** (RN-57), não 403. O 403 fica para ações proibidas sobre recurso próprio (ex.: excluir a meta principal, RN-41) e para policies. |
| Limite | `throttle:api` (60/min por usuário) em todas; login com limite próprio (RN-10). |

### 1.1 Padrão de erros

| Código | Quando | Corpo |
|---|---|---|
| 401 | Sem sessão válida | `{"message": "Unauthenticated."}` (front redireciona para `/login`) |
| 403 | Ação não permitida pela Policy ou regra | `{"message": "Não é possível excluir a meta principal."}` |
| 404 | Recurso inexistente ou de outro usuário | `{"message": "Registro não encontrado."}` |
| 409 | Conflito de estado (ex.: finalizar sessão já finalizada) | `{"message": "Esta sessão já foi finalizada."}` |
| 419 | Token CSRF expirado | `{"message": "CSRF token mismatch."}` (front refaz `/sanctum/csrf-cookie` e repete uma vez) |
| 422 | Validação (Form Request) | padrão do Laravel, abaixo |
| 429 | Limite de tentativas | `{"message": "Muitas tentativas. Tente novamente em instantes."}` |

Formato 422 (padrão do Laravel, mensagens em pt-BR via `lang/pt_BR`):

```json
{
  "message": "O campo e-mail já está sendo utilizado. (e mais 1 erro)",
  "errors": {
    "email": ["Este e-mail já está cadastrado."],
    "password": ["A senha deve ter ao menos 8 caracteres, com letras e números."]
  }
}
```

Nas tabelas abaixo, "Erros" lista só os códigos específicos do endpoint; **401** vale para toda rota com Auth = sim e **404** para toda rota com `{id}`.

### 1.2 Mapa de módulos

```mermaid
flowchart LR
  SPA["React SPA"] -->|cookie de sessão + XSRF| API["/api/v1"]
  API --> Auth
  API --> Dashboard
  API --> Workouts
  API --> Exercises
  API --> WorkoutSessions
  API --> Meals
  API --> BodyMeasurements
  API --> Evolution
  API --> PlannedActivities
  API --> Routine
  API --> Profile
  API --> Goals
  API --> Search
```

---

## 2. Auth

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/sanctum/csrf-cookie` | não | Cookie XSRF (rota do Sanctum, fora de `/api/v1`) |
| POST | `/api/v1/auth/register` | não | Cadastro + login automático (RN-01 a RN-08) |
| POST | `/api/v1/auth/login` | não | Login (RN-09, RN-10) |
| POST | `/api/v1/auth/logout` | sim | Encerra sessão (RN-12) |
| GET | `/api/v1/auth/me` | sim | Usuário logado (topbar, guarda de rotas) |
| POST | `/api/v1/auth/forgot-password` | não | Envia link (RN-13; escopo em D-60) |
| POST | `/api/v1/auth/reset-password` | não | Redefine senha (RN-14; escopo em D-60) |

### POST /auth/register
Request (body):

| Campo | Validação |
|---|---|
| name | `required|string|min:3|max:100` + duas palavras (RN-02) |
| email | `required|email:rfc|max:255|unique:users,email` (minúsculo antes de validar, RN-03/04) |
| password | `required|string|min:8|max:72` + `Password::min(8)->letters()->numbers()` (RN-05) |
| password_confirmation | `required|same:password` — erro no próprio campo: "As senhas não coincidem." (RN-06) |
| goal | `required|in:gain_muscle,lose_weight,improve_conditioning,maintain_health` (RN-07, D-03) |

Efeitos: cria `users`, `profiles` (defaults) e `goals` principal com o título traduzido do objetivo; faz `Auth::login`.
Response **201**:

```json
{
  "data": {
    "id": 1,
    "name": "Tainara Klaus",
    "email": "tainara.klaus@coreup.com",
    "first_name": "Tainara",
    "avatar_url": null,
    "gender": "not_informed",
    "is_premium": false
  }
}
```
Erros: 422.

### POST /auth/login
Body: `email` `required|email`, `password` `required|string`, `remember` `boolean` opcional.
Response **200**: mesmo `data` de `/auth/me`. Erros: 422 com `errors.email = ["E-mail ou senha inválidos."]` (RN-09); 429 (RN-10).

### POST /auth/logout
Response **204** sem corpo. Invalida sessão e regenera token CSRF.

### GET /auth/me
Response **200** (usado pela Topbar "Tainara Klaus" e pelo avatar):

```json
{
  "data": {
    "id": 1,
    "name": "Tainara Klaus",
    "email": "tainara.klaus@coreup.com",
    "first_name": "Tainara",
    "avatar_url": "https://cdn.coreup.local/avatars/1.jpg",
    "gender": "female",
    "is_premium": true
  }
}
```

### POST /auth/forgot-password
Body: `email` `required|email`. Response **200** sempre `{"message": "Se o e-mail estiver cadastrado, você receberá um link."}`. Erros: 422, 429.

### POST /auth/reset-password
Body: `token` `required`, `email` `required|email`, `password` (RN-05), `password_confirmation` `required|same:password` (RN-06, erro "As senhas não coincidem." no próprio campo). Response **200** `{"message": "Senha redefinida."}`. Erros: 422 (token inválido/expirado em `errors.email`).

---

## 3. Dashboard (Início)

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/v1/dashboard` | sim | Todos os blocos do Início em uma chamada |

Uma chamada só porque todos os blocos são agregações calculadas pelo `DashboardService` e carregam juntos. Query: nenhuma (o dropdown "Esta semana" do gráfico é fixo na v1; D-61).

Response **200** (valores da imagem `02-inicio.png`; o seed gera outros, ver 05 §4.12):

```json
{
  "data": {
    "today": "2025-01-15",
    "greeting_name": "Tainara",
    "stats": {
      "weekly_workouts": { "completed": 4, "goal": 5, "percent": 80 },
      "average_daily_calories": { "value": 2150, "change_percent": 6 },
      "monthly_evolution": { "metric": "performance", "change_percent": 2.8 },
      "streak": { "days": 18, "change_days": 4 }
    },
    "today_workout": {
      "status": "workout",
      "training_plan": "Hipertrofia",
      "workout": {
        "id": 1,
        "letter": "A",
        "name": "Peito, Ombro e Tríceps",
        "description": "Foco no desenvolvimento de peito, ombros e tríceps, com exercícios compostos e isoladores.",
        "level": "intermediate",
        "estimated_minutes": 50,
        "exercises_count": 7,
        "image_url": "https://cdn.coreup.local/workouts/a.jpg"
      },
      "active_session_id": null
    },
    "weekly_activity": [
      { "date": "2025-01-13", "weekday": 1, "percent": 80 },
      { "date": "2025-01-14", "weekday": 2, "percent": 100 },
      { "date": "2025-01-15", "weekday": 3, "percent": 58 },
      { "date": "2025-01-16", "weekday": 4, "percent": 80 },
      { "date": "2025-01-17", "weekday": 5, "percent": 0 },
      { "date": "2025-01-18", "weekday": 6, "percent": 0 },
      { "date": "2025-01-19", "weekday": 7, "percent": 68 }
    ],
    "week_summary": {
      "percent": 80,
      "workouts_completed": 4,
      "workouts_planned": 5,
      "training_minutes": 200,
      "calories_consumed": 15050
    },
    "highlights": {
      "streak_days": 18,
      "streak_change_days": 4,
      "performance_change_percent": 2.8,
      "average_daily_calories": 2150,
      "calories_on_target": true
    }
  }
}
```

Notas: `today_workout.status` ∈ `workout`, `rest`, `none` (RN-36). `monthly_evolution.metric` depende de D-12 (`performance` ou `weight`). `training_minutes` = 200 → front exibe "3h 20min" (M20). `calories_consumed` segue D-13. Erros: só 401.

---

## 4. Workouts

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/v1/workouts` | sim | Lista de treinos (A–D) com contagem |
| GET | `/api/v1/workouts/{workout}` | sim | Detalhe com exercícios ordenados |
| POST | `/api/v1/workouts` | sim | Cria treino (D-62) |
| PUT | `/api/v1/workouts/{workout}` | sim | Atualiza dados e lista de exercícios |
| DELETE | `/api/v1/workouts/{workout}` | sim | Exclui treino (sessões passadas ficam, `workout_id` = null) |

### GET /workouts
Sem paginação (poucos por usuário). Response **200**:

```json
{
  "data": [
    { "id": 1, "letter": "A", "name": "Peito, Ombro e Tríceps", "level": "intermediate", "estimated_minutes": 50, "exercises_count": 7 },
    { "id": 2, "letter": "B", "name": "Costas e Bíceps", "level": "intermediate", "estimated_minutes": 45, "exercises_count": 6 },
    { "id": 3, "letter": "C", "name": "Pernas e Glúteos", "level": "intermediate", "estimated_minutes": 60, "exercises_count": 8 },
    { "id": 4, "letter": "D", "name": "Core e Mobilidade", "level": "intermediate", "estimated_minutes": 30, "exercises_count": 5 }
  ]
}
```

### GET /workouts/{workout}
Response **200**:

```json
{
  "data": {
    "id": 1,
    "letter": "A",
    "name": "Peito, Ombro e Tríceps",
    "description": "Foco no desenvolvimento de peito, ombros e tríceps, com exercícios compostos e isoladores.",
    "level": "intermediate",
    "estimated_minutes": 50,
    "image_url": "https://cdn.coreup.local/workouts/a.jpg",
    "exercises_count": 7,
    "exercises": [
      {
        "id": 11,
        "position": 1,
        "sets": 4,
        "reps_min": 8,
        "reps_max": 12,
        "rest_seconds": 90,
        "exercise": { "id": 1, "slug": "supino-reto", "name": "Supino reto", "unit": "reps", "thumbnail_url": "https://cdn.coreup.local/exercises/supino-reto.jpg" }
      },
      {
        "id": 12, "position": 2, "sets": 4, "reps_min": 8, "reps_max": 12, "rest_seconds": 90,
        "exercise": { "id": 2, "slug": "supino-inclinado", "unit": "reps", "name": "Supino inclinado", "thumbnail_url": null }
      },
      {
        "id": 13, "position": 3, "sets": 3, "reps_min": 8, "reps_max": 12, "rest_seconds": 60,
        "exercise": { "id": 3, "slug": "desenvolvimento-militar", "unit": "reps", "name": "Desenvolvimento militar", "thumbnail_url": null }
      },
      {
        "id": 14, "position": 4, "sets": 3, "reps_min": 12, "reps_max": 15, "rest_seconds": 45,
        "exercise": { "id": 4, "slug": "elevacao-lateral", "unit": "reps", "name": "Elevação lateral", "thumbnail_url": null }
      }
    ]
  }
}
```
(Exemplo truncado em 4 itens como na imagem; a resposta real traz os 7 — D-16.)

### POST /workouts e PUT /workouts/{workout}

| Campo | Validação |
|---|---|
| letter | `required|string|size:1|regex:/^[A-Z]$/` + único por usuário (`Rule::unique('workouts')->where('user_id', ...)->ignore(...)`) |
| name | `required|string|max:100` |
| description | `nullable|string|max:1000` |
| level | `required|in:beginner,intermediate,advanced` |
| estimated_minutes | `required|integer|between:5,240` |
| exercises | `required|array|min:1|max:20` |
| exercises.*.exercise_id | `required|integer|exists:exercises,id|distinct` |
| exercises.*.sets | `required|integer|between:1,10` |
| exercises.*.reps_min | `required|integer|between:1,100` |
| exercises.*.reps_max | `required|integer|gte:exercises.*.reps_min|max:100` |
| exercises.*.rest_seconds | `required|integer|between:0,600` |

A ordem do array define `position`. PUT substitui a lista inteira (sync simples). Response **201**/**200** com o mesmo formato do GET de detalhe. DELETE → **204**. Erros: 422.

---

## 5. Exercises (catálogo)

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/v1/exercises` | sim | Catálogo para montar treino; query `search` (opcional, min 2) e `muscle_group` (slug, opcional) |
| GET | `/api/v1/exercises/{exercise}` | sim | Detalhe (telas 04/05); route model binding por `id` |
| GET | `/api/v1/muscle-groups` | sim | Lista de músculos (filtro) |

### GET /exercises
Sem paginação (catálogo pequeno, seed). Response **200**: `{"data": [{"id": 1, "slug": "supino-reto", "name": "Supino reto", "unit": "reps", "thumbnail_url": null, "muscle_groups": [{"slug": "chest", "name": "Peitoral", "role": "primary"}]}]}`. Erros: 422 (`search` com 1 caractere).

### GET /exercises/{exercise}
Query:

| Param | Validação | Uso |
|---|---|---|
| workout_id | `nullable|integer` (do usuário; senão 404) | Quando vem do treino, inclui `prescription` (RN-38) |

A escolha da versão feminina/masculina é **do front** (RN-37): a API devolve as duas mídias e `default_version` calculado pelo gênero do perfil.

Response **200** (Supino Reto, tela 04):

```json
{
  "data": {
    "id": 1,
    "slug": "supino-reto",
    "name": "Supino Reto",
    "description": "Exercício para o desenvolvimento da força e da massa do peitoral, com atuação do tríceps e dos ombros como músculos secundários.",
    "unit": "reps",
    "suggested_sets_min": 3,
    "suggested_sets_max": 4,
    "suggested_reps_min": 8,
    "suggested_reps_max": 12,
    "muscle_groups": [
      { "slug": "chest", "name": "Peitoral", "role": "primary" },
      { "slug": "triceps", "name": "Tríceps", "role": "secondary" },
      { "slug": "shoulders", "name": "Ombro", "role": "secondary" }
    ],
    "tips": [
      "Mantenha as escápulas (omoplatas) retraídas e apoiadas no banco durante todo o movimento.",
      "Segure a barra com as mãos um pouco mais afastadas que a largura dos ombros.",
      "Desça a barra de forma controlada até a altura do meio do peito.",
      "Empurre a barra de volta ao topo, estendendo os braços sem travar os cotovelos.",
      "Mantenha o core firme e os pés bem apoiados no chão."
    ],
    "media": {
      "female": { "image_url": "https://cdn.coreup.local/exercises/supino-reto-f.png", "video_url": null },
      "male": { "image_url": "https://cdn.coreup.local/exercises/supino-reto-m.png", "video_url": "https://www.youtube.com/watch?v=EXEMPLO" }
    },
    "default_version": "female",
    "prescription": null
  }
}
```

Com `?workout_id=1`, `prescription` = `{"workout_id": 1, "sets": 4, "reps_min": 8, "reps_max": 12, "rest_seconds": 90}`. Se o exercício não faz parte do treino informado, `prescription` = `null` (o front mostra a faixa do catálogo, RN-38).

`unit` (`reps` ou `seconds`, D-56) indica se `reps_*`/`suggested_reps_*` são repetições ou segundos (ex.: prancha). `muscle_groups` vem ordenado por `role` (principal primeiro) e `position` do pivot.

### GET /muscle-groups
Response **200**: `{"data": [{"id": 1, "slug": "chest", "name": "Peitoral"}]}`.

---

## 6. WorkoutSessions

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/v1/workout-sessions` | sim | Histórico paginado; query `status`, `from`, `to` |
| GET | `/api/v1/workout-sessions/active` | sim | Sessão em andamento (ou `data: null`) |
| POST | `/api/v1/workout-sessions` | sim | Iniciar treino (RN-32) |
| GET | `/api/v1/workout-sessions/{session}` | sim | Detalhe com exercícios |
| PATCH | `/api/v1/workout-sessions/{session}/exercises/{sessionExercise}` | sim | Marcar concluído / informar carga |
| POST | `/api/v1/workout-sessions/{session}/finish` | sim | Finalizar (RN-33) |
| POST | `/api/v1/workout-sessions/{session}/cancel` | sim | Cancelar (RN-33) |

### POST /workout-sessions
Body: `workout_id` `required|integer` (do usuário; senão 404).
Se já existe sessão `in_progress` (não abandonada, RN-34), devolve a existente com **200**; senão cria com **201** copiando a prescrição para `workout_session_exercises`.

```json
{
  "data": {
    "id": 120,
    "workout_id": 1,
    "workout_name": "Treino A — Peito, Ombro e Tríceps",
    "status": "in_progress",
    "started_at": "2025-01-15T18:00:00-03:00",
    "finished_at": null,
    "duration_minutes": null,
    "total_volume_kg": 0,
    "exercises": [
      { "id": 900, "position": 1, "exercise": { "id": 1, "name": "Supino reto", "unit": "reps" }, "completed": false, "sets": 4, "reps": 12, "load_kg": null }
    ]
  }
}
```

### PATCH /workout-sessions/{session}/exercises/{sessionExercise}
Body (todos opcionais, `sometimes`): `completed` `boolean`; `sets` `integer|between:1,10`; `reps` `integer|between:1,100`; `load_kg` `nullable|numeric|between:0,500|decimal:0,1`. Response **200** com o item. Erros: 409 se sessão não estiver `in_progress`; 422.

### POST /workout-sessions/{session}/finish
Sem body. Grava `finished_at`, `duration_minutes` e `total_volume_kg` (M24). Response **200** com a sessão. Erros: 409 (já finalizada/cancelada); 422 `{"errors": {"exercises": ["Marque ao menos um exercício como concluído."]}}` (RN-33).

### POST /workout-sessions/{session}/cancel
Response **200**. Erros: 409.

### GET /workout-sessions
Query: `status` `nullable|in:in_progress,completed,canceled`; `from`, `to` `nullable|date_format:Y-m-d`, `to` `after_or_equal:from`; `page`, `per_page`. Response paginada (formato da §8). Não alimenta tela com imagem na v1; serve para conferência e futura tela de histórico.

---

## 7. Nutrition / Meals

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/v1/nutrition/daily-summary` | sim | StatCards, anel e macros do dia (M06–M10) |
| GET | `/api/v1/meals` | sim | Refeições; query `date` (lista do dia, sem paginação) **ou** `from`/`to` (paginado) |
| POST | `/api/v1/meals` | sim | Registrar refeição (RN-40) |
| GET | `/api/v1/meals/{meal}` | sim | Detalhe |
| PUT | `/api/v1/meals/{meal}` | sim | Editar |
| DELETE | `/api/v1/meals/{meal}` | sim | Excluir → 204 |

### GET /nutrition/daily-summary
Query: `date` `nullable|date_format:Y-m-d|before_or_equal:today` (padrão hoje).
Response **200** (tela 06):

```json
{
  "data": {
    "date": "2025-01-15",
    "calories_consumed": 2150,
    "calorie_goal": 2700,
    "goal_percent": 80,
    "goal_percent_change_pp": 4,
    "macros": {
      "protein": { "grams": 135, "percent": 25 },
      "carbs": { "grams": 270, "percent": 50 },
      "fat": { "grams": 60, "percent": 25 }
    },
    "meals_count": 4
  }
}
```

### GET /meals?date=2025-01-15
Response **200**:

```json
{
  "data": [
    { "id": 301, "type": "breakfast", "eaten_on": "2025-01-15", "eaten_at": "07:30", "description": null, "calories": 450, "protein_g": 20.0, "carbs_g": 70.0, "fat_g": 10.0, "image_url": "https://cdn.coreup.local/meals/breakfast.jpg" },
    { "id": 302, "type": "lunch", "eaten_on": "2025-01-15", "eaten_at": "12:30", "description": null, "calories": 750, "protein_g": 50.0, "carbs_g": 90.0, "fat_g": 21.0, "image_url": null },
    { "id": 303, "type": "afternoon_snack", "eaten_on": "2025-01-15", "eaten_at": "16:30", "description": null, "calories": 300, "protein_g": 20.0, "carbs_g": 35.0, "fat_g": 8.0, "image_url": null },
    { "id": 304, "type": "dinner", "eaten_on": "2025-01-15", "eaten_at": "20:00", "description": null, "calories": 650, "protein_g": 45.0, "carbs_g": 75.0, "fat_g": 21.0, "image_url": null }
  ],
  "meta": { "total_calories": 2150 }
}
```
Ordenado por `eaten_at`. Badge "Total: 2.150 kcal" usa `meta.total_calories`. Query: `date` `required_without:from|date_format:Y-m-d`; `from`/`to` `required_without:date|date_format:Y-m-d`. Erros: 422.

### POST /meals e PUT /meals/{meal}

| Campo | Validação |
|---|---|
| type | `required|in:breakfast,morning_snack,lunch,afternoon_snack,dinner,supper` |
| eaten_on | `required|date_format:Y-m-d|before_or_equal:today` |
| eaten_at | `required|date_format:H:i` |
| description | `nullable|string|max:255` |
| calories | `required|integer|between:1,5000` |
| protein_g, carbs_g, fat_g | `nullable|numeric|between:0,1000|decimal:0,1` (null vira 0) |

Response **201**/**200** com o item. Erros: 422.

### Foods
**Não existe na v1** (D-44): sem tabela `foods`. O placeholder da busca ("alimentos") é atendido por refeições já registradas em `/search` (§13).

---

## 8. Evolution / BodyMeasurements

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/v1/evolution/overview` | sim | 5 StatCards + "Resumo do período" |
| GET | `/api/v1/evolution/weight-chart` | sim | Série "Evolução do peso" |
| GET | `/api/v1/evolution/workout-frequency` | sim | "Frequência de treinos" por semana (M22) |
| GET | `/api/v1/evolution/monthly-performance` | sim | "Desempenho mensal" (M24, M25) |
| GET | `/api/v1/body-measurements` | sim | Histórico paginado com IMC e variação (M01, M05) |
| POST | `/api/v1/body-measurements` | sim | Atualizar medidas (RN-21 a RN-24) |
| PUT | `/api/v1/body-measurements/{measurement}` | sim | Corrigir avaliação |
| DELETE | `/api/v1/body-measurements/{measurement}` | sim | Excluir → 204 |

Cada ChartCard tem seu próprio dropdown de período na imagem, por isso cada gráfico é um endpoint com `period` próprio.

Query comum `period`:

| Endpoint | Valores aceitos | Padrão |
|---|---|---|
| overview | `3m`, `6m`, `12m`, `all` | `3m` |
| weight-chart | `3m`, `6m`, `12m`, `all` | `3m` (D-18) |
| workout-frequency | `4w`, `8w`, `12w` | `4w` |
| monthly-performance | `3m`, `6m`, `12m` | `3m` |

Validação: `nullable|in:...`. Erros: 422.

### GET /evolution/overview?period=3m
Response **200**:

```json
{
  "data": {
    "period": { "key": "3m", "from": "2024-10-10", "to": "2025-02-10" },
    "current": { "weight_kg": 68.4, "waist_cm": 72.0, "arm_cm": 31.0, "thigh_cm": 56.0, "bmi": 23.6, "height_m": 1.68 },
    "changes": {
      "weight_kg": { "absolute": -4.6, "percent": -6.3 },
      "waist_cm": { "absolute": -6.0, "percent": -7.7 },
      "arm_cm": { "absolute": 1.5, "percent": 5.1 },
      "thigh_cm": { "absolute": -4.0, "percent": -6.7 },
      "bmi": { "absolute": -1.6, "percent": -6.3 }
    },
    "average_weekly_workouts": 4.0,
    "performance_change_percent": 38.7,
    "primary_goal_type": "gain_muscle"
  }
}
```
`primary_goal_type` permite ao front decidir a cor do TrendBadge (RN-29). Sem avaliações: `current` e `changes` com `null`.

### GET /evolution/weight-chart
```json
{ "data": [
  { "date": "2024-10-10", "weight_kg": 73.0 },
  { "date": "2024-11-10", "weight_kg": 71.8 },
  { "date": "2024-12-10", "weight_kg": 70.6 },
  { "date": "2025-01-10", "weight_kg": 69.5 },
  { "date": "2025-02-10", "weight_kg": 68.4 }
] }
```

### GET /evolution/workout-frequency
```json
{ "data": [
  { "week_start": "2025-01-20", "label_index": 1, "workouts": 3 },
  { "week_start": "2025-01-27", "label_index": 2, "workouts": 4 },
  { "week_start": "2025-02-03", "label_index": 3, "workouts": 4 },
  { "week_start": "2025-02-10", "label_index": 4, "workouts": 5 }
] }
```
O front exibe "Sem {label_index}".

### GET /evolution/monthly-performance
```json
{ "data": [
  { "month": "2024-12", "workouts": 12, "volume_kg": 74000 },
  { "month": "2025-01", "workouts": 16, "volume_kg": 81000 },
  { "month": "2025-02", "workouts": 18, "volume_kg": 87000 }
] }
```

### GET /body-measurements
Query: `page`, `per_page` (`integer|between:1,50`), `sort` `nullable|in:measured_at,-measured_at,bmi,-bmi` (padrão `-measured_at`; colunas "Data ↕" e "IMC ↕").
Response **200** (paginada; `bmi` e variação calculados; ver D-07):

```json
{
  "data": [
    { "id": 5, "measured_at": "2025-02-10", "weight_kg": 68.4, "waist_cm": 72.0, "arm_cm": 31.0, "thigh_cm": 56.0, "bmi": 23.6, "weight_change": { "absolute": -1.1, "percent": -1.6 }, "is_latest": true },
    { "id": 4, "measured_at": "2025-01-10", "weight_kg": 69.5, "waist_cm": 73.0, "arm_cm": 30.5, "thigh_cm": 56.5, "bmi": 24.0, "weight_change": { "absolute": -1.1, "percent": -1.6 }, "is_latest": false },
    { "id": 1, "measured_at": "2024-10-10", "weight_kg": 73.0, "waist_cm": 78.0, "arm_cm": 29.5, "thigh_cm": 60.0, "bmi": 25.2, "weight_change": null, "is_latest": false }
  ],
  "links": { "first": "...?page=1", "last": "...?page=1", "prev": null, "next": null },
  "meta": { "current_page": 1, "from": 1, "last_page": 1, "per_page": 15, "to": 5, "total": 5 }
}
```
(Exemplo com 3 das 5 linhas.) `weight_change: null` → front mostra "— (avaliação inicial)".

### POST /body-measurements e PUT /body-measurements/{measurement}

| Campo | Validação |
|---|---|
| measured_at | `required|date_format:Y-m-d|before_or_equal:today` |
| weight_kg | `required|numeric|between:30,300|decimal:0,1` |
| waist_cm | `nullable|numeric|between:40,200|decimal:0,1` |
| arm_cm | `nullable|numeric|between:15,70|decimal:0,1` |
| thigh_cm | `nullable|numeric|between:25,100|decimal:0,1` |
| height_m | `nullable|numeric|between:1,2.5|decimal:0,2` (atualiza `profiles.height_m`, RN-25; modal "Atualizar medidas" do Perfil edita altura junto) |

POST com data já existente substitui o registro do dia (RN-23) e devolve **200**; nova data → **201**. Erros: 422.

---

## 9. Planning / PlannedActivities

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/v1/planned-activities` | sim | Atividades de um intervalo (calendário) |
| POST | `/api/v1/planned-activities` | sim | Criar atividade num dia |
| PUT | `/api/v1/planned-activities/{activity}` | sim | Alterar (treino/duração) |
| DELETE | `/api/v1/planned-activities/{activity}` | sim | Remover → 204 |
| POST | `/api/v1/planned-activities/{activity}/complete` | sim | Marcar cardio/descanso concluído (RN-49) |
| DELETE | `/api/v1/planned-activities/{activity}/complete` | sim | Desmarcar |
| GET | `/api/v1/planning/upcoming` | sim | "Próximas atividades" (M29) |
| GET | `/api/v1/planning/week-summary` | sim | "Resumo da semana" (M18, M19) |
| POST | `/api/v1/planning/plan-week` | sim | "Planejar semana" a partir da rotina (RN-45) |

### GET /planned-activities
Query: `from`, `to` `required|date_format:Y-m-d`, `to` `after_or_equal:from`, intervalo máximo 42 dias (6 semanas da grade). O front pede de 2024-12-30 a 2025-02-02 para "Janeiro de 2025".

```json
{
  "data": [
    { "id": 1001, "date": "2025-01-15", "type": "workout", "workout": { "id": 2, "letter": "B", "name": "Costas e Bíceps", "estimated_minutes": 45 }, "duration_minutes": null, "completed": false },
    { "id": 1002, "date": "2025-01-15", "type": "diet", "workout": null, "duration_minutes": null, "completed": true },
    { "id": 1003, "date": "2025-01-14", "type": "cardio", "workout": null, "duration_minutes": 30, "completed": true }
  ]
}
```
`completed` é derivado (RN-49). Sem paginação (limite pelo intervalo). Erros: 422.

### POST /planned-activities e PUT

| Campo | Validação |
|---|---|
| date | `required|date_format:Y-m-d` |
| type | `required|in:workout,cardio,diet,rest` |
| workout_id | `required_if:type,workout|prohibited_unless:type,workout|integer` (do usuário) |
| duration_minutes | `nullable|integer|between:5,300` (usado em `cardio`) |

Regras RN-44 no Form Request (`after()`): tipo repetido no dia → 422 `errors.type = ["Já existe uma atividade deste tipo neste dia."]`; `rest` com `workout`/`cardio` → 422. Response **201**/**200**.

### POST /planned-activities/{activity}/complete
Só para `cardio` e `rest`; outro tipo → 422 `errors.type = ["Esta atividade é concluída automaticamente."]`. Response **200** com o item.

### GET /planning/upcoming
Query: `limit` `nullable|integer|between:1,10` (padrão 4).

```json
{
  "data": [
    { "id": 1001, "date": "2025-01-15", "type": "workout", "workout": { "id": 2, "letter": "B", "name": "Costas e Bíceps" }, "duration_minutes": 50, "days_from_today": 0 },
    { "id": 1002, "date": "2025-01-15", "type": "diet", "workout": null, "duration_minutes": null, "days_from_today": 0 },
    { "id": 1010, "date": "2025-01-16", "type": "cardio", "workout": null, "duration_minutes": 30, "days_from_today": 1 },
    { "id": 1020, "date": "2025-01-17", "type": "rest", "workout": null, "duration_minutes": null, "days_from_today": 2 }
  ]
}
```
O front monta "Hoje"/"Amanhã"/"Em 2 dias" a partir de `days_from_today` e "Plano diário" para `diet`. `duration_minutes` de `workout` vem de `workouts.estimated_minutes` (D-63).

### GET /planning/week-summary
Query: `week_start` `nullable|date_format:Y-m-d` (precisa ser segunda; padrão = segunda da semana atual). O dropdown "13 – 19 de jan" é montado pelo front.

```json
{
  "data": {
    "week_start": "2025-01-13",
    "week_end": "2025-01-19",
    "completed_percent": 85,
    "workouts": { "count": 4, "letters": ["A", "B"] },
    "cardio_sessions": 2,
    "diet_days": 7,
    "rest_days": 1
  }
}
```

### POST /planning/plan-week
Body: `week_start` `required|date_format:Y-m-d` (segunda; semana não inteiramente no passado, RN-45); `replace` `required|boolean` (confirmação de substituir). Se há atividades e `replace=false` → **409** `{"message": "Já existem atividades nesta semana.", "existing_count": 9}`; o front pede confirmação e reenvia com `true`. Response **200** com as atividades criadas (formato de GET /planned-activities). Erros: 409, 422.

### Routine (aba "Minha rotina", sem imagem)

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/v1/routine-activities` | sim | Modelo semanal |
| PUT | `/api/v1/routine-activities` | sim | Substitui o modelo inteiro |

PUT body: `activities` `present|array|max:28`; `activities.*.weekday` `required|integer|between:1,7`; `activities.*.type` `required|in:workout,cardio,diet,rest`; `activities.*.workout_id` (como acima); `activities.*.duration_minutes` `nullable|integer|between:5,300`. Mesmas regras RN-44 por `weekday`. Response **200** `{"data": [{"id": 1, "weekday": 1, "type": "workout", "workout": {"id": 1, "letter": "A"}, "duration_minutes": null}]}`.

---

## 10. Profile

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/v1/profile` | sim | Hero, "Meus dados" e "Minhas medidas" |
| PATCH | `/api/v1/profile` | sim | Edição parcial (inline, D-26) |
| PUT | `/api/v1/profile/password` | sim | Troca de senha (aba Segurança, RN-20) |
| PATCH | `/api/v1/profile/settings` | sim | Meta calórica e meta semanal de treinos (RN-39) |

### GET /profile
Response **200** (tela 09; peso/IMC pela avaliação mais recente, RN-28 / D-06):

```json
{
  "data": {
    "id": 1,
    "name": "Tainara Klaus",
    "email": "tainara.klaus@coreup.com",
    "avatar_url": "https://cdn.coreup.local/avatars/1.jpg",
    "is_premium": true,
    "gender": "female",
    "birth_date": "1994-03-14",
    "age": 30,
    "location": "Florianópolis, SC – Brasil",
    "training_plan": "Hipertrofia",
    "daily_calorie_goal": 2700,
    "weekly_workout_goal": 5,
    "measurements": {
      "weight_kg": 68.4,
      "height_m": 1.68,
      "bmi": 24.2,
      "bmi_category": "normal",
      "measured_at": "2025-02-10"
    }
  }
}
```
`bmi_category` ∈ `underweight`, `normal`, `overweight`, `obese` (M02). `age` calculada no servidor (RN-17, D-11). Sem avaliação: `measurements.weight_kg`/`bmi` = `null`.

### PATCH /profile
Todos `sometimes`:

| Campo | Validação |
|---|---|
| name | RN-02 |
| email | `email:rfc|max:255|unique:users,email,{id}` + `current_password` obrigatório quando presente (RN-19) |
| current_password | `required_with:email|current_password` |
| birth_date | `nullable|date_format:Y-m-d|before:today` + idade 13–100 (RN-16) |
| gender | `in:female,male,not_informed` |
| location | `nullable|string|max:150` (D-36) |
| height_m | `nullable|numeric|between:1,2.5|decimal:0,2` |

Response **200** igual ao GET. Erros: 422.

### PUT /profile/password
Body: `current_password` `required|current_password`; `password` RN-05 + `different:current_password` + `confirmed`. Response **204**; outras sessões encerradas (`Auth::logoutOtherDevices`). Erros: 422.

### PATCH /profile/settings
Body: `daily_calorie_goal` `sometimes|integer|between:1000,6000`; `weekly_workout_goal` `sometimes|integer|between:1,14`. Response **200** com o perfil.

---

## 11. Goals

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/v1/goals` | sim | Metas ativas, principal primeiro |
| POST | `/api/v1/goals` | sim | Criar (máx. 5 ativas, RN-42) |
| PUT | `/api/v1/goals/{goal}` | sim | Editar |
| POST | `/api/v1/goals/{goal}/make-primary` | sim | Tornar principal (RN-41) |
| DELETE | `/api/v1/goals/{goal}` | sim | Excluir → 204 |

### GET /goals
```json
{
  "data": [
    { "id": 1, "title": "Ganhar massa muscular", "type": "gain_muscle", "target_value": null, "is_primary": true, "is_continuous": true, "due_date": null, "achieved_at": null },
    { "id": 2, "title": "Reduzir 4 kg de gordura", "type": "lose_fat", "target_value": 4.0, "is_primary": false, "is_continuous": false, "due_date": "2025-04-30", "achieved_at": null },
    { "id": 3, "title": "Melhorar o condicionamento físico", "type": "improve_conditioning", "target_value": null, "is_primary": false, "is_continuous": true, "due_date": null, "achieved_at": null }
  ]
}
```

### POST /goals e PUT /goals/{goal}

| Campo | Validação |
|---|---|
| title | `required|string|min:3|max:100` |
| type | `required|in:gain_muscle,lose_weight,lose_fat,improve_conditioning,maintain_health,custom` |
| target_value | `nullable|numeric|between:0,999.9` |
| is_continuous | `required|boolean` |
| due_date | `required_if:is_continuous,false|prohibited_if:is_continuous,true|date_format:Y-m-d|after:today` |
| is_primary | `sometimes|boolean` |

POST com 5 metas ativas → 422 `errors.title = ["Você pode ter no máximo 5 metas ativas."]`. Response **201**/**200**.

### DELETE /goals/{goal}
Meta principal → **403** `{"message": "Não é possível excluir a meta principal."}` (RN-41).

---

## 12. Notificações

Sem endpoint na v1 (D-24). O sino é só visual; o ponto azul fica oculto (D-64).

## 13. Search

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/v1/search` | sim | Busca global da Topbar (RN-56) |

Query: `q` `required|string|min:2|max:100`. Busca sem acento e sem diferenciar maiúsculas (`unaccent` + `ILIKE`) em: treinos do usuário, exercícios do catálogo, refeições do usuário (`description` e rótulo do tipo), metas. Até 5 por grupo.

```json
{
  "data": {
    "workouts": [ { "id": 1, "letter": "A", "name": "Peito, Ombro e Tríceps" } ],
    "exercises": [ { "id": 1, "slug": "supino-reto", "name": "Supino reto" } ],
    "meals": [ { "id": 302, "type": "lunch", "eaten_on": "2025-01-15", "description": null, "calories": 750 } ],
    "goals": [ { "id": 1, "title": "Ganhar massa muscular" } ]
  }
}
```
Erros: 422. Estado visual sem imagem (D-24).

---

## 14. Tela → endpoints consumidos

Cada dado exibido nas imagens tem uma origem. "Front" = texto fixo da interface ou derivação puramente visual (formatação, rótulo de enum).

| Tela | Bloco / dado exibido | Endpoint | Campo |
|---|---|---|---|
| Todas (app) | Nome e avatar da Topbar, "Sair" | `GET /auth/me`, `POST /auth/logout` | `name`, `avatar_url` |
| Todas (app) | Busca | `GET /search` | grupos |
| Todas (app) | Sino com ponto azul | — (D-24, D-64) | — |
| Cadastro (01) | Formulário, select "Objetivo" | `GET /sanctum/csrf-cookie`, `POST /auth/register` | opções do select fixas no front (RN-07) |
| Login (sem imagem) | Formulário | `GET /sanctum/csrf-cookie`, `POST /auth/login` | — |
| Início (02) | "Olá, Tainara!" | `GET /dashboard` | `greeting_name` |
| Início | Treinos na semana "4 / 5", barra, "80% da meta" | `GET /dashboard` | `stats.weekly_workouts` |
| Início | Kcal média diária "2.150 kcal", "+6%" | `GET /dashboard` | `stats.average_daily_calories` |
| Início | Evolução do mês "+2,8%" | `GET /dashboard` | `stats.monthly_evolution` |
| Início | Dias de constância "18 dias", "+4 dias" | `GET /dashboard` | `stats.streak` |
| Início | Seu treino de hoje (badge plano, título, "≈ 50 min", "Intermediário", "7 exercícios", descrição, imagem) | `GET /dashboard` | `today_workout` |
| Início | Botão "Iniciar treino" | `POST /workout-sessions` | — |
| Início | Atividade semanal (7 barras) | `GET /dashboard` | `weekly_activity` |
| Início | Resumo da semana (anel, realizados, planejados, "3h 20min", kcal) | `GET /dashboard` | `week_summary` |
| Início | Destaques (3 itens) | `GET /dashboard` | `highlights` |
| Treinos (03) | Lista de 4 treinos | `GET /workouts` | itens |
| Treinos | Detalhe (pill, título, descrição, métricas, imagem, exercícios com séries/reps/descanso) | `GET /workouts/{id}` | `data` |
| Treinos | "Iniciar treino" | `POST /workout-sessions` | — |
| Exercício (04, 05) | Título, subtítulo, tags, séries/reps sugeridas, músculos trabalhados, dicas, mapa e legenda, vídeo | `GET /exercises/{id}?workout_id=` | `data` |
| Exercício | Seletor de versão | — (front, RN-37) | `default_version` |
| Exercício | Card "Versão Feminina" | — (texto fixo no front, D-65) | — |
| Exercício | "Iniciar treino" | `POST /workout-sessions` (com `workout_id` da origem; D-66) | — |
| Alimentação (06) | 3 StatCards, anel, macros | `GET /nutrition/daily-summary` | `data` |
| Alimentação | Refeições do dia + badge total | `GET /meals?date=hoje` | `data`, `meta.total_calories` |
| Alimentação | "Registrar refeição" | `POST /meals` | — |
| Evolução (07) | 5 StatCards + "Resumo do período" | `GET /evolution/overview` | `current`, `changes`, `average_weekly_workouts`, `performance_change_percent` |
| Evolução | Evolução do peso | `GET /evolution/weight-chart` | série |
| Evolução | Frequência de treinos | `GET /evolution/workout-frequency` | série |
| Evolução | Desempenho mensal | `GET /evolution/monthly-performance` | série |
| Evolução | Histórico de avaliações | `GET /body-measurements` | itens |
| Planejamento (08) | Grade do mês | `GET /planned-activities?from&to` | itens |
| Planejamento | Próximas atividades | `GET /planning/upcoming` | itens |
| Planejamento | Resumo da semana | `GET /planning/week-summary` | `data` |
| Planejamento | "Planejar semana" | `GET /routine-activities`, `POST /planning/plan-week` | — |
| Planejamento | Aba "Minha rotina" | `GET`/`PUT /routine-activities` | — |
| Planejamento | Aba "Metas e Objetivos" | `GET /goals`, `PATCH /profile/settings` | — |
| Perfil (09) | Hero (nome, e-mail, avatar, premium) | `GET /profile` | `name`, `email`, `avatar_url`, `is_premium` |
| Perfil | Meus dados (nome, e-mail, nascimento + idade, gênero, localização) | `GET /profile`, `PATCH /profile` | campos |
| Perfil | Metas principais | `GET /goals` (+ CRUD) | itens |
| Perfil | Minhas medidas (peso, altura, IMC, BmiScale) | `GET /profile` | `measurements` |
| Perfil | "Atualizar medidas" | `POST /body-measurements` | — |
| Perfil | Aba Segurança | `PUT /profile/password` | — |

### 14.1 Chamadas por tela

```mermaid
sequenceDiagram
  participant F as SPA
  participant A as API
  F->>A: GET /sanctum/csrf-cookie
  F->>A: POST /api/v1/auth/login
  A-->>F: 200 user (cookie de sessão)
  F->>A: GET /api/v1/auth/me
  F->>A: GET /api/v1/dashboard
  Note over F: usuário clica "Iniciar treino"
  F->>A: POST /api/v1/workout-sessions {workout_id}
  A-->>F: 201 sessão in_progress
  F->>A: PATCH /api/v1/workout-sessions/120/exercises/900 {completed:true, load_kg:30}
  F->>A: POST /api/v1/workout-sessions/120/finish
  A-->>F: 200 completed
```

## 15. Resumo de rotas (`routes/api.php`)

```mermaid
flowchart TD
  R["/api/v1"] --> P["público: auth/register, auth/login, auth/forgot-password, auth/reset-password"]
  R --> S["auth:sanctum"]
  S --> A1["auth/logout, auth/me"]
  S --> A2["dashboard"]
  S --> A3["workouts (apiResource)"]
  S --> A4["exercises (index, show), muscle-groups"]
  S --> A5["workout-sessions (+ active, finish, cancel, exercises)"]
  S --> A6["nutrition/daily-summary, meals (apiResource)"]
  S --> A7["evolution/*, body-measurements (apiResource sem show)"]
  S --> A8["planned-activities (apiResource sem show, + complete), planning/*, routine-activities"]
  S --> A9["profile, profile/password, profile/settings"]
  S --> A10["goals (apiResource sem show, + make-primary)"]
  S --> A11["search"]
```

---

## 16. Migração para FastAPI (AV5) — contrato vigente

> Decidido em 2026-12-05 para atender ao enunciado da AV5 (stack fixa: FastAPI + Pydantic + SQLAlchemy + Alembic, JWT, 2 perfis, Swagger). **Onde esta seção diverge do resto do documento, ela vale.** Todo o resto (rotas, campos, envelope `{"data": ...}`, formato 422, 404 para dados de outro usuário, números crus, datas ISO) continua igual, para que o front não mude.

| Item | Decisão |
|---|---|
| Backend | Pasta `api/` (Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, psycopg 3, passlib/bcrypt, PyJWT). A pasta `backend/` (Laravel) fica só como histórico e sai do compose. |
| Base | `/api/v1` (igual). Swagger em `/docs`, OpenAPI em `/openapi.json`, com exemplos nas rotas de auth, exercícios e sessões. |
| Autenticação | **JWT** (HS256, `JWT_SECRET` e `JWT_EXPIRES_MINUTES` no `.env`). Sem cookie e sem CSRF: `/sanctum/csrf-cookie` deixa de existir. O front envia `Authorization: Bearer <token>`. |
| Senha | bcrypt. |
| Perfis | `users.role` (`varchar(10)`, `NOT NULL DEFAULT 'user'`, `CHECK (role IN ('user','admin'))`). Cadastro público cria sempre `user`. |
| 401 / 403 | Sem token ou token inválido → 401 `{"message": "Unauthenticated."}`. Rota admin com usuário comum → 403 `{"message": "Acesso restrito a administradores."}`. |
| Erros | Handler central: 422 no formato do §1.1 (`message` + `errors` por campo, mensagens pt-BR), 404 `{"message": "Registro não encontrado."}`, 409 e 403 com `message`. |
| CORS | Só a origem `FRONTEND_URL` (`.env`). |
| Seed | `python -m app.seed` (roda no start do container após `alembic upgrade head`): usuária demo `tainara.klaus@coreup.com` (`user`), admin `admin@coreup.com` (`admin`), senhas vindas de `SEED_USER_PASSWORD`/`SEED_ADMIN_PASSWORD`, catálogo de músculos e exercícios (portado de `CatalogSeeder`) e dados demo (portado de `DemoSeeder`). |

### 16.1 Auth

- `POST /auth/register` → **201** `{"data": {"token": "<jwt>", "token_type": "bearer", "user": {...}}}`.
- `POST /auth/login` → **200** mesmo formato. Credencial errada → 422 com `errors.email = ["E-mail ou senha inválidos."]`.
- `POST /auth/logout` → **204** (stateless; o front descarta o token).
- `GET /auth/me` → `{"data": {...user}}`. O objeto `user` ganha o campo `"role": "user" | "admin"`.
- `forgot-password` / `reset-password`: mantidos com a resposta genérica 200 (sem envio de e-mail, D-60).

### 16.2 Catálogo de exercícios (CRUD admin)

`exercises` ganha `is_active boolean NOT NULL DEFAULT true`; `muscle_groups` ganha `is_active boolean NOT NULL DEFAULT true` e `name` passa a ser `UNIQUE`. Índices em `exercises.name` e `exercise_muscle_group.muscle_group_id`.

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/exercises` | logado | Query `search`, `muscle_group` (slug). **Paginação opcional**: sem `page`, devolve a lista inteira (compatível com o front atual); com `page` (e `per_page`, padrão 12, máx. 50), devolve `{"data": [...], "links": {...}, "meta": {"current_page", "last_page", "per_page", "total"}}`. Usuário comum só vê ativos; admin pode passar `include_inactive=1`. Cada item ganha `is_active`. |
| GET | `/exercises/{id}` | logado | Igual ao §5; inativo → 404 para usuário comum. |
| POST | `/exercises` | admin | Body: `name` (obrig., 3–100, único), `description`, `unit` (`reps`/`seconds`), `suggested_sets_min/max`, `suggested_reps_min/max` (min ≤ max, > 0), `tips` (lista de strings), `thumbnail_url`, `female_image_url`, `male_image_url`, `female_video_url`, `male_video_url` (URLs opcionais), `muscle_groups`: `[{"id": 1, "role": "primary"|"secondary"}]` (ao menos 1 `primary`), `is_active`. `slug` gerado do nome. → **201** `{"data": exercício completo}`. |
| PUT | `/exercises/{id}` | admin | Mesmo body → 200. |
| DELETE | `/exercises/{id}` | admin | **Soft delete**: `is_active = false` → 204. |
| GET | `/muscle-groups` | logado | Igual; admin com `include_inactive=1` vê todos. Itens ganham `is_active` e `exercises_count`. |
| POST | `/muscle-groups` | admin | `name` (obrig., 2–60, único), `is_active` → 201. `slug` gerado. |
| PUT | `/muscle-groups/{id}` | admin | Mesmo body → 200. |
| DELETE | `/muscle-groups/{id}` | admin | Soft delete (`is_active = false`) → 204. |

### 16.3 Operação transacional (requisito AV5)

`POST /workout-sessions/{session}/finish` grava, numa única transação, o fim da sessão, o volume dos exercícios e a conclusão da atividade planejada do dia (`planned_activities`). Regra de consistência: sessão já finalizada ou cancelada → **409** e nada é gravado. `POST /workout-sessions` com sessão ativa existente → **409**.

### 16.4 Front-end

- `lib/api.ts`: token em `localStorage` (`coreup.token`), interceptor que injeta `Authorization`, 401 limpa o token e vai para `/login`; remove CSRF.
- `AuthProvider`: guarda `user` (com `role`); `RequireAdmin` protege `/admin/*`.
- Área admin: `/admin/exercicios` (lista com busca, filtro por músculo, paginação, criar/editar/desativar) e `/admin/musculos` (CRUD). Link "Administração" na Sidebar só para `role = admin`.
- Compose: serviços `db`, `api` (porta 8000) e `web` (Vite, porta 5173).
