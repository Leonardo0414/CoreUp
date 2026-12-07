# 01 — Visão Geral do CoreUp

## 1. Objetivo do produto

O CoreUp é uma aplicação web (SPA) de acompanhamento fitness que reúne, em um só lugar, **treinos**, **alimentação**, **evolução corporal**, **planejamento semanal/mensal** e **perfil com metas**. O objetivo é que a pessoa usuária saiba o que fazer hoje (treino do dia, dieta do dia), registre o que fez (sessões de treino, refeições, medidas) e visualize o progresso ao longo do tempo.

Stack alvo: API REST em Laravel + PostgreSQL + Sanctum; frontend React + Vite + TypeScript. Situação real do repositório e divergências da stack estão em `09-duvidas-e-inconsistencias.md`.

## 2. Personas

### Persona 1 — Tainara Klaus (usuária das telas)
- 30 anos, Florianópolis/SC, gênero feminino, 1,68 m.
- Objetivo principal: **Ganhar massa muscular**; metas secundárias: reduzir gordura e melhorar condicionamento.
- Treina 4 a 5 vezes por semana com divisão A/B (e C/D disponíveis), faz cardio e segue plano alimentar diário (meta 2.700 kcal).
- Necessidades: ver o treino do dia e iniciá-lo rápido, registrar refeições, acompanhar peso/medidas mensalmente, manter constância.

### Persona 2 — Rafael Souza (iniciante)
- 24 anos, estudante, nunca seguiu planilha de treino.
- Objetivo: **Emagrecer**.
- Necessidades: instruções de execução dos exercícios (dicas, músculos trabalhados, vídeo de demonstração), calendário simples dizendo o que fazer em cada dia e um indicador claro de IMC.

### Persona 3 — Marcos Lima (praticante intermediário, foco em desempenho)
- 35 anos, treina há anos.
- Objetivo: **Melhorar condicionamento físico**.
- Necessidades: histórico de avaliações, volume total de carga por mês e frequência semanal.

## 3. Escopo do MVP (dentro)

| # | Tela | Imagem | Funcionalidades do MVP |
|---|------|--------|------------------------|
| 1 | Cadastro | `01-cadastro.png` | Nome, e-mail, senha, confirmação, objetivo; link "Entrar". |
| 2 | Login | sem imagem (derivar do Cadastro) | E-mail + senha; link "Criar conta"; link "Esqueci minha senha". |
| 3 | Esqueci/Redefinir senha | sem imagem (derivar do Cadastro) | Envio de link por e-mail e formulário de nova senha. |
| 4 | Início (dashboard) | `02-inicio.png` | Saudação, 4 cards de indicadores, treino de hoje, atividade semanal, resumo da semana, destaques. |
| 5 | Treinos | `03-treinos.png` | Lista de treinos (A, B, C, D), detalhe com exercícios, "Iniciar treino". |
| 6 | Detalhe do exercício | `04-exercicio-masculino.png`, `05-exercicio-feminino.png` | Resumo, dicas, mapa muscular, vídeo de demonstração, seletor Versão Feminina/Masculina. |
| 7 | Alimentação | `06-alimentacao.png` | Consumo do dia, meta diária, % da meta, macronutrientes, refeições do dia, "Registrar refeição". |
| 8 | Evolução | `07-evolucao.png` | Cards de medidas, gráficos (peso, frequência, desempenho), histórico de avaliações, resumo do período. |
| 9 | Planejamento | `08-planejamento.png` | Abas Calendário, Minha rotina, Metas e Objetivos; "Planejar semana"; próximas atividades; resumo da semana. |
| 10 | Perfil | `09-perfil.png` | Meus dados, metas principais, minhas medidas e classificação de IMC, editar perfil, editar metas, atualizar medidas. |
| — | Topbar global | todas | Busca global (treinos, alimentos, planos), menu da usuária com "Sair". |

### Decisões de escopo do MVP
- **Sessão de treino simplificada**: "Iniciar treino" cria uma sessão (`workout_sessions`) com hora de início; a pessoa marca exercícios concluídos e clica "Finalizar treino", que grava duração e conclusão. Não há cronômetro de descanso nem registro de carga por série no MVP (ver RN-30 a RN-34).
- **Volume total de carga** (gráfico "Desempenho mensal"): calculado a partir da carga opcional informada por exercício ao finalizar a sessão (RN-35).
- **Catálogo de exercícios e de treinos A–D**: cadastrado por seed (dados iniciais); a pessoa usuária não cria exercícios novos no MVP, mas pode montar/editar seus treinos escolhendo exercícios do catálogo (dúvida registrada no 09).
- **Refeições**: registradas com nome, horário, calorias e macros informados manualmente; não há base de alimentos com busca nutricional automática (a busca global encontra apenas refeições/alimentos já registrados).
- **Abas do Perfil** (Objetivos, Plano atual, Notificações, Segurança, Preferências): no MVP, apenas "Meus dados" e "Objetivos" têm conteúdo; "Segurança" terá apenas troca de senha. As demais exibem estado "Em breve" (dúvida no 09).

## 4. Fora do escopo do MVP

| Item | Motivo |
|------|--------|
| Execução de treino em tempo real com cronômetro de descanso, contador de séries e registro de carga por série | Complexidade de UI e estado; não há imagem da tela de execução. |
| Plano Premium, pagamento, assinatura (badge "Usuária CoreUp Premium") | Sem tela de planos nem gateway; o badge será exibido apenas como campo `is_premium` informativo. |
| Notificações push, e-mail de lembrete e central de notificações (sino da topbar) | Sem tela; o sino aparece sem ação ou com lista vazia. |
| Upload de vídeo / foto de exercício pela pessoa usuária | Vídeos e imagens de demonstração vêm do catálogo (URL). |
| Upload de foto de perfil | Avatar exibido por URL padrão ou iniciais (dúvida no 09). |
| Login social (Google, Apple) | Não aparece nas telas. |
| Integração com wearables, balanças ou apps de terceiros | Não aparece nas telas. |
| Geração automática de treino ou dieta por IA ("Plano alimentar inteligente") | O texto de marketing do cadastro não define algoritmo; plano é cadastrado manualmente/seed. |
| Medição de % de gordura corporal | Não existe campo nas telas (ver 09). |
| Aplicativo mobile nativo | Escopo é SPA web responsiva. |
| Perfil de personal trainer / multiusuário | Não aparece nas telas. |
| Internacionalização | Produto apenas em pt-BR. |
