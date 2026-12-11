# Performance Test Instructions: obstaculos-moveis (ciclo 2)

Requisitos (os mesmos do ciclo 1): cerca de 60 FPS com `requestAnimationFrame` (NFR-01) e física pelo tempo decorrido, com `dt` limitado a 0,05 s (NFR-02). O ciclo 2 acrescenta NFR-13: sem queda perceptível de FPS, porque o custo do movimento cresce só com o número de pares na tela (no máximo 4).

## Como medir

1. `npm start`, abra `http://127.0.0.1:8080` no Chrome ou no Edge.
2. Ferramentas do Desenvolvedor, aba **Desempenho**, gravar e jogar de 20 a 30 segundos **passando dos 15 pontos**, para haver pares móveis na tela.
3. Conferir: FPS perto de 60 e tempo de script por quadro bem abaixo de 16 ms.

Atalho no console: cole `let n = 0; const t0 = performance.now(); (function c() { n += 1; if (performance.now() - t0 < 10000) requestAnimationFrame(c); else console.log('FPS médio:', (n / 10).toFixed(1)); })();` e jogue durante os 10 segundos.

## Resultado obtido

Edge 158 sem interface, janela de 900 × 800, uma partida de cerca de 40 s com 2 pares móveis na tela:

| Medida | Valor |
| --- | --- |
| Taxa de quadros média com obstáculos móveis | **60,0 FPS** |
| Comparação no ciclo 1 (sem obstáculos móveis) | 57,4 FPS na mesma configuração. A diferença é de método, e não de custo da feature |
| Erros de console durante as partidas | 0 |

O custo de CPU da feature não foi perfilado de novo. O argumento para ele ser pequeno vem do código: o movimento percorre no máximo 4 pares por quadro e faz um `Math.sin` por par móvel.

## Limites da medição

- O Edge sem interface não é um monitor real, e a medição em janela visível num notebook comum não foi feita.
- O Edge sem interface reduz o `requestAnimationFrame` de uma janela sem foco a cerca de 1 quadro por segundo depois de 13 a 15 s, em qualquer página. O script mantém o compositor ativo (`Page.startScreencast`) para evitar isso. Numa janela visível normal isso não ocorre.
