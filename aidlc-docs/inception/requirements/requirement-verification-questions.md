# Requirement Verification Questions: Flappy Kiro

Li o `vision.md`, o `tech-env.md` e a imagem `img/example-ui.png`. Stack, estrutura de pastas, testes
e restrições já estão definidos no `tech-env.md`, então não perguntei sobre eles. As perguntas abaixo
cobrem o que ainda está em aberto.

Preencha a letra escolhida depois de cada `[Answer]:`. Se nenhuma opção servir, escolha `X` e descreva.

Observação sobre a imagem de referência: o canvas mede 809 x 655 px. A área de jogo tem cerca de
809 x 605 px e a barra inferior com "Score: 2 | High: 2" ocupa cerca de 50 px. A abertura entre as
paredes mede cerca de 250 px, e os pares de paredes ficam espaçados em cerca de 200 px.

---

## Parte 1: Comportamento do jogo (perguntas em aberto do vision.md)

## Question 1
Encostar no topo da tela encerra a partida?

A) Não. Ghosty fica travado no topo e só a parede ou o chão encerram a partida (a regra 5 do vision.md fica como está)

B) Sim. Topo, parede e chão encerram a partida

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 2
Como devem ser as telas de início e de fim de partida?

A) Tela inicial ("Pressione ESPAÇO para começar") e tela de game over com recorde e reinício por ESPAÇO

B) Sem tela inicial: o jogo começa com o primeiro ESPAÇO. Tela de game over com reinício por ESPAÇO

C) Sem telas: ao bater, uma nova partida começa sozinha após uma pequena pausa

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
A dificuldade aumenta com o tempo?

A) Constante: velocidade e abertura não mudam durante a partida (mais simples e mais fácil de testar)

B) A velocidade de rolagem aumenta a cada alguns pontos, até um limite

C) A abertura diminui a cada alguns pontos, até um mínimo

D) Velocidade e abertura mudam, ambas com limite

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 4
O jogo precisa de uma forma de silenciar o som?

A) Não, no MVP

B) Sim, a tecla M liga e desliga o som, e o estado fica salvo no localStorage

C) Sim, a tecla M liga e desliga o som, sem salvar o estado

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 5
Qual o tamanho do canvas?

A) Fixo, como na imagem de referência: área de jogo de 800 x 600 px mais uma barra de placar abaixo (cerca de 800 x 650 px no total)

B) Fixo em 800 x 600 px, com o placar desenhado dentro da área de jogo

C) Adaptado à janela, mantendo a proporção (a lógica do jogo continua em coordenadas fixas e o desenho é escalado)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Parte 2: Detalhes que afetam as regras e a interface

## Question 6
Qual o tamanho da abertura entre as paredes? Todas as aberturas têm o mesmo tamanho (regra 2).

A) Cerca de 250 px, como na imagem de referência (jogo mais fácil)

B) 200 px (meio-termo)

C) 160 px, como no exemplo de `tech-env.md` (jogo mais difícil)

X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 7
Em que idioma devem ficar os textos exibidos no jogo (telas de início e game over, instruções)?

A) Português (Brasil), mantendo o placar "Score | High" como na imagem de referência

B) Inglês em todo o jogo, como na imagem de referência

C) Português (Brasil) em todo o jogo, incluindo o placar ("Pontos | Recorde")

X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 8
O Node.js instalado nesta máquina é a versão **22.23.4**, e o `tech-env.md` pede Node 24 LTS ou mais recente. O código usa só `node:test`, `node:http` e módulos nativos, que existem no Node 22. Como seguir?

A) Seguir com o Node 22 instalado. Vou registrar a divergência e avisar no Build and Test se algum comando se comportar de forma diferente

B) Pausar para você atualizar o Node para 24 LTS antes da Construction

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Parte 3: Extensões do AI-DLC (opt-in)

## Question: Security Extensions
Should security extension rules be enforced for this project?

A) Yes — enforce all SECURITY rules as blocking constraints (recommended for production-grade applications)

B) No — skip all SECURITY rules (suitable for PoCs, prototypes, and experimental projects)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question: Resiliency Extensions
Should the resiliency baseline be applied to this project?

**What this extension is.** Enabling it applies a set of **directional, design-time best practices** for building resilient systems, derived from the **AWS Well-Architected Framework (Reliability Pillar)** and resilience-review guidance. It steers requirements, design, and code toward fault tolerance, high availability, observability, and recoverability, covering 15 practice areas across business goals, change management, observability, high availability, disaster recovery, and continuous improvement.

**What this extension is NOT.** Enabling it does **not** make your workload production-ready, nor does it certify or guarantee any availability, RTO, or RPO target. It is a **starting point** that scaffolds good resiliency decisions early. It is not a substitute for a formal **AWS Well-Architected Review** of the built system.

Treat the output as a well-grounded **first draft of your resiliency posture** to build on and validate, not a finished, production-certified result.

A) Yes — apply the resiliency baseline as directional best practices and design-time guidance (recommended for business-critical workloads, as an informed starting point that you can validate and harden before go-live)

B) No — skip the resiliency baseline (suitable for PoCs, prototypes, and experimental projects where rapid iteration matters more than reliability)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question: Property-Based Testing Extension
Should property-based testing (PBT) rules be enforced for this project?

A) Yes — enforce all PBT rules as blocking constraints (recommended for projects with business logic, data transformations, serialization, or stateful components)

B) Partial — enforce PBT rules only for pure functions and serialization round-trips (suitable for projects with limited algorithmic complexity)

C) No — skip all PBT rules (suitable for simple CRUD applications, UI-only projects, or thin integration layers with no significant business logic)

X) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Nota sobre as extensões

O `tech-env.md` proíbe qualquer pacote npm (inclusive bibliotecas de property-based testing como fast-check). Se você escolher PBT com "Yes" ou "Partial", os testes de propriedade teriam de ser escritos à mão com `node:test`, usando um `rng` injetado e com semente fixa. Para um MVP com regras já cobertas por testes de exemplo, a opção C costuma ser suficiente.
