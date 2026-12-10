# Business Rules: flappy-kiro

Cada regra tem um ID, o requisito de origem e os testes que a cobrem. Todos os testes ficam em `tests/*.test.js` e usam `node:test` e `node:assert/strict`, como no `tech-env.md`.

## 1. Regras do jogo (as 5 regras do `vision.md` mais o topo)

| ID | Regra | Origem |
| --- | --- | --- |
| BR-01 | Ghosty avança continuamente para a direita. Na tela, ele fica em `x = 200` e as paredes se movem para a esquerda a `speed * dt` por quadro, durante a fase `playing`. | FR-01 |
| BR-02 | Todo par de paredes tem abertura de exatamente 160 px. O topo da abertura fica entre 40 e 400 px e vem do `rng` injetado. O mesmo `rng` produz sempre a mesma altura. | FR-02 |
| BR-03 | Sem pulo, Ghosty acelera para baixo a 1400 px/s² até o máximo de 700 px/s. Com pulo, a velocidade vertical vira -420 px/s. Só sobe quando há pulo. | FR-03 |
| BR-04 | Cada par ultrapassado vale 1 ponto, uma única vez. O par é ultrapassado quando sua borda direita fica atrás da borda esquerda da caixa de colisão de Ghosty. | FR-04 |
| BR-05 | Sobreposição da caixa de Ghosty com uma parede encerra a partida. Encostar na borda sem sobrepor não conta. | FR-05 |
| BR-06 | Caixa de Ghosty abaixo do chão (`hitbox.y + hitbox.h > 600`) encerra a partida. | FR-05 |
| BR-07 | Caixa de Ghosty acima do topo (`hitbox.y < 0`) encerra a partida. | FR-06 |

## 2. Regras de física e tempo

| ID | Regra | Origem |
| --- | --- | --- |
| BR-08 | O tempo do passo é `dt` em segundos, limitado a 0,05 s. `dt` não finito ou menor ou igual a zero vale 0. A velocidade do jogo não depende do FPS. | NFR-02 |
| BR-09 | Os valores de física partem dos exemplos do `tech-env.md` (`GRAVITY` 1400, `FLAP_VELOCITY` -420, `MAX_FALL_SPEED` 700). Se a verificação no navegador mostrar que o jogo ficou injusto, os valores são ajustados no código e registrados no Build and Test. | `tech-env.md` |
| BR-10 | `stepGhost` e as demais funções de `src/game/` não alteram os objetos recebidos. Sempre devolvem objetos novos. | NFR-03 |
| BR-11 | `src/game/` não usa `Math.random()`. A aleatoriedade entra pelo parâmetro `rng`. | `tech-env.md` |

## 3. Regras de paredes

| ID | Regra | Origem |
| --- | --- | --- |
| BR-12 | O primeiro par nasce em `x = 800`. Cada par seguinte nasce em `x = últimoPar.x + 260`, quando o último par chega a `x <= 540`. | FR-02 |
| BR-13 | Um par é removido quando `x + width < 0`. | FR-02 |
| BR-14 | Na fase `dying` e `gameover`, as paredes não se movem nem nascem. | Design Q8 = B |

## 4. Regras de dificuldade

| ID | Regra | Origem |
| --- | --- | --- |
| BR-15 | `scrollSpeed(score) = min(220, 140 + 10 * floor(score / 5))`. A abertura e o espaçamento não mudam. | FR-11, Design Q6 = B |
| BR-16 | A velocidade é recalculada a cada quadro com a pontuação atual. | FR-11 |

## 5. Regras de fases e entrada

| ID | Regra | Origem |
| --- | --- | --- |
| BR-17 | Em `ready`, ESPAÇO inicia a partida. Esse primeiro ESPAÇO não gera pulo nem som de pulo. Ghosty começa em `y = 300` com `vy = 0` e cai até o jogador pular. | FR-08, Design Q5 = A |
| BR-18 | Em `playing`, cada novo pressionamento de ESPAÇO gera um pulo e o evento `'flap'`. Segurar a tecla não repete o pulo. | FR-03, FR-10 |
| BR-19 | Na batida, a fase muda para `dying`, o evento `'gameOver'` é emitido uma única vez e as paredes param. | FR-05, FR-17 |
| BR-20 | Em `dying`, Ghosty cai por gravidade, sem colidir com paredes e sem aceitar pulo, até a caixa encostar no chão. Então a fase muda para `gameover`. | Design Q8 = B |
| BR-21 | Em `gameover`, ESPAÇO só reinicia quando `sinceCrash >= 1,0 s`. O tempo conta a partir da batida, inclusive durante a queda. Um ESPAÇO dentro do bloqueio é ignorado e não fica guardado. | Design Q7 = B |
| BR-22 | O reinício cria uma partida nova e já em andamento (`playing`), com pontuação 0, paredes novas e Ghosty na posição inicial. O recorde é mantido. | FR-09 |
| BR-23 | A tecla M liga e desliga o som em qualquer fase. Não altera o estado do jogo. | FR-19 |

## 6. Regras de pontuação e recorde

| ID | Regra | Origem |
| --- | --- | --- |
| BR-24 | O recorde exibido é `max(recorde anterior, pontuação atual)` e sobe ao vivo durante a partida. | FR-13, FR-15 |
| BR-25 | `newRecord` fica `true` na primeira vez em que a pontuação passa do recorde da partida. Pontuação igual ao recorde ou 0 não é novo recorde. | Design Q10 = A |
| BR-26 | O recorde é gravado no `localStorage` quando o evento `'gameOver'` chega. | FR-15 |

## 7. Regras de validação de dados externos

| ID | Regra | Origem |
| --- | --- | --- |
| BR-27 | `parseHighScore(texto)` devolve um inteiro entre 0 e 999999 quando o texto é só dígitos decimais (sem sinal, sem ponto, sem expoente, sem espaços). Qualquer outro valor (ausente, vazio, `null`, negativo, decimal, `1e3`, `0x10`, `NaN`, texto, acima de 999999) devolve 0. | FR-14 |
| BR-28 | `parseSoundSetting(texto)` devolve `false` somente para `'0'`. Qualquer outro valor, inclusive ausente, devolve `true`. | FR-19 |
| BR-29 | Falha ao ler ou gravar no `localStorage` nunca interrompe o jogo. | FR-16 |

## 8. Mensagens exibidas (português do Brasil)

| Onde | Texto |
| --- | --- |
| Tela inicial | Título "Flappy Kiro" e "Pressione ESPAÇO para começar" |
| Game over | "Fim de jogo", "Pontos: N", "Recorde: M", e "Novo recorde!" quando `newRecord` é `true` |
| Game over, instrução | "Pressione ESPAÇO para jogar de novo", mostrada só quando o reinício já é permitido (depois de Ghosty chegar ao chão e de 1,0 s desde a batida) |
| Barra de placar | "Pontos: N \| Recorde: M" (centro) e "Som: ligado (M)" ou "Som: desligado (M)" (direita) |

## 9. Mapa de testes por regra

| Regra | Teste (arquivo) | O que verifica |
| --- | --- | --- |
| BR-01 | `tests/game.test.js` | Em `playing`, `x` das paredes diminui `speed * dt` e Ghosty não muda de `x` |
| BR-02 | `tests/physics.test.js`, `tests/walls.test.js` | Abertura de 160 px e margens com `rng` em 0, 0,5 e 0,999999. Mesmo `rng`, mesma altura |
| BR-03 | `tests/physics.test.js` | Gravidade, pulo e limite de queda (testes do `tech-env.md`) |
| BR-04 | `tests/game.test.js` | Par ultrapassado vale 1 ponto, uma só vez. Dois pares valem 2 |
| BR-05 | `tests/game.test.js`, `tests/physics.test.js` | Sobreposição encerra. Encostar na borda não encerra |
| BR-06 | `tests/game.test.js` | Chão encerra a partida |
| BR-07 | `tests/game.test.js` | Topo encerra a partida |
| BR-08 | `tests/game.test.js` | `dt` grande limitado. `dt` zero, negativo e `NaN` não movem nada |
| BR-10 | `tests/physics.test.js`, `tests/game.test.js` | Objetos de entrada congelados (`Object.freeze`) não geram erro |
| BR-11 | `tests/game.test.js` | Verifica que `src/game/` não contém `Math.random` (leitura dos arquivos) |
| BR-12, BR-13 | `tests/walls.test.js` | Espaçamento exato de 260 px, nascimento e remoção |
| BR-14, BR-19, BR-20 | `tests/game.test.js` | Paredes paradas após a batida. Um único evento `'gameOver'`. Ghosty cai até o chão |
| BR-15, BR-16 | `tests/difficulty.test.js` | Valores nas fronteiras (0, 4, 5, 39, 40, 1000) e entradas inválidas |
| BR-17, BR-18 | `tests/game.test.js` | Primeiro ESPAÇO só inicia. Pulo emite `'flap'` só em `playing` |
| BR-21, BR-22 | `tests/game.test.js` | Reinício bloqueado antes de 1,0 s. Funciona depois. Partida limpa e recorde mantido |
| BR-24, BR-25 | `tests/game.test.js` | Recorde ao vivo. Novo recorde só quando maior que o anterior e maior que 0 |
| BR-27, BR-28 | `tests/settings.test.js` | Tabela de entradas válidas e inválidas |
| BR-26, BR-29, BR-23 | Verificação manual no navegador | Recorde sobrevive ao recarregar. Jogo funciona com `localStorage` bloqueado. Tecla M |
| Servidor | `tests/serve.test.js` | Testes do `tech-env.md` (caminhos seguros e bloqueio de pastas ocultas) |

Os testes de `physics.test.js` e `serve.test.js` do `tech-env.md` entram como estão. Os demais seguem o mesmo estilo.
