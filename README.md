# Flappy Kiro

Jogo arcade 2D para navegador. Ghosty avança para a direita, desce sozinho e só sobe quando você aperta a barra de espaço. Cada par de paredes ultrapassado vale 1 ponto. Encostar numa parede, no chão ou no topo da tela encerra a partida.

![Flappy Kiro UI](img/example-ui.png)

## Como jogar

```bash
npm start
```

Abra `http://127.0.0.1:8080` no Chrome ou no Edge. Não abra o `index.html` direto do disco (`file://`): o navegador bloqueia ES modules nesse modo.

| Tecla | Ação |
| --- | --- |
| `ESPAÇO` | Começa a partida, faz Ghosty pular e reinicia depois do fim de jogo |
| `M` | Liga e desliga o som (a escolha fica salva no navegador) |

O recorde fica salvo no `localStorage` e continua depois de recarregar a página.

## Testes

```bash
npm test
```

Cobertura da lógica do jogo (`src/game/`):

```bash
node --test --experimental-test-coverage
```

A renderização e o áudio não têm testes automatizados. Eles são validados manualmente no navegador.

## Requisitos

- Node.js, usado só para o servidor local e para os testes. O `tech-env.md` pede Node 24 LTS ou mais recente. O projeto foi desenvolvido e testado com Node 22.23.4 e usa só recursos que também existem no Node 22.
- Chrome ou Edge atuais.
- Nenhuma dependência npm.

## Estrutura

```text
index.html            página única, carrega src/main.js como módulo
package.json          scripts start e test, sem dependências
src/
  main.js             teclado, game loop, localStorage
  game/               lógica pura (sem DOM): física, paredes, colisão, pontuação, estados
  render/             desenho no canvas
  audio.js            sons de pulo e de game over
scripts/serve.mjs     servidor local de arquivos estáticos (só 127.0.0.1)
tests/                testes com node:test
assets/               ghosty.png, jump.wav, game_over.wav
img/                  referência visual
aidlc-docs/           documentação do processo AI-DLC (requisitos, design, planos)
```

A lógica em `src/game/` não importa nada de `src/render/`, de `src/audio.js` nem do DOM. A aleatoriedade (altura das aberturas) entra por um parâmetro `rng`, então os testes são determinísticos.

## Regras do jogo

- A abertura entre as paredes tem sempre 160 px, em alturas aleatórias.
- A velocidade de rolagem começa em 140 px/s e sobe 10 px/s a cada 5 pontos, até 220 px/s.
- Depois da batida, Ghosty cai até o chão e a tela de fim de jogo aparece. O reinício só funciona 1 segundo depois da batida.
- A física usa o tempo decorrido (`dt`, limitado a 0,05 s), então a velocidade do jogo não depende do FPS.

## Resources

- `assets/` - Game audio and sprites
- `img/` - Screenshots and images
