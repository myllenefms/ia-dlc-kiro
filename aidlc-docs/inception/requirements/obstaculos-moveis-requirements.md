# Requirements: Obstáculos móveis e contador de jogadas (ciclo 2)

## 1. Intent Analysis

| Item | Valor |
| --- | --- |
| Pedido do usuário | "Quero uma nova feature no projeto. Que alguns obstáculos aleatórios se movimentem para cima e para baixo." Ampliado na sessão de Working Backwards com contadores diários de jogadas |
| Documento de origem | `vision-obstaculos-moveis.md` (PRF aprovado em 2026-12-10) |
| Tipo de solicitação | Melhoria de projeto existente (brownfield enhancement) |
| Clareza | Clara. O PRF define problema, métricas, escopo e restrições. As perguntas abertas foram respondidas |
| Escopo estimado | Múltiplos componentes de um único app: `src/game/` (lógica), `src/render/` (paredes e telas), `src/main.js` (armazenamento e eventos) e `tests/` |
| Complexidade estimada | Moderada. As regras novas são pequenas, mas mexem no estado, na colisão e na justiça do jogo |
| Profundidade da análise | Standard |
| Prazo | 2026-12-11 (data do sistema na análise: 2026-12-11). Avaliação até 2026-12-18 |
| Referências | `vision-obstaculos-moveis.md`, `tech-env.md`, `aidlc-docs/inception/reverse-engineering/`, `obstaculos-moveis-requirement-verification-questions.md` (respondido) |

Numeração: os IDs do ciclo 1 (FR-01 a FR-25, NFR-01 a NFR-12) continuam valendo. Este documento continua a numeração (FR-26 em diante, NFR-13 em diante) para não haver colisão.

## 2. Decisões do usuário (resumo das respostas)

| # | Tema | Decisão |
| --- | --- | --- |
| Q1 | Fração de pares móveis | 40% dos pares elegíveis (sorteio com o `rng` injetado) |
| Q2 | Início do movimento | Quando a pontuação chega a 15, os pares **já na tela e ainda não ultrapassados** também podem se mover a partir desse momento. Os pares gerados depois também |
| Q3 | Intensidade | Média: a abertura sobe e desce 90 px para cada lado, ciclo de 3 s (velocidade vertical máxima de cerca de 188 px/s) |
| Q4 | Forma do movimento | Suave (senoidal) |
| Q5 | Onde aparecem os contadores | Só nas telas de início e de fim de jogo, dentro do painel. Não aparecem durante a partida |
| Q6 | Histórico guardado | Últimos 8 dias (cobre a semana de teste de 11/12 a 18/12) |
| Q7 | Se o prazo apertar | Obstáculos móveis primeiro, contadores depois |
| Extensões | Security, Resiliency e Property-Based Testing | Todas mantidas desativadas (A, A, A). Nenhuma regra de extensão é aplicada |

Consequência registrada da Q7: se os contadores entrarem depois dos obstáculos móveis, o "5 jogadas por dia" continua sendo estimativa e não haverá baseline medido antes da mudança no jogo.

## 3. Requisitos funcionais

### 3.1 Obstáculos móveis

| ID | Requisito |
| --- | --- |
| FR-26 | **Gatilho.** No instante em que a pontuação da partida chega a 15, os pares que já estão na tela e **ainda não foram ultrapassados** (`scored` falso) passam a ser elegíveis para se mover. Os pares gerados depois desse instante já nascem elegíveis. Pares já ultrapassados nunca passam a se mover |
| FR-27 | **Sorteio.** Cada par elegível é sorteado uma única vez, com o `rng` injetado, e tem 40% de chance de ser móvel. A decisão não muda depois. Com o mesmo `rng`, o resultado é sempre o mesmo |
| FR-28 | **Movimento.** A abertura de um par móvel desloca-se na vertical com a forma `d(t) = A · sin(2π · t / 3)`, com amplitude `A` de 90 px e período de 3 s. `t` é o tempo, em segundos, desde que o par começou a se mover (`t = 0` dá `d = 0`, então não há salto visual quando o movimento começa). A direção inicial (subir primeiro ou descer primeiro) é sorteada com o `rng` |
| FR-29 | **Limites.** A abertura nunca sai do intervalo permitido: `gapTop` fica sempre entre 40 e 400 px (`MIN_MARGIN` e `PLAYFIELD_HEIGHT - MIN_MARGIN - GAP_SIZE`). Como a posição sorteada já pode estar perto das bordas, o mecanismo exato (por exemplo, reduzir a amplitude perto das bordas) é decidido no Functional Design |
| FR-30 | **Tamanho constante.** Em todo quadro, um par móvel mantém exatamente 160 px entre `gapTop` e `gapBottom` |
| FR-31 | **Colisão e pontuação.** A colisão e a pontuação usam a posição **atual** da abertura no quadro. Um par móvel que Ghosty já ultrapassou pontua uma vez, como qualquer par |
| FR-32 | **Desenho.** O desenho mostra a abertura e as tampas na posição atual do quadro |
| FR-33 | **Tempo.** O movimento avança com o `dt` do quadro (limitado a 0,05 s), sem depender do FPS. Nas fases `dying` e `gameover` o movimento fica parado, como as demais paredes (BR-14) |
| FR-34 | **Reinício.** Uma partida nova zera todo o estado de movimento. O sorteio recomeça quando a pontuação voltar a 15 |
| FR-35 | **Viabilidade.** Um par móvel precisa ser passável nas velocidades de rolagem de 160 a 220 px/s com a abertura em velocidade máxima (cerca de 188 px/s). Um teste automatizado determinístico demonstra uma trajetória de Ghosty que passa por um par móvel |

### 3.2 Contadores diários

| ID | Requisito |
| --- | --- |
| FR-36 | A cada game over, soma 1 às **jogadas do dia**. Partida abandonada (por exemplo, recarregar a página no meio) não conta |
| FR-37 | Se a pontuação final da partida for 20 ou mais, soma 1 em **chegaram a 20 pontos do dia**. A partida conta uma única vez, no game over |
| FR-38 | **Dia.** O dia de cada contagem é a data local do navegador no momento do game over, no formato `AAAA-MM-DD`. A data entra na lógica por parâmetro. `src/game/` não lê relógio |
| FR-39 | **Armazenamento.** Os contadores ficam no `localStorage`, na chave nova `flappyKiro.dailyStats`, num JSON com uma entrada por data, cada uma com a contagem de jogadas e a de partidas que chegaram a 20. Só ficam guardados os **8 dias mais recentes**. Dias mais antigos são apagados na gravação |
| FR-40 | **Leitura segura.** O texto lido de `flappyKiro.dailyStats` é entrada não confiável. JSON inválido, estrutura inesperada, datas fora do formato, contagens negativas, não inteiras ou acima de um limite viram "sem dados" (0), sem erro. Uma entrada inválida não invalida as outras |
| FR-41 | **Falhas de armazenamento.** Falha de leitura ou de gravação nunca interrompe o jogo. O contador vale então só para a sessão |
| FR-42 | **Exibição.** Os dois contadores aparecem **só** nas telas de início e de fim de jogo, dentro do painel, em português: "Jogadas hoje: N" e "Chegaram a 20 pontos hoje: M". Na tela de fim de jogo os valores já incluem a partida que acabou de terminar. Não aparecem durante a partida |
| FR-43 | **Dias anteriores.** Dias anteriores não aparecem na tela. O `README.md` explica como lê-los no console do navegador (`localStorage.getItem('flappyKiro.dailyStats')`) |
| FR-44 | **Escopo da contagem.** A contagem vale por navegador. Limpar os dados do site apaga o histórico. Isso fica documentado no `README.md` |

### 3.3 Prioridade de entrega

| ID | Requisito |
| --- | --- |
| FR-45 | Se o prazo apertar, entregar nesta ordem: (1) obstáculos móveis (FR-26 a FR-35), (2) contadores diários (FR-36 a FR-44). As duas partes são independentes no código. A segunda pode ficar para depois sem quebrar a primeira |

## 4. Requisitos não funcionais

| ID | Categoria | Requisito |
| --- | --- | --- |
| NFR-13 | Desempenho | Sem queda perceptível de FPS. O custo por quadro das paredes móveis cresce só com o número de pares na tela (no máximo 4) |
| NFR-14 | Testabilidade | A lógica nova fica em `src/game/`, pura, sem DOM, sem armazenamento, sem relógio e sem `Math.random()`. `rng`, `dt` e a data entram por parâmetro |
| NFR-15 | Testes | Cada regra FR-26 a FR-42 tem pelo menos um teste automatizado. Os 70 testes atuais continuam passando. Se algum precisar mudar por causa de um campo novo no estado, a mudança é registrada. Cobertura de linhas de `src/game/` de pelo menos 80% |
| NFR-16 | Segurança | O novo dado do `localStorage` é validado como entrada não confiável (FR-40). Nenhum recurso externo, nenhum segredo, nenhuma chamada de rede |
| NFR-17 | Compatibilidade | Chrome e Edge atuais. Sem recursos além do Node 22 |
| NFR-18 | Usabilidade | Sem teclas novas. Todo texto novo em português do Brasil. O jogo continua jogável só com a barra de espaço |
| NFR-19 | Armazenamento | O JSON dos contadores tem no máximo 8 entradas (menos de 1 KB) |
| NFR-20 | Regressão | As regras do ciclo 1 não mudam: abertura de 160 px, espaçamento de 260 px, curva de velocidade de 140 a 220 px/s, topo fatal, bloqueio de reinício de 1 s e as chaves `flappyKiro.highScore` e `flappyKiro.soundOn` |

## 5. Restrições do `tech-env.md` (obrigatórias na Construction)

As mesmas do ciclo 1: sem dependências npm, sem build, sem `Math.random()` em `src/game/`, sem `setInterval`, sem recursos externos, servidor só em `127.0.0.1`, estrutura de pastas existente. A divergência Node 22 contra Node 24 continua aceita.

## 6. Pontos a definir no Functional Design

| Ponto | Contexto |
| --- | --- |
| Mecanismo dos limites (FR-29) | Perto das bordas, reduzir a amplitude, trocar a direção ou impedir o sorteio. Precisa manter a abertura em [40, 400] sem salto visual |
| Janela de reação do primeiro par móvel | Quando a pontuação chega a 15, o par seguinte está a cerca de 176 px de Ghosty. A velocidade aos 15 pontos é 170 px/s, então ele chega em cerca de 1,04 s, e a abertura já se deslocou cerca de 74 px (o segundo par móvel chega em cerca de 2,6 s, com deslocamento de cerca de 71 px no sentido oposto). Calculado com o código real nesta análise, a confirmar no design. É o ponto mais sensível para a derrota parecer evitável |
| Como guardar o estado de movimento em cada par | Campos novos em `WallPair` (por exemplo, tempo de movimento, direção, posição-base) e se `gapTop` e `gapBottom` são recalculados a cada quadro |
| Critério de viabilidade do teste (FR-35) | Qual trajetória e qual velocidade de rolagem o teste usa para demonstrar que o par é passável |
| Formato exato do JSON dos contadores e limite de contagem aceito na leitura | Detalhe de FR-39 e FR-40 |
| Layout dos painéis com os contadores | O painel de fim de jogo já tem 5 linhas. A tela inicial tem duas |
| Onde fica a função pura dos contadores | Por exemplo, em `src/game/stats.js` (arquivo novo em `src/game/`, dentro da estrutura do `tech-env.md`) |

## 7. Rastreabilidade com o PRF

| Item do PRF | Requisitos | Verificação |
| --- | --- | --- |
| In scope: alguns pares com abertura móvel a partir de 15 pontos | FR-26 a FR-35 | Testes de lógica (`rng` fixo) e verificação manual |
| In scope: contador de jogadas do dia | FR-36, FR-38, FR-42 | Testes de lógica e verificação manual |
| In scope: contador de partidas que chegam a 20 pontos | FR-37, FR-42 | Testes de lógica e verificação manual |
| In scope: contadores salvos por data | FR-38 a FR-41 | Testes de leitura e gravação validadas |
| In scope: testes automatizados das regras novas | NFR-15 | `node --test` |
| Métrica: jogadas por dia, 5 para 10 | FR-36, FR-43 | Contador e leitura do histórico pelo console |
| Métrica: partidas por dia que chegam a 20 pontos | FR-37, FR-43 | Idem |
| Métrica: testes e cobertura | NFR-15 | `node --test --experimental-test-coverage` |
| Must not change | NFR-20 | Testes existentes |
| Risco: prazo | FR-45 | Ordem de entrega |
| Risco: derrota parecer injusta | FR-29, FR-35 e o ponto de janela de reação (seção 6) | Teste de viabilidade e verificação manual |
| Risco: contadores só no navegador | FR-44 | `README.md` |

## 8. Fora do escopo

Outras ideias para quebrar o ritmo (aberturas de tamanhos diferentes, espaçamento irregular, rajadas de velocidade), envio dos contadores a um servidor, histórico ou gráfico de dias na tela, ajuste de dificuldade pelo jogador, medir se a derrota parece evitável, e marcação visual diferente para os obstáculos móveis (não pedida).

## 9. Conformidade com extensões

| Extensão | Status | Observação |
| --- | --- | --- |
| Security Baseline | Desativada (opt-out, reconfirmada no ciclo 2) | Os cuidados do `tech-env.md` continuam valendo (NFR-16) |
| Resiliency Baseline | Desativada (opt-out, reconfirmada) | Regras não carregadas |
| Property-Based Testing | Desativada (opt-out, reconfirmada) | Regras não carregadas |

