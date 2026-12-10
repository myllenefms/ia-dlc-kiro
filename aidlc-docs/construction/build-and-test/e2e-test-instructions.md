# End-to-End Test Instructions: Flappy Kiro

O `tech-env.md` define que renderização e áudio são validados manualmente no navegador, sem testes automatizados de UI no MVP. Por isso o repositório não tem teste end-to-end. Nesta etapa foi feita uma verificação automatizada com um **script descartável** (fora do repositório) e fica abaixo um roteiro manual para o que o script não consegue julgar.

## 1. O que foi verificado por script (Edge 158 headless)

O script sobe o servidor, abre o Edge sem interface, controla a página pelo protocolo DevTools usando só recursos do Node (sem dependências) e observa as chamadas de desenho do canvas, as chamadas de `play()` dos sons, o `localStorage` e o console. Resultado final: **36 de 36 verificações passaram**.

| Área | Verificado |
| --- | --- |
| Página | Carrega, canvas de 800 x 650, `lang="pt-BR"`, título "Flappy Kiro", ícone embutido, sem pedido de `favicon.ico` |
| Tela inicial | Textos "Flappy Kiro" e "Pressione ESPAÇO para começar", barra "Pontos: 0 \| Recorde: 0" e "Som: ligado (M)". Ghosty desenhado por cima do painel |
| Partida | O primeiro ESPAÇO começa a partida. Um bot simples passou de 11 paredes em cerca de 24 s com a pontuação sempre crescendo. O recorde sobe junto com a pontuação |
| Sons | 39 pulos geraram 39 chamadas de `jump.wav`. `game_over.wav` tocou uma vez na batida. Nenhum `play()` foi rejeitado pela política de autoplay |
| Game over | Mostra "Fim de jogo", pontos, recorde e "Novo recorde!". O recorde foi gravado no `localStorage` |
| Reinício | ESPAÇO dentro do 1º segundo não reinicia. A instrução "Pressione ESPAÇO para jogar de novo" aparece cerca de 1 s depois da batida. O reinício zera a pontuação e mantém o recorde |
| Recarregar | O recorde volta igual |
| Tecla M | Desliga e liga o som, atualiza a barra, grava `'0'` ou `'1'`, nenhuma reprodução enquanto mudo, escolha mantida depois de recarregar |
| Dados inválidos | `abc`, `-5`, `3.5`, `1e3` e `1000000` no recorde viram 0, `12` vira 12. Som com valor inválido fica ligado |
| 10 partidas seguidas | As 10 chegaram ao game over, com 0 erros de console, 0 exceções e 0 requisições com falha |
| `localStorage` bloqueado | O jogo começa, pula, silencia pela tecla M e termina a partida sem erro |

Observações sobre o script:
- Ele usa um bot que pula quando Ghosty desce abaixo de y = 310. Nas 10 partidas com alturas de abertura aleatórias o bot perde logo, então elas testam o ciclo de vida do jogo e não a habilidade de jogar.
- Ele observa **chamadas** de `play()`, não o som que sai da caixa de som.
- Ele está em `%TEMP%\flappy-e2e\e2e.mjs` e não faz parte do projeto. Se você quiser mantê-lo como teste, é uma decisão de uma fase futura (o `tech-env.md` o deixa fora do MVP).

## 2. Roteiro manual (para você executar)

Pré-requisito: `npm start` e `http://127.0.0.1:8080` no Chrome ou no Edge, com as Ferramentas do Desenvolvedor abertas na aba Console.

### O que só uma pessoa consegue julgar
- [ ] **Som audível**: ao pular você ouve `jump.wav`. Ao bater, ouve `game_over.wav`. A tecla M silencia.
- [ ] **Visual**: parece com `img/example-ui.png` (céu azul, nuvens, paredes verdes com tampa, barra escura "Pontos | Recorde").
- [ ] **Sensação de jogo**: Ghosty responde na hora ao ESPAÇO. A queda e o pulo parecem justos. A abertura de 160 px é passável.
- [ ] **Primeira partida**: depois do primeiro ESPAÇO Ghosty começa a cair (cerca de 0,6 s até o chão). Dá tempo de apertar ESPAÇO de novo? Se ficar apertado, avise para ajustarmos a altura inicial ou a constante.
- [ ] **Colisão justa**: a caixa de colisão (70% do desenho) parece certa, sem bater "no ar" nem atravessar parede.
- [ ] **Alturas**: as aberturas aparecem em alturas diferentes a cada partida e a cada par.

### Comportamentos do navegador
- [ ] **Sem rolagem**: ESPAÇO não rola a página (reduza a janela para ter barra de rolagem e teste).
- [ ] **Tecla segurada**: segurar ESPAÇO dá um único pulo.
- [ ] **Troca de aba**: no meio da partida, vá para outra aba por 10 s e volte. O jogo não deve dar um salto nem terminar de forma injusta.
- [ ] **Recarregar**: bata, anote o recorde, recarregue (F5). O recorde continua igual.
- [ ] **Dificuldade**: a partir de 5 pontos as paredes ficam um pouco mais rápidas. De 40 pontos em diante a velocidade para de subir.
- [ ] **Chrome e Edge**: repita o essencial nos dois navegadores (o script só rodou no Edge).
- [ ] **Console limpo**: jogue 10 partidas seguidas com o console aberto. Nenhum erro.
- [ ] **Recorde**: depois de bater o recorde, aparece "Novo recorde!". Empatar ou ficar abaixo não mostra a mensagem.

Se algum item falhar, anote o item, o navegador e o que apareceu no console.
