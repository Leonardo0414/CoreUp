# CLAUDE.md — CoreUp

CoreUp é um app web fitness (SPA): treinos, alimentação, evolução corporal, planejamento e perfil com metas. Projeto acadêmico, tudo em **pt-BR**; nomes de código (tabelas, classes, rotas da API) em **inglês**.

## Fase atual: IMPLEMENTAÇÃO

- Fase de documentação encerrada; E0 concluída em 2026-11-30 (todas as sugestões do `09` aceitas).
- Seguir `projeto/docs/10-plano-de-implementacao.md` uma etapa por vez; ao fim de cada etapa: QA com `11-checklist-qualidade.md`, validação e pausa para o "ok" do responsável.

## Fonte de verdade visual

**A imagem em `projeto/telas/` é a fonte de verdade visual.** Textos, cores, layout e componentes seguem os PNGs (abra-os com a ferramenta Read). Onde a imagem é incoerente, não decida sozinho: registre em `projeto/docs/09-duvidas-e-inconsistencias.md` com sugestão.

Telas: `01-cadastro`, `02-inicio`, `03-treinos`, `04-exercicio-masculino`, `05-exercicio-feminino`, `06-alimentacao`, `07-evolucao`, `08-planejamento`, `09-perfil` (não há imagem de Login — D-01).

## Stack

| Camada | Tecnologia |
|---|---|
| Backend | Laravel 13 (API REST em `/api/v1`), PHP 8.3, Sanctum (cookie SPA), PostgreSQL |
| Frontend | React 19 + Vite + TypeScript, React Router, TanStack Query, axios, Tailwind v4, Recharts, lucide-react |
| Qualidade | Pint (PHP), oxlint + `tsc` (front). **Sem testes unitários.** |

Setup concluído em E1/E2 (Laravel 13 + Sanctum + PostgreSQL em Docker; front em TypeScript). Histórico em `08-arquitetura.md` §2.1 e §3.1 e D-39 a D-43. `backend/CLAUDE.md` (Laravel Boost) traz regras específicas do Laravel: **não alterar**, mas seguir ao trabalhar no backend.

## Mapa dos documentos (`projeto/docs/`)

| Doc | Conteúdo | Ler quando |
|---|---|---|
| `01-visao-geral.md` | Objetivo, personas, escopo dentro/fora | Antes de qualquer tarefa nova; dúvida de escopo |
| `02-fluxos.md` | Fluxos de uso | Implementar uma jornada (cadastro, iniciar treino, registrar refeição) |
| `03-design-system.md` | Tokens, tipografia, componentes | Qualquer trabalho de UI |
| `04-telas.md` | Textos literais, hierarquia e estados de cada tela | Implementar ou revisar uma tela |
| `05-modelo-de-dados.md` | ER, tabelas, métricas M-xx, seeds | Migrations, models, seeders, cálculos |
| `06-api.md` | Endpoints, validações, JSON, tela → endpoint | Controllers, Form Requests, Resources, chamadas do front |
| `07-regras-de-negocio.md` | Regras RN-xx | Validações e lógica |
| `08-arquitetura.md` | Pastas, camadas, decisões técnicas, o que não fazer | Criar arquivos/pastas, escolher onde pôr código |
| `09-duvidas-e-inconsistencias.md` | Pontos em aberto D-xx com sugestão | Antes de decidir algo não documentado |
| `10-plano-de-implementacao.md` | Etapas E0–E16 e critério de pronto | Saber o que fazer a seguir |
| `11-checklist-qualidade.md` | Checklist de code review e fidelidade visual por tela | Revisar cada PR |

## Regras de código (para a fase de implementação)

- Convenções oficiais do Laravel e do React; código simples e legível.
- Backend: Controllers enxutos, Form Requests para validação, API Resources para o JSON, Policies para autorização extra, Services **só** para cálculos (dashboard, evolução, nutrição, planejamento, sessão). **Sem Repository**, sem over-engineering.
- Dados de outro usuário → 404 (buscar sempre pela relação do usuário logado).
- API: números crus com ponto, datas ISO 8601, erros 422 no padrão Laravel. Formatação pt-BR só no front, via `Intl` (`lib/format.ts`).
- Frontend: pastas por feature, um cliente HTTP único (`lib/api.ts`), TanStack Query para dados do servidor, Context só para a sessão.
- Textos de interface literais de `04-telas.md`.
- Diagramas sempre em Mermaid.
- Proibido escrever "etc." ou "a definir" sem registrar o ponto em `09-duvidas-e-inconsistencias.md`.

## Comandos

Backend roda em Docker (PHP 8.4 + PostgreSQL 17, `docker-compose.yml` na raiz; o `composer.lock` exige PHP ≥ 8.4). Na raiz:

```bash
docker compose up -d --build                      # app em http://localhost:8000, Postgres em localhost:5432 (coreup/coreup/secret)
docker compose exec app composer install
docker compose exec app cp .env.example .env      # só na primeira vez
docker compose exec app php artisan key:generate  # só na primeira vez
docker compose exec app php artisan migrate:fresh --seed
docker compose exec app php vendor/bin/pint       # formatar PHP (--test para só checar)
docker compose logs -f app                        # log do servidor
```

No `.env` do backend, `DB_HOST=db` (nome do serviço no compose). Traduções pt-BR em `backend/lang/pt_BR` (geradas com `laravel-lang/common`, dev).

Frontend (em `frontend/`):

```bash
npm install
npm run dev                         # http://localhost:5173
npm run build                       # inclui checagem de tipos após a conversão para TS
npm run lint                        # oxlint
```

Login de demonstração (seed local): `tainara.klaus@coreup.com` / `password`.

## Regra de execução: SEMPRE usar subagentes
- Toda tarefa deve ser dividida e executada por subagentes (ferramenta Task) rodando EM PARALELO sempre que possível.
- O agente principal só planeja, distribui, integra e reporta. Ele não escreve código de feature.
- Divisão obrigatória por fronteira de arquivos, para evitar conflito:
  - Dev Backend → apenas `backend/`
  - Dev Frontend → apenas `frontend/`, e cada subagente fica com uma tela ou um grupo de componentes diferente
  - QA → só lê e revisa, não edita
- Antes de paralelizar backend e frontend, o contrato da API da etapa deve estar fixado em `projeto/docs/06-api.md`.
- Componentes compartilhados (design tokens, layout base, cliente HTTP) são feitos ANTES e por um único subagente. Só depois as telas são paralelizadas.
- Cada subagente devolve: arquivos criados ou alterados, pendências e um comando para validar.
- Depois de cada rodada: o QA revisa em paralelo (um QA por tela) → os devs corrigem → valida que roda → resumo → PARE e aguarde o ok.
