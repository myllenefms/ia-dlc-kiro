# Code Generation Plan: obstaculos-moveis

Este plano é a única fonte de verdade da geração de código do ciclo 2. Cada passo será marcado `[x]` assim que for concluído.

## Contexto da unidade

- **Unidade**: `obstaculos-moveis` (ciclo 2, brownfield). O código é **modificado no lugar** quando o arquivo já existe. Nenhum arquivo `*_new` ou `*_modified`.
- **Local do código**: raiz do workspace (`c:\workshop\flappy-kiro`). Nunca em `aidlc-docs/`.
- **Histórias de usuário**: não há. Rastreabilidade por `FR-26` a `FR-45`, `NFR-13` a `NFR-20` e `BR-30` a `BR-53`.
- **Dependências**: nenhuma outra unidade. Parte do código do ciclo 1 como está (o Build and Test do ciclo 1 segue pendente).
- **Entradas**: `obstaculos-moveis-requirements.md`, os 4 artefatos de `construction/obstaculos-moveis/functional-design/`, o Reverse Engineering e o `tech-env.md` (referência obrigatória).
- **Ambiente**: Node 22.23.4 (divergência aceita). O `npm` não existe no shell. Os testes rodam com `node --test`.

## Regras que valem para todos os passos

- **Regressão zero:** os 70 testes atuais **não são editados** e continuam passando (NFR-20). Testes novos entram em arquivos novos. Se algum teste atual quebrar, o código novo é que se ajusta, e não o teste.
- Sem dependências npm e sem build. Sem `Math.random()` e sem `Date` em `src/game/`. `rng`, `dt` e a data entram por parâmetro.
- `src/game/` não importa `src/render/`, `src/audio.js`, `src/main.js` nem o DOM.
- Mesmo estilo do código existente: comentários curtos em inglês, funções puras, objetos novos em vez de mutação, `Object.freeze` nos testes de imutabilidade.
- Para pares sem os campos novos, o comportamento é o do ciclo 1 (BR-39). `spawnWalls` e `createWallPair` **não mudam** e não consomem `rng` a mais.
- Textos novos em português do Brasil, com acentos corretos.

## Arquivos que serão tocados

| Arquivo | Ação | Parte |
| --- | --- | --- |
| `src/game/config.js` | Modificar (constantes) | A e B |
| `src/game/walls.js` | Modificar (3 funções novas) | A |
| `src/game/game.js` | Modificar (`updatePlaying`) | A |
| `src/game/stats.js` | Criar | B |
| `src/render/hud.js` | Modificar (`drawOverlay`) | B |
| `src/render/renderer.js` | Modificar (repassa `dayCounts`) | B |
| `src/main.js` | Modificar (estatísticas e data) | B |
| `README.md` | Modificar (como ler dias anteriores e limitação) | D |
| `tests/motion.test.js`, `tests/game-motion.test.js`, `tests/viability.test.js`, `tests/purity.test.js` | Criar | A |
| `tests/stats.test.js` | Criar | B |
| `src/render/walls.js`, `index.html`, `src/audio.js`, `scripts/serve.mjs`, `package.json` | **Não mudam** | |

---

## Passos

### Parte A: obstáculos móveis (entregar primeiro, FR-45)

- [x] **Passo 1: Constantes do movimento (`src/game/config.js`)**
  - Acrescentar `MOVE_TRIGGER_SCORE` 15, `MOVE_CHANCE` 0,4, `MOVE_AMPLITUDE` 90, `MOVE_PERIOD` 3, `GAP_TOP_MIN` (= `MIN_MARGIN`), `GAP_TOP_MAX` (= `PLAYFIELD_HEIGHT - MIN_MARGIN - GAP_SIZE`) e `GAP_SNAP` 16.
  - Nenhuma constante existente muda.
  - Requisitos: FR-26 a FR-30. Regras: BR-30 a BR-35.

- [x] **Passo 2: Funções do movimento (`src/game/walls.js`)**
  - `decideMotion(walls, rng)`: sorteio da seção 3 de `business-logic-model.md` (um `rng()` por par ainda não sorteado e não ultrapassado, mais um por par que sai móvel).
  - `gapOffset(baseTop, dir, moveT)`: deslocamento senoidal com amplitude limitada pelo espaço livre em cada sentido.
  - `advanceMotion(walls, dt)`: avança `moveT` (módulo 3 s), recalcula `gapTop` com arredondamento em 1/16 e `gapBottom = gapTop + GAP_SIZE`. Só mexe em pares com `moving` verdadeiro.
  - As cinco funções existentes não mudam.
  - Requisitos: FR-27 a FR-30. Regras: BR-31 a BR-35, BR-39.

- [x] **Passo 3: Integração no passo `playing` (`src/game/game.js`)**
  - Em `updatePlaying`, depois de gerar os pares novos e antes de remover os que saíram: se `state.score >= MOVE_TRIGGER_SCORE`, `decideMotion`. Depois `advanceMotion` com o `dt` do quadro. Usa o `score` do **início** do quadro.
  - `startGame`, `updateDying` e `updateGameOver` não mudam (as fases paradas não sorteiam nem avançam).
  - Requisitos: FR-26, FR-31, FR-33, FR-34. Regras: BR-30, BR-36, BR-37, BR-38, BR-39.

- [x] **Passo 4: Testes da parte A**
  - `tests/motion.test.js`: BR-30 a BR-35 sobre `decideMotion`, `gapOffset` e `advanceMotion` (gatilho, ordem e quantidade de chamadas ao `rng`, deslocamento 0 em `moveT = 0`, picos em 0,75 s e 2,25 s, volta em 3 s, limites [40, 400] para bases de 40 a 400 nas duas direções, salto máximo de 10 px com `dt` 0,05, abertura sempre 160, imutabilidade).
  - `tests/game-motion.test.js`: BR-36 a BR-39 sobre `update` com `rng` fixo (pares na tela passam a se mover aos 15 pontos, colisão usa a posição nova, pontuação de par móvel, congelamento em `dying`, reinício limpo, resultado idêntico ao do ciclo 1 abaixo de 15 pontos).
  - `tests/viability.test.js`: BR-40, busca em profundidade por uma trajetória que passe por um par móvel (170 e 220 px/s, `dir` 1 e -1, base no meio e perto das bordas).
  - `tests/purity.test.js`: BR-52, nenhum `Date` nem `Math.random` em `src/game/` fora de comentários.
  - Requisitos: NFR-14, NFR-15.

- [x] **Passo 5: Verificação da parte A e ponto de corte**
  - Rodar `node --test` e `node --test --experimental-test-coverage`. Esperado: os 70 testes atuais passando sem edição, mais os novos, e cobertura de `src/game/` de pelo menos 80%.
  - Se algum teste antigo falhar, corrigir o código novo. Registrar o resultado.
  - **Ponto de corte (FR-45):** se o prazo apertar, a entrega pode parar aqui. A parte A é completa sozinha.
  - Requisitos: NFR-15, NFR-20.

### Parte B: contadores diários

- [x] **Passo 6: Constantes dos contadores (`src/game/config.js`)**
  - `STATS_REACH_SCORE` 20, `STATS_KEEP_DAYS` 8, `MAX_STORED_COUNT` 99999 e `STATS_KEY` `'flappyKiro.dailyStats'`.
  - Requisitos: FR-37, FR-39.

- [x] **Passo 7: Módulo `src/game/stats.js` e seus testes**
  - Criar `isValidDate`, `parseStats`, `recordMatch`, `statsForDay` e `serializeStats`, conforme a seção 6 de `business-logic-model.md`. Puro, sem `localStorage`, sem relógio.
  - Criar `tests/stats.test.js` para BR-41 a BR-47: soma de jogada, limite 19 e 20, data e pontuação inválidas, poda de 9 para 8 datas, teto de 99999, tabela de entradas inválidas (texto, JSON quebrado, lista, `null`, datas ruins, contagens negativas, decimais, acima do limite, `reached20 > plays`), entrada válida que sobrevive ao lado de uma inválida, e imutabilidade.
  - Requisitos: FR-36 a FR-41, NFR-16. Regras: BR-41 a BR-47.

- [x] **Passo 8: Verificação da parte B (lógica)**
  - Rodar `node --test` e a cobertura. Esperado: tudo passando e `src/game/` com pelo menos 80%.
  - Requisitos: NFR-15.

### Parte C: telas e armazenamento (parte B na interface)

- [x] **Passo 9: Painéis (`src/render/hud.js` e `src/render/renderer.js`)**
  - `drawOverlay(ctx, state, dayCounts)` com o terceiro parâmetro opcional. Tela inicial: as duas linhas só se `plays > 0`. Tela de fim de jogo: sempre, painel mais alto e centralizado, contadores no lugar de "Novo recorde!" quando ele não aparece. Textos "Jogadas hoje: N" e "Chegaram a 20 pontos hoje: M".
  - `renderer.render(state, { dt, soundOn, dayCounts })` repassa `dayCounts`. A exceção do ciclo 1 (Ghosty por cima do painel na tela inicial) continua.
  - Requisitos: FR-42. Regras: BR-50.

- [x] **Passo 10: Armazenamento e data (`src/main.js`)**
  - Ler `flappyKiro.dailyStats` com `parseStats(readStorage(...))` ao abrir.
  - `todayLocal()` devolve `AAAA-MM-DD` com `getFullYear`, `getMonth` e `getDate`.
  - No evento `'gameOver'`: reler o armazenamento (usar a memória se vier `null`), `recordMatch(base, todayLocal(), state.score)` e gravar com `serializeStats` dentro do `writeStorage` que já tem `try/catch`.
  - Em cada quadro, passar `dayCounts: statsForDay(stats, todayLocal())` ao `render`.
  - Requisitos: FR-36 a FR-41, FR-38. Regras: BR-48, BR-49, BR-51.

### Parte D: verificação e documentação

- [x] **Passo 11: Verificação de conformidade e de interface**
  - `node --check` em todos os módulos de interface alterados.
  - Teste de fumaça descartável (fora do repositório) com canvas falso: desenha as telas com contadores em vários estados (dia sem partidas, com partidas, com "Novo recorde!", reinício liberado ou não) e confere os textos.
  - Busca por violações do `tech-env.md`: sem `Math.random` nem `Date` em `src/game/`, sem `setInterval`, sem URL externa, sem `0.0.0.0`, `package.json` sem dependências.
  - Subir `node scripts/serve.mjs`, pedir `index.html`, `src/game/stats.js` e `src/render/hud.js` (esperado 200) e encerrar o servidor.
  - Requisitos: NFR-16, NFR-17.

- [x] **Passo 12: Documentação**
  - `README.md`: seção curta sobre os obstáculos móveis, os contadores, como ler os dias anteriores (`localStorage.getItem('flappyKiro.dailyStats')`) e a limitação por navegador.
  - Criar `aidlc-docs/construction/obstaculos-moveis/code/code-summary.md` com os arquivos criados e modificados, a rastreabilidade FR/BR para código e teste, as decisões da geração e o que ficou sem verificar.
  - Requisitos: FR-43, FR-44.

---

## Rastreabilidade (requisito para passo)

| Requisitos | Passos |
| --- | --- |
| FR-26 a FR-35 (obstáculos móveis) | 1 a 5 |
| FR-36 a FR-41 (contadores: lógica e armazenamento) | 6, 7, 8, 10 |
| FR-42 (exibição) | 9 |
| FR-43, FR-44 (documentação) | 12 |
| FR-45 (ordem de entrega) | Partes A e B separadas, com corte no passo 5 |
| NFR-13 a NFR-20 | 4, 5, 8, 11 |

## Resultado esperado

- 12 passos marcados `[x]`.
- `node --test`: os 70 testes atuais sem edição mais os novos, todos passando. Cobertura de `src/game/` de pelo menos 80%.
- Um teste mostra que um par móvel é passável.
- A verificação **no navegador** (aparência do movimento, painéis, contadores somando certo, recarregar, console limpo) fica para o Build and Test.
