# 04 — Especificação de Telas

> Fonte: imagens em `projeto/telas/`. Os textos abaixo são **literais** das imagens. Valores numéricos são dados de exemplo da usuária fictícia "Tainara Klaus" e virão da API. Componentes seguem `03-design-system.md`. Inconsistências estão em `09-duvidas-e-inconsistencias.md` (referenciadas como D-xx).

## Elementos comuns do app autenticado (AppLayout)

Presentes em todas as telas exceto Cadastro e Login.

- **Sidebar (240px):** logo "CoreUp"; itens "Início", "Treinos", "Alimentação", "Evolução", "Planejamento", "Perfil"; divisor; "Sair" no rodapé.
- **Topbar (72px):** busca com placeholder "Buscar treinos, alimentos, planos..."; sino com ponto azul; divisor vertical; avatar + "Tainara Klaus" + chevron.
- O item ativo da sidebar corresponde à rota (Treinos fica ativo também no detalhe de exercício).

```mermaid
flowchart TD
  AppLayout --> Sidebar
  Sidebar --> Logo["Logo CoreUp"]
  Sidebar --> Nav["SidebarItem x6"]
  Sidebar --> Logout["SidebarItem Sair"]
  AppLayout --> Topbar
  Topbar --> SearchInput
  Topbar --> NotificationBell
  Topbar --> UserMenu
  AppLayout --> Main["Conteúdo da página"]
```

### Rotas sugeridas (SPA)

| Tela | Rota | Acesso |
|---|---|---|
| Login | `/login` | público |
| Cadastro | `/cadastro` | público |
| Início | `/` | autenticado |
| Meus Treinos | `/treinos` (e `/treinos/:workoutId` para o treino selecionado) | autenticado |
| Detalhe do Exercício | `/exercicios/:exerciseId?versao=feminina\|masculina` | autenticado |
| Alimentação | `/alimentacao` | autenticado |
| Minha Evolução | `/evolucao` | autenticado |
| Planejamento | `/planejamento` (abas: `?aba=calendario\|rotina\|metas`) | autenticado |
| Perfil | `/perfil` (abas: `?aba=dados\|objetivos\|plano\|notificacoes\|seguranca\|preferencias`) | autenticado |

Rotas do frontend em pt-BR (visíveis ao usuário); rotas da API em inglês (ver documento de API).

---

## 1. Login

- **Imagem:** não existe (D-01).
- **Rota:** `/login`
- **Proposta:** derivar do layout do Cadastro (`AuthLayout`), mantendo a coluna esquerda idêntica (logo, título, benefícios, ilustração) e trocando o card.

### Conteúdo proposto (textos a validar — D-01)

- Título do card: "Entre na sua conta"
- Subtítulo: "Informe seus dados para continuar."
- Campo "E-mail" — placeholder "Digite seu e-mail"
- Campo "Senha" — placeholder "Digite sua senha", com olho
- Botão primário: "Entrar"
- Rodapé: "Ainda não tem uma conta? **Cadastre-se**" (link para `/cadastro`)
- Link "Esqueci minha senha": fora do escopo até decisão (D-02).

### Estados

Vazio; enviando (botão com loading, desabilitado); erro de credenciais (mensagem acima do botão: "E-mail ou senha inválidos."); erro de validação por campo.

```mermaid
flowchart TD
  AuthLayout --> Hero
  AuthLayout --> Card["Card de login"]
  Card --> T["Título + subtítulo"]
  Card --> F1["FormField E-mail / Input"]
  Card --> F2["FormField Senha / PasswordInput"]
  Card --> B["Button primary Entrar"]
  Card --> L["Link Cadastre-se"]
```

---

## 2. Cadastro

- **Imagem:** `projeto/telas/01-cadastro.png`
- **Rota:** `/cadastro`
- **Layout:** 2 colunas sobre fundo azul-claro com ondas. Esquerda (~50%): hero. Direita: card branco ~670px, `--radius-xl`, `--shadow-raised`.

### Hierarquia

```mermaid
flowchart TD
  AuthLayout --> Hero
  Hero --> Logo["Logo CoreUp"]
  Hero --> H["Título display"]
  Hero --> P["Parágrafo"]
  Hero --> Feats["FeatureItem x3"]
  Hero --> Ilus["Ilustração toalha + coqueteleira"]
  AuthLayout --> Card
  Card --> CT["Título + subtítulo"]
  Card --> FN["FormField Nome completo"]
  Card --> FE["FormField E-mail"]
  Card --> FS["FormField Senha (PasswordInput)"]
  Card --> FC["FormField Confirmar senha (PasswordInput)"]
  Card --> FO["FormField Objetivo (Select)"]
  Card --> Btn["Button primary lg Cadastrar"]
  Card --> Div["Divider"]
  Card --> Foot["Já tem uma conta? Entrar"]
```

### Textos exatos

**Hero**
- Logo: "CoreUp"
- Título: "Comece agora sua jornada com o **CoreUp.**" ("CoreUp." em azul)
- Parágrafo: "Cadastre-se gratuitamente e tenha um plano de treinos, alimentação e evolução completo em um só lugar."
- Benefícios:
  - "Treinos personalizados" — "Do seu nível ao seu objetivo." (ícone halter)
  - "Plano alimentar inteligente" — "Equilibrado e adaptado à sua rotina." (ícone maçã)
  - "Evolução real" — "Acompanhe seus resultados com clareza." (ícone barras)

**Card**
- Título: "Crie sua conta"
- Subtítulo: "Preencha seus dados abaixo para começar."
- "Nome completo" — placeholder "Digite seu nome completo" (ícone usuário)
- "E-mail" — placeholder "Digite seu e-mail" (ícone envelope)
- "Senha" — placeholder "Crie uma senha" (ícone cadeado, olho à direita)
- "Confirmar senha" — placeholder "Repita sua senha" (ícone cadeado, olho à direita)
- "Objetivo" — placeholder "Selecione seu objetivo" (ícone alvo, chevron). Opções não aparecem na imagem (D-03).
- Botão: "Cadastrar"
- Rodapé: "Já tem uma conta? **Entrar**" (link azul para `/login`)

### Estados

Vazio (imagem); campo em foco; senha visível/oculta; erros de validação por campo (sem imagem: texto vermelho 13px abaixo do campo); enviando; sucesso → redireciona para `/` autenticado. Campos de gênero, nascimento e altura não são pedidos no cadastro (D-04).

---

## 3. Início (Dashboard)

- **Imagem:** `projeto/telas/02-inicio.png`
- **Rota:** `/`
- **Layout:** PageHeader; linha de 4 StatCards; linha com "Seu treino de hoje" (~7/12) + "Atividade semanal" (~5/12); linha com "Resumo da semana" (~7/12) + "Destaques da sua evolução" (~5/12) (as proporções da última linha diferem levemente; usar 6/6 ou 7/5 — padronizar em 7/5).

### Hierarquia

```mermaid
flowchart TD
  Page --> PH["PageHeader: Olá, Tainara! 👋"]
  Page --> Stats["Linha StatCard x4"]
  Stats --> S1["Treinos na semana (ProgressBar)"]
  Stats --> S2["Kcal média diária (TrendBadge)"]
  Stats --> S3["Evolução do mês (TrendBadge)"]
  Stats --> S4["Dias de constância (TrendBadge)"]
  Page --> Today["Card Seu treino de hoje (WorkoutHero today)"]
  Today --> Badge["Badge Plano: Hipertrofia"]
  Today --> Meta["MetaInline x3"]
  Today --> Btn["Button Iniciar treino"]
  Today --> Img["Imagem"]
  Page --> Week["ChartCard bar: Atividade semanal + PeriodDropdown"]
  Page --> Summary["Card Resumo da semana: ProgressRing + SummaryList"]
  Page --> High["Card Destaques da sua evolução: HighlightItem x3"]
```

### Textos e dados

- H1: "Olá, Tainara! 👋"
- Subtítulo: "Vamos continuar sua evolução? Hoje é mais um passo para a sua melhor versão."

**StatCards**
| Label | Valor | Rodapé |
|---|---|---|
| "Treinos na semana" | "4 / 5" | ProgressBar 80% + "80% da meta" |
| "Kcal média diária" | "2.150 kcal" | "↑ +6% vs. semana anterior" |
| "Evolução do mês" | "+2,8%" | "↑ +2,8% no peso corporal" (D-12) |
| "Dias de constância" | "18 dias" | "↑ +4 dias vs. mês anterior" |

**Seu treino de hoje**
- Título do card: "Seu treino de hoje"; badge: "Plano: Hipertrofia"
- "Treino A — Peito, Ombro e Tríceps" (D-14)
- Metas: "≈ 50 min", "Intermediário", "7 exercícios"
- Descrição: "Foco no desenvolvimento de peito, ombros e tríceps, com exercícios compostos e isoladores."
- Botão: "▶ Iniciar treino" (ação sem tela, D-23)

**Atividade semanal** (dropdown "Esta semana")
- Eixo Y: 0%, 20%, 40%, 60%, 80%, 100%
- Barras (aprox.): Seg 80%, Ter 100%, Qua 58%, Qui 80%, Sex 0% (trilho cinza), Sáb 0% (trilho cinza), Dom 68% (D-15)

**Resumo da semana**
- Anel: "80%" / "da meta semanal"
- "**4** treinos realizados"; "**5** treinos planejados"; "**3h 20min** de treino"; "**≈ 15.050 kcal** gastas" (D-13)

**Destaques da sua evolução**
| Título | Descrição | Badge |
|---|---|---|
| "Constância em alta" | "18 dias seguidos cuidando da sua saúde. Continue assim!" | "↑ +4 dias" |
| "Evolução positiva" | "+2,8% no seu desempenho geral este mês." | "↑ +2,8%" |
| "Alimentação equilibrada" | "Média de 2.150 kcal/dia, dentro da sua meta." | "✓ Na meta" |

### Estados

Carregando (skeletons nos cards); sem treino hoje (proposta: card com texto "Hoje é dia de descanso." — D-25); usuário novo sem dados (StatCards com "—"); gráfico sem atividade.

---

## 4. Meus Treinos

- **Imagem:** `projeto/telas/03-treinos.png`
- **Rota:** `/treinos` (treino selecionado em `/treinos/:workoutId`)
- **Layout:** PageHeader; 2 colunas: lista de treinos (~5/12) em card, detalhe do treino (~7/12) em card.

### Hierarquia

```mermaid
flowchart TD
  Page --> PH["PageHeader: Meus Treinos"]
  Page --> List["Card lista"]
  List --> WC["WorkoutCard x4 (A selecionado)"]
  Page --> Detail["Card detalhe"]
  Detail --> Hero["WorkoutHero detail: pill Treino A, título, descrição, métricas, imagem"]
  Detail --> EH["CardHeader Exercícios do treino + Badge 7 exercícios"]
  Detail --> EL["ExerciseListItem x4"]
  Detail --> Btn["Button primary lg Iniciar treino"]
```

### Textos e dados

- H1: "Meus Treinos"
- Subtítulo: "Gerencie seus treinos, visualize os detalhes e inicie sua próxima sessão."

**Lista de treinos**
| Treino | Grupo | Exercícios | Duração | Estado |
|---|---|---|---|---|
| "Treino A" | "Peito, Ombro e Tríceps" | "7 exercícios" | "≈ 50 min" | selecionado |
| "Treino B" | "Costas e Bíceps" | "6 exercícios" | "≈ 45 min" | normal |
| "Treino C" | "Pernas e Glúteos" | "8 exercícios" | "≈ 60 min" | normal |
| "Treino D" | "Core e Mobilidade" | "5 exercícios" | "≈ 30 min" | normal |

**Detalhe**
- Pill: "Treino A"; título: "Peito, Ombro e Tríceps"
- Descrição: "Foco no desenvolvimento de peito, ombros e tríceps, com exercícios compostos e isoladores."
- Métricas: "7 exercícios" | "≈ 50 min"
- Seção: "Exercícios do treino" + badge "7 exercícios"

| Exercício | Séries | Repetições | Descanso |
|---|---|---|---|
| "Supino reto" | "4 séries" | "8 – 12 repetições" | "90 s de descanso" |
| "Supino inclinado" | "4 séries" | "8 – 12 repetições" | "90 s de descanso" |
| "Desenvolvimento militar" | "3 séries" | "8 – 12 repetições" | "60 s de descanso" |
| "Elevação lateral" | "3 séries" | "12 – 15 repetições" | "45 s de descanso" |

Lista mostra 4 de 7 (D-16). Botão: "▶ Iniciar treino".

### Estados

Treino selecionado (borda azul + fundo azul claro); hover em WorkoutCard/ExerciseListItem; sem treinos (proposta: "Você ainda não tem treinos."); clique em exercício → Detalhe do Exercício.

---

## 5. Detalhe do Exercício — versão masculina (Supino Reto)

- **Imagem:** `projeto/telas/04-exercicio-masculino.png`
- **Rota:** `/exercicios/:exerciseId?versao=masculina`
- **Layout:** BackLink + PageHeader com VersionSelect à direita; 2 colunas: esquerda (~5/12) "Resumo do exercício" + "Dicas de execução" com botão; direita (~7/12) MuscleMap + VideoCard.

### Hierarquia

```mermaid
flowchart TD
  Page --> Back["BackLink pill: Voltar aos exercícios"]
  Page --> PH["PageHeader: Supino Reto + VersionSelect Versão Masculina"]
  Page --> Sum["Card Resumo do exercício"]
  Sum --> Tags["Pill Peitoral • Tríceps • Ombro"]
  Sum --> SR["Séries sugeridas / Repetições sugeridas"]
  Page --> Tips["Card Dicas de execução: TipList x5 + Button Iniciar treino"]
  Page --> MM["Card MuscleMap male (frente/costas) + legenda à esquerda"]
  Page --> Video["VideoCard Demonstração do exercício"]
```

### Textos e dados

- Voltar: "← Voltar aos exercícios"
- H1: "Supino Reto"
- Subtítulo: "Exercício para o desenvolvimento da força e da massa do peitoral, com atuação do tríceps e dos ombros como músculos secundários."
- Seletor: "♂ Versão Masculina" (D-05)
- "Resumo do exercício"; tags: "Peitoral • Tríceps • Ombro"
- "Séries sugeridas" — "3 – 4 séries"; "Repetições sugeridas" — "8 – 12 repetições" (D-17)
- "Dicas de execução":
  1. "Mantenha as escápulas (omoplatas) retraídas e apoiadas no banco durante todo o movimento."
  2. "Segure a barra com as mãos um pouco mais afastadas que a largura dos ombros."
  3. "Desça a barra de forma controlada até a altura do meio do peito."
  4. "Empurre a barra de volta ao topo, estendendo os braços sem travar os cotovelos."
  5. "Mantenha o core firme e os pés bem apoiados no chão."
- Botão: "▶ Iniciar treino"
- Legenda do mapa: "Músculo principal (Peitoral)" (azul forte); "Músculos secundários (Tríceps e Ombro)" (azul claro)
- Mapa: frente com peitoral em azul forte e deltoides em azul claro; costas com deltoides posteriores e tríceps em azul claro.
- VideoCard: "Demonstração do exercício" — "Veja a execução correta do Supino Reto, com postura, amplitude e pontos de atenção." + botão de seta.

### Estados

Versão masculina/feminina (troca de ilustração); vídeo parado/reproduzindo (sem imagem, D-27); hover no BackLink.

---

## 6. Detalhe do Exercício — versão feminina (Agachamento)

- **Imagem:** `projeto/telas/05-exercicio-feminino.png`
- **Rota:** `/exercicios/:exerciseId?versao=feminina`
- **Layout:** BackLink + PageHeader com ícone à esquerda e VersionSelect; 2 colunas: esquerda (~5/12) um único card com Resumo, Músculos trabalhados, Dicas e botão; direita (~7/12) MuscleMap com legenda à direita "Músculos em destaque" e card informativo. Não há VideoCard (D-20).

### Hierarquia

```mermaid
flowchart TD
  Page --> Back["BackLink plain: Exercícios"]
  Page --> PH["PageHeader com IconTile: Agachamento + VersionSelect Versão Feminina"]
  Page --> Left["Card único"]
  Left --> Sum["Resumo do exercício: tags + 2 mini cards séries/repetições"]
  Left --> MW["Músculos trabalhados: MuscleLegendItem x2"]
  Left --> Tips["Dicas de execução: TipList x4"]
  Left --> Btn["Button Iniciar treino"]
  Page --> Right["Card MuscleMap female"]
  Right --> Legend["Músculos em destaque: MuscleLegendItem x3 com Badge"]
  Right --> Info["Card muted: Versão Feminina"]
```

### Textos e dados

- Voltar: "← Exercícios" (D-19)
- H1: "Agachamento"
- Subtítulo: "Detalhes do exercício, músculos envolvidos e orientações de execução."
- Seletor: "♀ Versão Feminina"
- "Resumo do exercício"; tags: "Glúteos", "Quadríceps", "Posterior" (separadores "• •" duplicados — D-21)
- "Séries sugeridas" — "3 – 4 séries"; "Repetições sugeridas" — "8 – 12 repetições"
- "Músculos trabalhados":
  - "**Principal:** Glúteos" — "Maior ativação e foco do exercício."
  - "**Secundários:** Quadríceps e Posterior" — "Atuam como suporte no movimento."
- "Dicas de execução":
  1. "Mantenha a coluna neutra e o tronco levemente inclinado à frente."
  2. "Apoie bem os pés no chão, na largura dos ombros."
  3. "Desça controlando o movimento, até os quadris ficarem na altura do joelho (ou um pouco abaixo, se confortável)."
  4. "Suba contraindo os glúteos, sem travar os joelhos."
- Botão: "▶ Iniciar treino"
- "Músculos em destaque": "Glúteos" — badge "Principal"; "Quadríceps" — "Secundário"; "Posterior" — "Secundário"
- Card informativo: "♀ Versão Feminina" — "Visualização anatômica adaptada ao corpo feminino, com ênfase na ativação de glúteos."
- Mapa: frente com quadríceps em azul claro; costas com glúteos em azul forte e posteriores de coxa em azul claro.

### Estados

Iguais à versão masculina.

---

## 7. Alimentação

- **Imagem:** `projeto/telas/06-alimentacao.png`
- **Rota:** `/alimentacao`
- **Layout:** PageHeader com botão à direita; 3 StatCards; 2 colunas: "Resumo da alimentação de hoje" (~7/12) e "Refeições do dia" (~5/12).

### Hierarquia

```mermaid
flowchart TD
  Page --> PH["PageHeader: Alimentação 🍏 + Button Registrar refeição"]
  Page --> Stats["StatCard x3"]
  Page --> Sum["Card Resumo da alimentação de hoje"]
  Sum --> Ring["ProgressRing total"]
  Sum --> Macros["Distribuição de macronutrientes: MacroRow x3"]
  Page --> Meals["Card Refeições do dia + Badge Total"]
  Meals --> MI["MealItem x4"]
```

### Textos e dados

- H1: "Alimentação" (ícone maçã verde)
- Subtítulo: "Acompanhe suas calorias, macronutrientes e refeições do dia."
- Botão: "+ Registrar refeição" (modal sem imagem, D-23)

| StatCard | Valor | Rodapé |
|---|---|---|
| "Consumidas hoje" | "2.150 kcal" | ProgressBar 80% + "80% da meta" |
| "Meta diária" | "2.700 kcal" | — |
| "% da meta" | "80%" | "↑ +4 pp vs. ontem" |

**Resumo da alimentação de hoje**
- Anel: "2.150" / "kcal" / "total do dia"
- "Distribuição de macronutrientes":
  - "Proteínas" — "135 g (25%)"
  - "Carboidratos" — "270 g (50%)"
  - "Gorduras" — "60 g (25%)"
  (D-22 sobre a soma)

**Refeições do dia** — badge "Total: 2.150 kcal"
| Refeição | Horário | Kcal |
|---|---|---|
| "Café da manhã" | "07:30" | "450 kcal" |
| "Almoço" | "12:30" | "750 kcal" |
| "Lanche da tarde" | "16:30" | "300 kcal" |
| "Jantar" | "20:00" | "650 kcal" |

### Estados

Sem refeições hoje (proposta: "Nenhuma refeição registrada hoje." + botão); meta ultrapassada (>100%); clique em refeição → detalhe (sem imagem, D-23).

---

## 8. Minha Evolução

- **Imagem:** `projeto/telas/07-evolucao.png`
- **Rota:** `/evolucao`
- **Layout:** PageHeader com ícone; 5 StatCards; 3 ChartCards iguais (4/12 cada); "Histórico de avaliações" (~8/12) + "Resumo do período" (~4/12).

### Hierarquia

```mermaid
flowchart TD
  Page --> PH["PageHeader com ícone: Minha Evolução"]
  Page --> Stats["StatCard x5 com TrendBadge"]
  Page --> C1["ChartCard line-area: Evolução do peso"]
  Page --> C2["ChartCard bar: Frequência de treinos"]
  Page --> C3["ChartCard combo: Desempenho mensal"]
  Page --> T["Card Histórico de avaliações: Table"]
  Page --> R["Card Resumo do período: HighlightItem x5"]
```

### Textos e dados

- H1: "Minha Evolução"
- Subtítulo: "Acompanhe seus indicadores, desempenho e histórico de avaliações em um só lugar."

| StatCard | Valor | TrendBadge |
|---|---|---|
| "Peso atual" | "68,4 kg" | "↓ −4,6 kg (−6,3%) vs. início" |
| "Cintura" | "72,0 cm" | "↓ −6,0 cm (−7,7%) vs. início" |
| "Braço" | "31,0 cm" | "↑ +1,5 cm (+5,1%) vs. início" |
| "Coxa" | "56,0 cm" | "↓ −4,0 cm (−6,7%) vs. início" |
| "IMC" | "23,6" | "↓ −1,6 pts (−6,3%) vs. início" |

**Evolução do peso** — dropdown "Últimos 3 meses" (D-18)
- Eixo Y: 66 kg a 74 kg; pontos: Out "73,0 kg", Nov "71,8 kg", Dez "70,6 kg", Jan "69,5 kg", Fev "68,4 kg"

**Frequência de treinos** — dropdown "Últimas 4 semanas"
- Eixo 0–5; Sem 1 = 3, Sem 2 = 4, Sem 3 = 4, Sem 4 = 5

**Desempenho mensal** — dropdown "Últimos 3 meses"
- Legenda: "Treinos realizados" (barra), "Volume total (kg)" (linha)
- Eixo esquerdo 0–20; eixo direito "Volume (kg)" 60.000–100.000
- Dez: 12 treinos, volume ≈ 74.000; Jan: 16, ≈ 81.000; Fev: 18, ≈ 87.000 (volumes estimados pela posição)

**Histórico de avaliações** (colunas "Data ↕", "Peso (kg)", "Cintura (cm)", "Braço (cm)", "Coxa (cm)", "IMC ↕", "Variação de peso")
| Data | Peso | Cintura | Braço | Coxa | IMC | Variação |
|---|---|---|---|---|---|---|
| 10 fev 2025 | 68,4 | 72,0 | 31,0 | 56,0 | 23,6 | ↓ −0,8 kg (−1,2%) (D-07) |
| 10 jan 2025 | 69,5 | 73,0 | 30,5 | 56,5 | 24,0 | ↓ −1,1 kg (−1,6%) |
| 10 dez 2024 | 70,6 | 74,0 | 30,0 | 57,5 | 24,4 | ↓ −1,2 kg (−1,7%) |
| 10 nov 2024 | 71,8 | 75,5 | 29,8 | 58,5 | 24,8 | ↓ −1,2 kg (−1,6%) |
| 10 out 2024 | 73,0 | 78,0 | 29,5 | 60,0 | 25,2 | — (avaliação inicial) |

Linha mais recente destacada.

**Resumo do período** — dropdown "Últimos 3 meses"
| Título | Descrição | Valor |
|---|---|---|
| "Variação de peso" | "Do início ao final do período" | "↓ −4,6 kg (−6,3%)" |
| "Redução da cintura" | "Do início ao final do período" | "↓ −6,0 cm (−7,7%)" |
| "Ganho de braço" | "Do início ao final do período" | "↑ +1,5 cm (+5,1%)" |
| "Frequência média" | "Treinos por semana" | "4,0 treinos/sem" (texto verde, sem pill) |
| "Evolução do desempenho" | "Volume total de carga" | "↑ +38,7%" |

### Estados

Sem avaliações (proposta: "Registre sua primeira avaliação."); apenas 1 avaliação (sem variação); ordenação por Data/IMC; troca de período recarrega o card.

---

## 9. Planejamento / Calendário

- **Imagem:** `projeto/telas/08-planejamento.png`
- **Rota:** `/planejamento`
- **Layout:** PageHeader com ícone; SegmentedTabs à esquerda + botão à direita; 2 colunas: Calendar (~8/12) e coluna lateral (~4/12) com "Próximas atividades" e "Resumo da semana".

### Hierarquia

```mermaid
flowchart TD
  Page --> PH["PageHeader com ícone: Planejamento / Calendário"]
  Page --> Tabs["SegmentedTabs: Calendário | Minha rotina | Metas e Objetivos"]
  Page --> Btn["Button primary Planejar semana"]
  Page --> Cal["Card Calendar"]
  Cal --> Nav["‹ Janeiro de 2025 ⌄ ›"]
  Cal --> Leg["Legenda ActivityChip x4"]
  Cal --> Grid["Grade Seg–Dom, 5 semanas, ActivityChip por dia"]
  Page --> Next["Card Próximas atividades: UpcomingItem x4"]
  Page --> Week["Card Resumo da semana + PeriodDropdown: ProgressRing + SummaryList"]
```

### Textos e dados

- H1: "Planejamento / Calendário"
- Subtítulo: "Organize seus treinos, alimentação e metas. Visualize seu mês e mantenha a consistência."
- Abas: "Calendário" (ativa), "Minha rotina", "Metas e Objetivos" (D-23)
- Botão: "Planejar semana"
- Título do mês: "Janeiro de 2025"; legenda: "Treino", "Cardio", "Dieta", "Descanso"
- Cabeçalho: "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"

**Grade (todos os dias de janeiro têm também "Dieta")**
| Semana | Seg | Ter | Qua | Qui | Sex | Sáb | Dom |
|---|---|---|---|---|---|---|---|
| 1 | 30 (dez, cinza, vazio) | 31 (dez, cinza, vazio) | 1 Treino A | 2 Cardio | 3 Treino B | 4 Descanso | 5 Treino A |
| 2 | 6 Treino B | 7 Cardio | 8 Treino A | 9 Descanso | 10 Treino B | 11 Cardio | 12 Descanso |
| 3 | 13 Treino A | 14 Cardio | **15 Treino B (hoje)** | 16 Treino A | 17 Descanso | 18 Cardio | 19 Treino B |
| 4 | 20 Treino A | 21 Descanso | 22 Treino B | 23 Cardio | 24 Treino A | 25 Treino B | 26 Descanso |
| 5 | 27 Cardio | 28 Treino A | 29 Treino B | 30 Cardio | 31 Treino A | 1 (fev, cinza) | 2 (fev, cinza) |

**Próximas atividades**
| Título | Linha 2 | Badge |
|---|---|---|
| "Treino B" | "Hoje • 15 de jan • ~ 50 min" | "Hoje" |
| "Dieta" | "Hoje • Plano diário" | "Hoje" |
| "Cardio" | "Amanhã • 16 de jan • ~ 30 min" | "Amanhã" (D-08) |
| "Descanso" | "Sex • 17 de jan" | "Em 2 dias" |

**Resumo da semana** — dropdown "13 – 19 de jan"
- Anel: "85%" / "da semana planejada" (D-09)
- "**4** treinos (A/B)"; "**2** sessões de cardio"; "**7** dias de dieta"; "**1** dia de descanso" (conferido: bate com a semana 13–19 do calendário)

### Estados

Dia hoje destacado; dias de outro mês esmaecidos; navegação entre meses; dia sem atividades; clique em dia/chip (sem imagem, D-23); abas "Minha rotina" e "Metas e Objetivos" sem imagem.

---

## 10. Perfil

- **Imagem:** `projeto/telas/09-perfil.png`
- **Rota:** `/perfil`
- **Layout:** PageHeader com ilustração de mulher à direita (sobreposta ao fundo); ProfileHeroCard largura total; SegmentedTabs (6 abas) largura total; 2 colunas: "Meus dados" (~6/12) e coluna direita (~6/12) com "Metas principais" e "Minhas medidas".

### Hierarquia

```mermaid
flowchart TD
  Page --> PH["PageHeader: Perfil + ilustração"]
  Page --> Hero["ProfileHeroCard"]
  Hero --> Av["Avatar 144px + coroa"]
  Hero --> Info["Nome, e-mail, Badge premium"]
  Hero --> Edit["Button outline Editar perfil"]
  Page --> Tabs["SegmentedTabs x6"]
  Page --> Data["Card Meus dados: InfoRow x5"]
  Page --> Goals["Card Metas principais + Button outline Editar metas: GoalItem x3"]
  Page --> Meas["Card Minhas medidas + Button outline Atualizar medidas"]
  Meas --> MT["MeasureTile x3"]
  Meas --> BMI["BmiScale"]
```

### Textos e dados

- H1: "Perfil"
- Subtítulo: "Gerencie seus dados, objetivos, plano e preferências na CoreUp."
- Hero: "Tainara Klaus"; "tainara.klaus@coreup.com"; pill "👑 Usuária CoreUp Premium"; botão "Editar perfil"
- Abas: "Meus dados" (ativa), "Objetivos", "Plano atual", "Notificações", "Segurança", "Preferências" (D-10)

**Meus dados** — "Seus dados pessoais e de contato na CoreUp."
| Label | Valor | Ação |
|---|---|---|
| "Nome completo" | "Tainara Klaus" | lápis |
| "E-mail" | "tainara.klaus@coreup.com" | lápis |
| "Data de nascimento" | "14 de março de 1994 (30 anos)" (D-11) | lápis |
| "Gênero" | "Feminino" | chevron (select) |
| "Localização" | "Florianópolis, SC – Brasil" | lápis |

**Metas principais** — "Seus objetivos de curto e longo prazo na CoreUp." — botão "Editar metas"
| Meta | Badge |
|---|---|
| "Ganhar massa muscular" | "☆ Meta principal" |
| "Reduzir 4 kg de gordura" | "Até 30 de abril" (D-28) |
| "Melhorar o condicionamento físico" | "∞ Contínuo" |

**Minhas medidas** — "Acompanhe suas principais medidas e a classificação do seu IMC." — botão "Atualizar medidas"
- "Peso" "62,0 kg"; "Altura" "1,68 m"; "IMC" "22,0" (D-06)
- "Classificação do IMC ⓘ": "Abaixo do peso < 18,5"; "Peso normal 18,5 – 24,9"; "Sobrepeso 25,0 – 29,9"; "Obesidade ≥ 30,0"; marcador sobre "Peso normal".

### Estados

Aba ativa; InfoRow em edição (sem imagem, D-26); usuário não premium (sem coroa e sem pill); sem foto (iniciais); tooltip do ⓘ.
