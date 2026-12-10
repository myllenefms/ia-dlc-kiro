# Flappy Kiro - Vision

## Selected Use Case

- **Use Case Name:** Flappy Kiro
- **Context:** jogo arcade 2D para navegador, projeto novo (greenfield). O repositório já traz os
  assets (`assets/ghosty.png`, `assets/jump.wav`, `assets/game_over.wav`) e uma referência visual
  (`img/example-ui.png`). Não existe código. A stack está definida em `tech-env.md`.
- **Why this use case was selected:** é um jogo de uma tecla só, com regras claras e testáveis
  (gravidade, colisão e pontuação), que abre direto no navegador e reaproveita os assets que já
  existem.

## Discarded Use Cases

- **App para celular** - exigiria instalação, que é justamente o que o jogador quer evitar.
- **Versão multijogador online** - exigiria backend, contas de usuário e servidor; não é preciso
  para uma partida rápida.

---

## VISION STATEMENT

### Problem Statement

Hoje, quem quer uma pausa de um ou dois minutos com um jogo casual no computador precisa instalar
um aplicativo, criar conta ou passar por anúncios antes de jogar. Os jogos simples de navegador que
existem raramente guardam o recorde do jogador e não têm código que outro desenvolvedor consiga
entender e evoluir. Falta um jogo que abra direto no navegador, seja controlado por uma única
tecla e tenha regras previsíveis e testadas.

### Core Problem

Não existe uma versão própria, simples e confiável do jogo. As regras (gravidade, colisão,
pontuação) precisam se comportar sempre da mesma forma, e isso só se garante com a lógica do jogo
separada da tela e coberta por testes automatizados.

### Target Users

- Jogador casual em notebook ou desktop, que joga com o teclado em partidas de 1 a 3 minutos.
- Desenvolvedor que vai manter e evoluir o jogo e precisa de código legível e testado.

### Desired Outcome

- O jogador abre o jogo no navegador e começa a jogar em segundos, só com a barra de espaço.
- As regras abaixo funcionam exatamente como descritas e estão cobertas por testes:
  1. O fantasma Ghosty avança continuamente para a direita (o cenário rola para a esquerda).
  2. Os obstáculos são pares de paredes com uma abertura de tamanho igual, em alturas aleatórias.
  3. Ghosty desce sozinho (gravidade) e só sobe quando o jogador pressiona a barra de espaço.
  4. Cada par de paredes ultrapassado vale 1 ponto.
  5. Encostar numa parede ou no chão encerra a partida.
- A pontuação atual e o recorde aparecem na tela (como em `img/example-ui.png`), e o recorde
  continua salvo depois de recarregar a página.
- Os sons `jump.wav` (ao subir) e `game_over.wav` (ao perder) tocam nos momentos certos.

### Success Vision

Uma pessoa abre `http://127.0.0.1:8080`, pressiona espaço e joga. Ghosty responde na hora, as
paredes aparecem em alturas diferentes a cada partida e cada passagem soma um ponto. Ao bater, o
som de game over toca, o placar mostra o recorde e uma nova partida começa com uma tecla. Quem
abre o repositório encontra a lógica do jogo separada da renderização e testes que rodam com um
comando.

### Unique Value

- Abre direto no navegador, sem instalação, conta ou anúncios.
- Regras de jogo determinísticas e testáveis: a aleatoriedade é injetada, então os testes repetem
  sempre o mesmo cenário.
- Zero dependências externas: nada para baixar além do Node.js, o que reduz risco de segurança e
  de quebra.
- Código organizado e testado, que outro desenvolvedor consegue entender e evoluir.

### Success Criteria

- **Jogabilidade:** uma partida completa jogável só com a barra de espaço; 10 partidas seguidas
  sem erro no console do navegador.
- **Regras:** as 5 regras do *Desired Outcome* cobertas por testes automatizados, com 100% dos
  testes passando em `node --test`.
- **Qualidade do código:** cobertura de pelo menos 80% das linhas da lógica do jogo (`src/game/`),
  medida com `node --test --experimental-test-coverage`.
- **Desempenho:** animação fluida (meta de 60 FPS) num notebook comum, com física baseada em
  tempo decorrido (a velocidade do jogo não depende do FPS).
- **Persistência:** o recorde continua correto depois de recarregar a página.

---

## Addendum: escopo do MVP

### Dentro do escopo

- Tela única com o jogo em canvas, placar "Score | High" e as 5 regras acima.
- Início e reinício da partida pelo teclado.
- Sons de pulo e de game over.
- Recorde salvo localmente no navegador.

### Fora do escopo

| Item | Motivo |
| --- | --- |
| Ranking online e contas de usuário | Exige backend e cadastro |
| Controles por toque e layout para celular | Pode entrar numa fase 2 |
| Publicação na internet | Não é necessária para jogar localmente; pode entrar numa fase 2 |
| Fases, power-ups e personagens extras | Aumentam o escopo do MVP |

### Perguntas em aberto

- Encostar no topo da tela também encerra a partida ou só limita a subida?
- Existe tela inicial ("pressione espaço para começar") e tela de game over com reinício?
- A dificuldade aumenta com o tempo (velocidade ou abertura menor) ou fica constante?
- O jogo precisa de botão ou tecla para silenciar o som?
- Qual o tamanho do canvas: fixo (por exemplo 800 x 600) ou adaptado à janela?

## Technical Context

- **Tipo:** greenfield.
- **Stack e restrições:** definidas em `tech-env.md` (JavaScript com ES modules, HTML5 Canvas,
  Node.js 24+ só para testes e servidor local, sem dependências npm).
- **Nuvem e conformidade:** não há uso de nuvem nem dados pessoais no MVP.
- **Exemplos de código:** incluídos em `tech-env.md` (servidor local, lógica do jogo e testes).
