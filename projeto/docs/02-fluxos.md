# 02 — Fluxos do Sistema

Regras citadas estão em `07-regras-de-negocio.md`. Erros de rede/500 em qualquer fluxo exibem toast "Não foi possível concluir. Tente novamente." e mantêm os dados digitados.

## 1. Navegação geral

```mermaid
flowchart LR
    subgraph Publico[Área pública]
        L[Login] <--> C[Cadastro]
        L --> E[Esqueci senha] --> R[Redefinir senha] --> L
    end
    L -->|autenticado| I[Início]
    C -->|cadastro ok| I
    subgraph App[Área autenticada - sidebar + topbar]
        I
        T[Treinos] --> X[Detalhe do exercício]
        X -->|Voltar aos exercícios| T
        A[Alimentação]
        EV[Evolução]
        P[Planejamento]
        PF[Perfil]
        B[Busca global topbar]
    end
    I --- T & A & EV & P & PF
    B --> T & X & A & P
    App -->|Sair| L
```

- **Gatilho**: clique em item da sidebar ou resultado da busca.
- **Regras**: RN-11 (rotas protegidas), RN-56 (busca), RN-57.
- **Erros**: sessão expirada (401) → redireciona ao Login preservando a rota de destino; rota inexistente → página "Página não encontrada" com link para Início.

## 2. Autenticação

### 2.1 Cadastro

```mermaid
sequenceDiagram
    actor U as Usuária
    participant F as SPA
    participant API as API Laravel
    U->>F: Preenche nome, e-mail, senha, confirmação, objetivo
    F->>F: Validação local (RN-01..RN-07)
    F->>API: GET /sanctum/csrf-cookie
    F->>API: POST /api/v1/auth/register
    alt dados válidos
        API->>API: cria users + goal principal (RN-07, RN-41)
        API-->>F: 201 + usuário autenticado (RN-08)
        F-->>U: Redireciona para Início
    else inválido / e-mail em uso
        API-->>F: 422 erros por campo (RN-04)
        F-->>U: Mostra erro abaixo de cada campo
    end
```

- **Gatilho**: botão "Cadastrar".
- **Passos**: preencher → validar → enviar → logar automaticamente → Início.
- **Regras**: RN-01 a RN-08.
- **Erros**: campo vazio; nome sem sobrenome; e-mail inválido ou já cadastrado; senha fraca; confirmação divergente; objetivo não selecionado.

### 2.2 Login

```mermaid
flowchart TD
    A[Tela Login] --> B[Informa e-mail e senha]
    B --> C{Validação local}
    C -->|inválido| B
    C -->|ok| D[POST /api/v1/auth/login]
    D -->|200| E[Início ou rota pretendida]
    D -->|422 credenciais| F[Erro genérico RN-09] --> B
    D -->|429| G[Bloqueio temporário RN-10] --> B
```

- **Gatilho**: "Entrar". **Regras**: RN-09, RN-10, RN-11. **Erros**: credenciais inválidas, excesso de tentativas.

### 2.3 Logout

```mermaid
flowchart LR
    A[Clique em Sair] --> B[POST /api/v1/auth/logout] --> C[Limpa estado local] --> D[Login]
    B -->|401 já expirada| C
```

- **Regras**: RN-12. **Erros**: sessão já expirada é tratada como logout bem-sucedido.

### 2.4 Esqueci / redefinir senha

```mermaid
sequenceDiagram
    actor U as Usuária
    participant F as SPA
    participant API as API
    participant M as E-mail
    U->>F: Informa e-mail em "Esqueci senha"
    F->>API: POST /api/v1/auth/forgot-password
    API-->>F: 200 mensagem neutra (RN-13)
    API--)M: Envia link com token (se o e-mail existir)
    U->>F: Abre link /reset-password?token=...
    U->>F: Nova senha + confirmação
    F->>API: POST /api/v1/auth/reset-password
    alt token válido
        API-->>F: 200 (RN-14)
        F-->>U: Login com aviso de sucesso
    else expirado/usado
        API-->>F: 422
        F-->>U: "Link inválido ou expirado" + opção de reenviar
    end
```

- **Regras**: RN-05, RN-06, RN-13, RN-14. **Erros**: e-mail mal formatado, token expirado (60 min), senha fraca.

## 3. Iniciar treino

```mermaid
flowchart TD
    A[Início: Iniciar treino<br/>ou Treinos: Iniciar treino<br/>ou Exercício: Iniciar treino] --> B{Sessão em andamento? RN-32}
    B -->|sim| C[Retoma sessão existente]
    B -->|não| D[POST /api/v1/workout-sessions]
    D --> C
    C --> E[Lista de exercícios com checkbox e carga opcional]
    E --> F{Ação}
    F -->|Finalizar| G{>= 1 exercício concluído? RN-33}
    G -->|não| H[Aviso: marque ao menos um exercício] --> E
    G -->|sim| I[PATCH finaliza: duração, volume RN-35]
    I --> J[Atualiza Início, Evolução, calendário RN-49]
    F -->|Cancelar| K[Status canceled] --> L[Volta para Treinos]
```

- **Gatilho**: botão "Iniciar treino" (Início, Treinos ou Detalhe do exercício — neste último inicia o treino de origem do exercício).
- **Regras**: RN-30 a RN-36, RN-49.
- **Erros**: treino sem exercícios (botão desabilitado); sessão expirada >4h (RN-34) → nova sessão; carga negativa ou não numérica.

## 4. Trocar versão feminina/masculina no exercício

```mermaid
flowchart LR
    A[Abre Detalhe do exercício] --> B[Versão padrão pelo gênero RN-37]
    B --> C[Seletor Versão Feminina/Masculina]
    C --> D[Troca mapa muscular e vídeo]
    D --> E[Salva preferência no navegador]
```

- **Gatilho**: dropdown "Versão Masculina/Feminina".
- **Regras**: RN-18, RN-37, RN-38.
- **Erros**: versão sem mídia cadastrada → opção desabilitada com dica "Versão indisponível"; falha no vídeo → mostra miniatura e mensagem.

## 5. Registrar refeição

```mermaid
sequenceDiagram
    actor U as Usuária
    participant F as SPA
    participant API as API
    U->>F: Clica "Registrar refeição"
    F-->>U: Modal: tipo, data, horário, kcal, macros
    U->>F: Salvar
    F->>API: POST /api/v1/meals
    alt válido (RN-40)
        API-->>F: 201
        F-->>U: Atualiza consumido, % da meta, macros, lista (RN-40a, RN-40b)
    else inválido
        API-->>F: 422
        F-->>U: Erros no modal
    end
```

- **Gatilho**: botão "Registrar refeição"; edição ao clicar em uma refeição da lista (mesmo modal, PUT; excluir com confirmação).
- **Regras**: RN-39, RN-40, RN-40a, RN-40b, RN-40c, RN-49.
- **Erros**: calorias ausentes ou fora da faixa; data futura; macros negativos.

## 6. Atualizar medidas

```mermaid
flowchart TD
    A[Perfil: Atualizar medidas] --> B[Modal: data, peso, cintura, braço, coxa, altura]
    B --> C{Validação RN-22, RN-24}
    C -->|erro| B
    C -->|ok| D[POST /api/v1/body-measurements]
    D --> E{Já existe avaliação na data? RN-23}
    E -->|sim| F[Substitui avaliação do dia]
    E -->|não| G[Cria nova avaliação]
    F & G --> H[Backend calcula IMC RN-26]
    H --> I[Atualiza Perfil, Evolução e Início RN-28, RN-29, RN-53]
```

- **Gatilho**: "Atualizar medidas" (Perfil).
- **Regras**: RN-21 a RN-29.
- **Erros**: peso ausente; valores fora da faixa; data futura; altura ausente (IMC exibe "—" e pede altura).

## 7. Planejar semana

```mermaid
flowchart TD
    A[Planejamento: Planejar semana] --> B[Escolhe semana seg-dom]
    B --> C{Semana no passado? RN-45}
    C -->|sim| X[Erro: escolha semana atual ou futura] --> B
    C -->|não| D[Pré-preenche com Minha rotina RN-46]
    D --> E[Ajusta atividades por dia]
    E --> F{Conflitos RN-44}
    F -->|sim| G[Destaca dia em conflito] --> E
    F -->|não| H{Semana já tem atividades?}
    H -->|sim| I[Confirma substituição]
    H -->|não| J[POST /api/v1/planning/plan-week]
    I -->|confirma| J
    I -->|cancela| E
    J --> K[Atualiza calendário, próximas atividades, resumo RN-47, RN-48]
```

- **Gatilho**: botão "Planejar semana"; clique num dia do calendário abre edição só daquele dia (mesmas regras).
- **Regras**: RN-43 a RN-48, RN-50.
- **Erros**: Descanso junto com Treino/Cardio; duas atividades do mesmo tipo no dia; treino referenciado inexistente.

## 8. Editar metas

```mermaid
flowchart TD
    A[Perfil: Editar metas<br/>ou Planejamento: Metas e Objetivos] --> B[Lista de metas]
    B --> C{Ação}
    C -->|Adicionar| D{Já há 5 ativas? RN-42}
    D -->|sim| E[Bloqueia com aviso]
    D -->|não| F[Formulário: título, tipo, prazo ou contínua]
    C -->|Editar| F
    C -->|Marcar principal| G[Desmarca a anterior RN-41]
    C -->|Excluir| H{É a principal?}
    H -->|sim| I[Exige escolher outra principal]
    H -->|não| J[Confirma e exclui]
    F --> K[Salvar] --> B
    C -->|Meta calórica| L[Edita kcal diárias RN-39] --> B
```

- **Regras**: RN-39, RN-41, RN-42.
- **Erros**: título curto/longo; prazo no passado; exclusão da única meta.

## 9. Editar dados do perfil

```mermaid
flowchart TD
    A[Perfil: Editar perfil ou lápis do campo] --> B[Campo em modo edição]
    B --> C{Campo é e-mail?}
    C -->|sim| D[Pede senha atual RN-19]
    C -->|não| E[PATCH /api/v1/profile]
    D --> E
    E -->|200| F[Atualiza Perfil e topbar]
    E -->|422| G[Mostra erro no campo] --> B
```

- **Gatilho**: botão "Editar perfil" (todos os campos) ou lápis de um campo.
- **Regras**: RN-02, RN-03, RN-04, RN-15 a RN-20.
- **Erros**: e-mail em uso; senha atual incorreta; data de nascimento futura ou idade fora de 13–100; gênero fora das opções (troca de gênero altera a versão padrão dos exercícios, RN-37).
