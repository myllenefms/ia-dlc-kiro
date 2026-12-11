# Domain Entities: obstaculos-moveis

Mudanças sobre o modelo do ciclo 1 (`aidlc-docs/construction/flappy-kiro/functional-design/domain-entities.md`). Tudo o que não aparece aqui continua como estava. Unidades: px e segundos. O eixo Y cresce para baixo.

## 1. Constantes novas (`src/game/config.js`)

| Constante | Valor | Origem |
| --- | --- | --- |
| `MOVE_TRIGGER_SCORE` | 15 | PRF e requisito FR-26 |
| `MOVE_CHANCE` | 0,4 | Requisitos Q1 = B (FR-27) |
| `MOVE_AMPLITUDE` | 90 px (para cada lado) | Requisitos Q3 = B (FR-28) |
| `MOVE_PERIOD` | 3 s | Requisitos Q3 = B (FR-28) |
| `GAP_TOP_MIN` | `MIN_MARGIN` (40) | Limite de FR-29. Mesmo mínimo da geração |
| `GAP_TOP_MAX` | `PLAYFIELD_HEIGHT - MIN_MARGIN - GAP_SIZE` (400) | Limite de FR-29. Mesmo máximo da geração |
| `GAP_SNAP` | 16 (posição da abertura quantizada em 1/16 px) | Decisão técnica: mantém `gapBottom - gapTop` exatamente igual a 160 (ver BR-35) |
| `STATS_REACH_SCORE` | 20 | PRF, FR-37 |
| `STATS_KEEP_DAYS` | 8 | Requisitos Q6 = C (FR-39) |
| `MAX_STORED_COUNT` | 99999 | Decisão técnica (limite de uma contagem lida ou gravada) |
| `STATS_KEY` | `flappyKiro.dailyStats` | FR-39 |

As constantes do ciclo 1 (abertura 160, espaçamento 260, velocidades 140 a 220, `RESTART_LOCK` e demais) não mudam.

## 2. WallPair (campos novos)

Os cinco campos do ciclo 1 (`x`, `width`, `gapTop`, `gapBottom`, `scored`) continuam. Cinco campos novos, **todos opcionais**: um par sem eles (como os criados por `createWallPair` e pelos testes atuais) se comporta como antes.

| Campo | Tipo | Significado |
| --- | --- | --- |
| `decided` | booleano | `true` depois que o par já passou pelo sorteio "móvel ou não". Ausente ou `false` vale "ainda não sorteado" |
| `moving` | booleano | `true` se o par é móvel. Só faz sentido com `decided` verdadeiro |
| `baseTop` | número (px) | Posição sorteada do topo da abertura, que serve de centro do movimento. Só nos pares móveis |
| `dir` | `1` ou `-1` | Direção do primeiro movimento: `1` desce, `-1` sobe. Só nos pares móveis |
| `moveT` | número (s, de 0 até menos que `MOVE_PERIOD`) | Tempo de movimento do par. Só nos pares móveis |

Para um par móvel, `gapTop` e `gapBottom` passam a ser recalculados a cada quadro. A colisão, a pontuação e o desenho continuam lendo só esses dois campos.

## 3. GameState

Sem campos novos. O gatilho usa o `score` que já existe e o tempo vive dentro de cada par.

## 4. Estatísticas diárias (`DailyStats`)

Objeto simples: uma entrada por data (`AAAA-MM-DD`, data local do navegador).

```json
{
  "2026-12-11": { "plays": 3, "reached20": 1 },
  "2026-12-12": { "plays": 7, "reached20": 2 }
}
```

| Campo | Tipo | Regra |
| --- | --- | --- |
| chave (data) | texto | `AAAA-MM-DD`, mês de 01 a 12 e dia de 01 a 31 |
| `plays` | inteiro de 0 a 99999 | Partidas que chegaram ao game over no dia |
| `reached20` | inteiro de 0 a `plays` | Dessas, as que terminaram com 20 pontos ou mais |

- **Retenção:** no máximo as 8 datas mais recentes (`STATS_KEEP_DAYS`). Contam dias com pelo menos uma partida registrada.
- **Resumo do dia** (`DayCounts`): `{ plays, reached20 }`. É o que o desenho recebe. Um dia sem entrada vale `{ plays: 0, reached20: 0 }`.
- **Chave no `localStorage`:** `flappyKiro.dailyStats`, com o JSON acima.
- **Tamanho máximo:** menos de 1 KB.

## 5. Eventos

Sem eventos novos. O evento `'gameOver'` do ciclo 1 basta: no instante dele, `state.score` já tem a pontuação final.

## 6. Relações

```text
GameState 1 --- 0..n WallPair   (cada par pode ser fixo ou móvel)
DailyStats 1 --- 0..8 DayCounts (por data)
update(GameState, dt, Input, rng) --> { state, events }       (sem mudança de assinatura)
recordMatch(DailyStats, data, pontuação) --> DailyStats       (nova, em src/game/stats.js)
```
