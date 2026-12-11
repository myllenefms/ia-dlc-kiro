# Security Test Instructions: obstaculos-moveis (ciclo 2)

A extensão Security Baseline do AI-DLC está desativada (decisão sua, reconfirmada no ciclo 2). Estas verificações cobrem os "Security Basics" do `tech-env.md` e o requisito NFR-16: o novo dado do `localStorage` é entrada não confiável.

| Controle | Como foi verificado | Resultado |
| --- | --- | --- |
| Texto lido de `flappyKiro.dailyStats` validado | `tests/stats.test.js` (23 testes) e o script no navegador | Texto que não é JSON, lista, `null`, número, datas inválidas, contagens negativas, decimais, acima de 99999, `reached20` maior que `plays` e entradas que não são objetos: tudo descartado sem erro. As entradas válidas ao lado ficam |
| Chaves perigosas (`__proto__`, `constructor`) | Teste unitário | Ignoradas. `Object.prototype` não é alterado |
| Tamanho do dado guardado | Teste unitário e navegador | No máximo 8 dias (menos de 1 KB). 9 dias antigos mais lixo viraram 8 dias válidos |
| Falha de leitura ou gravação | Navegador com `localStorage` lançando `SecurityError` | O jogo continua e os contadores valem na sessão. 0 erros de console |
| Injeção na tela | Leitura do código | Os valores só chegam ao canvas como números, por `fillText`. Não há HTML nem `innerHTML` envolvido |
| Sem relógio e sem `Math.random` em `src/game/` | `tests/purity.test.js` | Passou |
| Sem rede, sem segredos, sem recursos externos | Busca no código e aba Rede do navegador | Só pedidos a `127.0.0.1`. Nenhuma URL externa |
| Servidor só em loopback, só `GET`, sem pastas ocultas | Inalterado desde o ciclo 1, verificado de novo com os arquivos novos | `200` para `index.html`, `src/main.js`, `src/game/stats.js`, `src/game/walls.js` e `src/render/hud.js`. `404` para `/.git/config` e `/aidlc-docs/audit.md` |
| Dependências de terceiros | `package.json` | Nenhuma. O projeto não usa `npm install` |

Observação: o servidor entrega qualquer arquivo com extensão permitida pelo `tech-env.md`, inclusive `.html` dentro de `aidlc-docs/` (como o resumo do projeto). Não há dado sensível no projeto e o servidor só escuta em `127.0.0.1`.
