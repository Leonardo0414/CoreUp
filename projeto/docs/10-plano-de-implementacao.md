# 10 — Plano de Implementação

> Etapas pequenas e verificáveis. Cada etapa só começa quando a anterior cumpriu o critério de pronto. Itens com `D-xx` dependem de decisão registrada em `09-duvidas-e-inconsistencias.md`: se ainda estiver aberta, implementar a sugestão do 09 e anotar. **Fonte de verdade visual: `projeto/telas/`.** Não há testes unitários; a verificação é manual (API via `curl`/HTTP client e tela comparada com a imagem lado a lado, janela 1600x900).

```mermaid
flowchart TD
  E0["E0 Decisões pendentes"] --> E1["E1 Setup backend"]
  E0 --> E2["E2 Setup frontend"]
  E1 --> E3["E3 Banco + seeds"]
  E3 --> E4["E4 Auth API"]
  E2 --> E5["E5 Design system base"]
  E4 --> E6["E6 Telas de Auth"]
  E5 --> E6
  E6 --> E7["E7 AppLayout"]
  E7 --> E8["E8 Treinos"]
  E8 --> E9["E9 Exercício"]
  E9 --> E10["E10 Sessão de treino"]
  E7 --> E11["E11 Alimentação"]
  E7 --> E12["E12 Evolução"]
  E7 --> E13["E13 Planejamento"]
  E12 --> E14["E14 Perfil"]
  E10 --> E15["E15 Início"]
  E11 --> E15
  E13 --> E15
  E15 --> E16["E16 Busca e acabamento"]
```

## E0 — Decisões pendentes
- **Entregáveis:** respostas (ou aceite das sugestões) para D-01, D-03, D-05, D-06, D-12, D-39, D-43, D-45, D-49, D-56, D-60, D-62.
- **Consultar:** `09-duvidas-e-inconsistencias.md`.
- **Pronto quando:** cada item tem decisão escrita no 09.

## E1 — Setup do backend
- **Entregáveis:** `.env`/`.env.example` com `pgsql`, `APP_TIMEZONE=America/Sao_Paulo`, `APP_LOCALE=pt_BR`, variáveis Sanctum/CORS; `php artisan install:api`; `statefulApi()` em `bootstrap/app.php`; `config/cors.php`; arquivos `lang/pt_BR`; `routes/api.php` com grupo `v1` e rota `GET /api/v1/health` provisória (removida em E4).
- **Consultar:** `08-arquitetura.md` §2.1, §2.3, §2.6, §2.9, §2.10.
- **Pronto quando:** `php artisan migrate` roda no PostgreSQL sem erro; `curl -i http://localhost:8000/sanctum/csrf-cookie` devolve `Set-Cookie: XSRF-TOKEN`; `vendor/bin/pint --test` passa.

## E2 — Setup do frontend
- **Entregáveis:** conversão para TypeScript (`tsconfig`, `.tsx`); dependências de 08 §3.1; Tailwind v4 com `@theme` de 08 §3.8; estrutura de pastas de 08 §3.2 vazia; `lib/api.ts` e `lib/format.ts`; `.env` com `VITE_API_URL`.
- **Consultar:** `08-arquitetura.md` §3; `03-design-system.md` §2.
- **Pronto quando:** `npm run dev` abre página com fundo `bg-bg-app`; `npm run build` e `npm run lint` passam sem erro.

## E3 — Banco e seeds
- **Entregáveis:** migrations de todas as tabelas de 05 (com `check`, índices parciais, `unaccent`); Models com `casts` e relações (08 §2.8); Enums; `CatalogSeeder` (músculos, exercícios) e `DemoSeeder` (Tainara, datas relativas a hoje).
- **Consultar:** `05-modelo-de-dados.md` §2 e §4; `07` RN-21 a RN-49.
- **Pronto quando:** `php artisan migrate:fresh --seed` roda sem erro; `php artisan tinker` mostra 4 treinos (7/6/8/5 exercícios), 5 avaliações, 4 refeições de hoje somando 2150 kcal; conferência da tabela 05 §4.12.

## E4 — Auth (API)
- **Entregáveis:** `AuthController` (register, login, logout, me; forgot/reset conforme D-60); Form Requests com RN-01 a RN-10; `UserResource`; throttle de login.
- **Consultar:** `06-api.md` §1, §2; `07` RN-01 a RN-14; `02-fluxos.md` (cadastro/login).
- **Pronto quando:** sequência csrf-cookie → register → me → logout → me(401) funciona via HTTP client com cookies; erros 422 no formato de 06 §1.1 com mensagens pt-BR; 6ª tentativa de login em 1 min → 429.

## E5 — Design system base
- **Entregáveis:** componentes `components/ui` usados por várias telas: `Button`, `Card`, `Badge`, `TrendBadge`, `StatCard`, `ProgressBar`, `ProgressRing`, `IconTile`, `Input`, `PasswordInput`, `Select`, `FormField`, `SegmentedTabs`, `PageHeader`, `Divider`; página interna `/dev/ui` (só em `import.meta.env.DEV`) mostrando todos.
- **Consultar:** `03-design-system.md` §3 a §9.
- **Pronto quando:** cada componente em `/dev/ui` confere com seus exemplos em `projeto/telas/` (ex.: StatCard vs `02-inicio.png`, Input vs `01-cadastro.png`): cores, raios, sombras e tamanhos de fonte.

## E6 — Telas de autenticação
- **Entregáveis:** `AuthLayout` (hero, ondas), `RegisterPage` (`/cadastro`), `LoginPage` (`/login`, derivada do Cadastro, D-01), `AuthContext`, `RequireAuth`.
- **Consultar:** `04-telas.md` §1, §2; `06-api.md` §2.
- **Pronto quando:** comparar `/cadastro` com `projeto/telas/01-cadastro.png` (textos idênticos, layout 2 colunas, card ~670px); cadastro válido leva ao Início; erros aparecem abaixo de cada campo; login com a usuária do seed funciona.

## E7 — AppLayout
- **Entregáveis:** `Sidebar` (6 itens + Sair), `Topbar` (busca só visual, sino, menu do usuário com `/auth/me`), fundo decorativo, item ativo pela rota, páginas vazias com `PageHeader` para cada rota.
- **Consultar:** `04-telas.md` "Elementos comuns"; `03` §7, §9.1.
- **Pronto quando:** comparar sidebar e topbar com `projeto/telas/02-inicio.png` e `03-treinos.png` (largura 240px, altura 72px, item ativo azul); "Sair" encerra sessão e volta ao Login.

## E8 — Meus Treinos
- **Entregáveis:** API `GET /workouts`, `GET /workouts/{id}` (+ CRUD conforme D-62); `WorkoutsPage` com `WorkoutCard`, `WorkoutHero`, `ExerciseListItem`.
- **Consultar:** `04-telas.md` §4; `06-api.md` §4; RN-30, RN-31.
- **Pronto quando:** comparar `/treinos` com `projeto/telas/03-treinos.png`; contagens 7/6/8/5 calculadas; seleção muda o detalhe e a URL; clique no exercício abre o detalhe.

## E9 — Detalhe do Exercício
- **Entregáveis:** API `GET /exercises/{id}`, `GET /muscle-groups`; `ExerciseDetailPage` com layout único (D-20), `VersionSelect`, `MuscleMap`, `VideoCard` quando houver vídeo.
- **Consultar:** `04-telas.md` §5, §6; `06-api.md` §5; RN-37, RN-38.
- **Pronto quando:** comparar Supino Reto com `projeto/telas/04-exercicio-masculino.png` e Agachamento com `projeto/telas/05-exercicio-feminino.png` (textos e cores; diferenças de layout resolvidas conforme D-19 a D-21); versão padrão segue o gênero.

## E10 — Sessão de treino
- **Entregáveis:** API de `06 §6` com `WorkoutSessionService`; modal/página simples de sessão (sem imagem, D-23) ligada a todos os botões "Iniciar treino".
- **Consultar:** `06-api.md` §6; RN-32 a RN-35; `02-fluxos.md`.
- **Pronto quando:** iniciar → marcar exercícios com carga → finalizar grava `total_volume_kg` correto; iniciar de novo retoma a sessão aberta; finalizar sem exercício concluído mostra o erro 422.

## E11 — Alimentação
- **Entregáveis:** API `nutrition/daily-summary` e CRUD `meals`; `NutritionPage` com StatCards, anel, `MacroRow`, `MealItem`, modal "Registrar refeição".
- **Consultar:** `04-telas.md` §7; `06-api.md` §7; RN-39, RN-40.
- **Pronto quando:** comparar com `projeto/telas/06-alimentacao.png`: 2.150 / 2.700 / 80% / +4 pp, macros 135 g (25%), 270 g (50%), 60 g (25%), 4 refeições; registrar refeição atualiza todos os blocos sem recarregar a página.

## E12 — Minha Evolução
- **Entregáveis:** API `evolution/*` e `body-measurements` com `EvolutionService`; `EvolutionPage` com 5 StatCards, 3 gráficos Recharts, tabela ordenável, Resumo do período.
- **Consultar:** `04-telas.md` §8; `06-api.md` §8; M01–M05, M22–M26; D-06, D-07, D-18, D-48 a D-50.
- **Pronto quando:** comparar com `projeto/telas/07-evolucao.png` (layout, gráficos, cores, tabela com linha mais recente destacada); valores conferem com 05 §4.12 (não com a imagem onde há D-xx); troca de período recarrega só o card.

## E13 — Planejamento
- **Entregáveis:** API `planned-activities`, `planning/*`, `routine-activities` com `PlanningService`; `PlanningPage` com `Calendar`, `ActivityChip`, Próximas atividades, Resumo da semana, abas e "Planejar semana".
- **Consultar:** `04-telas.md` §9; `06-api.md` §9; RN-43 a RN-49; D-08, D-09, D-31, D-59.
- **Pronto quando:** comparar com `projeto/telas/08-planejamento.png` (grade seg–dom, dias de outro mês esmaecidos, hoje destacado, legenda de 4 cores); navegação entre meses; Resumo da semana 13–19 = 4 treinos (A/B), 2 cardio, 7 dieta, 1 descanso.

## E14 — Perfil
- **Entregáveis:** API `profile`, `profile/password`, `profile/settings`, `goals`; `ProfilePage` com `ProfileHeroCard`, abas, `InfoRow` com edição inline, `GoalItem`, `MeasureTile`, `BmiScale`, modais de metas e medidas.
- **Consultar:** `04-telas.md` §10; `06-api.md` §10, §11; RN-15 a RN-28, RN-41, RN-42; D-06, D-10, D-26, D-28.
- **Pronto quando:** comparar com `projeto/telas/09-perfil.png`; peso/IMC iguais aos da Evolução (RN-28); "Atualizar medidas" reflete em Perfil e Evolução; meta principal não pode ser excluída.

## E15 — Início (Dashboard)
- **Entregáveis:** API `GET /dashboard` com `DashboardService`; `DashboardPage` com 4 StatCards, treino de hoje, Atividade semanal, Resumo da semana, Destaques.
- **Consultar:** `04-telas.md` §3; `06-api.md` §3; M11–M21; D-12 a D-15, D-34, D-45 a D-47.
- **Pronto quando:** comparar com `projeto/telas/02-inicio.png` (layout e estilos); números conferem com 05 §4.12; "Iniciar treino" do card abre a sessão do treino do dia.

## E16 — Busca global e acabamento
- **Entregáveis:** `GET /search` e dropdown de resultados na Topbar (D-24); estados vazio/carregando/erro de todas as telas (D-25); revisão responsiva (03 §7.1).
- **Consultar:** `06-api.md` §13; `04-telas.md` (estados de cada tela).
- **Pronto quando:** passada final comparando cada rota com sua imagem em `projeto/telas/01` a `09`; `npm run build`, `npm run lint` e `vendor/bin/pint --test` sem erro; `migrate:fresh --seed` seguido de navegação completa sem erro no console.
