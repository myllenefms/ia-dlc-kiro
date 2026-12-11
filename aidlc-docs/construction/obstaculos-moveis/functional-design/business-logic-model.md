# Business Logic Model: obstaculos-moveis

Mudanças sobre `aidlc-docs/construction/flappy-kiro/functional-design/business-logic-model.md`. A máquina de fases (`ready`, `playing`, `dying`, `gameover`), o bloqueio de reinício, a pontuação e a dificuldade continuam iguais.

## 1. Módulos

| Módulo | Mudança | Funções |
| --- | --- | --- |
| `src/game/config.js` | Constantes novas (domain-entities, seção 1) | (exports) |
| `src/game/walls.js` | Movimento das aberturas | **novas:** `decideMotion`, `advanceMotion`, `gapOffset` |
| `src/game/game.js` | Chama o sorteio e o avanço no passo `playing` | `updatePlaying` (alterada) |
| `src/game/stats.js` (novo) | Contadores diários, funções puras | `parseStats`, `recordMatch`, `statsForDay`, `serializeStats`, `isValidDate` |
| `src/main.js` | Lê e grava `flappyKiro.dailyStats`, calcula a data local, passa o resumo do dia ao desenho | (alterado) |
| `src/render/hud.js`, `src/render/renderer.js` | Linhas de contadores nos painéis | (alterados) |
| `src/render/walls.js` | **Sem mudança** (Q2 = A, sem marca visual) | |

`src/game/` continua sem DOM, sem armazenamento, sem relógio e sem `Math.random()`. A data e o `rng` entram por parâmetro.

## 2. Passo `playing` atualizado

Ordem nova (as linhas marcadas com `*` são novas):

```mermaid
flowchart TD
    A["1 velocidade pela pontuacao"]
    B["2 rola as paredes para a esquerda"]
    C["3 gera novos pares na direita"]
    D["4* se score >= 15, sorteia os pares ainda nao sorteados e nao ultrapassados"]
    E["5* avanca o movimento dos pares moveis e recalcula gapTop e gapBottom"]
    F["6 remove pares fora da tela"]
    G["7 fisica de Ghosty"]
    H["8 pontua pares ultrapassados"]
    I["9 recorde ao vivo"]
    J["10 colisao com parede, chao ou topo"]

    A --> B --> C --> D --> E --> F --> G --> H --> I --> J
```

Alternativa em texto: velocidade, rolagem, geração, **sorteio dos móveis**, **avanço do movimento**, remoção, física de Ghosty, pontuação, recorde, colisão.

Detalhes:
- **Gatilho (passo 4):** usa o `score` do **início** do quadro. No quadro em que o 15º ponto é marcado, o gatilho ainda vale "não". No quadro seguinte ele vale "sim". Essa diferença de um quadro (cerca de 16 ms) não afeta a janela de reação.
- **Passo 5 antes da colisão:** a colisão do mesmo quadro já usa a posição nova da abertura (FR-31).
- **Fases `dying` e `gameover`:** não chamam os passos 4 e 5. As paredes ficam congeladas, inclusive as móveis (FR-33).
- **Reinício:** `startGame` cria `walls` do zero com `spawnWalls`. Os pares novos não têm os campos novos, então nenhum movimento sobra (FR-34).

## 3. Sorteio: `decideMotion(walls, rng)`

Para cada par, da esquerda para a direita, que tenha `decided` diferente de `true` **e** `scored` diferente de `true`:

1. Chama `rng()`. Se o valor for menor que `MOVE_CHANCE` (0,4), o par é móvel. Senão, não é.
2. Se for móvel, chama `rng()` mais uma vez. Se o valor for menor que 0,5, `dir = 1` (desce primeiro). Senão, `dir = -1` (sobe primeiro).
3. Devolve o par com `decided: true`, `moving`, e, se móvel, `baseTop = gapTop` atual, `dir` e `moveT = 0`.

Consumo do `rng` previsível, para os testes: um valor por par ainda não sorteado, e um valor extra apenas para cada par que saiu móvel. Pares já ultrapassados nunca são sorteados depois.

## 4. Movimento: `advanceMotion(walls, dt)` e `gapOffset(wall)`

Para cada par com `moving` verdadeiro:

1. `moveT = (moveT + dt) mod MOVE_PERIOD`.
2. Calcula `s = sin(2π · moveT / MOVE_PERIOD)`, entre -1 e 1.
3. Calcula o espaço livre em cada direção a partir de `baseTop`:
   - `roomDown = GAP_TOP_MAX - baseTop`
   - `roomUp = baseTop - GAP_TOP_MIN`
4. Define a amplitude efetiva e o deslocamento:
   - Quando `s` for positivo ou zero, o par anda na direção `dir`, com amplitude `min(MOVE_AMPLITUDE, espaço livre em dir)`.
   - Quando `s` for negativo, o par anda no sentido oposto, com amplitude `min(MOVE_AMPLITUDE, espaço livre no sentido oposto)`.
   - `deslocamento = dir · (s ≥ 0 ? s · ampDir : s · ampOposta)`, em que `s` já carrega o sinal.
5. `gapTop = snap(baseTop + deslocamento)`, em que `snap(v) = round(v · 16) / 16`.
6. `gapBottom = gapTop + GAP_SIZE`.

Propriedades:
- No início (`moveT = 0`) o deslocamento é 0. Não há salto quando o par começa a se mover.
- A posição é contínua. Perto das bordas a amplitude diminui só no lado que não tem espaço. A abertura nunca sai de [40, 400].
- `gapBottom - gapTop` vale exatamente 160, porque `gapTop` é múltiplo de 1/16 e a soma é exata em ponto flutuante.
- Velocidade vertical máxima da abertura: `2π · 90 / 3 ≈ 188,5 px/s`, menor que a do pulo de Ghosty (420 px/s).
- Caso extremo: se `baseTop` estiver exatamente no limite (40 ou 400) e a direção sorteada apontar para a parede, a primeira metade do ciclo (1,5 s) é uma pausa. É raro (a posição sorteada é uniforme em [40, 400]) e foi aceito.

## 5. Janela de reação do primeiro par móvel

Valores calculados com o código real (Q1 = A: o primeiro par à frente pode ser móvel):

| Medida | Valor |
| --- | --- |
| Velocidade ao chegar a 15 pontos | 170 px/s |
| Distância da caixa de Ghosty até o primeiro par à frente | cerca de 176 px |
| Tempo até Ghosty chegar a ele | cerca de 1,04 s |
| Deslocamento da abertura nesse momento | cerca de 74 px |
| Segundo par: tempo e deslocamento | cerca de 2,6 s e cerca de 71 px no sentido oposto |
| Velocidade vertical máxima da abertura | cerca de 188,5 px/s |

Isso é o comportamento pedido: o jogador tende a perder na primeira vez, aprende e tenta de novo. O teste de viabilidade (BR-40 em `business-rules.md`) mostra que existe trajetória que passa por um par móvel.

Medição feita com um protótipo descartável sobre o código real, procurando qualquer sequência de pulos (decisão a cada 50 ms), em 432 situações iniciais (2 velocidades, 9 alturas-base, 2 direções, 4 alturas do par anterior e 3 velocidades iniciais de Ghosty):

| Cenário | Situações sem trajetória encontrada |
| --- | --- |
| Primeiro par, abertura parada | 10 de 432 |
| Primeiro par, abertura móvel | 10 de 432 (só 4 diferem das do caso parado) |
| Segundo par, abertura parada | 0 de 432 |
| Segundo par, abertura móvel | 0 de 432 |

Leitura: a abertura móvel não cria mais situações impossíveis que uma abertura parada. Todos os casos sem trajetória têm Ghosty subindo a 420 px/s a 220 px/s de rolagem, e já existiam no ciclo 1. "Sem trajetória encontrada" só garante que a busca com decisões a cada 50 ms não achou nenhuma. Uma trajetória encontrada é prova de que o par é passável.

## 6. Contadores: `src/game/stats.js`

Funções puras, sem `localStorage`, sem relógio. A data entra como texto `AAAA-MM-DD`.

- `isValidDate(texto)`: verdadeiro só para `AAAA-MM-DD` com mês de 01 a 12 e dia de 01 a 31.
- `parseStats(texto)`: lê o texto do `localStorage` como **entrada não confiável**.
  1. Se não for texto, ou o `JSON.parse` falhar, devolve `{}`.
  2. Se o resultado não for um objeto simples (por exemplo, lista, número ou `null`), devolve `{}`.
  3. Mantém só as chaves que passam em `isValidDate`. Para cada uma, exige `plays` e `reached20` inteiros entre 0 e 99999 e `reached20 <= plays`. Entradas inválidas são descartadas, as outras ficam.
  4. Poda para as 8 datas mais recentes.
- `recordMatch(stats, data, pontuacaoFinal)`: devolve **novo** objeto.
  1. Se `data` for inválida ou `pontuacaoFinal` não for número finito, devolve `stats` sem mudança.
  2. Soma 1 em `plays` do dia. Se `pontuacaoFinal >= 20`, soma 1 em `reached20`. As contagens param em 99999.
  3. Poda para as 8 datas mais recentes (ordenação do texto da data, que equivale à ordem cronológica).
- `statsForDay(stats, data)`: devolve `{ plays, reached20 }` do dia, ou zeros.
- `serializeStats(stats)`: devolve o JSON em texto.

## 7. Fluxo dos contadores no `main.js`

1. **Ao abrir a página:** `stats = parseStats(readStorage(STATS_KEY))`. Qualquer falha de leitura vira `{}` (jogo segue normalmente).
2. **A cada quadro:** calcula a data local de hoje (`AAAA-MM-DD`, de `getFullYear`, `getMonth` e `getDate`) e passa ao desenho `statsForDay(stats, hoje)`. Assim a mudança de dia à meia-noite com a página aberta é refletida.
3. **No evento `'gameOver'`:**
   1. Relê o armazenamento: `armazenado = readStorage(STATS_KEY)`. Se for `null`, usa as estatísticas da memória. Senão, usa `parseStats(armazenado)`. Isso evita que duas abas abertas apaguem a contagem uma da outra.
   2. `stats = recordMatch(base, hoje, state.score)`.
   3. `writeStorage(STATS_KEY, serializeStats(stats))`, dentro de `try/catch`. Falha de gravação é ignorada e a contagem vale só na sessão.
4. O recorde continua sendo gravado como no ciclo 1.

## 8. Telas (resumo; detalhes em `frontend-components.md`)

- **Tela inicial:** mostra os dois contadores só se `plays > 0` no dia (Q3 = B).
- **Tela de fim de jogo:** sempre mostra os dois contadores. Os valores já incluem a partida que acabou de terminar, porque `recordMatch` roda no evento `'gameOver'`, antes do próximo desenho.
- **Durante a partida e na queda de Ghosty:** nenhum contador aparece (Q5 = C dos requisitos).

## 9. Cenários de borda

| Cenário | Resultado |
| --- | --- |
| Par criado sem os campos novos (testes atuais) | Tratado como "ainda não sorteado" e, se o `score` for menor que 15, nada acontece |
| `score` chega a 15 com 3 pares à frente | Os três são sorteados no quadro seguinte, na ordem da esquerda para a direita |
| Par ultrapassado (`scored` verdadeiro) antes do sorteio | Nunca é sorteado nem se move |
| Par móvel ultrapassado | Continua se movendo até sair da tela |
| `dt` enorme ao voltar de outra aba | Já limitado a 0,05 s pelo `update` |
| Partida termina (`dying`) com pares móveis | Congelados na posição da batida |
| Reiniciar a partida | Sem campos de movimento. O sorteio recomeça aos 15 pontos |
| Pontuação final de 19 pontos | Conta uma jogada, não conta em "chegaram a 20" |
| Pontuação final de 20 pontos | Conta uma jogada e uma em "chegaram a 20" |
| Contagem chega a 99999 | Fica em 99999, sem passar |
| JSON do armazenamento adulterado | Entradas inválidas são descartadas e as válidas ficam |
| `localStorage` bloqueado | Contadores só na memória da sessão, o jogo continua |
| Duas abas abertas | Cada game over relê o armazenamento antes de somar |
| Meia-noite com a página aberta | A tela passa a mostrar o novo dia. A partida em andamento conta no dia do game over |
