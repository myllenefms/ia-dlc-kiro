# Code Generation Plan: flappy-kiro

Este plano é a única fonte de verdade da geração de código. Cada passo será marcado `[x]` assim que for concluído.

## Contexto da unidade

- **Unidade**: `flappy-kiro` (única, app estático de navegador).
- **Tipo**: greenfield, unidade única. O código vai na raiz do workspace (`c:\workshop\flappy-kiro`), seguindo a estrutura do `tech-env.md`. Nunca em `aidlc-docs/`.
- **Histórias de usuário**: não há (etapa ignorada). A rastreabilidade é feita pelos requisitos (`FR-xx`, `NFR-xx`) e pelas regras do Functional Design (`BR-xx`).
- **Dependências de outras unidades**: nenhuma.
- **Interfaces externas**: nenhuma API de rede. Há duas chaves de `localStorage` (`flappyKiro.highScore` e `flappyKiro.soundOn`) e os arquivos de `assets/`.
- **Entradas**: `requirements.md`, `execution-plan.md`, os 4 artefatos de `functional-design/` e o `tech-env.md` (referência obrigatória).
- **Ambiente**: Node.js 22.23.4 instalado (o `tech-env.md` pede 24+, divergência aceita). O código usa só recursos que existem no Node 22.

## Regras que valem para todos os passos (do `tech-env.md`)

- Zero dependências npm. `package.json` com só os scripts `start` e `test`.
- JavaScript ES2022 com ES modules, sem build, sem TypeScript.
- `src/game/` não importa `src/render/`, `src/audio.js` nem DOM, e não usa `Math.random()`.
- Game loop com `requestAnimationFrame` e `dt` limitado a 0,05 s. Sem `setInterval`.
- Nenhum recurso externo (CDN, fontes, scripts). Servidor só em `127.0.0.1`.
- `assets/` e `img/` ficam como estão. Estilo de código igual ao dos exemplos do `tech-env.md` (comentários curtos em inglês, funções puras, objetos novos em vez de mutação).
- Elementos interativos ou de teste recebem `data-testid` estável. A página tem um único elemento relevante: `data-testid="game-canvas"`.

## Estrutura final de arquivos

```text
c:\workshop\flappy-kiro\
├── index.html
├── package.json
├── README.md                  (atualizado: como rodar e testar)
├── scripts/serve.mjs
├── src/
│   ├── main.js
│   ├── audio.js
│   ├── game/
│   │   ├── config.js
│   │   ├── physics.js
│   │   ├── walls.js
│   │   ├── difficulty.js
│   │   ├── settings.js
│   │   └── game.js
│   └── render/
│       ├── renderer.js
│       ├── background.js
│       ├── walls.js
│       ├── ghost.js
│       └── hud.js
└── tests/
    ├── serve.test.js
    ├── physics.test.js
    ├── walls.test.js
    ├── difficulty.test.js
    ├── settings.test.js
    └── game.test.js
```

Documentação da geração: `aidlc-docs/construction/flappy-kiro/code/` (resumos em markdown).

---

## Passos

### Bloco A: estrutura do projeto

- [x] **Passo 1: Configuração do projeto**
  - Criar `package.json` exatamente como no `tech-env.md` (`type: "module"`, scripts `start` e `test`, sem dependências).
  - Confirmar que `.gitignore` existente não ignora nenhum arquivo do jogo (nada a alterar, se estiver correto).
  - Requisitos: FR-23, FR-25, NFR-06.

- [x] **Passo 2: Servidor local e seus testes**
  - Criar `scripts/serve.mjs` com o código do `tech-env.md` (loopback `127.0.0.1`, só `GET`, pastas ocultas bloqueadas, tipos permitidos).
  - Criar `tests/serve.test.js` com os 2 testes do `tech-env.md`.
  - Requisitos: FR-23, FR-24, NFR-10.

### Bloco B: lógica do jogo (`src/game/`) com testes

- [x] **Passo 3: Configuração (`src/game/config.js`)**
  - Exportar as constantes da seção 1 de `domain-entities.md`: tamanhos, posição de Ghosty, `HITBOX_SCALE`, `GAP_SIZE`, `MIN_MARGIN`, `WALL_WIDTH`, `WALL_SPACING`, `FIRST_WALL_X`, velocidades, `MAX_DT`, `RESTART_LOCK`, `MAX_STORED_SCORE` e as duas chaves do `localStorage`.
  - Exportar também `WALL_CONFIG` (`{ gapSize, minMargin, playfieldHeight, width }`) para `createWallPair`.
  - Requisitos: FR-02, FR-11, FR-20.

- [x] **Passo 4: Física e testes (`src/game/physics.js`, `tests/physics.test.js`)**
  - `physics.js`: `GRAVITY`, `FLAP_VELOCITY`, `MAX_FALL_SPEED`, `stepGhost`, `intersects`, `createWallPair`, conforme o `tech-env.md`.
  - `physics.test.js`: os 6 testes do `tech-env.md` mais um teste de que o mesmo `rng` gera a mesma altura (BR-02) e um de que `createWallPair` não usa nada além do `rng` recebido.
  - Regras: BR-02, BR-03, BR-05, BR-10, BR-11.

- [x] **Passo 5: Paredes e testes (`src/game/walls.js`, `tests/walls.test.js`)**
  - Funções: `scrollWalls(walls, dx)`, `spawnWalls(walls, rng)`, `removeOffscreen(walls)`, `wallRects(wall)`, `markScored(walls, hitboxLeft)` (devolve `{ walls, gained }`).
  - Testes: espaçamento exato de 260 px na geração, nascimento só quando a última parede chega a `x <= 540`, remoção quando `x + width < 0`, retângulos de colisão corretos, pontuação uma única vez por par, imutabilidade da entrada.
  - Regras: BR-04, BR-12, BR-13.

- [x] **Passo 6: Dificuldade e testes (`src/game/difficulty.js`, `tests/difficulty.test.js`)**
  - `scrollSpeed(score)` conforme a seção 5 de `business-logic-model.md`.
  - Testes nas fronteiras (0, 4, 5, 9, 10, 39, 40, 1000) e entradas inválidas (negativo, `NaN`, `undefined`).
  - Regras: BR-15, BR-16.

- [x] **Passo 7: Validação de dados externos e testes (`src/game/settings.js`, `tests/settings.test.js`)**
  - `parseHighScore(texto)` e `parseSoundSetting(texto)` conforme BR-27 e BR-28.
  - Testes em tabela: `'0'`, `'12'`, `'999999'`, `'1000000'`, `''`, `null`, `undefined`, `'-5'`, `'3.5'`, `'1e3'`, `'0x10'`, `' 7'`, `'abc'`, e para o som `'0'`, `'1'`, `null`, `'x'`.
  - Regras: BR-27, BR-28. Requisito: FR-14, FR-19.

- [x] **Passo 8: Máquina de estados e testes (`src/game/game.js`, `tests/game.test.js`)**
  - Funções: `ghostHitbox`, `createInitialState`, `startGame`, `update`, conforme `business-logic-model.md` (fases `ready`, `playing`, `dying`, `gameover`; eventos `'flap'` e `'gameOver'`).
  - Testes: um para cada regra mapeada para `game.test.js` na seção 9 de `business-rules.md` (BR-01, BR-04 a BR-08, BR-10, BR-11, BR-14, BR-17 a BR-22, BR-24, BR-25), incluindo:
    - `dt` grande limitado, `dt` zero, negativo e `NaN`;
    - colisão com parede, chão e topo, com `rng` e posições controlados;
    - um único evento `'gameOver'` por batida;
    - reinício bloqueado antes de 1,0 s e liberado depois;
    - recorde ao vivo e `newRecord` (igual ao recorde não conta, 0 não conta);
    - entrada congelada (`Object.freeze`) sem erro;
    - verificação de que nenhum arquivo de `src/game/` contém `Math.random` e nenhum importa `render`, `audio` ou DOM.
  - Requisitos: FR-01 a FR-11, FR-15, NFR-03, NFR-04.

- [x] **Passo 9: Verificação intermediária da lógica**
  - Rodar `npm test` e `node --test --experimental-test-coverage` como checagem rápida durante a geração. Corrigir falhas e cobertura abaixo de 80% em `src/game/`. A execução formal e o relatório ficam no Build and Test.
  - Requisitos: NFR-04, NFR-05.

### Bloco C: interface (`index.html`, `src/render/`, `src/audio.js`, `src/main.js`)

- [x] **Passo 10: Áudio (`src/audio.js`)**
  - `createAudio({ jumpUrl, gameOverUrl })` com `unlock`, `play`, `setEnabled`, conforme `frontend-components.md` (seção 5). Falhas de reprodução são capturadas e ignoradas.
  - Requisitos: FR-17, FR-18, FR-19.

- [x] **Passo 11: Renderização (`src/render/`)**
  - `background.js` (fundo e nuvens), `walls.js` (corpo e tampa), `ghost.js` (sprite com fallback), `hud.js` (barra de placar e telas de início e game over) e `renderer.js` (`createRenderer(ctx, { ghostImage })` com `render(state, view)`).
  - Textos exatos da seção 8 de `business-rules.md`. Fontes do sistema, sem recursos externos.
  - Requisitos: FR-08, FR-09, FR-13, FR-20, FR-21, FR-22.

- [x] **Passo 12: Bootstrap (`src/main.js`) e página (`index.html`)**
  - `index.html`: `lang="pt-BR"`, `<canvas id="game" data-testid="game-canvas" width="800" height="650">`, estilo interno, `<script type="module" src="src/main.js">`.
  - `main.js`: leitura e gravação do `localStorage` com `try/catch`, teclado (ESPAÇO sem repetição e com `preventDefault`, M), game loop com `requestAnimationFrame`, tratamento dos eventos `'flap'` e `'gameOver'`, `visibilitychange`, mensagem de erro se o canvas ou o contexto 2D faltar.
  - Requisitos: FR-10, FR-14, FR-15, FR-16, FR-18, FR-19, NFR-01, NFR-02, NFR-12.

### Bloco D: verificação e documentação

- [x] **Passo 13: Verificação de conformidade com o `tech-env.md`**
  - Checar por busca nos arquivos: nenhum `Math.random` em `src/game/`; nenhum `setInterval`; nenhum `http://` ou `https://` externo nos arquivos de código e na página; nenhuma dependência no `package.json`; servidor com `127.0.0.1`.
  - Subir `npm start` em segundo plano, pedir `index.html`, `src/main.js`, `assets/ghosty.png`, `assets/jump.wav`, `assets/game_over.wav` e conferir `200`. Pedir `/.git/config` e `/README.md` e conferir `404`. Encerrar o servidor.
  - Verificar a sintaxe dos módulos de interface (`node --check` em cada arquivo) já que eles não têm testes automatizados.
  - Requisitos: NFR-06, NFR-07, NFR-08, FR-24.

- [x] **Passo 14: Documentação**
  - Atualizar `README.md` com: o que é o jogo, controles (ESPAÇO e M), `npm start`, `npm test`, comando de cobertura, estrutura de pastas e a nota sobre Node 24+ versus 22.
  - Criar `aidlc-docs/construction/flappy-kiro/code/code-summary.md` com a lista de arquivos criados, a rastreabilidade FR/BR para arquivo e teste, e as decisões tomadas durante a geração.
  - Requisito: NFR-11.

---

## Rastreabilidade resumida (requisito para passo)

| Requisitos | Passos |
| --- | --- |
| FR-01 a FR-06 (regras do jogo) | 4, 5, 8 |
| FR-07 a FR-10 (fluxo e telas) | 8, 11, 12 |
| FR-11, FR-12 (dificuldade) | 3, 6, 8 |
| FR-13 a FR-16 (placar e recorde) | 7, 11, 12 |
| FR-17 a FR-19 (áudio) | 10, 12 |
| FR-20 a FR-22 (renderização) | 11 |
| FR-23 a FR-25 (servidor e scripts) | 1, 2 |
| NFR-01 a NFR-12 | 4 a 14 |

## Resultado esperado ao fim da geração

- 14 passos marcados `[x]`.
- `npm test` passa, com cobertura de pelo menos 80% das linhas de `src/game/`.
- Servidor responde corretamente em `http://127.0.0.1:8080`.
- A validação visual e sonora no navegador fica para o Build and Test (roteiro manual).
