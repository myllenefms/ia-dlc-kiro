# Intent: Flappy Kiro - Obstáculos móveis e contador de jogadas

**Author:** Myllene    **Date:** 2026-12-10    **Status:** Approved (2026-12-10)

**Type:** Brownfield    **Target release:** 2026-12-11 (avaliação até 2026-12-18)

---

## P - Problem

### Context

O Flappy Kiro é um jogo arcade 2D de navegador, já construído e testado (70 testes automatizados, cobertura de `src/game/` entre 99% e 100%). O jogador controla Ghosty só com a barra de espaço e passa por pares de paredes com abertura fixa de 160 px, espaçados em 260 px. A única variação do cenário é a altura da abertura, sorteada a cada par, e a velocidade de rolagem, que sobe de 140 para 220 px/s em degraus de 10 px/s a cada 5 pontos. O jogo não tem telemetria: o único dado guardado no navegador é o recorde.

### Problem statement

Hoje, jogadores casuais do Flappy Kiro têm que jogar um cenário que quase não muda depois de cerca de 15 pontos, e a partida fica enfadonha. Entre um par de paredes e outro só muda a altura da abertura, e a velocidade sobe pouco (170 px/s aos 15 pontos, contra 140 px/s no início). Esses jogadores precisam de um jeito de continuar sendo desafiados e surpreendidos depois dos 15 pontos, sem perder a simplicidade de jogar só com a barra de espaço.

Segunda parte do problema: quem avalia o jogo não consegue saber quanto ele é jogado. Não há contagem de partidas, e o número atual (5 jogadas por dia) é uma estimativa, não uma medição.

**Correção de 2026-12-11:** a velocidade aos 15 pontos é 170 px/s (140 + 3 degraus de 10 px/s) e não 160 px/s, como constava na versão aprovada. A conclusão não muda: a velocidade sobe pouco, de 140 para 170 px/s até os 15 pontos.

Origem da afirmação: o tédio depois de 15 pontos é uma observação de quem pediu a feature, sem medição. O que o jogador faz nessa hora e o número 15 não foram medidos.

How Might We: como podemos fazer cada passagem de parede, depois dos 15 pontos, exigir uma decisão nova do jogador, mantendo o jogo controlado só pela barra de espaço e com regras previsíveis e testáveis?

North Star: implantar, até 11/12/2026, a movimentação vertical de obstáculos aleatórios a partir de 15 pontos e contadores diários na tela, para (1) dobrar as jogadas por dia, de 5 para 10, e (2) aumentar as partidas por dia que chegam a 20 pontos, ambas avaliadas até 18/12/2026, a fim de tornar o jogo mais desafiador e menos enfadonho depois dos 15 pontos.

### Target users

| User type | What they need | Pain today |
| --- | --- | --- |
| Jogador casual (notebook ou desktop, partidas de 1 a 3 minutos, só teclado) | Ser desafiado e surpreendido depois dos 15 pontos. Sentir que a derrota poderia ter sido evitada e querer jogar de novo | Depois de cerca de 15 pontos o jogo fica enfadonho. Só a altura da abertura varia e a velocidade sobe pouco |
| Myllene, que avalia a feature | Provar que o jogo passou de 5 para 10 jogadas por dia | Não há telemetria. O 5 por dia é estimativa, e o recorde no `localStorage` não guarda contagem de partidas |

Experiência esperada (visão de sucesso): aos 15 pontos, o jogador vê um obstáculo começar a subir e descer. Na primeira vez, não reage a tempo e perde. Ele tenta de novo, fica mais atento e passa por mais dois obstáculos antes de perder. Cada derrota parece ter sido evitável, e isso o leva a começar outra partida. O contador na tela mostra quantas partidas ele já jogou no dia. Benefício principal: o desafio de aprender a ler o movimento, que o faz querer jogar de novo.

### Success metrics

| Metric | Target | Measured how |
| --- | --- | --- |
| Jogadas por dia (baseline 5, estimativa, não medida) | 10 por dia depois de uma semana de teste (até 2026-12-18) | Contador diário na tela, que soma 1 a cada game over. Dias anteriores lidos pelo console (`localStorage`) |
| Partidas por dia que chegam a 20 pontos (baseline TBD, não medida) | TBD (definir depois de uma semana de dados) | Segundo contador diário na tela |
| Testes automatizados e cobertura de `src/game/` (baseline: 70 de 70 testes, 99% a 100%) | 100% dos testes passando e pelo menos 80% de cobertura de linhas | `node --test --experimental-test-coverage` |

Lacuna declarada: nenhum critério mede se a derrota parece evitável, que é a parte mais frágil da visão. A decisão de não medir foi de Myllene.

---

## R - Requirements

### In scope (MVP)

- Alguns pares de paredes, sorteados com o `rng` injetado, têm a abertura subindo e descendo a partir de 15 pontos.
- Contador de jogadas do dia: soma 1 a cada game over e é mostrado na tela.
- Contador de partidas do dia que chegam a 20 pontos, mostrado na tela.
- Os dois contadores ficam salvos no `localStorage` por data (dia local do navegador).
- Testes automatizados para as regras novas.

### Out of scope (explicit)

| Excluded feature | Reason | Target phase |
| --- | --- | --- |
| Outras ideias para quebrar o ritmo: aberturas de tamanhos diferentes, espaçamento irregular entre as paredes, rajadas de velocidade | Decisão de testar só obstáculos móveis agora. Não foram avaliadas | Fase 2, se a feature não resolver |
| Envio dos contadores para um servidor ou painel | Exigiria backend, que está fora do `vision.md` original | Fase 2 |
| Tela com histórico de dias anteriores ou gráfico | Não pedido. A tela mostra só o dia atual | Fase 2 |
| Ajuste de dificuldade pelo jogador | Aumenta o escopo | Fase 2 |
| Medir se a derrota parece evitável | Decisão de não medir | Sem fase prevista |

### Constraints

- **Must use:** JavaScript ES2022 com ES modules, HTML5 Canvas 2D, Node.js só para testes e servidor local, sem dependências npm, sem build. Tudo conforme o `tech-env.md` existente, inclusive as proibições (motores de jogo, frameworks de UI, CDN, `setInterval`, `Math.random()` em `src/game/`, servidor em `0.0.0.0`).
- **Must not change (brownfield):**
  - As 5 regras do `vision.md` e o topo fatal.
  - A abertura de 160 px e o espaçamento de 260 px entre os pares.
  - A curva de velocidade (140 a 220 px/s).
  - As chaves do `localStorage` `flappyKiro.highScore` e `flappyKiro.soundOn`.
  - A estrutura de pastas e as proibições do `tech-env.md`.
  - Os 70 testes atuais, que devem continuar passando.
- **Compliance / security:** nenhuma específica. O jogo não usa dados pessoais. As extensões Security, Resiliency e Property-Based Testing do AI-DLC foram desativadas no ciclo anterior. O novo dado lido do `localStorage` (os contadores) deve ser validado como entrada não confiável, como já é feito com o recorde.
- **Non-functional targets:** cerca de 60 FPS, física pelo tempo decorrido (`dt` limitado a 0,05 s), cobertura de pelo menos 80% de `src/game/`, lógica nova sem `Math.random()` (o sorteio usa `rng` injetado, para os testes continuarem determinísticos).

### Assumptions

- O movimento desloca a abertura inteira para cima e para baixo, mantendo o tamanho de 160 px.
- O movimento depende só do tempo decorrido e do estado do jogo (sem aleatoriedade fora do `rng`), para ser testável.
- "A partir de 15 pontos" significa quando a pontuação da partida chega a 15.
- Uma jogada é uma partida que chega ao game over. Partida abandonada (recarregar a página no meio) não conta.
- O dia do contador é a data local do navegador. A contagem vale por navegador, não por pessoa.
- O baseline de 5 jogadas por dia é uma estimativa e não será tratado como medição.
- O tédio depois dos 15 pontos é uma observação e não foi medido. Se a feature não mexer nas métricas, essa hipótese deve ser revista.

---

## F - Forward plan

### Open questions (pre-declared ambiguities)

- Quantos pares "alguns" se movem? Que parte dos pares, com que velocidade vertical e que amplitude, e o movimento é suave (senoidal) ou linear? Decidir no Functional Design, de modo que a partida continue passável.
- Os pares que já estão na tela quando a pontuação chega a 15 começam a se mover, ou só os pares que nascem depois?
- Onde os dois contadores aparecem na tela? A barra de placar já mostra "Pontos / Recorde" e o estado do som.
- Qual é a meta da métrica "partidas que chegam a 20 pontos por dia"? Definir depois da primeira semana de dados.
- O baseline de 5 jogadas por dia é real? Só a contagem nova vai dizer.
- A data de entrega de 11/12/2026 (um dia depois de criar este documento) é viável? Se não for, qual é a nova data?
- Como a equipe saberá se a derrota parece evitável, já que essa medição ficou de fora?

### Risks

| Risk | Impact | Likelihood | Mitigation |
| --- | --- | --- | --- |
| Prazo: entrega em 11/12/2026, passando por requisitos, design, código e testes | H | H | Escopo mínimo (só as duas partes do MVP). Se não couber, avisar antes e redefinir a data |
| Derrota parecer injusta: movimento difícil de ler, abertura de 160 px e velocidade até 220 px/s | H | M | Definir velocidade e amplitude no Functional Design e testar que uma partida é passável. Sem medição formal, por decisão do autor |
| Métrica "jogadas por dia" pouco ligada ao problema: depende de quantas pessoas jogam, e o baseline não foi medido | M | H | Registrar o baseline como estimativa. Acompanhar também a métrica de partidas que chegam a 20 pontos |
| Métrica de 20 pontos pode cair no começo, porque a fase nova é mais difícil | M | H | Tratar a queda inicial como esperada e reavaliar com uma semana de dados |
| Pendência do jogo atual: o roteiro manual (som audível, aparência, Chrome) ainda não foi executado e o Build and Test não foi aprovado | M | M | Executar o roteiro antes de integrar a feature |
| Contadores só no navegador: limpar os dados do site apaga a contagem, e ela vale por navegador | M | M | Documentar a limitação. Jogar sempre no mesmo navegador durante a semana de teste |

### Roll-out sketch

- **Phase 1 (MVP):** obstáculos móveis a partir de 15 pontos e os dois contadores diários na tela, entregues em 2026-12-11. Semana de teste de 2026-12-11 a 2026-12-18.
- **Phase 2:** outras ideias para quebrar o ritmo, se a métrica não se mexer. Envio dos contadores para um servidor. Histórico de dias na tela.
- **Phase 3+:** não discutido. TBD.

### Stakeholders and approvals

| Role | Name | Approval needed on |
| --- | --- | --- |
| Sponsor | Myllene | Problem and MVP scope |
| Product owner | Myllene | Requirements and stories |
| Tech lead | Myllene | Application and NFR design |
| Security | Myllene | Extension opt-ins, gates |
| QA lead | Myllene | Build and test instructions |


