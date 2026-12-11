# Frontend Components: obstaculos-moveis

Mudanças sobre `aidlc-docs/construction/flappy-kiro/functional-design/frontend-components.md`. Esses módulos não têm testes automatizados (`tech-env.md`). A validação é manual no navegador, com a ajuda do script descartável do Build and Test.

## 1. Resumo das mudanças

| Arquivo | Mudança |
| --- | --- |
| `src/render/walls.js` | **Nenhuma** (Q2 = A, sem marca visual nos pares móveis). Ele já lê `gapTop` e `gapBottom` a cada quadro |
| `src/render/renderer.js` | `render(state, view)` recebe `view.dayCounts` (`{ plays, reached20 }`) e repassa ao `drawHud` e ao `drawOverlay` |
| `src/render/hud.js` | Linhas de contadores nos painéis da tela inicial e da tela de fim de jogo |
| `src/main.js` | Leitura e gravação do `localStorage` (`flappyKiro.dailyStats`), data local e `view.dayCounts` |
| `index.html`, `src/audio.js`, `render/background.js`, `render/ghost.js` | Sem mudança |

## 2. `src/main.js`

### Estado local novo
- `stats` (objeto `DailyStats`), inicializado por `parseStats(readStorage(STATS_KEY))` ao abrir a página.

### Função nova
- `todayLocal()` devolve a data local como `AAAA-MM-DD`, montada com `getFullYear`, `getMonth` e `getDate` de `new Date()`, com mês e dia de dois dígitos. Fica no `main.js` porque `src/game/` não lê relógio.

### Evento `'gameOver'` (alterado)
1. Toca `game_over.wav` e grava o recorde, como antes.
2. Relê o armazenamento (`readStorage(STATS_KEY)`). Se o resultado não for `null`, a base é `parseStats(resultado)`. Senão, a base é `stats` da memória.
3. `stats = recordMatch(base, todayLocal(), state.score)`.
4. `writeStorage(STATS_KEY, serializeStats(stats))`, dentro do `try/catch` que já existe na função `writeStorage`.

### Quadro (alterado)
- `renderer.render(state, { dt, soundOn, dayCounts: statsForDay(stats, todayLocal()) })`. A data é recalculada a cada quadro, então a mudança de dia à meia-noite aparece sem recarregar.

## 3. `src/render/hud.js`

### Textos (português do Brasil)

| Onde | Texto |
| --- | --- |
| Tela inicial | "Jogadas hoje: N" e "Chegaram a 20 pontos hoje: M", só quando `plays > 0` no dia (Q3 = B). Se `plays = 0`, as duas linhas não aparecem |
| Tela de fim de jogo | As mesmas duas linhas, **sempre**. Os valores já incluem a partida que acabou de terminar |
| Durante `playing` e `dying` | Nenhuma linha de contador |

### Layout

**Tela inicial** (painel hoje com 160 px de altura, em y = 220):
- Quando houver contadores, o painel cresce para 215 px de altura, em y = 195, para continuar centralizado.
- As duas linhas ficam abaixo de "Pressione ESPAÇO para começar", com fonte de 16 px, nas posições y = 380 e y = 405.

**Tela de fim de jogo** (painel hoje com 250 px de altura, em y = 190):
- O painel cresce para 305 px de altura, em y = 165, para continuar centralizado.
- Sequência de linhas, de cima para baixo: "Fim de jogo", "Pontos: N", "Recorde: M", "Novo recorde!" (quando houver), as duas linhas dos contadores (16 px) e, por último, a instrução de reinício (quando `canRestart`).
- Quando a mensagem "Novo recorde!" não aparece, os contadores sobem para ocupar o lugar dela, sem deixar espaço vazio.

Valores de y e de altura são pontos de partida e podem ser ajustados na verificação visual.

### Assinaturas
- `drawHud(ctx, state, soundOn)` não muda.
- `drawOverlay(ctx, state, dayCounts)` ganha o terceiro parâmetro. Quando `dayCounts` for `undefined`, desenha como antes (compatível com o ciclo 1).

## 4. `src/render/renderer.js`

- `render(state, { dt, soundOn, dayCounts })` repassa `dayCounts` a `drawOverlay`. Nada mais muda, inclusive a exceção do ciclo 1 de desenhar Ghosty depois do painel na tela inicial.

## 5. `src/render/walls.js`

Sem mudança. Os pares móveis são desenhados exatamente como os fixos, porque `gapTop` e `gapBottom` já refletem a posição atual no quadro.

## 6. Fluxos de interação

| Fluxo | Passos |
| --- | --- |
| Primeira vez no dia | Abre o jogo. Tela inicial sem contadores (nenhuma jogada hoje). Joga e termina. A tela de fim mostra "Jogadas hoje: 1" e "Chegaram a 20 pontos hoje: 0" |
| Partida com 20 ou mais pontos | Ao terminar, "Jogadas hoje" soma 1 e "Chegaram a 20 pontos hoje" também |
| Segunda partida do dia | Na tela inicial depois de recarregar, os contadores aparecem com os valores do dia |
| Fase dos obstáculos móveis | Aos 15 pontos alguns pares ainda não ultrapassados começam a subir e descer. Sem marca visual. A colisão acompanha a posição vista na tela |
| Dia seguinte | Os contadores recomeçam em 0. O dia anterior continua no `localStorage` por até 8 dias |
| Ler dias anteriores | No console do navegador: `localStorage.getItem('flappyKiro.dailyStats')` |

## 7. Pontos de verificação manual (Build and Test)

- O movimento é suave, sem salto quando o par começa a se mover nem quando chega perto das bordas.
- A abertura nunca sai da área de jogo e nunca fica menor que 160 px.
- A colisão acompanha o que se vê na tela (sem bater "no ar").
- Painéis com os textos exatos da seção 3, com acentos corretos, sem texto fora do painel.
- Os contadores aparecem só nas duas telas e somam certo ao final de cada partida.
- Recarregar a página mantém os contadores do dia. Em outro dia, recomeçam em 0.
- Com `localStorage` bloqueado, o jogo funciona e os contadores valem só na sessão.
- Console sem erros.
