# 07 — Regras de Negócio

Convenção: cada regra tem identificador `RN-xx`, referenciado em `02-fluxos.md`. Mensagens de erro em pt-BR; códigos HTTP da API entre parênteses.

## Autenticação e cadastro

- **RN-01 — Campos obrigatórios do cadastro**: `name`, `email`, `password`, `password_confirmation` e `goal` são obrigatórios. Falha → 422 com erro por campo.
- **RN-02 — Nome completo**: de 3 a 100 caracteres, deve conter ao menos duas palavras (nome e sobrenome).
- **RN-03 — Formato de e-mail**: e-mail válido (RFC), máximo 255 caracteres, armazenado em minúsculas e sem espaços nas pontas.
- **RN-04 — Unicidade de e-mail**: não pode existir outro usuário com o mesmo e-mail (comparação sem diferenciar maiúsculas). Falha → 422 "Este e-mail já está cadastrado.".
- **RN-05 — Senha mínima**: mínimo 8 caracteres, com ao menos uma letra e um número; máximo 72 caracteres (limite do bcrypt).
- **RN-06 — Confirmação de senha**: `password_confirmation` deve ser idêntica a `password`.
- **RN-07 — Objetivo obrigatório e opções**: o objetivo deve ser um destes valores: `gain_muscle` (Ganhar massa muscular), `lose_weight` (Emagrecer), `improve_conditioning` (Melhorar o condicionamento físico), `maintain_health` (Manter a saúde). O objetivo do cadastro vira a **meta principal** inicial (RN-41).
- **RN-08 — Login automático após cadastro**: após cadastro bem-sucedido a pessoa é autenticada e redirecionada para o Início.
- **RN-09 — Login**: credenciais e-mail + senha. Erro genérico "E-mail ou senha inválidos." (401/422), sem revelar se o e-mail existe.
- **RN-10 — Limite de tentativas**: 5 tentativas de login por minuto por e-mail+IP; excedido → 429 "Muitas tentativas. Tente novamente em instantes.".
- **RN-11 — Sessão autenticada**: autenticação via Laravel Sanctum (cookie de sessão SPA). Todas as rotas exceto cadastro, login, esqueci senha e redefinir senha exigem autenticação; sem sessão → 401 e o frontend redireciona para Login.
- **RN-12 — Logout**: "Sair" invalida a sessão no servidor, limpa o estado no frontend e redireciona para Login.
- **RN-13 — Esqueci senha**: a pessoa informa o e-mail; a resposta é sempre a mesma ("Se o e-mail estiver cadastrado, você receberá um link."), exista ou não a conta. O link de redefinição expira em 60 minutos e só pode ser usado uma vez.
- **RN-14 — Redefinir senha**: nova senha segue RN-05 e RN-06; após redefinir, as demais sessões do usuário são encerradas e a pessoa é enviada ao Login.

## Perfil e dados pessoais

- **RN-15 — Edição de dados**: editáveis: nome (RN-02), e-mail (RN-03, RN-04), data de nascimento, gênero, cidade, estado e país.
- **RN-16 — Data de nascimento**: no passado; idade resultante entre 13 e 100 anos.
- **RN-17 — Idade exibida**: idade = anos completos entre a data de nascimento e a **data de hoje** (RN-50).
- **RN-18 — Gênero**: valores `female` (Feminino), `male` (Masculino), `not_informed` (Prefiro não informar). Define a versão padrão dos exercícios (RN-37).
- **RN-19 — Troca de e-mail**: exige senha atual para confirmar.
- **RN-20 — Troca de senha (aba Segurança)**: exige senha atual; nova senha segue RN-05 e RN-06 e deve ser diferente da atual.

## Medidas e IMC

- **RN-21 — Avaliação (medidas)**: cada atualização de medidas cria um registro novo em `body_measurements` com data, peso (kg), cintura (cm), braço (cm), coxa (cm). Registros anteriores não são sobrescritos (histórico).
- **RN-22 — Faixas válidas**: peso 30,0–300,0 kg; altura 1,00–2,50 m; cintura 40–200 cm; braço 15–70 cm; coxa 25–100 cm. Uma casa decimal. Peso é obrigatório; demais medidas opcionais.
- **RN-23 — Uma avaliação por dia**: se já existir avaliação na mesma data, a nova atualização substitui a daquele dia.
- **RN-24 — Data da avaliação**: não pode ser futura; padrão = hoje.
- **RN-25 — Altura**: armazenada no perfil (não por avaliação); obrigatória para calcular IMC.
- **RN-26 — Cálculo do IMC**: `IMC = peso (kg) / altura (m)²`, arredondado a 1 casa decimal. Calculado pelo backend a partir do peso da avaliação e da altura do perfil; não é digitado.
- **RN-27 — Faixas do IMC**: Abaixo do peso `< 18,5`; Peso normal `18,5 – 24,9`; Sobrepeso `25,0 – 29,9`; Obesidade `≥ 30,0`.
- **RN-28 — Peso atual**: o peso exibido em Perfil, Evolução e Início é sempre o da **avaliação mais recente**. Perfil e Evolução devem mostrar o mesmo valor.
- **RN-29 — Variações**: "vs. início" = valor da avaliação mais recente − valor da primeira avaliação do período selecionado; percentual = diferença / valor inicial × 100, 1 casa decimal. "Variação de peso" no histórico = peso da avaliação − peso da avaliação anterior. Seta para baixo quando negativo e para cima quando positivo; a cor (verde/vermelho) depende de a direção favorecer a meta principal.

## Treinos e sessões

- **RN-30 — Estrutura de treino**: um treino (`workouts`) tem letra/nome (A, B, C, D), grupo muscular, descrição, duração estimada (min) e lista ordenada de exercícios (`workout_exercises`) com séries, repetições mínima/máxima e descanso (s).
- **RN-31 — Contagem de exercícios**: o número de exercícios exibido é sempre calculado (`count` de `workout_exercises`), nunca digitado.
- **RN-32 — Iniciar treino**: cria `workout_sessions` com `started_at` = agora e status `in_progress`. Só pode existir **uma sessão em andamento por usuário**; se já houver, o sistema retoma a existente.
- **RN-33 — Finalizar treino**: grava `finished_at`, duração (min) e status `completed`. Exige ao menos 1 exercício marcado como concluído; caso contrário a pessoa pode apenas cancelar (status `canceled`, não conta nas estatísticas).
- **RN-34 — Sessão abandonada**: sessão `in_progress` há mais de 4 horas é considerada `canceled` automaticamente na próxima consulta.
- **RN-35 — Volume de carga**: volume = Σ (séries × repetições × carga kg) dos exercícios concluídos com carga informada. Carga é opcional.
- **RN-36 — Treino de hoje**: o treino exibido no Início é a atividade do tipo Treino planejada para hoje no calendário; se não houver, o card mostra "Dia de descanso" ou "Nenhum treino planejado".
- **RN-37 — Versão do exercício**: cada exercício tem até duas versões de mídia (feminina e masculina: mapa muscular e vídeo). A versão padrão segue o gênero do perfil (`female` → Feminina; `male` → Masculina; `not_informed` → Feminina). A troca no seletor afeta só a visualização e é lembrada no navegador; não altera o gênero do perfil.
- **RN-38 — Séries sugeridas**: o detalhe do exercício mostra as séries e repetições do treino de origem quando acessado a partir de um treino; acessado pela busca, mostra a faixa padrão do catálogo.

## Alimentação

- **RN-39 — Meta calórica diária**: valor inteiro em kcal entre 1.000 e 6.000, definido pela pessoa usuária em Metas (Planejamento ou Perfil). Padrão no cadastro: 2.000 kcal até ser editado.
- **RN-40 — Registro de refeição**: tipo (`breakfast` Café da manhã, `morning_snack` Lanche da manhã, `lunch` Almoço, `afternoon_snack` Lanche da tarde, `dinner` Jantar, `supper` Ceia), data, horário, calorias (1–5.000 kcal, obrigatório), proteínas, carboidratos e gorduras em gramas (0–1.000, opcionais), descrição opcional. Data não pode ser futura. Pode haver mais de uma refeição do mesmo tipo no dia.
- **RN-40a — Consumido hoje**: soma das calorias das refeições da data de hoje. "% da meta" = consumido / meta × 100, arredondado ao inteiro. "pp vs. ontem" = % de hoje − % de ontem.
- **RN-40b — Distribuição de macros**: percentual de cada macro = (gramas × fator) / Σ(gramas × fator) × 100, com fatores 4 (proteína), 4 (carboidrato), 9 (gordura).
- **RN-40c — "Na meta"**: média diária dentro de ±10% da meta calórica.

## Metas e planejamento

- **RN-41 — Uma meta principal**: cada usuário tem exatamente uma meta marcada como principal; marcar outra desmarca a anterior. Não é possível excluir a meta principal sem eleger outra.
- **RN-42 — Metas**: título (3–100 caracteres), tipo (`gain_muscle`, `lose_weight`, `lose_fat`, `improve_conditioning`, `maintain_health`, `custom`), prazo (data futura) **ou** contínua (sem prazo). Máximo 5 metas ativas.
- **RN-43 — Tipos de atividade do calendário**: `workout` (Treino, referencia um treino A–D), `cardio` (com duração em min), `diet` (Dieta, plano diário), `rest` (Descanso).
- **RN-44 — Uma atividade por tipo por dia**: no máximo uma atividade de cada tipo por data. `rest` não pode coexistir com `workout` nem `cardio` no mesmo dia; `diet` coexiste com qualquer outro.
- **RN-45 — Planejar semana**: aplica um modelo de 7 dias (segunda a domingo) a uma semana escolhida; atividades já existentes nessa semana são substituídas após confirmação. Não é permitido planejar semanas inteiramente no passado.
- **RN-46 — Minha rotina**: modelo semanal padrão do usuário (dia da semana → atividades) usado como sugestão em "Planejar semana".
- **RN-47 — Próximas atividades**: lista as próximas 4 atividades a partir de hoje, ordenadas por data e tipo, com rótulo "Hoje", "Amanhã" ou "Em N dias".
- **RN-48 — Resumo da semana (Planejamento)**: semana de segunda a domingo; conta treinos, sessões de cardio, dias com dieta e dias de descanso **planejados**. "% da semana planejada" = atividades concluídas até hoje / atividades planejadas na semana × 100.
- **RN-49 — Conclusão de atividade**: atividade `workout` é concluída quando há sessão `completed` naquele dia; `diet` quando há ao menos 1 refeição registrada no dia; `cardio` e `rest` marcados manualmente.

## Indicadores do Início

- **RN-50 — Data "hoje"**: "hoje" é a data atual no fuso `America/Sao_Paulo`, calculada pelo servidor. Nenhum dado de tela usa data fixa.
- **RN-51 — Treinos na semana**: sessões `completed` na semana atual / treinos (`workout`) planejados na semana atual.
- **RN-52 — Kcal média diária**: média das calorias consumidas nos dias da semana atual com refeições registradas; comparação percentual com a semana anterior.
- **RN-53 — Evolução do mês**: variação percentual do peso entre a primeira avaliação do mês anterior e a mais recente; seta segue o sinal (RN-29).
- **RN-54 — Dias de constância**: quantidade de dias consecutivos, até hoje (ou ontem, se hoje ainda não houver registro), com ao menos uma sessão concluída ou refeição registrada.
- **RN-55 — Atividade semanal**: por dia (seg–dom), % de atividades planejadas concluídas (RN-49).

## Busca global

- **RN-56 — Busca**: mínimo 2 caracteres; procura em nomes de treinos, exercícios, refeições do usuário e metas; até 5 resultados por categoria; sem diferenciar maiúsculas e acentos.

## Dados e privacidade

- **RN-57 — Isolamento**: cada usuário só lê e altera seus próprios dados; acesso a recurso de outro usuário → 404.
- **RN-58 — Unidades**: formatação pt-BR (vírgula decimal, ponto de milhar, datas dd/mm/aaaa); API trafega números com ponto e datas ISO 8601.
