# Requirement Verification Questions: Obstáculos móveis e contador de jogadas

Li o PRF aprovado (`vision-obstaculos-moveis.md`), o `tech-env.md` e os artefatos de Reverse Engineering. O PRF já define problema, métricas, escopo, restrições e riscos, então não repito essas perguntas. As abaixo cobrem o que o PRF deixou em aberto ("Open questions") e o que o código existente exige decidir.

Preencha a letra depois de cada `[Answer]:`. Se nenhuma opção servir, escolha `X` e descreva. **Salve o arquivo antes de avisar.**

Contexto de números usados nas opções (do código atual):
- A abertura mede 160 px e o topo dela (`gapTop`) varia de 40 a 400 px (área de jogo de 600 px).
- A velocidade horizontal vai de 140 px/s (0 pontos) a 220 px/s (40 pontos ou mais). Uma parede tem 60 px de largura, então Ghosty leva cerca de 0,3 s para atravessá-la.
- O pulo de Ghosty sobe a 420 px/s, e a queda chega a 700 px/s. A abertura que se move a menos de 200 px/s pode ser acompanhada.
- Há cerca de 3 pares visíveis à frente de Ghosty ao mesmo tempo (paredes a cada 260 px, Ghosty em x = 200 e tela de 800 px).

---

## Parte 1: Comportamento dos obstáculos móveis

## Question 1
Que parte dos pares se move? A escolha é feita para cada par novo, com o `rng` injetado, então o resultado é "alguns" e não um padrão fixo.

A) 25% dos pares (cerca de 1 em cada 4)

B) 40% dos pares

C) 50% dos pares (metade, em média)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 2
Quando o movimento começa? Quando a pontuação chega a 15, já há cerca de 3 pares à frente de Ghosty na tela.

A) Só os pares que nascem depois de a pontuação chegar a 15. O primeiro obstáculo móvel aparece na borda direita com 15 pontos, e Ghosty só chega a ele cerca de 3 pares depois (perto de 18 pontos)

B) Os pares que já estão na tela quando a pontuação chega a 15 também podem se mover, a partir desse momento. O jogador vê o movimento começar logo aos 15 pontos

C) Os pares a partir do 16º par da partida (o primeiro que o jogador passa depois de marcar 15 pontos) já nascem móveis. O jogador os vê entrar na tela por volta dos 13 pontos e passa por eles a partir dos 15

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 3
Qual a intensidade do movimento? A abertura de 160 px mantém o tamanho e sobe e desce em torno da posição sorteada.

A) Suave: sobe e desce 60 px para cada lado, completando um ciclo a cada 3 s (velocidade vertical máxima de cerca de 125 px/s)

B) Média: 90 px para cada lado, ciclo de 3 s (cerca de 190 px/s no máximo)

C) Forte: 120 px para cada lado, ciclo de 2,5 s (cerca de 300 px/s no máximo, mais rápido que o pulo consegue acompanhar em alguns trechos)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 4
Como é o movimento?

A) Suave (senoidal): desacelera nas pontas e acelera no meio. Fácil de ler e de prever

B) Linear: velocidade constante, inverte de repente nas pontas. Mais seco e mais difícil de prever

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Parte 2: Contadores diários

## Question 5
Onde e como os dois contadores aparecem na tela? A barra de placar de 50 px mostra "Pontos: N | Recorde: M" no centro e o estado do som à direita. O lado esquerdo está livre.

A) À esquerda da barra, em duas linhas pequenas durante todo o jogo: "Jogadas hoje: N" e "Chegaram a 20: M"

B) À esquerda da barra, em uma linha só, durante todo o jogo: "Hoje: N jogadas, M com 20+"

C) Só nas telas de início e de fim de jogo (dentro do painel), para não distrair durante a partida

X) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 6
Quanto histórico dos contadores o navegador guarda? Cada dia ocupa poucos bytes. Os dias anteriores não aparecem na tela e são lidos pelo console.

A) Os últimos 30 dias (dias mais antigos são apagados automaticamente)

B) Todos os dias, sem apagar

C) Só os últimos 8 dias (cobre a semana de teste de 11/12 a 18/12)

X) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Parte 3: Prazo e extensões

## Question 7
O relógio do sistema marca 11/12/2026, a data de entrega do PRF. Se não der para entregar tudo hoje, qual parte entra primeiro? Os contadores sozinhos permitem medir o "5 por dia" real **antes** de mudar o jogo, o que dá um baseline de verdade.

A) Os contadores primeiro (medir antes de mudar), os obstáculos móveis depois

B) Os obstáculos móveis primeiro, os contadores depois

C) As duas partes juntas, num único lote. Se não couber, a data é redefinida

X) Other (please describe after [Answer]: tag below)

[Answer]:B

## Question: Security Extensions
No ciclo 1 a resposta foi "No". Manter para este ciclo?

A) Manter "No": não aplicar as regras da extensão Security Baseline

B) Mudar para "Yes": aplicar como regras bloqueantes

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question: Resiliency Extensions
No ciclo 1 a resposta foi "No". Manter para este ciclo?

A) Manter "No": não aplicar a extensão Resiliency Baseline

B) Mudar para "Yes": aplicar como orientação de design

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question: Property-Based Testing Extension
No ciclo 1 a resposta foi "No". Manter para este ciclo? O `tech-env.md` continua proibindo pacotes npm, então qualquer teste de propriedade teria de ser escrito à mão.

A) Manter "No": não aplicar as regras de Property-Based Testing

B) Mudar para "Partial": só para funções puras

C) Mudar para "Yes": aplicar todas as regras

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Decisões que já tomei com base no PRF (sem pergunta)

Se discordar de alguma, escreva na resposta de qualquer pergunta ou me avise.

- O movimento desloca a abertura inteira e mantém sempre 160 px. A abertura nunca sai do intervalo permitido (`gapTop` entre 40 e 400 px).
- O movimento e o sorteio de quais pares se movem usam só o `rng` injetado e o tempo decorrido (`dt`), sem `Math.random()` em `src/game/`.
- "Uma jogada" é uma partida que chega ao game over. Partida abandonada (recarregar a página) não conta.
- "Partida que chega a 20 pontos" é contada **uma vez**, no game over, se a pontuação final for 20 ou mais.
- O dia de cada contagem é a data local do navegador no momento do game over.
- Os contadores são gravados no `localStorage` numa chave nova (`flappyKiro.dailyStats`), validada na leitura como entrada não confiável, e uma falha de leitura ou gravação nunca interrompe o jogo.
- As chaves `flappyKiro.highScore` e `flappyKiro.soundOn`, a abertura de 160 px, o espaçamento de 260 px e a curva de velocidade não mudam.
- A regra "sem medir se a derrota parece evitável" fica como decidida no PRF.
