# Domain Entities: flappy-kiro

Todas as entidades abaixo vivem em `src/game/` (lógica pura, sem DOM, sem `Math.random()`). Unidades: pixels (px) e segundos (s). Eixo Y cresce para baixo. A área de jogo mede 800 x 600 px. A barra de placar fica abaixo, em 600 a 650 px, e não faz parte da área de jogo.

## 1. Configuração (`src/game/config.js`)

Constantes imutáveis. Os valores de física continuam em `physics.js`, como no exemplo do `tech-env.md` (`GRAVITY`, `FLAP_VELOCITY`, `MAX_FALL_SPEED`).

| Constante | Valor | Origem |
| --- | --- | --- |
| `PLAYFIELD_WIDTH` | 800 | Q5 dos requisitos |
| `PLAYFIELD_HEIGHT` | 600 | Q5 dos requisitos |
| `HUD_HEIGHT` | 50 | Q5 dos requisitos (canvas total de 800 x 650) |
| `GHOST_X` | 200 (centro horizontal de Ghosty) | Design Q4 = B |
| `GHOST_START_Y` | 300 (centro vertical inicial) | Design Q5 |
| `GHOST_WIDTH` x `GHOST_HEIGHT` | 34 x 41 (tamanho desenhado do sprite) | Design Q1 = A |
| `HITBOX_SCALE` | 0,7 (caixa de colisão de cerca de 23,8 x 28,7 px, centralizada no sprite) | Design Q2 = A |
| `GAP_SIZE` | 160 | Q6 dos requisitos |
| `MIN_MARGIN` | 40 (distância mínima entre a abertura e o topo ou o chão) | Exemplo do `tech-env.md` |
| `WALL_WIDTH` | 60 | Design Q3 = B |
| `WALL_SPACING` | 260 (distância entre o início de um par e o do próximo) | Design Q3 = B |
| `FIRST_WALL_X` | 800 (borda esquerda do primeiro par ao iniciar) | Decisão de design |
| `BASE_SPEED` | 140 px/s | Design Q6 = B |
| `SPEED_STEP` | 10 px/s | Design Q6 = B |
| `SPEED_STEP_EVERY` | 5 pontos | Design Q6 = B |
| `MAX_SPEED` | 220 px/s | Design Q6 = B |
| `MAX_DT` | 0,05 s | `tech-env.md` |
| `RESTART_LOCK` | 1,0 s (contado a partir da batida) | Design Q7 = B |
| `MAX_STORED_SCORE` | 999999 | Decisão de design (limite do valor lido do `localStorage`) |
| `HIGH_SCORE_KEY` | `flappyKiro.highScore` | Decisão de design |
| `SOUND_KEY` | `flappyKiro.soundOn` | Decisão de design |

Parâmetros de parede para `createWallPair`: `{ gapSize: GAP_SIZE, minMargin: MIN_MARGIN, playfieldHeight: PLAYFIELD_HEIGHT, width: WALL_WIDTH }`. A abertura fica entre `gapTop` mínimo de 40 e máximo de 400 (`600 - 40 - 160`).

## 2. Ghost

Estado dinâmico de Ghosty. A posição horizontal é fixa (`GHOST_X`) e não faz parte do estado.

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `y` | número (px) | Centro vertical de Ghosty |
| `vy` | número (px/s) | Velocidade vertical. Negativa sobe, positiva desce |

Caixa de colisão (derivada, não armazenada): `ghostHitbox(ghost)` devolve `{ x: GHOST_X - w/2, y: ghost.y - h/2, w, h }`, com `w = GHOST_WIDTH * HITBOX_SCALE` e `h = GHOST_HEIGHT * HITBOX_SCALE`.

## 3. WallPair

Par de paredes (uma de cima e uma de baixo). Mesmo formato do exemplo do `tech-env.md`.

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `x` | número (px) | Borda esquerda do par |
| `width` | número (px) | Largura (`WALL_WIDTH`) |
| `gapTop` | inteiro (px) | Topo da abertura. A parede de cima ocupa de 0 a `gapTop` |
| `gapBottom` | inteiro (px) | Base da abertura (`gapTop + GAP_SIZE`). A parede de baixo ocupa de `gapBottom` a 600 |
| `scored` | booleano | `true` depois que o par já valeu ponto |

Retângulos derivados para colisão: `{ x, y: 0, w: width, h: gapTop }` e `{ x, y: gapBottom, w: width, h: 600 - gapBottom }`.

## 4. GameState

Estado completo de uma partida. É imutável: cada passo devolve um objeto novo.

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `phase` | `'ready'` \| `'playing'` \| `'dying'` \| `'gameover'` | Fase atual |
| `ghost` | Ghost | Estado de Ghosty |
| `walls` | WallPair[] | Pares ativos, do mais à esquerda para o mais à direita |
| `score` | inteiro >= 0 | Pontuação da partida |
| `highScore` | inteiro >= 0 | Recorde exibido. Sobe junto com a pontuação assim que a supera |
| `newRecord` | booleano | `true` se o recorde foi superado nesta partida |
| `sinceCrash` | número (s) | Tempo desde a batida. Vale 0 antes da batida |

Valores iniciais (`createInitialState(highScore)`): `phase: 'ready'`, `ghost: { y: 300, vy: 0 }`, `walls: []`, `score: 0`, `highScore` recebido (já validado), `newRecord: false`, `sinceCrash: 0`.

Início e reinício de partida (`startGame(state, rng)`): `phase: 'playing'`, `ghost: { y: 300, vy: 0 }`, `walls: [primeiro par em FIRST_WALL_X]`, `score: 0`, `newRecord: false`, `sinceCrash: 0`. O `highScore` é mantido.

## 5. Input

Objeto que o `main.js` passa a cada quadro: `{ flap: boolean }`. `flap` é `true` quando houve um novo pressionamento de ESPAÇO desde o quadro anterior (sem repetição automática da tecla).

## 6. GameEvent

Lista de textos devolvida junto com o novo estado, para o `main.js` agir sem que a lógica conheça áudio ou armazenamento.

| Evento | Quando | Ação do `main.js` |
| --- | --- | --- |
| `'flap'` | Um pulo foi aplicado na fase `playing` | Tocar `jump.wav` |
| `'gameOver'` | Transição de `playing` para `dying` | Tocar `game_over.wav` e gravar `highScore` no `localStorage` |

## 7. Preferências persistidas (fora de `src/game/`)

| Dado | Chave | Formato gravado | Leitura validada por |
| --- | --- | --- | --- |
| Recorde | `flappyKiro.highScore` | Texto com inteiro decimal | `parseHighScore(texto)` |
| Som ligado | `flappyKiro.soundOn` | `'1'` ligado, `'0'` desligado | `parseSoundSetting(texto)` |

As funções de leitura ficam em `src/game/settings.js` (puras, recebem texto e devolvem valor seguro). O acesso ao `localStorage` fica no `main.js`.

## 8. Relações entre entidades

```text
GameState 1 --- 1 Ghost
GameState 1 --- 0..n WallPair   (em geral 3 a 4 pares ao mesmo tempo)
update(GameState, dt, Input, rng) --> { state: GameState, events: GameEvent[] }
```

Com paredes a cada 260 px e área de jogo de 800 px, há no máximo 4 pares vivos ao mesmo tempo.
