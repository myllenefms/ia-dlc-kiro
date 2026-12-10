# Business Logic Model: flappy-kiro

## 1. Módulos de `src/game/` e responsabilidades

| Módulo | Responsabilidade | Funções principais |
| --- | --- | --- |
| `config.js` | Constantes de configuração | (apenas exports) |
| `physics.js` | Física e colisão básica, no padrão do `tech-env.md` | `stepGhost`, `intersects`, `createWallPair`, `GRAVITY`, `FLAP_VELOCITY`, `MAX_FALL_SPEED` |
| `walls.js` | Ciclo de vida das paredes | `scrollWalls`, `spawnWalls`, `removeOffscreen`, `wallRects`, `markScored` |
| `difficulty.js` | Velocidade por pontuação | `scrollSpeed(score)` |
| `settings.js` | Validação de dados lidos do armazenamento | `parseHighScore`, `parseSoundSetting` |
| `game.js` | Máquina de estados e passo de simulação | `createInitialState`, `startGame`, `update`, `ghostHitbox` |

Dependências permitidas: `game.js` usa os demais módulos de `src/game/`. Nenhum módulo importa `src/render/`, `src/audio.js`, DOM ou `localStorage`. Nenhum módulo usa `Math.random()`: o `rng` (retorna valor em [0, 1)) entra por parâmetro.

## 2. Máquina de estados

```mermaid
flowchart TD
    Ready["ready - tela inicial"]
    Playing["playing - partida em andamento"]
    Dying["dying - Ghosty cai ate o chao"]
    Over["gameover - tela de fim"]

    Ready -->|ESPACO| Playing
    Playing -->|colisao com parede, chao ou topo| Dying
    Dying -->|Ghosty chega ao chao| Over
    Over -->|ESPACO apos 1 s da batida| Playing
```

Alternativa em texto:

```text
ready    --ESPACO--------------------------------> playing
playing  --colisao (parede, chao ou topo)--------> dying
dying    --Ghosty chega ao chao------------------> gameover
gameover --ESPACO, com sinceCrash >= 1,0 s-------> playing (nova partida)
```

Em qualquer fase, a tecla M liga e desliga o som. Isso não passa pela lógica do jogo (é tratado no `main.js`).

## 3. Passo de simulação: `update(state, dt, input, rng)`

Retorna `{ state, events }`. Nunca altera o estado recebido.

### 3.1 Preparação (todas as fases)
1. `dt` seguro: se `dt` não for número finito positivo, vale 0. Senão, `dt = min(dt, MAX_DT)`.
2. Escolhe o tratamento pela fase.

### 3.2 Fase `ready`
- Nada se move.
- Se `input.flap`: retorna `startGame(state, rng)` (fase `playing`, sem pulo e sem evento `'flap'`).

### 3.3 Fase `playing`
Ordem fixa:
1. `speed = scrollSpeed(score)`.
2. **Rolagem**: cada parede move `x -= speed * dt`.
3. **Geração**: enquanto a última parede estiver em `x <= 800 - WALL_SPACING`, cria um par em `x = últimaParede.x + WALL_SPACING` com `createWallPair(x, rng, cfg)`.
4. **Remoção**: descarta pares com `x + width < 0`.
5. **Física de Ghosty**: `ghost = stepGhost(ghost, dt, input.flap)`. Se `input.flap`, acrescenta o evento `'flap'`.
6. **Pontuação**: para cada par com `scored === false` e `x + width < hitbox.x` (borda direita da parede atrás da borda esquerda da caixa de Ghosty), marca `scored = true` e soma 1 ponto.
7. **Recorde ao vivo**: se `score > highScore`, `highScore = score` e `newRecord = true`.
8. **Colisão** (usando a caixa de colisão de Ghosty):
   - com qualquer retângulo de parede (`intersects`);
   - com o chão: `hitbox.y + hitbox.h > 600`;
   - com o topo: `hitbox.y < 0`.
9. **Se houve colisão**: `phase = 'dying'`, `sinceCrash = 0`, ajusta `ghost.y` para manter a caixa dentro de [0, 600], zera `ghost.vy` e acrescenta o evento `'gameOver'`.

### 3.4 Fase `dying`
- As paredes ficam paradas.
- A entrada `flap` é ignorada.
- `sinceCrash += dt`.
- `ghost = stepGhost(ghost, dt, false)`: Ghosty cai por gravidade, sem colidir com paredes.
- Se `hitbox.y + hitbox.h >= 600`: ajusta `ghost.y` para a caixa encostar no chão, `vy = 0` e `phase = 'gameover'`.

### 3.5 Fase `gameover`
- Tudo parado.
- `sinceCrash += dt`.
- Se `input.flap` e `sinceCrash >= RESTART_LOCK`: retorna `startGame(state, rng)`. O `highScore` é mantido.
- Caso contrário, o `flap` é ignorado.

## 4. Geração das paredes

- **Primeiro par** (ao iniciar a partida): `createWallPair(FIRST_WALL_X, rng, cfg)`. O par entra pela borda direita e leva cerca de 4 s para chegar a Ghosty (cerca de 590 px de distância a 140 px/s).
- **Pares seguintes**: sempre a `WALL_SPACING` do anterior, calculados a partir da posição do anterior. Assim o espaçamento fica exato, mesmo com `dt` variável.
- **Altura da abertura**: `gapTop = MIN_MARGIN + floor(rng() * (range + 1))`, com `range = 600 - 2*40 - 160 = 360`. O tamanho da abertura é sempre 160.
- **Remoção**: o par sai da lista quando está totalmente fora da tela, pela esquerda.

## 5. Dificuldade: `scrollSpeed(score)`

```text
scrollSpeed(score) = min(MAX_SPEED, BASE_SPEED + SPEED_STEP * floor(score / SPEED_STEP_EVERY))
```

| Pontuação | Velocidade (px/s) |
| --- | --- |
| 0 a 4 | 140 |
| 5 a 9 | 150 |
| 10 a 14 | 160 |
| 35 a 39 | 210 |
| 40 ou mais | 220 (máximo) |

A abertura (160 px) e o espaçamento (260 px) não mudam. Com `score` inválido (negativo ou não numérico), vale a velocidade base.

## 6. Persistência do recorde e do som

Fluxo no `main.js` (a lógica de validação fica em `src/game/settings.js`):

1. **Ao abrir a página**:
   1. Tenta ler `localStorage.getItem(HIGH_SCORE_KEY)` dentro de `try/catch`.
   2. `highScore = parseHighScore(texto)`. Valor ausente, não numérico, negativo, decimal, notação científica ou acima de `MAX_STORED_SCORE` vira 0.
   3. Tenta ler `localStorage.getItem(SOUND_KEY)` e aplica `parseSoundSetting(texto)`. Qualquer valor diferente de `'0'` e `'1'` vira "ligado".
   4. Se o acesso ao `localStorage` lançar erro, usa os padrões (recorde 0, som ligado) e continua o jogo.
2. **Ao receber o evento `'gameOver'`**: grava `String(state.highScore)` na chave do recorde, dentro de `try/catch`. Uma falha na gravação é ignorada e o recorde fica só na sessão.
3. **Ao apertar M**: inverte o estado do som e grava `'1'` ou `'0'`, dentro de `try/catch`.

## 7. Fluxo de um quadro no `main.js`

```text
requestAnimationFrame(agora)
  dt = (agora - ultimoQuadro) / 1000        (0 no primeiro quadro)
  input = { flap: espacoPressionadoDesdeOUltimoQuadro }
  { state, events } = update(state, dt, input, Math.random)
  para cada evento: 'flap' -> toca jump | 'gameOver' -> toca game_over e grava recorde
  render(state, { dt, soundOn })
  limpa a marca de ESPACO
  agenda o proximo quadro
```

`Math.random` é passado como `rng` só no `main.js`, que fica fora de `src/game/`. Nos testes, o `rng` é uma função fixa ou uma sequência determinística.

## 8. Cenários de borda tratados

| Cenário | Resultado |
| --- | --- |
| `dt` enorme ao voltar de outra aba | Limitado a 0,05 s |
| `dt` zero, negativo ou `NaN` | Tratado como 0 (nada se move) |
| Colisão com o chão e com parede no mesmo quadro | Uma única transição para `dying` e um único evento `'gameOver'` |
| Tecla de espaço segurada | Só o primeiro pressionamento conta (`event.repeat` é ignorado no `main.js`) |
| ESPAÇO durante `dying` | Ignorado |
| ESPAÇO durante o bloqueio de 1 s | Ignorado, sem guardar o pressionamento |
| Ghosty bate no topo | Ghosty é reposicionado dentro da área de jogo e cai |
| Primeira partida: Ghosty começa caindo | Cai cerca de 0,6 s até o chão se o jogador não pular. O pulo só começa no segundo ESPAÇO (Design Q5 = A) |
| Pontuação igual ao recorde | Não é novo recorde (`newRecord` exige `score > highScore`) |
| Pontuação 0 | Nunca mostra "Novo recorde!" |
| `localStorage` indisponível | Jogo funciona, recorde e som só valem na sessão |
