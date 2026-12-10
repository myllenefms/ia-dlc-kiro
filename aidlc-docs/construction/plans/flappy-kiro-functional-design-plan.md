# Functional Design Plan: flappy-kiro

Unidade: `flappy-kiro` (única). Entradas: `requirements.md` (aprovado), `execution-plan.md` (aprovado), `tech-env.md` (referência obrigatória) e `img/example-ui.png`.

O Functional Design cobre só a lógica e o comportamento do jogo, sem detalhes de infraestrutura. Os valores numéricos de física dos exemplos do `tech-env.md` (`GRAVITY` 1400 px/s², `FLAP_VELOCITY` -420 px/s, `MAX_FALL_SPEED` 700 px/s) são o ponto de partida. Eles só mudam se a verificação no navegador mostrar que o jogo ficou injusto.

## Plan Steps

- [x] Passo 1: Analisar o contexto da unidade (requisitos, plano de execução, `tech-env.md`, imagem de referência, tamanho do sprite e duração dos sons)
- [x] Passo 2: Criar este plano com as perguntas de esclarecimento
- [x] Passo 3: Coletar e analisar as respostas (checar contradições e ambiguidades)
- [x] Passo 4: Gerar `domain-entities.md` (estado do jogo, Ghosty, par de paredes, configuração, recorde e preferência de som)
- [x] Passo 5: Gerar `business-logic-model.md` (máquina de estados, passo de simulação por quadro, geração e remoção de paredes, pontuação, velocidade por degraus, fluxo de persistência)
- [x] Passo 6: Gerar `business-rules.md` (regras de física, colisão, pontuação, validação do `localStorage`, entrada de teclado, mapa de testes por regra)
- [x] Passo 7: Gerar `frontend-components.md` (módulos de `src/render/`, `src/audio.js` e `src/main.js`, telas, barra de placar, fluxo de eventos)
- [x] Passo 8: Apresentar o resultado e obter a aprovação do usuário

## Decisões já tomadas (não precisam de resposta)

- A simulação roda por quadro com `dt` em segundos, limitado a 0,05 s. Se a aba ficar em segundo plano, o navegador pausa o `requestAnimationFrame`. Ao voltar, o `dt` limitado evita o salto.
- Ghosty fica numa posição horizontal fixa e as paredes rolam para a esquerda. A pontuação conta quando a borda direita da parede passa pela borda esquerda da caixa de colisão de Ghosty.
- A colisão usa retângulos (`intersects` do `tech-env.md`). Encostar na borda, sem sobreposição, não é colisão. O topo e o chão usam o mesmo critério, aplicado à caixa de colisão de Ghosty.
- Paredes que saem da tela pela esquerda são removidas. Novas paredes entram pela direita no espaçamento definido.
- O recorde aparece atualizado na barra durante a partida assim que a pontuação o supera (como em `img/example-ui.png`), e só é gravado no `localStorage` no game over.
- O som liga e desliga com a tecla M em qualquer estado do jogo. A barra de placar mostra o estado do som.
- `src/game/` expõe funções puras que recebem o estado e devolvem um novo estado. O `rng` e o `dt` entram sempre por parâmetro.
- O armazenamento (`localStorage`) fica fora de `src/game/`. A lógica só recebe e devolve valores validados (por exemplo, `parseHighScore(texto)`).

---

## Questions

Preencha a letra depois de cada `[Answer]:`. Se nenhuma opção servir, escolha `X` e descreva.

## Question 1
Qual o tamanho de Ghosty na tela? O sprite original tem 1290 x 1567 px e será reduzido, mantendo a proporção.

A) Cerca de 34 x 41 px, como na imagem de referência

B) Cerca de 44 x 53 px (um pouco maior e mais fácil de ver)

C) Cerca de 56 x 68 px (bem visível, mas ocupa mais da abertura de 160 px)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
Qual o tamanho da caixa de colisão de Ghosty em relação ao sprite desenhado?

A) Menor que o sprite, cerca de 70% da largura e da altura, centralizada (perdoa encostões nas bordas do desenho)

B) Igual ao sprite desenhado

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
Qual o espaçamento entre pares de paredes (distância horizontal entre o início de um par e o do próximo) e a largura de cada parede?

A) Espaçamento de 200 px e largura de 50 px, como na imagem de referência (paredes mais próximas, mais difícil)

B) Espaçamento de 260 px e largura de 60 px (mais tempo para reagir entre as paredes)

C) Espaçamento de 320 px e largura de 60 px (jogo mais calmo)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 4
Em que posição horizontal Ghosty fica fixo?

A) No centro da área de jogo (cerca de 400 px, 50% da largura), como na imagem de referência

B) Mais à esquerda, a cerca de 25% da largura (200 px), para mostrar mais paredes à frente

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 5
O que o primeiro ESPAÇO faz na tela inicial? Ghosty começa no meio da altura da área de jogo e as primeiras paredes entram pela direita.

A) Só inicia a partida. Ghosty começa a cair e o jogador pressiona ESPAÇO de novo para pular

B) Inicia a partida e já gera o primeiro pulo

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 6
Quais os valores da dificuldade? A velocidade de rolagem aumenta em degraus conforme a pontuação, até um máximo. A abertura continua em 160 px.

A) Começa em 160 px/s, soma 10 px/s a cada 5 pontos e para em 260 px/s (valores sugeridos nos requisitos)

B) Começa em 140 px/s, soma 10 px/s a cada 5 pontos e para em 220 px/s (mais suave)

C) Começa em 180 px/s, soma 15 px/s a cada 5 pontos e para em 300 px/s (mais agressivo)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 7
Depois do game over, o reinício por ESPAÇO fica bloqueado por um instante? Isso evita reiniciar sem querer quando o jogador estava apertando ESPAÇO no momento da batida. O som de game over dura cerca de 2,25 s e não segura o reinício.

A) Sim, o reinício só funciona depois de 0,5 s da batida

B) Sim, o reinício só funciona depois de 1 s da batida

C) Não, o reinício funciona logo após a batida

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 8
O que acontece na tela no momento da batida?

A) Tudo congela: Ghosty e as paredes ficam parados onde a batida ocorreu, e a tela de game over aparece por cima

B) As paredes param, e Ghosty cai até o chão antes de a tela de game over aparecer

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 9
Quais os textos das telas? Os textos ficam em português, e o placar usa "Pontos | Recorde".

A) Início: título "Flappy Kiro" e "Pressione ESPAÇO para começar". Game over: "Fim de jogo", "Pontos: N", "Recorde: M" e "Pressione ESPAÇO para jogar de novo". Barra: "Pontos: N | Recorde: M" e "Som: ligado (M)" ou "Som: desligado (M)"

B) Textos mais curtos. Início: "Flappy Kiro" e "ESPAÇO para começar". Game over: "Fim de jogo" e "ESPAÇO para reiniciar". Barra: "Pontos: N | Recorde: M" e "M: som"

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 10
A tela de game over avisa quando o jogador bate o recorde?

A) Sim, mostra "Novo recorde!" quando a pontuação final supera o recorde anterior (e é maior que 0)

B) Não, só mostra a pontuação e o recorde

X) Other (please describe after [Answer]: tag below)

[Answer]: A

