# Functional Design Plan: obstaculos-moveis

Unidade: `obstaculos-moveis` (ciclo 2, brownfield). Entradas: `obstaculos-moveis-requirements.md` (aprovado), `obstaculos-moveis-execution-plan.md` (aprovado), artefatos de Reverse Engineering, Functional Design do ciclo 1 (`aidlc-docs/construction/flappy-kiro/functional-design/`) e `tech-env.md` (referência obrigatória).

O Functional Design trata só de lógica e comportamento. As regras do ciclo 1 (BR-01 a BR-29) continuam valendo. As novas recebem IDs a partir de **BR-30**.

## Plan Steps

- [x] Passo 1: Analisar o contexto da unidade (requisitos, Reverse Engineering, código existente, números reais de velocidade e janela de reação)
- [x] Passo 2: Criar este plano com as perguntas de esclarecimento
- [x] Passo 3: Coletar e analisar as respostas (checar contradições)
- [x] Passo 4: Gerar `domain-entities.md` (campos novos de `WallPair` e do estado, constantes novas, formato do JSON dos contadores)
- [x] Passo 5: Gerar `business-logic-model.md` (gatilho aos 15 pontos, sorteio, fórmula do movimento, limites, passo de simulação atualizado, fluxo dos contadores)
- [x] Passo 6: Gerar `business-rules.md` (regras BR-30 em diante com mapa para testes, incluindo o teste de viabilidade FR-35)
- [x] Passo 7: Gerar `frontend-components.md` (mudanças em `hud.js`, `render/walls.js` e `main.js`, textos e layout dos painéis)
- [x] Passo 8: Apresentar o resultado e obter a aprovação do usuário

## Decisões técnicas previstas (sem pergunta; ficam no design para sua revisão)

Se você discordar de alguma, escreva em qualquer resposta abaixo ou peça "Request Changes" no fim.

- **Relógio do par:** cada par móvel guarda o próprio tempo de movimento. Ele avança com o `dt` e o par só se move enquanto a fase é `playing`.
- **Posição:** o par guarda a posição-base sorteada (`baseTop`) e `gapTop` e `gapBottom` são recalculados a cada quadro a partir dela. Assim `wallRects`, a pontuação e o desenho continuam lendo `gapTop` e `gapBottom` sem mudança.
- **Limites (FR-29):** o deslocamento é limitado de modo que `gapTop` fique sempre entre 40 e 400 px. Perto das bordas a amplitude efetiva diminui, sem salto visual e sem mudar a fase do movimento.
- **Direção inicial:** sorteada com o `rng`.
- **Ordem do sorteio:** a decisão "móvel ou não" e a direção são sorteadas na hora em que o par se torna elegível (aos 15 pontos para pares já na tela, ou no nascimento para pares novos). O `rng` é consumido sempre na mesma ordem, para os testes serem repetíveis.
- **Módulo novo:** `src/game/stats.js`, puro, com as funções de soma de uma partida, poda de 8 dias e leitura validada. A data entra por parâmetro (`AAAA-MM-DD`) e `src/game/` não lê relógio.
- **Evento de fim:** `update` continua devolvendo `'gameOver'`. A pontuação final já está no estado, então o `main.js` calcula a data local, chama `stats.js` e grava. Nenhum evento novo é necessário.
- **Formato do JSON:** objeto com uma entrada por data, por exemplo `{"2026-12-11":{"plays":3,"reached20":1}}`. Limite aceito na leitura: contagens inteiras de 0 a 99999.
- **Teste de viabilidade (FR-35):** um teste determinístico simula Ghosty seguindo o centro da abertura de um par móvel na velocidade de rolagem mais alta (220 px/s) e confirma que ele passa sem colisão.

---

## Questions

Preencha a letra depois de cada `[Answer]:`. Se nenhuma opção servir, escolha `X` e descreva. **Salve o arquivo antes de avisar.**

## Question 1
Quanto tempo o jogador tem para ver o **primeiro** obstáculo móvel antes de chegar nele? Quando a pontuação chega a 15 (velocidade de 170 px/s), o par seguinte está a 176 px de Ghosty e a abertura dele já se deslocou cerca de 74 px quando Ghosty chega (cerca de 1,04 s). O par depois dele chega em cerca de 2,6 s.

A) Manter como nos requisitos: o primeiro par à frente também pode ser móvel. O jogador tem cerca de 1,04 s e tende a perder na primeira vez, como no seu relato

B) Pular o primeiro par à frente: ele nunca é móvel nessa hora. O primeiro obstáculo móvel possível é o segundo par, que chega em cerca de 2,6 s. O jogador vê o movimento com mais antecedência

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
Os pares móveis ganham uma marca visual para o jogador poder "ler" o que vai acontecer? Isso estava fora do escopo no PRF, então só entra se você pedir. Custa uma mudança pequena em `src/render/walls.js` (cor das tampas).

A) Não. Os pares móveis têm a mesma aparência dos outros e o jogador só percebe quando a abertura começa a se mexer

B) Sim, só a cor das tampas muda (por exemplo, tampa mais clara ou alaranjada) nos pares móveis, desde o momento em que entram na tela

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
O que as telas mostram quando o dia ainda não tem partidas (a primeira vez que o jogo é aberto)?

A) Mostram os dois contadores com 0: "Jogadas hoje: 0" e "Chegaram a 20 pontos hoje: 0"

B) Escondem as linhas dos contadores até existir pelo menos uma jogada no dia

X) Other (please describe after [Answer]: tag below)

[Answer]: B
