# End-to-End Test Instructions: obstaculos-moveis (ciclo 2)

O `tech-env.md` mantém renderização e áudio com validação manual. Esta etapa cobriu por script tudo o que dá para medir (ver `integration-test-instructions.md`, 36 de 36). O que fica abaixo é o que **só uma pessoa jogando consegue julgar**. O roteiro manual do ciclo 1 (`construction/build-and-test/e2e-test-instructions.md`, seção 2) continua pendente e vale para o resto do jogo.

## Antes de começar

1. Confira que `MOVE_TRIGGER_SCORE` está em **15** em `src/game/config.js`. O seu arquivo está com 2 (ver o resumo). Com 2, o item 1 abaixo muda de sentido.
2. `npm start` e abra `http://127.0.0.1:8080` no Chrome e depois no Edge, com o console aberto (F12).
3. Para começar o dia do zero: `localStorage.removeItem('flappyKiro.dailyStats')` e recarregue.

## O que só você consegue julgar

### Obstáculos móveis
- [ ] **Primeiro encontro (o relato do PRF):** aos 15 pontos você vê um obstáculo se mover, não reage a tempo e perde, tenta de novo, fica mais atento e passa por mais alguns antes de perder. Isso acontece, ou o primeiro encontro parece injusto?
- [ ] **Leitura do movimento:** dá para ver para onde a abertura vai? O movimento suave (3 s por ciclo) ajuda a prever?
- [ ] **Justiça da colisão:** você nunca bate "no ar" nem atravessa uma parede. A colisão acompanha o que se vê.
- [ ] **Frequência:** com 40% dos pares móveis, a mistura de pares fixos e móveis parece boa? Muitos? Poucos?
- [ ] **Fim de partida:** ao bater, as paredes congelam e Ghosty cai. Nenhuma parede continua se mexendo.
- [ ] **Sem marca visual:** os pares móveis parecem iguais aos outros (decisão sua). Isso atrapalha?
- [ ] **Velocidade no começo da fase nova:** a 170 px/s, com a abertura se deslocando até 188 px/s, o jogo continua jogável só com a barra de espaço?

### Contadores
- [ ] **Tela de fim de jogo:** "Jogadas hoje" e "Chegaram a 20 pontos hoje" aparecem legíveis, sem sobrepor outro texto, e o painel continua centralizado.
- [ ] **Tela inicial:** os contadores aparecem só depois da primeira partida do dia e ficam legíveis.
- [ ] **Soma:** depois de 3 partidas, "Jogadas hoje" mostra 3. Uma partida com 20 pontos ou mais soma também em "Chegaram a 20".
- [ ] **Recarregar:** os valores continuam iguais depois de F5.
- [ ] **Dias anteriores:** no console, `JSON.parse(localStorage.getItem('flappyKiro.dailyStats'))` mostra o dia de hoje com `plays` e `reached20`.

### Do ciclo 1 que continua valendo
- [ ] Sons audíveis (pulo e game over), tecla M, aparência, ESPAÇO sem rolar a página, troca de aba por 10 s sem salto.
- [ ] Chrome e Edge.

Se algo falhar ou parecer injusto, anote o item, o navegador e o que apareceu no console. Os valores ajustáveis estão em `src/game/config.js`: `MOVE_CHANCE`, `MOVE_AMPLITUDE`, `MOVE_PERIOD` e `MOVE_TRIGGER_SCORE`.

## O que já foi verificado por script (resumo)

36 de 36 verificações no Edge: movimento, limites, congelamento, contadores, virada de dia, segunda aba, poda, `localStorage` bloqueado e 0 erros de console. O script também mediu 60 FPS com obstáculos móveis na tela.
