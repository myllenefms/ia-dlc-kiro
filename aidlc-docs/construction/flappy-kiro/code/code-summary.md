# Code Summary: flappy-kiro

Resumo da geração de código (Code Generation, Parte 2). O código-fonte fica na raiz do workspace, não em `aidlc-docs/`.

## Arquivos criados

### Configuração e servidor
| Arquivo | Conteúdo |
| --- | --- |
| `package.json` | Scripts `start` e `test`, sem dependências (idêntico ao `tech-env.md`) |
| `scripts/serve.mjs` | Servidor estático só em `127.0.0.1`, só `GET`, sem pastas ocultas (código do `tech-env.md`) |
| `README.md` | Atualizado: como jogar, controles, testes, estrutura e a nota sobre Node 22 |

### Lógica do jogo (`src/game/`, pura)
| Arquivo | Conteúdo | Regras |
| --- | --- | --- |
| `config.js` | Constantes: tamanhos, Ghosty, paredes, dificuldade, tempos, chaves do `localStorage` | todas |
| `physics.js` | `stepGhost`, `intersects`, `createWallPair`, `GRAVITY`, `FLAP_VELOCITY`, `MAX_FALL_SPEED` (código do `tech-env.md`) | BR-02, BR-03, BR-05, BR-10 |
| `walls.js` | `scrollWalls`, `spawnWalls`, `removeOffscreen`, `wallRects`, `markScored` | BR-04, BR-12, BR-13 |
| `difficulty.js` | `scrollSpeed(score)` | BR-15, BR-16 |
| `settings.js` | `parseHighScore`, `parseSoundSetting` | BR-27, BR-28 |
| `game.js` | `createInitialState`, `startGame`, `update`, `ghostHitbox`, `canRestart` | BR-01, BR-05 a BR-08, BR-14, BR-17 a BR-22, BR-24, BR-25 |

### Interface
| Arquivo | Conteúdo |
| --- | --- |
| `index.html` | Página única, `lang="pt-BR"`, `canvas#game` de 800 x 650 com `data-testid="game-canvas"` |
| `src/main.js` | Teclado (ESPAÇO e M), game loop com `requestAnimationFrame`, `localStorage` com `try/catch`, ponte entre eventos e áudio |
| `src/audio.js` | `createAudio` com `unlock`, `play`, `setEnabled`. Falhas de reprodução são ignoradas |
| `src/render/renderer.js` | Ordem de desenho do quadro e deslocamento das nuvens |
| `src/render/background.js` | Fundo azul, nuvens e o helper `roundedRect` |
| `src/render/walls.js` | Paredes verdes com tampa |
| `src/render/ghost.js` | Sprite de Ghosty, com círculo branco de fallback |
| `src/render/hud.js` | Barra de placar e telas de início e de fim de jogo |

### Testes (`tests/`)
| Arquivo | Testes | Cobre |
| --- | --- | --- |
| `serve.test.js` | 2 | Caminhos seguros e bloqueio de pastas ocultas |
| `physics.test.js` | 9 | Gravidade, pulo, queda máxima, colisão por caixa, aberturas iguais, `rng` determinístico |
| `walls.test.js` | 12 | Espaçamento exato, geração, remoção, retângulos, pontuação única, imutabilidade |
| `difficulty.test.js` | 5 | Degraus, limite máximo, entradas inválidas |
| `settings.test.js` | 4 | Recorde válido e inválido, preferência de som |
| `game.test.js` | 38 | Fases, pulo, `dt`, pontuação, colisões (parede, chão, topo), queda após a batida, bloqueio de reinício, recorde, pureza do código e invariantes em 20 mil quadros |
| **Total** | **70** | |

## Rastreabilidade dos requisitos

| Requisito | Onde está implementado | Como é verificado |
| --- | --- | --- |
| FR-01 Ghosty avança, cenário rola | `game.js` (`updatePlaying`), `walls.js` | `game.test.js` (walls scroll left...) |
| FR-02 Abertura igual e aleatória | `physics.js` (`createWallPair`), `walls.js` | `physics.test.js`, `walls.test.js` |
| FR-03 Gravidade e pulo | `physics.js` (`stepGhost`) | `physics.test.js`, `game.test.js` |
| FR-04 1 ponto por par | `walls.js` (`markScored`), `game.js` | `walls.test.js`, `game.test.js` |
| FR-05 Colisão com parede e chão | `game.js` (`hasCrashed`) | `game.test.js` |
| FR-06 Topo encerra a partida | `game.js` (`hasCrashed`) | `game.test.js` (top of the screen...) |
| FR-07 a FR-10 Estados e telas | `game.js`, `render/hud.js`, `main.js` | `game.test.js` e verificação manual |
| FR-11 Dificuldade por degraus | `difficulty.js`, `game.js` | `difficulty.test.js`, `game.test.js` |
| FR-13 a FR-16 Placar e recorde | `render/hud.js`, `settings.js`, `main.js` | `settings.test.js` e verificação manual |
| FR-17 a FR-19 Áudio | `audio.js`, `main.js` | Verificação manual |
| FR-20 a FR-22 Renderização | `render/` | Teste de fumaça com canvas falso (descartado) e verificação manual |
| FR-23 a FR-25 Servidor e scripts | `serve.mjs`, `package.json` | `serve.test.js` e teste real com `node scripts/serve.mjs` |

## Decisões tomadas durante a geração

- `update` devolve `{ state, events }`. O `main.js` toca os sons e grava o recorde a partir dos eventos `'flap'` e `'gameOver'`.
- `canRestart(state)` fica em `game.js` e é usado pelo `hud.js` para mostrar a instrução de reinício só quando ele é permitido.
- `spawnWalls` calcula cada par novo a partir da posição do anterior, para manter o espaçamento exato de 260 px com qualquer `dt`.
- Na batida, Ghosty é reposicionado dentro da área de jogo (entre o topo e o chão) antes de cair.
- `roundedRect` usa `arcTo` em vez de `ctx.roundRect`, para não depender de uma API recente do navegador.
- O teste `src/game has no Math.random...` remove comentários antes de procurar. Os comentários dos arquivos do `tech-env.md` citam `Math.random` como aviso.
- O `localStorage` ficou no `main.js` (não em `src/storage.js`) para manter a estrutura de pastas do `tech-env.md`.

## Verificações feitas na geração

- **Ambiente:** o `npm` não está instalado neste ambiente (o shell só tem o Node 22.23.4 embutido no Kiro CLI). Por isso os scripts do `package.json` foram verificados pelos comandos equivalentes: `node --test` no lugar de `npm test` e `node scripts/serve.mjs` no lugar de `npm start`. A execução com `npm` fica para o Build and Test, na máquina do usuário.
- `node --test` (equivalente a `npm test`): 70 de 70 passando. Cobertura por arquivo de `src/game/`: `config.js`, `difficulty.js`, `physics.js`, `settings.js` e `walls.js` com 100% das linhas, e `game.js` com 99,28%.
- `node --check` em todos os módulos de interface: sem erros.
- Teste de fumaça descartável dos módulos de desenho e do áudio com um canvas falso e sem navegador: sem exceções. Os textos em português saíram como definidos.
- Busca por violações do `tech-env.md`: nenhum `Math.random` em código de `src/game/`, nenhum `setInterval`, nenhuma URL externa, nenhum `0.0.0.0`, nenhuma dependência no `package.json`.
- `node scripts/serve.mjs` (equivalente a `npm start`): o servidor escuta só em `127.0.0.1:8080`. `index.html`, `src/**/*.js` e os três arquivos de `assets/` voltam 200 com o tipo correto. `/.git/config`, `/README.md`, `/.kiro/...`, `/aidlc-docs/...`, travessia de caminho e `POST` voltam 404. O processo foi encerrado depois.

## Alterações feitas depois da aprovação (Build and Test)

- `index.html`: adicionado `<link rel="icon" href="data:,">` para o navegador não pedir `/favicon.ico` (o servidor respondia 404 e gerava erro no console).
- `src/render/renderer.js`: na fase `ready`, Ghosty é desenhado depois do painel da tela inicial, porque o painel o cobria.
- Detalhes e resultados em `aidlc-docs/construction/build-and-test/build-and-test-summary.md`.

## Não verificado (ficou para o Build and Test; ver o resumo de lá para o que foi coberto depois)

Visual do jogo, sons, recorde depois de recarregar a página, tecla M, 10 partidas sem erro no console, 60 FPS e comportamento com `localStorage` bloqueado. Não há navegador disponível nesta sessão.
