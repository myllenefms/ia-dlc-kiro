# Code Summary: obstaculos-moveis (ciclo 2)

Resumo da geração de código. O código está na raiz do workspace, não em `aidlc-docs/`. Os arquivos de teste do ciclo 1 não foram editados (NFR-20).

## Arquivos modificados

| Arquivo | Mudança |
| --- | --- |
| `src/game/config.js` | 7 constantes do movimento (`MOVE_TRIGGER_SCORE`, `MOVE_CHANCE`, `MOVE_AMPLITUDE`, `MOVE_PERIOD`, `GAP_TOP_MIN`, `GAP_TOP_MAX`, `GAP_SNAP`) e 4 dos contadores (`STATS_REACH_SCORE`, `STATS_KEEP_DAYS`, `MAX_STORED_COUNT`, `STATS_KEY`) |
| `src/game/walls.js` | `decideMotion`, `gapOffset` e `advanceMotion`. As cinco funções do ciclo 1 não mudam |
| `src/game/game.js` | `updatePlaying`: gerar, sortear e avançar o movimento (quando o `score` do início do quadro é 15 ou mais) e só então remover os pares fora da tela. Abaixo de 15 pontos o comportamento é o do ciclo 1 |
| `src/render/hud.js` | `drawOverlay(ctx, state, dayCounts)` com o terceiro parâmetro opcional. Telas com contadores via `drawStack` (altura calculada pelas linhas, painel centralizado, espaço da instrução de reinício reservado) |
| `src/render/renderer.js` | `render(state, { dt, soundOn, dayCounts })` repassa `dayCounts` ao `drawOverlay` |
| `src/main.js` | `todayLocal()`, leitura de `flappyKiro.dailyStats`, soma no evento `'gameOver'` (relê o armazenamento antes) e `dayCounts` a cada quadro |
| `README.md` | Obstáculos móveis, contadores diários, como ler os dias anteriores e a limitação por navegador |

## Arquivos criados

| Arquivo | Conteúdo |
| --- | --- |
| `src/game/stats.js` | `isValidDate`, `parseStats`, `recordMatch`, `statsForDay`, `serializeStats` (puro, sem `localStorage` e sem relógio) |
| `tests/motion.test.js` | 24 testes: sorteio, consumo do `rng`, fórmula do movimento, limites, continuidade, tamanho da abertura |
| `tests/game-motion.test.js` | 15 testes: o movimento dentro de `update` (gatilho, colisão, pontuação, congelamento, reinício, determinismo, invariantes em 20 mil quadros) |
| `tests/viability.test.js` | 3 testes: busca por uma trajetória que passa por um par móvel |
| `tests/purity.test.js` | 1 teste: sem `Date`, `performance`, timers nem `Math.random` em `src/game/` |
| `tests/stats.test.js` | 23 testes dos contadores |

Não mudaram: `src/render/walls.js` (decisão Q2 = A, sem marca visual), `index.html`, `src/audio.js`, `scripts/serve.mjs`, `package.json`.

## Rastreabilidade

| Requisito | Código | Teste |
| --- | --- | --- |
| FR-26 gatilho aos 15 pontos | `game.js` (`updatePlaying`), `walls.js` (`decideMotion`) | `motion.test.js`, `game-motion.test.js` |
| FR-27 sorteio com 40% e `rng` | `walls.js` (`decideMotion`) | `motion.test.js` |
| FR-28 movimento senoidal de 90 px em 3 s | `walls.js` (`gapOffset`, `advanceMotion`) | `motion.test.js` |
| FR-29 limites [40, 400] | `walls.js` (`gapOffset`, `advanceMotion`) | `motion.test.js`, `game-motion.test.js` |
| FR-30 abertura sempre 160 px | `walls.js` (`advanceMotion`) | `motion.test.js`, `game-motion.test.js` |
| FR-31 colisão e pontuação com a posição atual | `game.js` | `game-motion.test.js` |
| FR-32 desenho na posição atual | `render/walls.js` (sem mudança) | Verificação manual |
| FR-33 movimento parado em `dying` e `gameover` | `game.js` | `game-motion.test.js` |
| FR-34 reinício limpo | `game.js` (`startGame`, sem mudança) | `game-motion.test.js` |
| FR-35 viabilidade | (propriedade do movimento) | `viability.test.js` |
| FR-36 a FR-38 contagem, 20 pontos e data | `stats.js`, `main.js` | `stats.test.js` |
| FR-39 e FR-40 armazenamento e leitura segura | `stats.js`, `main.js` | `stats.test.js` |
| FR-41 falhas de armazenamento | `main.js` (`readStorage` e `writeStorage` com `try/catch`) | Verificação manual |
| FR-42 exibição | `render/hud.js`, `renderer.js` | Teste de fumaça descartável e verificação manual |
| FR-43 e FR-44 documentação | `README.md` | Revisão |
| NFR-14 pureza | `src/game/` | `purity.test.js`, `game.test.js` |

## Decisões tomadas durante a geração

- **Sorteio e avanço dentro do mesmo quadro:** um par sorteado já avança `dt` no quadro em que foi sorteado. Como o deslocamento em `moveT = 0` é 0, não há salto.
- **Separação em `updatePlaying`:** a linha antiga `removeOffscreen(spawnWalls(...))` foi separada em duas para o sorteio e o movimento entrarem entre a geração e a remoção. Com `score` abaixo de 15 o resultado é idêntico (os 70 testes antigos passam sem edição).
- **`-0`:** `gapOffset(base, -1, 0)` devolve `-0`. É a mesma posição que 0. O teste compara com tolerância, e o código não muda.
- **Painéis:** a altura é calculada pelas linhas, com as mesmas margens do desenho original (45 px em cima e 35 embaixo). A linha de reinício reserva o espaço desde o início para o painel não crescer quando ela aparece. A tela inicial e a de fim de jogo **sem** contadores continuam exatamente como no ciclo 1.
- **Segunda aba:** no game over, `main.js` relê o armazenamento antes de somar (BR-49).

## Verificações feitas na geração

- `node --test`: **136 testes passando** (70 do ciclo 1 sem edição + 43 da parte A + 23 da parte B). `git diff -- tests` não mostra nenhum teste antigo alterado.
- Cobertura de linhas de `src/game/`: `config.js`, `difficulty.js`, `physics.js`, `settings.js`, `stats.js` e `walls.js` com 100%, `game.js` com 99,30% (só o ramo `default`, linha 140).
- Medições do design (protótipos descartáveis, fora do repositório): 5,8 milhões de amostras sem violar [40, 400] nem o tamanho de 160 px. Busca de trajetória em 432 situações iniciais: 10 sem trajetória encontrada tanto com abertura parada quanto móvel no primeiro par, e 0 no segundo par.
- `node --check` sem erros em `main.js`, `hud.js`, `renderer.js` e `stats.js`.
- Teste de fumaça descartável das telas com canvas falso: **46 de 46** verificações (textos, painéis centralizados, linhas dentro do painel, tamanho estável com e sem a linha de reinício, telas antigas idênticas sem contadores).
- Busca por violações do `tech-env.md`: sem `Math.random` nem `Date` em `src/game/`, sem `setInterval` (a única ocorrência da palavra está no teste de pureza, dentro de uma expressão regular que o proíbe), sem URL externa, sem `0.0.0.0`, `package.json` sem dependências, `src/game/` sem imports para fora.
- Servidor real: escuta só em `127.0.0.1:8080`. `index.html`, `src/main.js`, `src/game/stats.js`, `src/game/walls.js` e `src/render/hud.js` voltam 200. `/.git/config` e `/aidlc-docs/audit.md` voltam 404. O processo foi encerrado.

## Falhas e erros encontrados na geração

- Um teste novo comparava `-0` com `0` por `assert.equal` e falhou. O código estava certo. O teste foi corrigido.
- Um cenário de teste meu usava um par em `x = 400`, que dispararia geração de par e consumiria o `rng`, o que faria o teste enganar. Corrigi antes de rodar.
- Meu primeiro filtro de busca por `Date` e `setInterval` acusou 2 ocorrências. Eram falsos positivos (variável `date` minúscula e o texto da expressão regular do teste de pureza). Confirmei com busca sensível a maiúsculas.

## Não verificado (fica para o Build and Test)

Aparência e fluidez do movimento no navegador, leitura da posição da abertura pelo jogador, painéis na tela real, contadores somando certo ao longo de várias partidas e depois de recarregar, virada de dia, duas abas, `localStorage` bloqueado, console limpo, FPS e a sensação de justiça da derrota. Não há navegador nesta sessão. O Build and Test repete a verificação no Edge com o script descartável do ciclo 1, ampliado para este escopo.
