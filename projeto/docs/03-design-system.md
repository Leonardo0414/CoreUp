# 03 — Design System CoreUp

> Fonte de verdade visual: imagens em `projeto/telas/` (9 PNGs, 1600x900). Valores hex são **aproximados**, extraídos visualmente. Pontos em aberto estão em `09-duvidas-e-inconsistencias.md`.

## 1. Princípios visuais

- Interface clara, "clean", com fundo branco-azulado e cards brancos flutuando sobre ondas azuis decorativas.
- Uma única cor de marca (azul vivo) usada em ações, item ativo, gráficos e ícones de destaque.
- Verde é reservado para tendências positivas, alimentação e confirmação; vermelho/rosa apenas na faixa "Obesidade" do IMC.
- Cantos bem arredondados, sombras suaves e difusas, muito espaço em branco.
- Ícones outline finos dentro de "quadrados" (icon tiles) com fundo azul muito claro.

## 2. Design tokens

### 2.1 Cores — marca e ações

| Token | Hex aprox. | Uso |
|---|---|---|
| `--color-primary-50` | `#EEF5FF` | Fundo de icon tile, pills de tag, chip "Treino" |
| `--color-primary-100` | `#DCEBFF` | Fundo do item ativo da sidebar, tab ativa, linha selecionada da tabela |
| `--color-primary-200` | `#BFDBFE` | Borda da tab ativa (SegmentedTabs), músculo secundário (MuscleMap), legenda "Músculos secundários" |
| `--color-primary-300` | `#93C5FD` | Gradiente claro de barras, ondas decorativas |
| `--color-primary-400` | `#4FA3FF` | Fim do gradiente de progresso (ProgressBar, ProgressRing) |
| `--color-primary-500` | `#1F7BFF` | Cor principal: borda de card selecionado (WorkoutCard, D-79), links ("Entrar"), ícones ativos, barras de gráfico, donut, "CoreUp." no título |
| `--color-primary-600` | `#0B63F6` | Fim do gradiente de botão, músculo principal, texto de pills |
| `--color-primary-700` | `#0A4FD1` | Hover de botão primário, texto de pill escuro ("Peitoral • Tríceps • Ombro") |
| `--gradient-primary` | `linear-gradient(90deg, primary-500 0%, primary-600 100%)` (D-76) | Botões primários ("Cadastrar", "Iniciar treino", "Registrar refeição", "Planejar semana") |
| `--gradient-bar` | `linear-gradient(180deg, #1F7BFF 0%, #5AA8FF 100%)` | Barras dos gráficos de coluna |
| `--gradient-area` | `linear-gradient(180deg, rgba(31,123,255,.25) 0%, rgba(31,123,255,0) 100%)` | Área sob a linha "Evolução do peso" |
| `--gradient-progress` | `linear-gradient(90deg, #0B63F6 0%, #4FA3FF 100%)` | Preenchimento de ProgressBar e ProgressRing |

### 2.2 Cores — neutras (fundos, textos, bordas)

| Token | Hex aprox. | Uso |
|---|---|---|
| `--color-bg-app` | `#F5F8FD` | Fundo geral da página |
| `--color-bg-sidebar` | `#F8FAFE` | Fundo da sidebar (levemente separado do conteúdo) |
| `--color-surface` | `#FFFFFF` | Cards, topbar, inputs |
| `--color-surface-muted` | `#F3F6FB` | Fundo de input da busca, células de cabeçalho da tabela, faixas internas |
| `--color-border` | `#E4EAF3` | Bordas de card, inputs, divisórias |
| `--color-border-strong` | `#CBD5E1` | Borda de input em foco neutro, separadores verticais |
| `--color-text-strong` | `#0B1220` | Títulos de página, valores de StatCard |
| `--color-text` | `#1E293B` | Corpo, títulos de card, itens de lista |
| `--color-text-muted` | `#64748B` | Subtítulos, legendas, placeholders, eixos de gráfico |
| `--color-text-disabled` | `#A0AEC0` | Dias de outro mês no calendário ("30", "31", "1", "2"), barras vazias |
| `--color-track` | `#E6ECF4` | Trilho de ProgressBar/ProgressRing, barras com 0% ("Sex", "Sáb") |

### 2.3 Cores — semânticas e categorias

| Token | Hex aprox. | Uso |
|---|---|---|
| `--color-success-50` | `#E9F8EE` | Fundo de TrendBadge positivo, chip "Dieta", "Meta principal" |
| `--color-success-500` | `#22A55A` | Seta/texto de TrendBadge ("↑ +6% vs. semana anterior"), ícone maçã, "Na meta" |
| `--color-success-600` | `#178A47` | Texto de badge verde em fundo claro |
| `--color-warning-50` | `#FFF6DB` | Fundo da pill "Usuária CoreUp Premium" |
| `--color-warning-500` | `#F5B400` | Coroa premium, faixa "Sobrepeso" |
| `--color-danger-50` | `#FDE8EA` | Fundo da faixa "Obesidade" |
| `--color-danger-400` | `#F47C86` | Barra superior da faixa "Obesidade" |
| `--color-cardio-50` | `#F1ECFF` | Chip "Cardio" (fundo), icon tile "Cardio" e "Gorduras" |
| `--color-cardio-500` | `#7C5CFA` | Ícone/texto "Cardio", gota de "Gorduras" |
| `--color-carb-50` | `#FFF1E2` | Icon tile de "Carboidratos" |
| `--color-carb-500` | `#F59A23` | Ícone de "Carboidratos" (espiga) |
| `--color-rest-50` | `#F1F3F7` | Chip "Descanso" |
| `--color-rest-500` | `#475569` | Ícone "zzZ" e texto "Descanso" |
| `--color-danger-600` | `#DC2F3C` | Borda e texto de erro de campo (FormField, Input, Select); sem imagem |
| `--color-notification` | `#1F7BFF` | Ponto de notificação no sino |

### 2.4 Faixas do IMC (componente BmiScale)

| Faixa | Texto | Barra superior | Fundo |
|---|---|---|---|
| Abaixo do peso | `< 18,5` | `#7DB5FF` | `#EAF3FF` |
| Peso normal | `18,5 – 24,9` | `#5CCB7E` | `#E7F7EC` |
| Sobrepeso | `25,0 – 29,9` | `#F8C744` | `#FFF6DA` |
| Obesidade | `≥ 30,0` | `#F47C86` | `#FDE8EA` |

Marcador: triângulo verde `#22A55A` apontando para baixo, posicionado proporcionalmente ao valor do IMC.

### 2.5 Modo escuro

Nenhuma imagem mostra modo escuro. O sistema é **somente claro** na primeira versão (registrado como D-29 em `09`).

## 3. Tipografia

Tokens de tamanho no `@theme` (Tailwind `text-*`, com altura de linha): `text-display` 52/62, `text-auth-title` 44/52, `text-logo` 42/48 (palavra "CoreUp" do logo no Cadastro/Login), `text-lead` 22/32 (parágrafo do hero de auth, largura máxima `max-w-hero` = `--container-hero` 540px), `text-h1` 36/44, `text-subtitle` 18/26, `text-name` 32/40, `text-highlight` 26/32, `text-stat` 28/34, `text-item` 16/22, `text-button-lg` 22/24, `text-body` 15/22, `text-caption` 13/18. Os demais níveis usam a escala padrão (`text-sm` 14/20, `text-lg` 18, `text-xl` 20/28, `text-3xl` 30/36). Gradientes são feitos com utilitários `bg-linear-to-r from-primary-500 to-primary-600` (botão) e `from-primary-600 to-primary-400` (progresso); foco com `ring-3 ring-primary-500/25`.

- **Família sugerida:** `Plus Jakarta Sans` (Google Fonts), geométrica sans com "a" de dois andares e títulos encorpados, a mais próxima do visual. Alternativa: `Manrope`. Fallback: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Números usam `font-variant-numeric: tabular-nums` em tabelas e StatCards.
- Formatação numérica pt-BR: separador de milhar `.` ("2.150 kcal"), decimal `,` ("68,4 kg").

| Nível | Exemplo na tela | Tamanho / altura de linha | Peso |
|---|---|---|---|
| Display (auth) | "Comece agora sua jornada com o CoreUp." | 52px / 62px (`text-display`, D-82) | 800 |
| Título do card de auth | "Crie sua conta" | 44px / 52px (`text-auth-title`, D-82) | 800 |
| Título de página (H1) | "Meus Treinos", "Olá, Tainara! 👋" | 36px / 44px | 800 |
| Subtítulo de página | "Gerencie seus treinos, visualize..." | 18px / 26px | 400, `--color-text-muted` |
| Nome em destaque | "Tainara Klaus" (card Perfil) | 32px / 40px | 800 |
| Título de destaque em card | "Treino A — Peito, Ombro e Tríceps", "Peito, Ombro e Tríceps" | 26px / 32px | 700 |
| Título de card (H2) | "Seu treino de hoje", "Atividade semanal" | 20px / 28px | 700 |
| Valor de StatCard | "2.150 kcal", "68,4 kg", "18 dias" | 28px / 34px | 700 |
| Valor grande em ring | "80%", "2.150" | 30px / 36px | 800 |
| Título de item de lista | "Supino reto", "Café da manhã" | 16px / 22px | 700 |
| Label de StatCard | "Treinos na semana" | 14px / 20px | 500 |
| Label de campo de formulário | "Nome completo", "Senha" | 16px / 22px (`text-item`) | 600 (D-77) |
| Corpo | Descrições, dicas de execução | 15px / 22px | 400 |
| Legenda / meta | "4 séries • 8 – 12 repetições • 90 s de descanso", eixos | 13px / 18px | 400, muted |
| Badge / pill | "+6% vs. semana anterior", "Hoje" | 13px / 18px | 500–600 |
| Item de menu (sidebar) | "Início", "Treinos" | 18px / 24px | 500 (600 quando ativo) |
| Botão | "Iniciar treino", "Cadastrar" | 22px / 24px (lg, `text-button-lg`, D-78), 15px / 22px (md), 14px (sm) | 600 |

## 4. Espaçamento

Escala base 4px:

| Token | Valor | Uso típico |
|---|---|---|
| `--space-1` | 4px | Gap entre ícone e texto em badges |
| `--space-2` | 8px | Gap entre label e input, entre linhas de meta |
| `--space-3` | 12px | Padding de pills, gap entre itens de lista |
| `--space-4` | 16px | Gutter mobile, padding interno de list items |
| `--space-5` | 20px | Gap entre cards |
| `--space-6` | 24px | Padding de card |
| `--space-8` | 32px | Padding do conteúdo principal, card de formulário |
| `--space-10` | 40px | Separação entre header da página e conteúdo |
| `--space-12` | 48px | Padding do card de Cadastro |

## 5. Raios

| Token | Valor | Uso |
|---|---|---|
| `--radius-sm` | 8px | Chips do calendário, botões de ícone pequenos (lápis de editar) |
| `--radius-md` | 12px | Inputs, botões, icon tiles, list items, item ativo da sidebar |
| `--radius-lg` | 16px | Cards padrão, StatCards |
| `--radius-xl` | 24px | Card de Cadastro, card de perfil |
| `--radius-full` | 9999px | Pills, badges, avatar, Dropdown de período, seletor de versão |

## 6. Sombras

| Token | Valor | Uso |
|---|---|---|
| `--shadow-xs` | `0 1px 2px rgba(15, 40, 90, .05)` | Inputs, list items |
| `--shadow-card` | `0 4px 20px rgba(15, 60, 140, .06)` | Cards |
| `--shadow-raised` | `0 10px 30px rgba(15, 60, 140, .10)` | Card de Cadastro, dropdown aberto, seletor "Versão Masculina/Feminina" |
| `--shadow-button` | `0 6px 16px rgba(11, 99, 246, .30)` | Botão primário gradiente |
| `--ring-focus` | `0 0 0 3px rgba(31, 123, 255, .25)` | Foco visível em qualquer controle |

## 7. Layout e larguras

| Elemento | Medida |
|---|---|
| Sidebar | 240px fixa (na imagem de Evolução aparece ~228px; padronizar 240px) |
| Topbar | 72px de altura, fundo branco, sem borda inferior visível |
| Busca na topbar | ~620px, altura 44px |
| Área de conteúdo | `calc(100% - 240px)`, padding 32px horizontal, 24px vertical |
| Grid de conteúdo | 12 colunas, gap 20px |
| Linha de StatCards | 3, 4 ou 5 cards iguais (Alimentação 3, Início 4, Evolução 5) |
| Página de auth | 2 colunas: hero à esquerda (~50%), card de ~670px à direita |

### 7.1 Responsividade (proposta, sem imagem)

As imagens são apenas desktop. Proposta:

| Breakpoint | Comportamento |
|---|---|
| ≥ 1280px | Layout das imagens |
| 1024–1279px | StatCards em 2 colunas; cards de 2 colunas viram empilhados quando necessário |
| 768–1023px | Sidebar recolhida (somente ícones, 72px) |
| < 768px | Sidebar vira drawer acionado por botão na topbar; gutter 16px; tudo em 1 coluna; sem scroll horizontal (tabelas rolam dentro do próprio card) |

### 7.2 Fundo decorativo

- Ondas azuis em gradiente (`#DCEBFF` → `#93C5FD` com transparência) no **canto superior direito** do conteúdo (atrás do header da página) e no **canto inferior esquerdo da sidebar**.
- No Cadastro: ondas suaves no canto inferior esquerdo e superior direito, atrás do card.
- Implementar como SVG absoluto, `pointer-events: none`, `z-index` abaixo dos cards. Não interfere no conteúdo.

## 8. Iconografia

- Estilo **outline**, traço 1.75px (entre 1.5 e 2px), cantos arredondados.
- Biblioteca sugerida: **lucide-react** (bate em estilo e traço).
- Tamanhos: 20px em listas e labels, 24px em sidebar e icon tiles, 16px em badges.
- Ícones dentro de icon tile: quadrado 48–56px, `--radius-md`, fundo `--color-primary-50`, ícone `--color-primary-500`.

| Contexto | Ícone lucide sugerido |
|---|---|
| Início | `House` |
| Treinos / Treino | `Dumbbell` girado 45° para ficar horizontal como na imagem (`components/ui/WorkoutIcon`, D-80) |
| Alimentação | `Utensils` |
| Evolução | `ChartNoAxesColumn` / `BarChart3` |
| Planejamento | `Calendar` |
| Perfil | `User` |
| Sair | `LogOut` |
| Busca | `Search` |
| Notificação | `Bell` |
| Kcal | `Flame` |
| Tendência | `TrendingUp` |
| Duração | `Clock` |
| Nível | `ChartNoAxesColumnIncreasing` |
| Séries / exercícios | `Layers` |
| Repetições | `Repeat` / `RefreshCw` |
| Dicas | `Crosshair` (Supino), `Lightbulb` (Agachamento) |
| Check de dica | `Check` |
| Cardio | `PersonStanding` / `Footprints` (desenho: pessoa correndo) |
| Dieta / alimentação equilibrada | `Apple` |
| Descanso | ícone "zzZ" — lucide não tem idêntico; usar texto estilizado ou `Moon` (ver D-30) |
| Objetivo / meta | `Target` |
| Destaques | `Star` |
| Editar | `Pencil` |
| Visibilidade de senha | `Eye` / `EyeOff` |
| Gênero | `Mars` / `Venus` |
| Premium | `Crown` |
| Localização | `MapPin` |
| Segurança | `ShieldCheck` |
| Preferências | `SlidersVertical` |
| Proteínas | `BicepsFlexed` |
| Carboidratos | `Wheat` |
| Gorduras | `Droplet` |
| Medidas (peso/altura/IMC) | `Scale`, `Ruler`, `Calculator` |
| Navegação | `ChevronLeft`, `ChevronRight`, `ChevronDown`, `ArrowLeft`, `ArrowRight` |
| Adicionar | `Plus`, `CalendarPlus` |

## 9. Inventário de componentes

Legenda de telas: CAD Cadastro, LOG Login (sem imagem), INI Início, TRE Meus Treinos, EXM Exercício masculino, EXF Exercício feminino, ALI Alimentação, EVO Evolução, PLA Planejamento, PER Perfil.

### 9.1 Estrutura

| Componente | Descrição | Variantes | Estados | Telas |
|---|---|---|---|---|
| `AuthLayout` | 2 colunas: hero com logo, título, benefícios, ilustração; card do formulário | `register`, `login` | — | CAD, LOG |
| `AppLayout` | Sidebar + Topbar + área de conteúdo com ondas decorativas | — | sidebar recolhida (mobile) | todas exceto CAD/LOG |
| `Sidebar` | Logo "CoreUp", lista de `SidebarItem`, divisor e "Sair" no rodapé | expandida, recolhida, drawer | — | app |
| `SidebarItem` | Ícone + label, link de rota | normal, ativo | hover (fundo `--color-surface-muted`), ativo (fundo `--color-primary-100`, texto/ícone `--color-primary-500`, peso 600), focus (ring) | app |
| `Topbar` | `SearchInput` à esquerda, `NotificationBell` + divisor + `UserMenu` à direita | — | — | app |
| `SearchInput` | Input com ícone de lupa, placeholder "Buscar treinos, alimentos, planos..." | — | vazio, digitando, focus, com resultados (sem imagem, D-24) | app |
| `NotificationBell` | Sino com ponto azul de não lidas | com/sem não lidas | hover, aberto (sem imagem, D-24) | app |
| `UserMenu` | Avatar 48px + nome + chevron | — | fechado, aberto (sem imagem) | app |
| `PageHeader` | Ícone opcional + H1 + subtítulo + ação à direita | sem ícone (INI, TRE, PER), com ícone à esquerda (EVO, PLA, EXF), com emoji/ícone à direita (ALI 🍏, INI 👋), com link "voltar" (EXM, EXF), com ação (ALI "Registrar refeição", PLA "Planejar semana", EXM/EXF seletor de versão) | — | todas do app |
| `BackLink` | Seta + texto | `pill` com borda ("Voltar aos exercícios"), `plain` ("Exercícios") | hover, focus | EXM, EXF |

### 9.2 Cards e dados

| Componente | Descrição | Variantes | Estados | Telas |
|---|---|---|---|---|
| `Card` | Superfície branca, `--radius-lg`, `--shadow-card`, padding 24px | padrão, `selected` (borda `--color-primary-500`, fundo `--color-primary-50`, como "Treino A" em 03-treinos, D-79), `muted` (fundo azul claro, ex. "Versão Feminina" info), `raised` (`--radius-xl`, `--shadow-raised`: card do Cadastro, padding 48px) | hover em cards clicáveis | todas |
| `CardHeader` | Ícone azul + título (H2) + subtítulo opcional + ação à direita (Badge, Dropdown, Button) | — | — | todas |
| `IconTile` | Quadrado com ícone centralizado | `primary`, `success`, `cardio`, `carb`, `rest`; tamanhos 40/48/56 | — | todas |
| `StatCard` | IconTile + label + valor + rodapé (ProgressBar com legenda ou TrendBadge) | `withProgress`, `withTrend`, `plain` | — | INI, ALI, EVO |
| `TrendBadge` | Pill com seta e texto | `up-positive` (verde, ↑), `down-positive` (verde, ↓ — perda é positiva), `neutral` ("— (avaliação inicial)", cinza), `check` ("✓ Na meta") | — | INI, ALI, EVO |
| `Badge` / `Pill` | Rótulo curto arredondado | `primary` ("Hoje", "450 kcal", "Principal"), `neutral` ("7 exercícios", "Em 2 dias", "Total: 2.150 kcal"), `success` ("Meta principal"), `warning` ("Usuária CoreUp Premium"), `tag-group` ("Peitoral • Tríceps • Ombro"); tamanhos `sm` (28px de altura, texto 13px, ícone 16px) e `md` (40px de altura, texto 16px, ícone 20px: pill "Usuária CoreUp Premium") | — | várias |
| `ProgressBar` | Trilho + preenchimento gradiente; legenda à direita opcional | `sm` (6px), `md` (10px) | — | INI, ALI |
| `ProgressRing` / `Donut` | Anel com valor central e legenda | `progress` (1 valor), `total` ("2.150 kcal total do dia") | — | INI, ALI, PLA |
| `MacroRow` | IconTile colorido + nome + "135 g (25%)" + ProgressBar | `protein`, `carb`, `fat` | — | ALI |
| `ChartCard` | Card com título, Dropdown de período e gráfico | `bar` (INI, EVO frequência), `line-area` (EVO peso), `combo` barra + linha com 2 eixos (EVO desempenho) | carregando, vazio (sem imagem, D-25) | INI, EVO |
| `PeriodDropdown` | Pill com texto e chevron: "Esta semana", "Últimos 3 meses", "Últimas 4 semanas", "13 – 19 de jan" | — | fechado, aberto, hover, focus | INI, EVO, PLA |
| `Table` | Cabeçalho com fundo `--color-surface-muted`, colunas ordenáveis (ícone ↕) | — | linha hover, linha destacada (mais recente, fundo `--color-primary-50`) | EVO |
| `SummaryList` | Lista de linhas ícone + texto com número em negrito | — | — | INI, PLA |
| `HighlightItem` | IconTile + título + descrição + TrendBadge à direita | — | — | INI, EVO ("Resumo do período") |
| `BmiScale` | 4 faixas coloridas + marcador | — | marcador posicionado pelo valor | PER |

### 9.3 Treinos e exercícios

| Componente | Descrição | Variantes | Estados | Telas |
|---|---|---|---|---|
| `WorkoutCard` | IconTile + "Treino A" + grupo muscular + "7 exercícios \| ≈ 50 min" + chevron | normal, selecionado | hover, focus, selecionado | TRE |
| `WorkoutHero` | Pill "Treino A", título, descrição, métricas, imagem à direita | `today` (INI, com Badge "Plano: Hipertrofia" e botão), `detail` (TRE) | — | INI, TRE |
| `MetaInline` | Ícone + texto curto ("≈ 50 min", "Intermediário", "7 exercícios") | com/sem separador | — | INI, TRE |
| `ExerciseListItem` | Miniatura 128x56 + nome + "4 séries • 8 – 12 repetições • 90 s de descanso" + chevron | — | hover, focus | TRE |
| `ExerciseSummary` | Tags de músculos + "Séries sugeridas" + "Repetições sugeridas" | — | — | EXM, EXF |
| `TipList` | Lista de dicas com ícone de check | `check-blue` (EXM), `check-green` (EXF) — padronizar (D-21) | — | EXM, EXF |
| `MuscleMap` | Ilustração frente/costas com músculos coloridos + legenda | `male`, `female`; legenda `left` (EXM) ou `right` com "Músculos em destaque" (EXF) | — | EXM, EXF |
| `MuscleLegendItem` | Quadrado de cor + nome + Badge "Principal"/"Secundário" | `primary`, `secondary` | — | EXM, EXF |
| `VersionSelect` | Pill grande com ícone ♂/♀ + "Versão Masculina/Feminina" + chevron | `male`, `female` | aberto, hover, focus | EXM, EXF |
| `VideoCard` | Thumbnail com botão play + título "Demonstração do exercício" + texto + botão de seta | — | hover, reproduzindo (sem imagem) | EXM |

### 9.4 Alimentação

| Componente | Descrição | Variantes | Estados | Telas |
|---|---|---|---|---|
| `MealItem` | Foto 120x64 + nome ("Café da manhã") + horário ("07:30") + Badge kcal + chevron | — | hover, focus | ALI |

### 9.5 Planejamento

| Componente | Descrição | Variantes | Estados | Telas |
|---|---|---|---|---|
| `SegmentedTabs` | Abas em pílula com ícone | — | ativa (fundo `--color-primary-100`, borda azul, texto azul), inativa, hover, focus | PLA, PER |
| `Calendar` | Mês com navegação ‹ ›, título com dropdown ("Janeiro de 2025 ⌄"), legenda de chips, grade Seg–Dom | — | dia de outro mês (cinza), hoje (borda azul 2px e número azul), hover de célula | PLA |
| `ActivityChip` | Mini pill com ícone + texto | `workout` (azul, "Treino A/B"), `cardio` (roxo), `diet` (verde), `rest` (cinza, "Descanso") | — | PLA |
| `UpcomingItem` | IconTile + título + "Hoje • 15 de jan • ~ 50 min" + Badge à direita | badge `primary` ("Hoje", "Amanhã") ou `neutral` ("Em 2 dias") | — | PLA |

### 9.6 Perfil

| Componente | Descrição | Variantes | Estados | Telas |
|---|---|---|---|---|
| `Avatar` | Foto circular | 40px (topbar), 144px (perfil) com borda branca; badge de coroa premium no canto inferior direito | sem foto (iniciais, sem imagem) | app, PER |
| `ProfileHeroCard` | Avatar + nome + e-mail + pill Premium + botão "Editar perfil" + ilustração à direita | — | — | PER |
| `InfoRow` (editável) | Ícone + label + valor + ação à direita | ação `edit` (lápis), `select` (chevron, "Gênero") | hover, editando (sem imagem, D-26) | PER |
| `GoalItem` | Ícone + texto da meta + Badge à direita ("Meta principal", "Até 30 de abril", "Contínuo") | — | — | PER |
| `MeasureTile` | IconTile + label + valor ("Peso 62,0 kg") | `default`, `highlight` (IMC, fundo azul claro) | — | PER |

### 9.7 Formulários e ações

| Componente | Descrição | Variantes | Estados | Telas |
|---|---|---|---|---|
| `Button` | Botão | `primary` (gradiente, sombra azul, texto branco), `outline` (borda azul, texto azul: "Editar perfil", "Editar metas", "Atualizar medidas"), `ghost` (sem borda: "Sair"), `icon` (quadrado/círculo: ‹ ›, lápis, seta do VideoCard); tamanhos `sm` 36px, `md` 44px, `lg` 60px (medido no "Cadastrar", D-78); com ícone à esquerda (▶, +, calendário) | hover (escurece/realça sombra), active, focus (ring), disabled (opacidade 50%, sem sombra), loading (spinner, sem imagem) | todas |
| `FormField` | Ícone + label acima do controle + mensagem de erro abaixo | — | normal, erro (borda e texto vermelhos, sem imagem) | CAD, LOG |
| `Input` | Campo 48px, `--radius-md`, borda `--color-border`, fundo levemente acinzentado | — | vazio (placeholder), preenchido, focus (borda azul + ring), erro, disabled | CAD, LOG, PER |
| `PasswordInput` | Input com botão de olho à direita | — | senha oculta (`Eye`), visível (`EyeOff`) | CAD, LOG |
| `Select` | Input com chevron à direita | — | fechado, aberto, selecionado | CAD, PER |
| `Link` | Texto azul 600 ("Entrar") | — | hover (sublinhado), focus | CAD |
| `FeatureItem` | IconTile + título + descrição (benefícios na tela de auth) | — | — | CAD, LOG |
| `Divider` | Linha 1px `--color-border` | horizontal, vertical | — | várias |

## 10. Mapa de componentes por tela

```mermaid
flowchart LR
  subgraph Estrutura
    AppLayout --> Sidebar --> SidebarItem
    AppLayout --> Topbar
    Topbar --> SearchInput
    Topbar --> NotificationBell
    Topbar --> UserMenu --> Avatar
    AppLayout --> PageHeader
  end
  INI[Início] --> StatCard & WorkoutHero & ChartCard & ProgressRing & HighlightItem
  TRE[Meus Treinos] --> WorkoutCard & WorkoutHero & ExerciseListItem
  EX[Exercício M/F] --> VersionSelect & ExerciseSummary & TipList & MuscleMap & VideoCard
  ALI[Alimentação] --> StatCard & ProgressRing & MacroRow & MealItem
  EVO[Evolução] --> StatCard & ChartCard & Table & HighlightItem
  PLA[Planejamento] --> SegmentedTabs & Calendar & ActivityChip & UpcomingItem & ProgressRing
  PER[Perfil] --> ProfileHeroCard & SegmentedTabs & InfoRow & GoalItem & MeasureTile & BmiScale
  CAD[Cadastro / Login] --> AuthLayout & FormField & PasswordInput & Select & Button
```
