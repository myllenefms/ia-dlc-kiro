# Frontend Components: flappy-kiro

A interface é um único `canvas` de 800 x 650 px, sem framework. Esta seção descreve os módulos que ficam fora de `src/game/`: `index.html`, `src/main.js`, `src/render/` e `src/audio.js`. Esses módulos não têm testes automatizados no MVP e são validados manualmente no navegador (`tech-env.md`).

## 1. Hierarquia

```text
index.html                 canvas#game (800 x 650), carrega src/main.js como modulo
 +-- src/main.js           bootstrap, teclado, game loop, armazenamento, ponte entre modulos
      +-- src/game/        logica pura (update, createInitialState)
      +-- src/render/      desenho no canvas (le o estado, nao o altera)
      |    +-- renderer.js     createRenderer(ctx, images) -> render(state, view)
      |    +-- background.js   fundo azul e nuvens
      |    +-- walls.js        paredes verdes com tampa
      |    +-- ghost.js        sprite de Ghosty
      |    +-- hud.js          barra de placar e telas (inicio e game over)
      +-- src/audio.js     createAudio(): unlock(), play(nome), setEnabled(bool)
```

Regra de dependência: `src/render/` e `src/audio.js` não importam `src/game/` de volta para alterar estado. O `render` pode importar `config.js` (constantes de tamanho). `src/game/` não importa nenhum desses módulos.

## 2. `index.html`

| Item | Definição |
| --- | --- |
| `lang` | `pt-BR` |
| Título | "Flappy Kiro" |
| Canvas | `<canvas id="game" width="800" height="650">` com texto alternativo curto para quem não tem canvas |
| Estilo | `<style>` interno: fundo da página escuro, canvas centralizado, `image-rendering` padrão. Sem arquivo CSS externo e sem fontes externas |
| Script | `<script type="module" src="src/main.js"></script>` |

## 3. `src/main.js` (bootstrap)

### Estado local
`state` (GameState), `soundOn` (booleano), `flapPressed` (booleano), `lastTime` (número ou `null`), `audio`, `renderer`.

### Inicialização
1. Obtém o `canvas` e o contexto 2D. Se faltar, escreve uma mensagem de erro na página e para.
2. Lê `highScore` e `soundOn` do `localStorage` com `try/catch` e validação (`parseHighScore`, `parseSoundSetting`).
3. Carrega `assets/ghosty.png` (`Image`). O jogo começa a desenhar mesmo antes de o sprite carregar (ver `ghost.js`).
4. Cria `audio` com `assets/jump.wav` e `assets/game_over.wav`, e aplica `soundOn`.
5. Cria o estado inicial: `createInitialState(highScore)`.
6. Registra os eventos de teclado e inicia o loop.

### Teclado

| Tecla (`event.code`) | Condição | Ação |
| --- | --- | --- |
| `Space` | Sempre | `preventDefault()` (evita rolar a página). Se `!event.repeat`: `flapPressed = true` |
| `KeyM` | `!event.repeat` | Inverte `soundOn`, chama `audio.setEnabled`, grava `'1'` ou `'0'` |
| Qualquer tecla | Primeira vez | `audio.unlock()` (libera o áudio depois do primeiro gesto do usuário) |

### Game loop (`requestAnimationFrame`)
1. `dt = lastTime === null ? 0 : (agora - lastTime) / 1000`. Atualiza `lastTime`.
2. `input = { flap: flapPressed }`, depois `flapPressed = false`.
3. `{ state, events } = update(state, dt, input, Math.random)`.
4. Trata os eventos: `'flap'` toca `jump`. `'gameOver'` toca `gameOver` e grava o recorde.
5. `renderer.render(state, { dt, soundOn })`.
6. Agenda o próximo quadro.

Ao voltar de uma aba oculta (`visibilitychange`), `lastTime` volta a `null` para o primeiro `dt` valer 0. O limite de 0,05 s em `update` é a segunda proteção.

### Armazenamento
Funções pequenas `readStorage(chave)` e `writeStorage(chave, valor)` dentro do `main.js`, cada uma com `try/catch` (falha vira `null` na leitura e é ignorada na gravação). Elas ficam no `main.js` para respeitar a estrutura de pastas do `tech-env.md`.

## 4. `src/render/`

### `renderer.js`
`createRenderer(ctx, { ghostImage })` devolve `{ render(state, view) }`. `view = { dt, soundOn }`.

Ordem de desenho a cada quadro:
1. `drawBackground` (fundo e nuvens, em 0 a 600 px de altura).
2. `drawWalls` (todas as paredes de `state.walls`).
3. `drawGhost` (Ghosty).
4. `drawHud` (barra de placar, 600 a 650 px).
5. `drawOverlay` conforme `state.phase` (`ready` e `gameover`).

Exceção (ajuste feito no Build and Test): na fase `ready`, Ghosty é desenhado depois do painel (passo 3 passa para depois do passo 5), porque o painel da tela inicial cobre a posição dele.

Estado só visual, mantido dentro do renderer: deslocamento das nuvens. As nuvens andam devagar (cerca de 20 px/s) enquanto a fase for `playing` e ficam paradas nas demais.

### `background.js`
| Elemento | Desenho |
| --- | --- |
| Fundo | Retângulo azul claro (cerca de `#87CEEB`), com leve variação de tom como na imagem de referência |
| Nuvens | 6 a 8 retângulos arredondados brancos translúcidos, de tamanhos variados, em posições fixas, repetidas em laço horizontal |

### `walls.js`
Para cada par, desenha a parede de cima (de 0 a `gapTop`) e a de baixo (de `gapBottom` a 600).

| Parte | Medidas |
| --- | --- |
| Corpo | Verde (cerca de `#2E8B2E`), largura `width - 8` (4 px de recuo de cada lado), com borda mais escura |
| Tampa | Verde escuro (cerca de `#1B6B1B`), altura 24 px, largura total `width`, encostada na ponta voltada para a abertura |

A caixa de colisão da parede é a largura total (`width`), igual à tampa. Como a caixa de Ghosty é 70% do sprite, a diferença de 4 px no corpo da parede não é perceptível.

### `ghost.js`
Desenha `ghostImage` em 34 x 41 px, centralizada em `(GHOST_X, ghost.y)`. Se a imagem ainda não carregou (`image.complete` falso) ou falhou, desenha um círculo branco de fallback com olhos pretos. Não gira nem anima no MVP.

### `hud.js`

**Barra de placar** (y de 600 a 650, fundo azul-acinzentado escuro como na imagem de referência):
- Centro: "Pontos: N | Recorde: M", branco, negrito, cerca de 22 px.
- Direita: "Som: ligado (M)" ou "Som: desligado (M)", branco, cerca de 14 px.

**Telas** (desenhadas sobre a área de jogo, com painel branco translúcido arredondado no centro):

| Fase | Conteúdo |
| --- | --- |
| `ready` | "Flappy Kiro" (grande) e "Pressione ESPAÇO para começar" |
| `playing` | Nenhuma tela |
| `dying` | Nenhuma tela (a cena continua visível enquanto Ghosty cai) |
| `gameover` | "Fim de jogo", "Pontos: N", "Recorde: M", "Novo recorde!" (só quando `newRecord`), e "Pressione ESPAÇO para jogar de novo" (só quando `sinceCrash >= 1,0 s`) |

Fonte: pilha de fontes do sistema (`system-ui, "Segoe UI", Arial, sans-serif`). Nenhuma fonte externa.

## 5. `src/audio.js`

| Função | Comportamento |
| --- | --- |
| `createAudio({ jumpUrl, gameOverUrl })` | Cria um `HTMLAudioElement` por som, com `preload = 'auto'`. Devolve `{ unlock, play, setEnabled }` |
| `unlock()` | Marca o áudio como liberado (chamado no primeiro `keydown`). Antes disso `play` não faz nada |
| `play(nome)` | Para `'jump'` e `'gameOver'`. Se estiver desligado ou não liberado, não faz nada. Senão reinicia (`currentTime = 0`) e chama `play()`. A promessa rejeitada é capturada e ignorada, para que uma falha não interrompa o jogo |
| `setEnabled(bool)` | Liga ou desliga. Ao desligar, pausa qualquer som em reprodução |

O som de game over dura cerca de 2,25 s e continua tocando durante a queda de Ghosty e a tela de fim. Se o jogador reiniciar antes de o som acabar, ele termina sozinho.

## 6. Fluxos de interação

| Fluxo | Passos |
| --- | --- |
| Primeira partida | Abre a página, vê a tela inicial, aperta ESPAÇO (inicia, Ghosty cai), aperta ESPAÇO de novo (pulo e som), passa pelas paredes e a pontuação sobe |
| Batida | `'gameOver'`: som toca, recorde é gravado, paredes param, Ghosty cai, aparece a tela de fim, depois de 1 s a instrução de reinício |
| Reinício | ESPAÇO com a instrução visível: nova partida em andamento, pontuação 0, recorde mantido |
| Som | M alterna o som e o texto da barra. A escolha continua após recarregar |
| Recarregar | O recorde e a escolha do som voltam do `localStorage` |

## 7. Pontos de verificação manual (Build and Test)

- Barra e telas mostram os textos exatos da seção 4, com acentos corretos.
- ESPAÇO não rola a página e segurar não repete o pulo.
- O som de pulo toca só em pulos reais e o de game over toca uma vez por batida.
- M silencia e a escolha sobrevive ao recarregar.
- Console sem erros em 10 partidas seguidas.
- Com o `localStorage` bloqueado (navegação anônima com armazenamento desativado, se possível), o jogo continua funcionando.
