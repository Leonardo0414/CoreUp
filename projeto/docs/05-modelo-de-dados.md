# 05 — Modelo de Dados

> Banco: **PostgreSQL**. Migrations Laravel com convenções oficiais (`id` bigint identity, `timestamps()` = `created_at`/`updated_at` `timestamp(0) without time zone` nulos). Nomes de tabelas/colunas em inglês, snake_case, plural. Datas de negócio em `date`; horários em `time(0)`; valores com casas decimais em `numeric` (nunca `float`). Regras citadas como `RN-xx` estão em `07-regras-de-negocio.md`; dúvidas como `D-xx` em `09-duvidas-e-inconsistencias.md`.

## 1. Diagrama ER

```mermaid
erDiagram
    users ||--|| profiles : "tem"
    users ||--o{ personal_access_tokens : "tokenable"
    users ||--o{ goals : "define"
    users ||--o{ body_measurements : "registra"
    users ||--o{ workouts : "possui"
    users ||--o{ workout_sessions : "executa"
    users ||--o{ meals : "registra"
    users ||--o{ planned_activities : "planeja"
    users ||--o{ routine_activities : "modelo semanal"
    muscle_groups ||--o{ exercise_muscle_group : ""
    exercises ||--o{ exercise_muscle_group : ""
    workouts ||--o{ workout_exercises : "contém"
    exercises ||--o{ workout_exercises : "usado em"
    workouts ||--o{ workout_sessions : "origem"
    workout_sessions ||--o{ workout_session_exercises : "registra"
    workout_exercises ||--o{ workout_session_exercises : "prescrição"
    exercises ||--o{ workout_session_exercises : ""
    workouts ||--o{ planned_activities : "treino do dia"
    workouts ||--o{ routine_activities : "treino do dia"

    users {
        bigint id PK
        varchar name
        varchar email UK
        varchar password
    }
    profiles {
        bigint id PK
        bigint user_id FK
        varchar gender
        date birth_date
        numeric height_m
        smallint daily_calorie_goal
        smallint weekly_workout_goal
        boolean is_premium
    }
    goals {
        bigint id PK
        bigint user_id FK
        varchar type
        boolean is_primary
        date due_date
        boolean is_continuous
    }
    body_measurements {
        bigint id PK
        bigint user_id FK
        date measured_at
        numeric weight_kg
        numeric waist_cm
        numeric arm_cm
        numeric thigh_cm
    }
    muscle_groups {
        bigint id PK
        varchar name UK
    }
    exercises {
        bigint id PK
        varchar slug UK
        varchar name
        smallint suggested_sets_min
        smallint suggested_reps_max
        jsonb tips
    }
    exercise_muscle_group {
        bigint exercise_id FK
        bigint muscle_group_id FK
        varchar role
        smallint position
    }
    workouts {
        bigint id PK
        bigint user_id FK
        char letter
        varchar name
        varchar level
        smallint estimated_minutes
    }
    workout_exercises {
        bigint id PK
        bigint workout_id FK
        bigint exercise_id FK
        smallint position
        smallint sets
        smallint reps_min
        smallint reps_max
        smallint rest_seconds
    }
    workout_sessions {
        bigint id PK
        bigint user_id FK
        bigint workout_id FK
        varchar status
        timestamp started_at
        timestamp finished_at
        smallint duration_minutes
        numeric total_volume_kg
    }
    workout_session_exercises {
        bigint id PK
        bigint workout_session_id FK
        bigint exercise_id FK
        boolean completed
        smallint sets
        smallint reps
        numeric load_kg
    }
    meals {
        bigint id PK
        bigint user_id FK
        varchar type
        date eaten_on
        time eaten_at
        smallint calories
        numeric protein_g
        numeric carbs_g
        numeric fat_g
    }
    planned_activities {
        bigint id PK
        bigint user_id FK
        date date
        varchar type
        bigint workout_id FK
        smallint duration_minutes
        timestamp completed_at
    }
    routine_activities {
        bigint id PK
        bigint user_id FK
        smallint weekday
        varchar type
        bigint workout_id FK
        smallint duration_minutes
    }
```

## 2. Tabelas

Legenda: **N** = aceita nulo; **—** = sem default.

### 2.1 `users`
Justificativa: autenticação padrão Laravel (nome e e-mail aparecem no Cadastro e no Perfil). Mantida enxuta; dados físicos ficam em `profiles`.

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | PK |
| name | varchar(100) | não | — | RN-02 |
| email | varchar(255) | não | — | minúsculo (RN-03) |
| email_verified_at | timestamp(0) | sim | null | padrão Laravel, não usado na v1 |
| password | varchar(255) | não | — | hash bcrypt |
| remember_token | varchar(100) | sim | null | padrão Laravel |
| created_at / updated_at | timestamp(0) | sim | null | |

Índices: `unique (lower(email))` (RN-04; criar via `DB::statement` ou guardar já em minúsculas + `unique(email)` — sugestão: a segunda, mais simples).
Tabelas padrão do Laravel mantidas: `password_reset_tokens` (RN-13), `sessions`, `cache`, `jobs` (vêm no skeleton).

### 2.2 `personal_access_tokens` (Sanctum)
Justificativa: criada por `php artisan install:api`. A autenticação da SPA usa cookie de sessão (RN-11), então a tabela fica **vazia na v1**; é mantida porque faz parte da instalação oficial e permite tokens futuramente.

| Coluna | Tipo | N | Default |
|---|---|---|---|
| id | bigint identity | não | — |
| tokenable_type | varchar(255) | não | — |
| tokenable_id | bigint | não | — |
| name | text | não | — |
| token | varchar(64) | não | — (unique) |
| abilities | text | sim | null |
| last_used_at / expires_at | timestamp(0) | sim | null |
| created_at / updated_at | timestamp(0) | sim | null |

Índices: `index (tokenable_type, tokenable_id)`, `unique (token)`, `index (expires_at)`. Sem FK (polimórfica).

### 2.3 `profiles`
Justificativa: dados 1:1 do usuário exibidos no Perfil e usados em cálculos (idade, IMC, meta calórica, meta de treinos). Separada de `users` para não misturar autenticação com dados de domínio; criada junto com o cadastro (todos os campos opcionais, D-04).

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | PK |
| user_id | bigint | não | — | FK `users.id` **on delete cascade**, unique |
| gender | varchar(20) | não | `'not_informed'` | check in (`female`,`male`,`not_informed`) — RN-18 |
| birth_date | date | sim | null | RN-16 |
| location | varchar(150) | sim | null | Texto livre ("Florianópolis, SC – Brasil"), D-36 |
| height_m | numeric(3,2) | sim | null | 1,00–2,50 (RN-22, RN-25) |
| training_plan | varchar(60) | sim | null | rótulo "Plano: Hipertrofia" do Início (D-35) |
| is_premium | boolean | não | false | badge "Usuária CoreUp Premium" (informativo) |
| daily_calorie_goal | smallint | não | 2000 | 1.000–6.000 (RN-39) |
| weekly_workout_goal | smallint | não | 5 | meta "x / 5" do Início; check 1–14 |
| avatar_url | varchar(500) | sim | null | sem upload na v1 |
| created_at / updated_at | timestamp(0) | sim | null | |

Índices: `unique (user_id)`. O "objetivo" do Cadastro não fica aqui: vira a meta principal em `goals` (RN-07, RN-41), evitando duas fontes.

### 2.4 `goals`
Justificativa: card "Metas principais" do Perfil e aba "Metas e Objetivos" (N metas por usuário, uma principal, com prazo ou contínua).

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | |
| user_id | bigint | não | — | FK **cascade** |
| title | varchar(100) | não | — | "Reduzir 4 kg de gordura" |
| type | varchar(30) | não | `'custom'` | check RN-42 |
| target_value | numeric(6,1) | sim | null | ex.: 4,0 (kg); permite acompanhar progresso |
| is_primary | boolean | não | false | RN-41 |
| is_continuous | boolean | não | false | "Contínuo" |
| due_date | date | sim | null | "Até 30 de abril" |
| achieved_at | timestamp(0) | sim | null | meta ativa = null |
| created_at / updated_at | timestamp(0) | sim | null | |

Restrições: `check ((is_continuous and due_date is null) or (not is_continuous and due_date is not null))`; índice parcial `unique (user_id) where is_primary` (garante RN-41 no banco); `index (user_id)`.

### 2.5 `body_measurements`
Justificativa: histórico de avaliações (Evolução: cards, gráfico de peso, tabela; Perfil: "Minhas medidas"). Um registro por data (RN-21, RN-23). **Altura não fica aqui** (RN-25): o IMC histórico usa a altura atual do perfil (D-49).

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | |
| user_id | bigint | não | — | FK **cascade** |
| measured_at | date | não | — | não futura (RN-24) |
| weight_kg | numeric(4,1) | não | — | 30,0–300,0 |
| waist_cm | numeric(4,1) | sim | null | 40–200 |
| arm_cm | numeric(4,1) | sim | null | 15–70 |
| thigh_cm | numeric(4,1) | sim | null | 25–100 |
| created_at / updated_at | timestamp(0) | sim | null | |

Índices: `unique (user_id, measured_at)` (RN-23; também atende a ordenação por data). IMC **não é armazenado** (RN-26).

### 2.6 `muscle_groups`
Justificativa: tags de músculo, legenda do mapa muscular e foco do treino precisam de nomes consistentes e reutilizáveis.

| Coluna | Tipo | N | Default |
|---|---|---|---|
| id | bigint identity | não | — |
| slug | varchar(40) | não | — (unique) |
| name | varchar(60) | não | — ("Peitoral") |
| created_at / updated_at | timestamp(0) | sim | null |

### 2.7 `exercises`
Justificativa: catálogo global (seed) com dados do Detalhe do exercício. Recomendação geral do exercício (faixa "3 – 4 séries") separada da prescrição do treino (D-17).

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | |
| slug | varchar(80) | não | — | unique (`supino-reto`) |
| name | varchar(100) | não | — | |
| description | text | sim | null | subtítulo do H1 |
| suggested_sets_min / suggested_sets_max | smallint | não | 3 / 4 | |
| suggested_reps_min / suggested_reps_max | smallint | não | 8 / 12 | |
| tips | jsonb | não | `'[]'` | lista ordenada de strings ("Dicas de execução"). jsonb em vez de tabela: só exibição, sem consulta por dica |
| thumbnail_url | varchar(500) | sim | null | miniatura da lista do treino |
| female_image_url | varchar(500) | sim | null | mapa muscular versão feminina (RN-37) |
| male_image_url | varchar(500) | sim | null | mapa muscular versão masculina |
| female_video_url | varchar(500) | sim | null | D-27 |
| male_video_url | varchar(500) | sim | null | |
| created_at / updated_at | timestamp(0) | sim | null | |

Check: `suggested_sets_min <= suggested_sets_max`, `suggested_reps_min <= suggested_reps_max`. Índice: `unique (slug)`; busca global (RN-56) por `name` usa `ILIKE` com `unaccent` (extensão PostgreSQL) — sem índice especial na v1.

### 2.8 `exercise_muscle_group`
Justificativa: N:N entre exercício e músculo com papel (principal/secundário), usado nas tags, em "Músculos trabalhados" e na legenda do mapa.

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| exercise_id | bigint | não | — | FK **cascade** |
| muscle_group_id | bigint | não | — | FK **restrict** |
| role | varchar(10) | não | `'primary'` | check in (`primary`,`secondary`) |
| position | smallint | não | `1` | Ordem de exibição dentro do papel (ordem das imagens: Supino = Peitoral, Tríceps, Ombro). A API ordena por `role` e `position`. |

PK composta `(exercise_id, muscle_group_id)`. Sem timestamps (pivot).

### 2.9 `workouts`
Justificativa: Treinos A–D do usuário (lista de Meus Treinos, card "Seu treino de hoje"). Pertence ao usuário porque ele pode editar seus treinos (01, decisões de escopo).

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | |
| user_id | bigint | não | — | FK **cascade** |
| letter | char(1) | não | — | check `letter ~ '^[A-Z]$'` |
| name | varchar(100) | não | — | "Peito, Ombro e Tríceps" (o "foco") |
| description | text | sim | null | "Foco no desenvolvimento de…" |
| level | varchar(15) | não | `'intermediate'` | check in (`beginner`,`intermediate`,`advanced`) — "Intermediário" |
| estimated_minutes | smallint | não | — | "≈ 50 min" |
| image_url | varchar(500) | sim | null | imagem do hero |
| created_at / updated_at | timestamp(0) | sim | null | |

Índices: `unique (user_id, letter)`. O "foco" é o próprio `name`; não há coluna separada para não duplicar texto (D-52).

### 2.10 `workout_exercises`
Justificativa: prescrição ordenada de cada exercício no treino ("4 séries • 8 – 12 repetições • 90 s de descanso").

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | |
| workout_id | bigint | não | — | FK **cascade** |
| exercise_id | bigint | não | — | FK **restrict** (não apagar exercício em uso) |
| position | smallint | não | — | ordem 1..n |
| sets | smallint | não | — | 1–10 |
| reps_min / reps_max | smallint | não | — | check `reps_min <= reps_max` |
| rest_seconds | smallint | não | 60 | 0–600 |
| created_at / updated_at | timestamp(0) | sim | null | |

Índices: `unique (workout_id, position)`, `unique (workout_id, exercise_id)`, `index (exercise_id)`.

### 2.11 `workout_sessions`
Justificativa: execução de um treino (RN-32 a RN-34). Fonte de "treinos realizados", frequência, tempo de treino, constância e volume.

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | |
| user_id | bigint | não | — | FK **cascade** |
| workout_id | bigint | sim | — | FK **set null** (histórico sobrevive à exclusão do treino) |
| workout_name | varchar(120) | não | — | cópia "Treino A — Peito, Ombro e Tríceps" no início (preserva histórico) |
| status | varchar(15) | não | `'in_progress'` | check in (`in_progress`,`completed`,`canceled`) |
| started_at | timestamp(0) | não | — | |
| finished_at | timestamp(0) | sim | null | |
| duration_minutes | smallint | sim | null | gravado ao finalizar |
| total_volume_kg | numeric(10,1) | não | 0 | Σ volume dos exercícios (RN-35); desnormalizado para gráficos |
| created_at / updated_at | timestamp(0) | sim | null | |

Índices: `index (user_id, started_at)`; índice parcial `unique (user_id) where status = 'in_progress'` (RN-32).

### 2.12 `workout_session_exercises`
Justificativa: necessária para "marcar exercícios concluídos" (RN-33) e para a carga opcional que gera o **volume total de carga** (RN-35). Um registro por exercício da sessão (não por série — fora do escopo, 01 §4).

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | |
| workout_session_id | bigint | não | — | FK **cascade** |
| exercise_id | bigint | não | — | FK **restrict** |
| position | smallint | não | — | |
| completed | boolean | não | false | |
| sets | smallint | não | — | copiado da prescrição, editável |
| reps | smallint | não | — | repetições feitas por série (padrão = `reps_max`) |
| load_kg | numeric(5,1) | sim | null | carga por série; opcional |
| created_at / updated_at | timestamp(0) | sim | null | |

Índices: `unique (workout_session_id, exercise_id)`.

### 2.13 `meals`
Justificativa: Refeições do dia, consumo, macros, média diária, constância.

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | |
| user_id | bigint | não | — | FK **cascade** |
| type | varchar(20) | não | — | check RN-40 |
| eaten_on | date | não | — | não futura |
| eaten_at | time(0) | não | — | "07:30" |
| description | varchar(255) | sim | null | |
| calories | smallint | não | — | 1–5.000 |
| protein_g / carbs_g / fat_g | numeric(5,1) | não | 0 | 0–1.000 |
| image_url | varchar(500) | sim | null | foto do card |
| created_at / updated_at | timestamp(0) | sim | null | |

Índices: `index (user_id, eaten_on)`.

**`foods` e `meal_items` não são criadas na v1**: a decisão de escopo (01 §3, "Refeições") diz que calorias e macros são digitados por refeição, sem base nutricional. Criá-las agora geraria tabelas sem tela que as use (D-44).

### 2.14 `planned_activities`
Justificativa: calendário do Planejamento, próximas atividades, resumo da semana, treino de hoje e atividade semanal.

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | |
| user_id | bigint | não | — | FK **cascade** |
| date | date | não | — | |
| type | varchar(10) | não | — | check in (`workout`,`cardio`,`diet`,`rest`) — RN-43 |
| workout_id | bigint | sim | null | FK **cascade** (apagar treino remove planejamentos futuros dele) |
| duration_minutes | smallint | sim | null | cardio "~ 30 min"; workout usa `workouts.estimated_minutes` |
| completed_at | timestamp(0) | sim | null | só para `cardio`/`rest` (RN-49); `workout` e `diet` são derivados |
| created_at / updated_at | timestamp(0) | sim | null | |

Restrições: `unique (user_id, date, type)` (RN-44); `check ((type = 'workout') = (workout_id is not null))`. A regra "rest não coexiste com workout/cardio" fica na validação do backend.

### 2.15 `routine_activities`
Justificativa: aba "Minha rotina" e base do "Planejar semana" (RN-45, RN-46). Mesma forma de `planned_activities`, mas por dia da semana em vez de data.

| Coluna | Tipo | N | Default | Observação |
|---|---|---|---|---|
| id | bigint identity | não | — | |
| user_id | bigint | não | — | FK **cascade** |
| weekday | smallint | não | — | 1 = segunda … 7 = domingo (ISO) |
| type | varchar(10) | não | — | mesmo check de 2.14 |
| workout_id | bigint | sim | null | FK **cascade** |
| duration_minutes | smallint | sim | null | |
| created_at / updated_at | timestamp(0) | sim | null | |

Índice: `unique (user_id, weekday, type)`.

## 3. Métricas derivadas

Convenções gerais:
- Calculadas no **backend** (Resources/Services), nunca armazenadas, exceto `workout_sessions.total_volume_kg`.
- API devolve número com ponto (`23.6`); o frontend formata com `Intl.NumberFormat('pt-BR')` (RN-58).
- Arredondamento: *half up* (`round()` do PHP) no backend, na precisão indicada.
- Sinal: positivo com "+", negativo com "−" (U+2212). Seta ↑/↓ segue o sinal; cor segue a meta principal (RN-29).
- "Hoje" = data em `America/Sao_Paulo` (RN-50). Semana = segunda a domingo.

| # | Métrica | Fórmula | Origem | Arredondamento / formato | Tela e valor da imagem |
|---|---|---|---|---|---|
| M01 | IMC | `peso / altura²` | `body_measurements.weight_kg` (mais recente) + `profiles.height_m` | 1 casa; "23,6" | Evolução card IMC "23,6"; Perfil "22,0"; tabela de avaliações (D-06, D-49) |
| M02 | Faixa do IMC | `<18,5` Abaixo do peso; `18,5–24,9` Peso normal; `25,0–29,9` Sobrepeso; `≥30,0` Obesidade (compara o IMC já arredondado) | M01 | rótulo + posição do marcador = `(IMC − 15) / (35 − 15)` limitado a 0–100% | Perfil "Classificação do IMC" (marcador em Peso normal) |
| M03 | Variação vs. início (absoluta) | `v_atual − v_inicial`, onde inicial = primeira avaliação do período e atual = última avaliação do período com valor não nulo | `body_measurements` (peso, cintura, braço, coxa); IMC via M01 | 1 casa; "−4,6 kg", "+1,5 cm", "−1,6 pts" | Evolução cards e "Resumo do período" |
| M04 | Variação vs. início (%) | `(v_atual − v_inicial) / v_inicial × 100` | idem | 1 casa; "(−6,3%)" | idem: −6,3%, −7,7%, +5,1%, −6,7%, −6,3% |
| M05 | Variação entre avaliações consecutivas | `peso_n − peso_{n−1}` e `/ peso_{n−1} × 100`; primeira linha = "— (avaliação inicial)" | `body_measurements` ordenado por `measured_at` | 1 casa; "↓ −1,1 kg (−1,6%)" | Evolução "Histórico de avaliações" (D-07) |
| M06 | Consumido hoje | `Σ calories` onde `eaten_on = hoje` | `meals` | inteiro; "2.150 kcal" | Alimentação "Consumidas hoje", anel, "Total: 2.150 kcal" |
| M07 | % da meta calórica | `consumido / daily_calorie_goal × 100` | M06 + `profiles.daily_calorie_goal` | inteiro; "80%"; barra limitada a 100% | Alimentação "80%", "80% da meta" (2150/2700 = 79,6) |
| M08 | "pp vs. ontem" | `M07(hoje) − M07(ontem)` (ambos já arredondados) | `meals` de ontem | inteiro com sinal; "+4 pp vs. ontem" | Alimentação |
| M09 | Macros (g) | `Σ protein_g`, `Σ carbs_g`, `Σ fat_g` do dia | `meals` | inteiro; "135 g" | Alimentação |
| M10 | Macros (%) | `kcal_m = g × fator` (4/4/9); `% = kcal_m / Σ kcal_m × 100`, inteiros pelo **método do maior resto** (piso de cada um; os pontos que faltam para 100 vão para os maiores restos; nunca negativo; dia sem macros = 0/0/0) | M09 | inteiro; "(25%)" | Alimentação: 540/2160 = 25%, 1080/2160 = 50%, 540/2160 = 25% (D-22) |
| M11 | Treinos na semana | `realizados = count(workout_sessions completed na semana)`; denominador = `profiles.weekly_workout_goal` | `workout_sessions`, `profiles` | "4 / 5"; barra e "80% da meta" = inteiro de `realizados / meta × 100` | Início (D-45) |
| M12 | Kcal média diária | `Σ calories da semana / nº de dias distintos com refeição na semana` | `meals` | inteiro; "2.150 kcal" | Início, "Alimentação equilibrada" |
| M13 | Variação vs. semana anterior | `(M12_atual − M12_anterior) / M12_anterior × 100` | `meals` | inteiro com sinal; "+6% vs. semana anterior" | Início |
| M14 | "Na meta" | `|M12 − meta| ≤ 10% × meta` (RN-40c) | M12, `profiles` | badge "✓ Na meta" / "Fora da meta" | Início (D-46) |
| M15 | Evolução do mês | `(peso_última − peso_primeira_do_mês_anterior) / peso_primeira_do_mês_anterior × 100` (RN-53) | `body_measurements` | 1 casa com sinal; "+2,8%" | Início (D-12) |
| M16 | Dias de constância (streak) | Dia "ativo" = tem sessão `completed` **ou** refeição. Streak = nº de dias ativos consecutivos terminando hoje; se hoje não é ativo, terminando ontem; senão 0 | `workout_sessions.started_at::date`, `meals.eaten_on` | inteiro; "18 dias" | Início, "Constância em alta" |
| M17 | Constância vs. mês anterior | `M16 − maior streak que terminou dentro do mês anterior` | idem | inteiro com sinal; "+4 dias vs. mês anterior" | Início (D-47) |
| M18 | % da semana planejada | `atividades concluídas na semana / atividades planejadas na semana × 100` (RN-48, RN-49) | `planned_activities` + sessões + refeições | inteiro; "85%" | Planejamento (D-09) |
| M19 | Resumo da semana (Planejamento) | contagem por `type` de `planned_activities` na semana; `diet` conta dias | `planned_activities` | "4 treinos (A/B)" (letras distintas, ordenadas), "2 sessões de cardio", "7 dias de dieta", "1 dia de descanso" | Planejamento |
| M20 | Resumo da semana (Início) | realizados = M11; planejados = `count(planned_activities type=workout na semana)`; tempo = `Σ duration_minutes` das sessões completed da semana; anel = realizados / planejados | `workout_sessions`, `planned_activities` | "3h 20min" (`floor(min/60)`h `min%60`min); anel inteiro "80%" | Início (D-13, D-45) |
| M21 | Atividade semanal (por dia) | para cada dia seg–dom: `concluídas no dia / planejadas no dia × 100`; dia sem planejamento = 0 (trilho cinza) | como M18 | inteiro | Início gráfico de barras (D-15) |
| M22 | Frequência de treinos | sessões `completed` por semana nas últimas N semanas (semana atual incluída) | `workout_sessions` | inteiro | Evolução "Sem 1…Sem 4": 3, 4, 4, 5 |
| M23 | Frequência média | `Σ sessões completed do período / nº de semanas do período` | idem | 1 casa; "4,0 treinos/sem" | Evolução "Resumo do período" (D-48) |
| M24 | Volume de carga | por exercício concluído com carga e `unit = reps` (D-84): `sets × reps × load_kg`; sessão = Σ (gravado em `total_volume_kg`); mês = Σ das sessões do mês | `workout_session_exercises`, `workout_sessions` | inteiro; "92.000" | Evolução "Desempenho mensal" (linha) |
| M25 | Treinos por mês | `count(sessions completed)` por mês | `workout_sessions` | inteiro | Evolução barras 12, 16, 18 |
| M26 | Evolução do desempenho | `(volume_último_mês − volume_primeiro_mês) / volume_primeiro_mês × 100` no período | M24 | 1 casa com sinal; "+38,7%" | Evolução "Resumo do período" (D-50). Períodos `3m/6m/12m`: primeiro e último mês com volume entre os N meses (o atual incluído). Período `all`: primeiro e último mês **completos** com volume (ignora o mês parcial inicial e o mês corrente); se sobrarem menos de 2, usa os meses com volume disponíveis (D-89) |
| M27 | Idade | anos completos entre `birth_date` e hoje (`Carbon::age`) | `profiles.birth_date` | "(30 anos)" | Perfil (D-11) |
| M28 | Nº de exercícios do treino | `count(workout_exercises)` | `workout_exercises` | "7 exercícios" | Treinos, Início (D-16) |
| M29 | Próximas atividades | próximas 4 `planned_activities` com `date >= hoje`, ordem data → tipo (`workout`, `diet`, `cardio`, `rest`); rótulo "Hoje"/"Amanhã"/"Em N dias" | `planned_activities` | "Hoje • 15 de jan • ~ 50 min" | Planejamento (D-08) |

## 4. Seeds

Os seeders são executados com `php artisan db:seed`. Catálogo (músculos e exercícios) é global; o resto pertence à usuária de demonstração.

### 4.1 Data de referência
As imagens não compartilham a mesma data "hoje" (D-11, D-51). Decisão sugerida: constante `DemoSeeder::REFERENCE_DATE = 2025-01-15` (o "hoje" do calendário). Todas as datas abaixo são deslocadas por `hoje_real − 2025-01-15` ao rodar o seeder, para que as telas sempre mostrem dados "atuais" (RN-50). A avaliação de **10/02/2025** (futura em relação à referência) é gravada em **15/01/2025** (D-51).

### 4.2 Usuária e perfil

| Campo | Valor |
|---|---|
| users.name | Tainara Klaus |
| users.email | tainara.klaus@coreup.com |
| users.password | `password` (hash) — somente ambiente local |
| profiles.gender | female |
| profiles.birth_date | 1994-03-14 |
| profiles.location | Florianópolis, SC – Brasil |
| profiles.height_m | 1.68 (Perfil; D-06) |
| profiles.training_plan | Hipertrofia |
| profiles.is_premium | true |
| profiles.daily_calorie_goal | 2700 |
| profiles.weekly_workout_goal | 5 |

### 4.3 Metas (`goals`)

| title | type | is_primary | is_continuous | due_date | target_value |
|---|---|---|---|---|---|
| Ganhar massa muscular | gain_muscle | true | true | null | null |
| Reduzir 4 kg de gordura | lose_fat | false | false | 2025-04-30 (D-28) | 4.0 |
| Melhorar o condicionamento físico | improve_conditioning | false | true | null | null |

A imagem mostra "Ganhar massa muscular" sem prazo nem "Contínuo"; foi marcada contínua (D-53).

### 4.4 Avaliações (`body_measurements`)

| measured_at | weight_kg | waist_cm | arm_cm | thigh_cm | IMC calculado (1,68 m) | IMC na imagem |
|---|---|---|---|---|---|---|
| 2024-10-10 | 73.0 | 78.0 | 29.5 | 60.0 | 25,9 | 25,2 |
| 2024-11-10 | 71.8 | 75.5 | 29.8 | 58.5 | 25,4 | 24,8 |
| 2024-12-10 | 70.6 | 74.0 | 30.0 | 57.5 | 25,0 | 24,4 |
| 2025-01-10 | 69.5 | 73.0 | 30.5 | 56.5 | 24,6 | 24,0 |
| 2025-01-15 (imagem: 10/02/2025) | 68.4 | 72.0 | 31.0 | 56.0 | 24,2 | 23,6 |

Peso do Perfil passa a ser 68,4 kg (não 62,0) por RN-28. Variações resultantes: peso −4,6 kg (−6,3%); cintura −6,0 cm (−7,7%); braço +1,5 cm (+5,1%); coxa −4,0 cm (−6,7%); IMC −1,7 pts (−6,6%) com altura 1,68 (D-49). Última linha do histórico: −1,1 kg (−1,6%) (D-07).

### 4.5 Grupos musculares (`muscle_groups`)

`chest` Peitoral; `shoulders` Ombro; `triceps` Tríceps; `back` Costas; `biceps` Bíceps; `glutes` Glúteos; `quadriceps` Quadríceps; `hamstrings` Posterior; `calves` Panturrilha; `abs` Abdômen; `lower_back` Lombar.

### 4.6 Exercícios (`exercises`) — dados das imagens

**Supino Reto** (`supino-reto`)
- description: "Exercício para o desenvolvimento da força e da massa do peitoral, com atuação do tríceps e dos ombros como músculos secundários."
- suggested_sets 3–4; suggested_reps 8–12.
- músculos: Peitoral (primary); Tríceps, Ombro (secondary).
- tips: as 5 dicas de `04-telas.md` §5, na ordem.
- male_image_url e male_video_url preenchidos; female_* com a ilustração feminina (D-05).

**Agachamento** (`agachamento`)
- description: "Detalhes do exercício, músculos envolvidos e orientações de execução." (texto genérico da imagem; D-54)
- suggested_sets 3–4; suggested_reps 8–12.
- músculos: Glúteos (primary); Quadríceps, Posterior (secondary).
- tips: as 4 dicas de `04-telas.md` §6, na ordem.
- female_image_url preenchido; sem vídeo (D-20).

Demais exercícios: nome e músculos abaixo; séries/repetições sugeridas 3–4 / 8–12 e dicas vazias até definição (D-55).

### 4.7 Treinos (`workouts` e `workout_exercises`)

| letter | name | level | estimated_minutes | description |
|---|---|---|---|---|
| A | Peito, Ombro e Tríceps | intermediate | 50 | Foco no desenvolvimento de peito, ombros e tríceps, com exercícios compostos e isoladores. |
| B | Costas e Bíceps | intermediate | 45 | (sem texto na imagem — D-55) |
| C | Pernas e Glúteos | intermediate | 60 | (idem) |
| D | Core e Mobilidade | intermediate | 30 | (idem) |

Exercícios por treino (`position`, séries, reps, descanso). Linhas marcadas **(imagem)** são exatas; as demais são **proposta** para fechar a contagem da imagem (D-55).

| Treino | # | Exercício | Músculos (primário; secundários) | sets | reps | descanso |
|---|---|---|---|---|---|---|
| A | 1 | Supino reto **(imagem)** | Peitoral; Tríceps, Ombro | 4 | 8–12 | 90 |
| A | 2 | Supino inclinado **(imagem)** | Peitoral; Ombro, Tríceps | 4 | 8–12 | 90 |
| A | 3 | Desenvolvimento militar **(imagem)** | Ombro; Tríceps | 3 | 8–12 | 60 |
| A | 4 | Elevação lateral **(imagem)** | Ombro; — | 3 | 12–15 | 45 |
| A | 5 | Crucifixo com halteres | Peitoral; Ombro | 3 | 10–12 | 60 |
| A | 6 | Tríceps na polia | Tríceps; — | 3 | 10–12 | 60 |
| A | 7 | Tríceps francês | Tríceps; — | 3 | 10–12 | 60 |
| B | 1 | Puxada frontal | Costas; Bíceps | 4 | 8–12 | 90 |
| B | 2 | Remada curvada | Costas; Bíceps, Lombar | 4 | 8–12 | 90 |
| B | 3 | Remada unilateral | Costas; Bíceps | 3 | 10–12 | 60 |
| B | 4 | Pulldown com braços estendidos | Costas; — | 3 | 12–15 | 45 |
| B | 5 | Rosca direta | Bíceps; — | 3 | 10–12 | 60 |
| B | 6 | Rosca martelo | Bíceps; — | 3 | 10–12 | 60 |
| C | 1 | Agachamento **(exercício da imagem)** | Glúteos; Quadríceps, Posterior | 4 | 8–12 | 90 |
| C | 2 | Leg press | Quadríceps; Glúteos | 4 | 10–12 | 90 |
| C | 3 | Elevação pélvica | Glúteos; Posterior | 4 | 10–12 | 60 |
| C | 4 | Stiff | Posterior; Glúteos, Lombar | 3 | 10–12 | 60 |
| C | 5 | Cadeira extensora | Quadríceps; — | 3 | 12–15 | 45 |
| C | 6 | Mesa flexora | Posterior; — | 3 | 12–15 | 45 |
| C | 7 | Cadeira abdutora | Glúteos; — | 3 | 15–20 | 45 |
| C | 8 | Panturrilha em pé | Panturrilha; — | 3 | 15–20 | 45 |
| D | 1 | Prancha | Abdômen; Lombar | 3 | 30–45 (s) | 45 |
| D | 2 | Abdominal crunch | Abdômen; — | 3 | 15–20 | 45 |
| D | 3 | Prancha lateral | Abdômen; — | 3 | 20–30 (s) | 45 |
| D | 4 | Perdigueiro (bird dog) | Lombar; Abdômen, Glúteos | 3 | 10–12 | 30 |
| D | 5 | Mobilidade de quadril | Glúteos; Posterior | 2 | 8–10 | 30 |

Prancha e prancha lateral usam segundos no lugar de repetições (D-56).

### 4.8 Calendário (`planned_activities`) — Janeiro de 2025

Todos os dias de 01 a 31 têm também uma atividade `diet`. Dias 30 e 31/12/2024 e 01–02/02/2025 aparecem vazios.

| Dia | Atividade | Dia | Atividade | Dia | Atividade |
|---|---|---|---|---|---|
| 01 qua | Treino A | 12 dom | Descanso | 23 qui | Cardio |
| 02 qui | Cardio | 13 seg | Treino A | 24 sex | Treino A |
| 03 sex | Treino B | 14 ter | Cardio | 25 sáb | Treino B |
| 04 sáb | Descanso | **15 qua (hoje)** | **Treino B** | 26 dom | Descanso |
| 05 dom | Treino A | 16 qui | Treino A | 27 seg | Cardio |
| 06 seg | Treino B | 17 sex | Descanso | 28 ter | Treino A |
| 07 ter | Cardio | 18 sáb | Cardio | 29 qua | Treino B |
| 08 qua | Treino A | 19 dom | Treino B | 30 qui | Cardio |
| 09 qui | Descanso | 20 seg | Treino A | 31 sex | Treino A |
| 10 sex | Treino B | 21 ter | Descanso | | |
| 11 sáb | Cardio | 22 qua | Treino B | | |

Cardio: `duration_minutes = 30`. Cardio e descanso até 14/01 com `completed_at` preenchido (concluídos). 01/01/2025 é de fato quarta-feira e 15/01/2025 também, como na imagem.

`routine_activities` (Minha rotina, sem imagem — proposta derivada da semana 13–19): seg Treino A; ter Cardio; qua Treino B; qui Treino A; sex Descanso; sáb Cardio; dom Treino B; `diet` nos 7 dias.

### 4.9 Sessões de treino (`workout_sessions`)
- Uma sessão `completed` para **cada** `planned_activities` `workout` de 01 a 14/01 (dias 1, 3, 5, 6, 8, 10, 13 → 7 sessões). A de hoje (15/01) **não** é criada, para o card "Seu treino de hoje" oferecer "Iniciar treino".
- Histórico de 01/10 a 31/12/2024: sessões alternando Treino A e B às segundas, quartas e sextas, **exceto** 27/12 (quebra de constância, ver 4.11).
- started_at às 18:00, duration_minutes = `workouts.estimated_minutes`.
- `workout_session_exercises`: todos os exercícios concluídos, `sets` e `reps = reps_max` da prescrição; `load_kg` do Supino reto começa em 20,0 em outubro e sobe 2,5 kg por mês; demais exercícios do treino com carga = 50% da carga do primeiro exercício, mínimo 4,0 kg. `total_volume_kg` calculado por M24.

Com isso os gráficos de Evolução são **calculados**, não copiados: os valores das imagens (frequência 3/4/4/5, 12/16/18 treinos por mês, volume 60–100 mil kg, +38,7%) não são reproduzidos exatamente (D-48, D-50).

### 4.10 Refeições (`meals`)

Hoje (15/01) — exatamente como a imagem:

| type | eaten_at | calories | protein_g | carbs_g | fat_g |
|---|---|---|---|---|---|
| breakfast (Café da manhã) | 07:30 | 450 | 20 | 70 | 10 |
| lunch (Almoço) | 12:30 | 750 | 50 | 90 | 21 |
| afternoon_snack (Lanche da tarde) | 16:30 | 300 | 20 | 35 | 8 |
| dinner (Jantar) | 20:00 | 650 | 45 | 75 | 21 |
| **Total** | | **2.150** | **135** | **270** | **60** |

A divisão dos macros por refeição é proposta (a imagem só mostra totais); os totais batem com a imagem.

Outros dias (mesmas 4 refeições, calorias escaladas proporcionalmente):
- 14/01 (ontem): total 2.052 kcal → 76% da meta → "+4 pp vs. ontem".
- 13/01: total 2.248 kcal → média da semana (13–15) = (2.248 + 2.052 + 2.150) / 3 = 2.150 kcal.
- 06–12/01: 2.028 kcal/dia → +6% vs. semana anterior (2.150 / 2.028 = 1,060).
- 29/12/2024 a 05/01/2025: 2.028 kcal/dia.
- 13/12 a 26/12/2024: 2.000 kcal/dia.

### 4.11 Constância resultante
- Dias ativos consecutivos de 29/12/2024 a 15/01/2025 = **18 dias** (refeições diárias).
- 27 e 28/12 sem refeição nem sessão (27/12 sexta sem treino; 28 sábado).
- Maior sequência no mês anterior: 13/12 a 26/12 = 14 dias → "+4 dias vs. mês anterior".

### 4.12 Valores que o seed gera nas telas (conferência)

| Tela | Indicador | Imagem | Seed |
|---|---|---|---|
| Início | Treinos na semana | 4 / 5 | 1 / 5 (só 13/01 concluído; D-45) |
| Início | Kcal média diária | 2.150, +6% | 2.150, +6% |
| Início | Evolução do mês | +2,8% | −3,1% (70,6 → 68,4, primeira avaliação de dezembro; D-12) |
| Início | Dias de constância | 18, +4 | 18, +4 |
| Alimentação | Consumidas / meta / % / pp | 2.150 / 2.700 / 80% / +4 pp | idem |
| Alimentação | Macros | 135 g (25%), 270 g (50%), 60 g (25%) | idem |
| Evolução | Cards | 68,4 / 72,0 / 31,0 / 56,0 / 23,6 | 68,4 / 72,0 / 31,0 / 56,0 / 24,2 |
| Evolução | Variações vs. início | −4,6 kg (−6,3%), −6,0 (−7,7%), +1,5 (+5,1%), −4,0 (−6,7%), −1,6 pts (−6,3%) | idênticas com período **Tudo** (`all`), IMC −1,7 pts (−6,6%, D-49); com "Últimos 3 meses" a janela é hoje − 3 meses (D-18) e a primeira avaliação fica fora |
| Perfil | Peso / Altura / IMC | 62,0 / 1,68 / 22,0 | 68,4 / 1,68 / 24,2 (Peso normal) |
| Perfil | Idade | 30 anos | calculada na data real (D-11) |
| Planejamento | Resumo 13–19/01 | 4 treinos (A/B), 2 cardio, 7 dieta, 1 descanso | idem |
| Planejamento | % da semana planejada | 85% | (13: treino+dieta; 14: cardio+dieta; 15: dieta) 5 de 14 = 36% (D-09) |
| Planejamento | Próximas atividades | Treino B hoje, Dieta hoje, Cardio amanhã, Descanso 17 | Treino B hoje, Dieta hoje, Treino A amanhã, Dieta amanhã (D-08) |
