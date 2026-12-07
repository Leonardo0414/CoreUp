# 11 — Checklist de Qualidade (code review)

> Usar em todo Pull Request das fases de implementação. Há testes automatizados PHPUnit para cenários básicos e de isolamento entre usuários; os demais itens exigem conferência manual; a verificação é por revisão de código e conferência manual contra as imagens de `projeto/telas/`.

## 1. Geral e legibilidade

- [ ] O PR faz uma coisa só e corresponde a uma etapa de `10-plano-de-implementacao.md`.
- [ ] Código simples: sem abstrações sem uso (interfaces, repositories, factories genéricas).
- [ ] Funções e métodos curtos, com nomes que dizem o que fazem.
- [ ] Sem código comentado, `dd()`, `dump()`, `console.log` ou arquivos de rascunho.
- [ ] Sem duplicação: lógica repetida em dois lugares foi extraída (Service no back, hook/componente no front).
- [ ] Comentários só onde a regra não é óbvia, citando a regra (ex.: `// RN-40c`).
- [ ] Nenhum valor das imagens fixado no código (números, nomes de usuário); dados vêm da API ou do seed.

## 2. Nomes

- [ ] Tabelas, colunas, classes, rotas e componentes em inglês; textos de interface em pt-BR.
- [ ] Nomes de tabelas e colunas iguais a `05-modelo-de-dados.md`.
- [ ] Rotas iguais a `06-api.md` (prefixo `/api/v1`, kebab-case, plural).
- [ ] Componentes React com os nomes de `03-design-system.md` e `08-arquitetura.md`.
- [ ] Booleans com prefixo `is_`/`has_` (back) e `is`/`has` (front).

## 3. Laravel

- [ ] Segue as convenções oficiais e o `backend/CLAUDE.md` (Laravel Boost).
- [ ] Validação sempre em **Form Request** (`StoreXRequest`, `UpdateXRequest`), nunca no controller.
- [ ] Mensagens de validação em pt-BR (`lang/pt_BR`).
- [ ] Respostas sempre por **API Resource**; nunca retornar Model cru nem expor colunas internas.
- [ ] Autorização por **Policy** para todo recurso do usuário (RN-57); route model binding com scoping pelo usuário.
- [ ] Sem **N+1**: `with()`/`withCount()`/`loadMissing()` nas listagens; conferir com o log de queries.
- [ ] Agregações (métricas M-xx do 05) feitas no banco ou no Service correspondente, não no Resource.
- [ ] Migrations com tipos e índices do 05, chaves estrangeiras com `constrained()` e `cascadeOnDelete()` quando indicado.
- [ ] Enums PHP para colunas de domínio fechado (gênero, tipo de atividade, status de sessão).
- [ ] Datas de "hoje" via `now()` com `APP_TIMEZONE=America/Sao_Paulo`.
- [ ] Código formatado com `vendor/bin/pint`.
- [ ] `APP_DEBUG=false` em produção (com `true`, erros 4xx/5xx expõem stack trace no JSON).

## 4. React + TypeScript

- [ ] Arquivos `.tsx`/`.ts`, sem `any`; tipos da API em `types/` espelhando os Resources.
- [ ] Componentes funcionais, um por arquivo, organizados por feature (08 §3.2).
- [ ] Chamadas HTTP só pela camada de API (cliente com Sanctum/CSRF), nunca `fetch` solto em componente.
- [ ] Estados de carregamento, vazio e erro implementados conforme `04-telas.md`.
- [ ] Formulários exibem os erros 422 da API ao lado de cada campo.
- [ ] Sem estilos inline repetidos; cores, espaçamentos e raios vêm dos tokens do 03.
- [ ] Lint do projeto sem avisos.

## 5. Formatação pt-BR

- [ ] Números com `Intl.NumberFormat('pt-BR')`: "2.150 kcal", "62,0 kg", "1,68 m".
- [ ] Datas com `Intl.DateTimeFormat('pt-BR')`: "15 de jan", "14 de março de 1994".
- [ ] Porcentagens com sinal e vírgula: "+2,8%", "−1,6%".
- [ ] Durações no formato da imagem: "≈ 50 min", "3h 20min".
- [ ] A API devolve números crus (ponto decimal, ISO 8601); a formatação é só no front.

## 6. Acessibilidade básica

- [ ] Todo `input` tem `label` associado.
- [ ] Botões só com ícone têm `aria-label` (sino, lápis de edição, voltar).
- [ ] Imagens com `alt` descritivo; decorativas com `alt=""`.
- [ ] Navegação por teclado funciona (Tab, Enter, Esc em modais) e o foco é visível.
- [ ] Contraste de texto conforme o 03 (mínimo AA).
- [ ] Gráficos têm texto alternativo ou rótulos com os valores.
- [ ] Item ativo do menu com `aria-current="page"`.

## 7. Fidelidade visual por tela

Comparar lado a lado com a imagem, na largura de 1600 px. Diferenças só quando previstas no 09.

- [ ] **Login** (sem imagem): segue o layout do Cadastro e os textos de `04-telas.md` §1 (D-01).
- [ ] **01-cadastro.png**: campos, textos, botão "Entrar" e ilustração conforme 04 §2.
- [ ] **02-inicio.png**: 4 StatCards, "Seu treino de hoje", "Atividade semanal", "Resumo da semana", "Destaques" (04 §3; D-12 a D-15).
- [ ] **03-treinos.png**: lista de treinos A–D, detalhe com exercícios, séries, repetições e descanso (04 §4; D-16).
- [ ] **04-exercicio-masculino.png**: Supino Reto, seletor de versão, mapa muscular, dicas, vídeo (04 §5; D-05, D-19 a D-21).
- [ ] **05-exercicio-feminino.png**: Agachamento, músculos em destaque, card "Versão Feminina" (04 §6; D-65).
- [ ] **06-alimentacao.png**: StatCards, anel de calorias, macros, refeições do dia (04 §7; D-22).
- [ ] **07-evolucao.png**: 5 StatCards, gráficos de peso, frequência e desempenho, histórico de avaliações (04 §8; D-06, D-07, D-18).
- [ ] **08-planejamento.png**: calendário do mês, próximas atividades, resumo da semana (04 §9; D-08, D-09, D-31).
- [ ] **09-perfil.png**: hero, abas, Meus dados, Metas principais, Minhas medidas com escala de IMC (04 §10; D-10, D-26).
- [ ] Sidebar, Topbar e espaçamentos iguais em todas as telas (240 px; D-32).
