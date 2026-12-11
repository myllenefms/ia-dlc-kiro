# Business Rules: obstaculos-moveis

Regras novas do ciclo 2, numeradas a partir de **BR-30**. As regras BR-01 a BR-29 do ciclo 1 continuam valendo e os 70 testes atuais não mudam (NFR-20). Todos os testes usam `node:test` e `node:assert/strict`. Os testes novos ficam em arquivos novos, para não alterar os existentes.

## 1. Obstáculos móveis

| ID | Regra | Origem |
| --- | --- | --- |
| BR-30 | **Gatilho.** Na fase `playing`, quando o `score` do início do quadro é 15 ou mais, cada par com `decided` diferente de `true` e `scored` diferente de `true` é sorteado. Com `score` menor que 15, ninguém é sorteado. Pares já ultrapassados nunca são sorteados | FR-26 |
| BR-31 | **Sorteio.** Para cada par a sortear, da esquerda para a direita: `rng()` menor que 0,4 torna o par móvel, senão ele fica fixo. Para cada par móvel, uma segunda chamada: `rng()` menor que 0,5 dá `dir = 1` (desce primeiro), senão `dir = -1`. O par fica com `decided = true` e nunca é sorteado de novo. O mesmo `rng` dá sempre o mesmo resultado. O `rng` é consumido na mesma ordem: um valor por par e um extra por par móvel | FR-27, FR-28 |
| BR-32 | **Movimento.** A abertura de um par móvel segue `deslocamento = dir · s · amplitude`, com `s = sin(2π · moveT / 3)`, `moveT` entre 0 e menos que 3 s e amplitude de 90 px. `moveT` começa em 0 no sorteio, então o deslocamento inicial é 0 (sem salto). `baseTop` é o `gapTop` do sorteio | FR-28 |
| BR-33 | **Limites.** `gapTop` fica sempre entre 40 e 400. A amplitude efetiva em cada sentido é `min(90, espaço livre nesse sentido)`. A abertura nunca sai da área de jogo | FR-29 |
| BR-34 | **Continuidade.** Entre dois quadros consecutivos a abertura se desloca no máximo 10 px, mesmo com `dt` de 0,05 s (máximo permitido). Não há saltos | FR-28, FR-29 |
| BR-35 | **Tamanho constante.** `gapBottom - gapTop` é exatamente 160 em todo quadro e em todo par. A posição é quantizada em 1/16 de pixel para a soma ser exata em ponto flutuante | FR-30 |
| BR-36 | **Colisão e pontuação.** A colisão (`wallRects`) e a pontuação (`markScored`) usam as posições do quadro depois do avanço do movimento. Um par móvel ultrapassado pontua uma vez e continua se movendo até sair da tela | FR-31 |
| BR-37 | **Fases paradas.** Em `dying` e `gameover` não há sorteio nem avanço de movimento. As paredes móveis ficam congeladas na posição da batida | FR-33, BR-14 |
| BR-38 | **Reinício.** `startGame` cria paredes sem os campos de movimento. Nenhum movimento sobra da partida anterior. O sorteio recomeça aos 15 pontos | FR-34 |
| BR-39 | **Compatibilidade.** Um par sem os campos novos (`decided`, `moving`, `baseTop`, `dir`, `moveT`) se comporta como no ciclo 1. Com `score` menor que 15, `update` produz o mesmo resultado de antes | NFR-20 |
| BR-40 | **Viabilidade.** Existe uma trajetória de Ghosty que passa por um par móvel sem colisão, nas velocidades de rolagem de 170 e 220 px/s, nas direções `dir = 1` e `dir = -1`, e em abertura-base no meio e perto das bordas. O teste procura a trajetória por busca em profundidade (decisão de pulo a cada 50 ms) a partir de uma situação inicial definida no teste | FR-35 |

### Janela de reação (informativo, sem teste de aceitação)

Medidas e resultado da busca estão em `business-logic-model.md`, seção 5. Ao chegar a 15 pontos o primeiro par móvel fica a cerca de 176 px de Ghosty (cerca de 1,04 s a 170 px/s), com a abertura já deslocada cerca de 74 px. Isso é o comportamento escolhido (Q1 = A).

## 2. Contadores diários

| ID | Regra | Origem |
| --- | --- | --- |
| BR-41 | **Jogada.** `recordMatch(stats, data, pontuacao)` soma 1 em `plays` do dia. Chamado uma vez por game over | FR-36 |
| BR-42 | **Chegaram a 20.** Se `pontuacao >= 20`, soma também 1 em `reached20` do dia. Pontuação 19 não conta, 20 conta | FR-37 |
| BR-43 | **Data.** `data` é um texto `AAAA-MM-DD` válido (mês de 01 a 12, dia de 01 a 31). Data inválida ou pontuação que não seja número finito deixam `stats` sem mudança. `src/game/` não lê relógio | FR-38 |
| BR-44 | **Retenção.** Depois de gravar, ficam no máximo as 8 datas mais recentes. As mais antigas são descartadas | FR-39 |
| BR-45 | **Leitura segura.** `parseStats(texto)` devolve `{}` quando o texto não é string, não é JSON válido ou não é um objeto simples. Descarta chaves que não sejam datas válidas e entradas com `plays` ou `reached20` que não sejam inteiros de 0 a 99999, ou com `reached20 > plays`. As entradas válidas ficam. Poda para 8 datas | FR-40, NFR-16 |
| BR-46 | **Limite.** As contagens param em 99999 | FR-39 |
| BR-47 | **Imutabilidade.** `recordMatch` e `parseStats` devolvem objetos novos e não alteram a entrada | NFR-14 |
| BR-48 | **Falhas de armazenamento.** Falha ao ler ou gravar `flappyKiro.dailyStats` nunca interrompe o jogo. A contagem passa a valer só na sessão | FR-41 |
| BR-49 | **Duas abas.** No game over, o `main.js` relê o armazenamento antes de somar, para uma aba não apagar a contagem da outra. Se a leitura falhar, usa a memória | Decisão de design |
| BR-50 | **Exibição.** Tela inicial: as duas linhas aparecem só se `plays > 0` no dia (Q3 = B). Tela de fim de jogo: sempre aparecem, já com a partida que acabou. Durante a partida e a queda: nunca aparecem. Textos: "Jogadas hoje: N" e "Chegaram a 20 pontos hoje: M" | FR-42, Q3 = B |
| BR-51 | **Dia da tela.** A tela mostra o dia local atual, recalculado a cada quadro. Uma partida que atravessa a meia-noite conta no dia do game over | FR-38 |

## 3. Regras transversais

| ID | Regra | Origem |
| --- | --- | --- |
| BR-52 | **Pureza.** Nenhum arquivo de `src/game/` usa `Math.random`, `Date`, DOM, `localStorage` ou importa render, áudio ou `main`. O teste de pureza do ciclo 1 (não muda) cobre os arquivos novos. Um teste novo cobre `Date` | NFR-14 |
| BR-53 | **Ordem de entrega.** O plano de código termina a parte A (obstáculos móveis, BR-30 a BR-40, mais o teste de pureza) antes de começar a parte B (contadores, BR-41 a BR-51). Se o prazo apertar, a parte B pode ficar para depois sem quebrar a A | FR-45 |

## 4. Mapa de testes por regra

| Regra | Teste (arquivo novo) | O que verifica |
| --- | --- | --- |
| BR-30 | `tests/motion.test.js` | Com `score` 14 ninguém é sorteado, com 15 sim. Par ultrapassado e par já sorteado não entram. Pares novos nascem sorteáveis |
| BR-31 | `tests/motion.test.js` | Com `rng` fixo em 0,1 todos viram móveis. Com 0,9 nenhum. Ordem e quantidade de chamadas ao `rng`. `dir` por 0,25 e 0,75. Sorteio só uma vez por par |
| BR-32 | `tests/motion.test.js` | Deslocamento 0 em `moveT = 0`. Pico de 90 px em 0,75 s e 2,25 s, com sinal conforme `dir`. Volta ao início em 3 s. `moveT` dá a volta |
| BR-33 | `tests/motion.test.js` | Para bases de 40 a 400 e ambas as direções, `gapTop` fica em [40, 400] em todo o ciclo. Perto da borda a amplitude diminui |
| BR-34 | `tests/motion.test.js` | Diferença entre quadros consecutivos de no máximo 10 px, com `dt` de 0,05 s, em todas as bases |
| BR-35 | `tests/motion.test.js` | `gapBottom - gapTop` igual a 160 em todas as amostras |
| BR-36, BR-37, BR-38, BR-39 | `tests/game-motion.test.js` | Com `rng` fixo: aos 15 pontos pares na tela passam a se mover. A colisão usa a posição nova (batida numa abertura que acabou de subir). Pontuação de par móvel. Congelamento em `dying`. Reinício limpo. Resultado idêntico ao do ciclo 1 abaixo de 15 pontos |
| BR-40 | `tests/viability.test.js` | Busca de trajetória: passa em 170 e 220 px/s, `dir` 1 e -1, base no meio e perto das bordas |
| BR-41, BR-42, BR-43 | `tests/stats.test.js` | Soma de jogada. Limite 19 e 20. Data inválida e pontuação inválida sem efeito |
| BR-44, BR-46 | `tests/stats.test.js` | 9 datas viram 8 e a mais antiga sai. Contagem em 99999 não passa |
| BR-45 | `tests/stats.test.js` | Tabela de entradas inválidas (texto, JSON quebrado, lista, `null`, datas ruins, contagens negativas, decimais, acima do limite, `reached20 > plays`) e a entrada boa que fica quando há uma ruim ao lado |
| BR-47 | `tests/stats.test.js` | Entrada congelada sem erro |
| BR-48, BR-49, BR-50, BR-51 | Verificação manual no navegador (Build and Test) | Falha de armazenamento, duas abas, textos e posição nos painéis, virada do dia |
| BR-52 | `tests/purity.test.js` | Nenhum `Date` nem `Math.random` em `src/game/` fora de comentários |
| BR-53 | Plano de Code Generation | Ordem dos passos |

Testes existentes, sem mudança: `tests/game.test.js`, `walls.test.js`, `physics.test.js`, `difficulty.test.js`, `settings.test.js` e `serve.test.js`.
