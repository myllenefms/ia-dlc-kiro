# Performance Test Instructions: Flappy Kiro

Não há carga, throughput nem usuários concorrentes. O único requisito de desempenho é o do `tech-env.md` e do `vision.md`: animação fluida (meta de 60 FPS) num notebook comum, com física baseada em tempo decorrido (`dt` limitado a 0,05 s), de modo que a velocidade do jogo não dependa do FPS.

## Requisitos

| Requisito | Meta |
| --- | --- |
| NFR-01 | Cerca de 60 FPS com `requestAnimationFrame` |
| NFR-02 | `dt` em segundos, limitado a 0,05 s. A velocidade do jogo não depende do FPS |

## Como medir

### Opção 1: no navegador (recomendada)
1. `npm start` e abra `http://127.0.0.1:8080` no Chrome ou no Edge.
2. Abra as Ferramentas do Desenvolvedor, aba **Desempenho** (Performance), e clique em gravar.
3. Jogue por 20 a 30 segundos e pare a gravação.
4. Conferir: o gráfico de quadros por segundo (FPS) fica perto de 60 e o tempo de script por quadro fica bem abaixo de 16 ms.

### Opção 2: contador no console
```js
let n = 0; const t0 = performance.now();
(function c() { n += 1; if (performance.now() - t0 < 10000) requestAnimationFrame(c);
  else console.log('FPS médio:', (n / 10).toFixed(1)); })();
```
Jogue durante os 10 s. Esperado: perto de 60 em monitor de 60 Hz.

### Independência do FPS (`dt`)
Os testes unitários cobrem o `dt` (`tests/game.test.js`: "a huge dt is capped at MAX_DT" e "dt of zero, negative, NaN, Infinity or undefined moves nothing"). Para conferir à mão: em monitor de 144 Hz, ou com o limitador de quadros do navegador, o tempo que uma parede leva para cruzar a tela (cerca de 5,7 s a 140 px/s) deve ser o mesmo.

## Resultado obtido

Medido no Microsoft Edge 158 em modo headless, com script e janela de 900 x 800:

| Medida | Valor |
| --- | --- |
| Quadros de `requestAnimationFrame` em 24 s de jogo | 1362 |
| Intervalo médio entre quadros | 17,41 ms (cerca de 57,4 FPS) |
| Intervalo no percentil 95 | 17,40 ms |
| Maior intervalo | 100 ms (um quadro isolado) |
| Página de controle sem o jogo (só conta quadros) | 58 a 61 quadros por segundo, a mesma faixa |
| Tempo de CPU do jogo | Menos de 10 ms em 30 s para `updatePlaying`, `drawBackground` e `drawHud`. A thread principal ficou 98,6% ociosa |
| Memória (heap JS) | Estável em 1 a 2 MB durante 30 s |

Leitura: o ritmo medido (57 a 61) é o mesmo da página de controle, ou seja, o teto do ambiente. O jogo gasta uma fração mínima do orçamento de 16,7 ms por quadro.

## Limites desta medição

- O Edge headless não é um monitor real. A medição em janela visível, num notebook comum, não foi feita e fica para o usuário (Opção 1).
- Não foi medido em monitores de taxa de atualização diferente de 60 Hz.
- **Armadilha do ambiente de teste** (registrada para quem repetir a medição por script): o Edge headless reduz o `requestAnimationFrame` de uma janela sem foco para cerca de 1 quadro por segundo depois de 13 a 15 s, em qualquer página, inclusive numa página mínima sem o jogo. Manter o compositor ativo (`Page.startScreencast` no protocolo DevTools) evita isso. Numa janela visível de uso normal isso não ocorre.
