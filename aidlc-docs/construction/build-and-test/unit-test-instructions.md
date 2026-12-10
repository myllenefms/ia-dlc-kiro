# Unit Test Instructions: Flappy Kiro

## Executar

### 1. Todos os testes
```bash
npm test
```
Equivalente direto (usado nesta verificação, porque o `npm` não existe no shell do Kiro CLI):
```bash
node --test
```

### 2. Com cobertura
```bash
node --test --experimental-test-coverage
```

## Resultado esperado

- **70 testes passam, 0 falham, 0 cancelados, 0 ignorados.**
- Cobertura de linhas de `src/game/` de pelo menos 80% (meta do `tech-env.md`).

## Resultado obtido (Node 22.23.4)

| Arquivo de teste | Testes | O que cobre |
| --- | --- | --- |
| `tests/serve.test.js` | 2 | Caminhos seguros do servidor e bloqueio de pastas ocultas |
| `tests/physics.test.js` | 9 | Gravidade, pulo, queda máxima, colisão por caixa, aberturas iguais, `rng` determinístico |
| `tests/walls.test.js` | 12 | Espaçamento exato, geração, remoção, retângulos, pontuação única, imutabilidade |
| `tests/difficulty.test.js` | 5 | Degraus de velocidade, limite máximo, entradas inválidas |
| `tests/settings.test.js` | 4 | Leitura validada do recorde e da preferência de som |
| `tests/game.test.js` | 38 | Fases, pulo, `dt`, pontuação, colisões (parede, chão, topo), queda após a batida, bloqueio de reinício, recorde, pureza do código, invariantes em 20 mil quadros |
| **Total** | **70** | **70 passam, 0 falham** |

### Cobertura de linhas por arquivo de `src/game/`

| Arquivo | Linhas | Branches | Funções | Linhas sem cobertura |
| --- | --- | --- | --- | --- |
| `config.js` | 100,00% | 100,00% | 100,00% | nenhuma |
| `difficulty.js` | 100,00% | 100,00% | 100,00% | nenhuma |
| `game.js` | 99,28% | 97,50% | 100,00% | 136 (ramo `default` defensivo do `switch` de fases) |
| `physics.js` | 100,00% | 100,00% | 100,00% | nenhuma |
| `settings.js` | 100,00% | 100,00% | 100,00% | nenhuma |
| `walls.js` | 100,00% | 100,00% | 100,00% | nenhuma |

Meta de 80%: **atendida** com folga. Para fora de `src/game/`: `scripts/serve.mjs` tem 73,58% de linhas (o tratador de requisições HTTP só roda com o servidor de pé; ele foi exercitado com requisições reais, ver `integration-test-instructions.md`). `src/main.js`, `src/audio.js` e `src/render/` não têm teste automatizado, por decisão do `tech-env.md`.

## Se algum teste falhar

1. Leia o bloco do teste que falhou na saída (nome, valor esperado e valor recebido).
2. Teste isolado: `node --test tests/game.test.js` (ou outro arquivo).
3. Se mexeu em constantes de `src/game/config.js` ou `physics.js`, alguns testes têm valores calculados à mão (por exemplo, `gapTop` 220 com `rng` 0,5 e a velocidade de 140 px/s). Atualize o teste junto com a constante.
4. Rode de novo até 0 falhas.

## Mapa de regras para testes

O mapa completo (BR-01 a BR-29 para arquivo de teste) está em `aidlc-docs/construction/flappy-kiro/functional-design/business-rules.md`, seção 9.
