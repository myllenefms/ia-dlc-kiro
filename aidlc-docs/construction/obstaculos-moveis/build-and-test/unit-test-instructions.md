# Unit Test Instructions: obstaculos-moveis (ciclo 2)

## Executar

```bash
npm test                                          # todos os testes
node --test --experimental-test-coverage          # com cobertura
node --test tests/motion.test.js                  # um arquivo só
```

## Resultado esperado

- **136 testes passam, 0 falham, 0 cancelados, 0 ignorados.** São os 70 do ciclo 1 (sem nenhuma edição) mais 66 novos.
- Cobertura de linhas de `src/game/` de pelo menos 80%.
- Isso exige `MOVE_TRIGGER_SCORE = 15` em `src/game/config.js` (ver "Constante alterada" abaixo).

## Resultado obtido

Executado com **npm 11.21.3 e Node 26.15.0** (o seu, instalado pelo nvm) e também com **Node 22.23.4** (o embutido no Kiro CLI). Numa cópia do projeto com `MOVE_TRIGGER_SCORE = 15`: **136 de 136 nos dois Nodes.**

| Arquivo de teste | Testes | O que cobre |
| --- | --- | --- |
| `game.test.js` | 38 | Fases, pulo, colisões, pontuação, recorde, pureza, 20 mil quadros aleatórios (ciclo 1) |
| `motion.test.js` | 24 | Sorteio, ordem do `rng`, fórmula do movimento, limites [40, 400], continuidade (salto máximo de 10 px), tamanho da abertura |
| `stats.test.js` | 23 | Contagem, limite 19 e 20, data e pontuação inválidas, poda de 8 dias, leitura segura, `__proto__` |
| `game-motion.test.js` | 15 | Movimento dentro de `update`: gatilho, colisão, pontuação, congelamento, reinício, determinismo, invariantes |
| `walls.test.js` | 12 | Paredes e pontuação por par (ciclo 1) |
| `physics.test.js` | 9 | Física e colisão (ciclo 1) |
| `difficulty.test.js` | 5 | Velocidade por pontuação (ciclo 1) |
| `settings.test.js` | 4 | Recorde e som lidos do armazenamento (ciclo 1) |
| `viability.test.js` | 3 | Existe trajetória que passa por um par móvel (170 e 220 px/s, as duas direções, no meio e perto das bordas) |
| `serve.test.js` | 2 | Servidor (ciclo 1) |
| `purity.test.js` | 1 | Sem `Date`, `performance`, timers nem `Math.random` em `src/game/` |
| **Total** | **136** | |

### Cobertura de linhas de `src/game/`

| Arquivo | Linhas | Branches |
| --- | --- | --- |
| `config.js`, `difficulty.js`, `physics.js`, `settings.js`, `stats.js`, `walls.js` | 100% | 100% |
| `game.js` | 99,30% | 97,56% (só o ramo `default` defensivo do `switch`, linha 140) |

Meta de 80%: atendida. `git diff -- tests` não mostra nenhum teste do ciclo 1 alterado (NFR-20).

## Constante alterada fora do plano (decisão pendente)

O `src/game/config.js` do seu workspace está com **`MOVE_TRIGGER_SCORE = 2`** (arquivo salvo às 11:12:24, depois da geração, que gravou 15). Com 2:

- **1 teste falha** (135 de 136): "o quadro que marca o 15º ponto ainda não sorteia; o seguinte sim", em `tests/game-motion.test.js`. Ele existe justamente para proteger o valor 15 do requisito FR-26.
- Na tela, os obstáculos móveis começariam a partir de 2 pontos, e não de 15.
- A verificação no navegador desta etapa foi feita numa **cópia** com 15. O jogo com 2 não foi aberto no navegador.

O Build and Test **não alterou** o seu arquivo. As opções estão no resumo.

## Se algum teste falhar

1. Rode o arquivo isolado e leia o nome do teste e o valor esperado contra o recebido.
2. Confira antes `MOVE_TRIGGER_SCORE`, `MOVE_CHANCE` (0,4), `MOVE_AMPLITUDE` (90) e `MOVE_PERIOD` (3): vários testes têm esses valores calculados à mão.
3. Se mudar uma constante de propósito, ajuste o teste que a protege junto.
