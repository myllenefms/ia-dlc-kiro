# Integration Test Instructions: obstaculos-moveis (ciclo 2)

Não há suíte de integração no repositório (o `tech-env.md` deixa testes de interface fora do MVP). A verificação abaixo foi feita com um script descartável (`%TEMP%\flappy-e2e\e2e2.mjs`, fora do projeto) que controla um Edge sem interface pelo protocolo DevTools, usando só recursos do Node. Ele serviu uma **cópia** do projeto com `MOVE_TRIGGER_SCORE = 15`, numa porta própria (8091), sem tocar no seu servidor da porta 8080. O Edge desta máquina é a versão 158.0.4370.61.

## Cenários e resultado

| # | Cenário | Resultado |
| --- | --- | --- |
| 1 | A página carrega todos os módulos novos (`stats.js`, `walls.js`, `hud.js`) sem erro | Passou. Sem exceções, sem erros de console e sem requisições com falha na execução inteira |
| 2 | Dia limpo: a tela inicial não mostra contadores | Passou |
| 3 | Partida que passa de 15 pontos com aberturas aleatórias: aparecem pares móveis | Passou. Nas 3 primeiras partidas da execução final, 7 pares móveis e 20 fixos entre os pares que o jogador ainda não tinha passado quando chegou aos 15 pontos (a primeira execução viu 8 móveis) |
| 4 | Aberturas sempre com 160 px e dentro de [40, 400] | Passou. 0 amostras fora, em todos os quadros observados |
| 5 | Nenhuma abertura se move antes dos 15 pontos | Passou. 0 pares |
| 6 | Pares já ultrapassados no 15º ponto nunca se movem | Passou. 0 pares |
| 7 | A abertura nunca salta mais de 10 px entre quadros e não passa de 180 px de amplitude total | Passou. Salto máximo observado de 3,19 px, amplitude máxima de 180,0 px |
| 8 | As paredes ficam congeladas na tela de fim de jogo, inclusive as móveis | Passou. 0 diferenças em 241 quadros (ver a falha falsa abaixo) |
| 9 | Com paredes fixas o jogo chega a 21 pontos sem nenhum par móvel | Passou |
| 10 | Contadores não aparecem durante a partida | Passou |
| 11 | O fim de jogo mostra "Jogadas hoje" e "Chegaram a 20 pontos hoje", já com a partida que acabou | Passou (1, 2 e 3 jogadas, com 1, 2 e 3 chegando a 20) |
| 12 | `localStorage` guarda o dia com as contagens certas e sobrevive a recarregar | Passou: `{"2026-12-11":{"plays":3,"reached20":3}}`. A tela inicial mostra os mesmos valores |
| 13 | Virada de dia com a página aberta: os contadores somem e voltam sozinhos | Passou (data deslocada por script, sem recarregar) |
| 14 | Primeira partida de um novo dia grava uma data nova e mantém as antigas | Passou |
| 15 | Segunda aba: outra aba gravou 50 jogadas, a partida seguinte vira 51 | Passou: `Jogadas hoje: 51` e 7 chegaram a 20, sem apagar o valor da outra aba |
| 16 | Poda: 9 dias antigos, 2 chaves inválidas, 1 contagem negativa e 1 texto no lugar de um objeto | Passou. Ficaram 8 dias, hoje mantido, o mais antigo descartado e todo o lixo removido |
| 17 | `localStorage` bloqueado: o jogo funciona e os contadores valem na sessão (1, depois 2) | Passou, sem erro de console |
| 18 | Regressão do ciclo 1: recorde persiste e a tecla M liga e desliga o som | Passou |

Total desta etapa: **36 de 36 verificações**.

## Falha falsa na primeira execução (do meu teste, não do jogo)

A primeira execução deu 35 de 36. A falha era "as paredes ficam congeladas": 162 de 244 quadros diferentes. O detalhe quadro a quadro mostrou que o registro de cada partida começava com quadros da tela de fim de jogo **da partida anterior** (ainda visível por alguns quadros), misturados com os da partida nova. Antes de mexer no teste confirmei pela lógica pura (`update`, sem navegador): 41 quadros de queda e mais 100 de fim de jogo, 0 mudanças nas paredes. Corrigi o script para descartar os quadros da tela anterior e a execução seguinte deu 0 de 241 quadros diferentes.

## Como repetir à mão

1. `npm start` e abra `http://127.0.0.1:8080` com o console aberto (F12).
2. Jogue até 15 pontos. Observe alguns pares que sobem e descem.
3. Bata. Confira o painel de fim de jogo com os dois contadores.
4. Recarregue e confira a tela inicial com os contadores.
5. Leia o histórico: `JSON.parse(localStorage.getItem('flappyKiro.dailyStats'))`.

Para ver os obstáculos cedo sem alterar o projeto, não mude `MOVE_TRIGGER_SCORE` no seu arquivo: prefira o roteiro de `e2e-test-instructions.md`.
