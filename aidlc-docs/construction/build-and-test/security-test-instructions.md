# Security Test Instructions: Flappy Kiro

A extensão Security Baseline do AI-DLC foi desativada no Requirements Analysis (opt-out), então nenhuma regra dela é aplicada como bloqueio. Estas verificações cobrem a seção "Security Basics" do `tech-env.md`, que continua valendo.

| Controle (`tech-env.md`) | Como verificar | Resultado |
| --- | --- | --- |
| Servidor só em loopback | `netstat -ano \| findstr :8080` com o servidor de pé | Escuta em `127.0.0.1:8080`. Nada em `0.0.0.0` |
| Busca por `0.0.0.0` no código | `grep -r "0.0.0.0" index.html src scripts tests package.json` | Nenhum resultado |
| Só `GET` | `POST /index.html` | 404 |
| Só arquivos do projeto com tipo permitido | `/README.md`, `/aidlc-docs/audit.md`, `/scripts/serve.mjs` | 404 (`.md` e `.mjs` não estão na lista de tipos) |
| Pastas ocultas nunca servidas | `/.git/config`, `/.kiro/steering/...` | 404 |
| Travessia de caminho | `/../etc/passwd`, `/%2e%2e/%2e%2e/etc/passwd`, `/%E0%A4%A` (codificação inválida) | 404. Coberto também por `tests/serve.test.js` |
| Entrada não confiável do `localStorage` | `tests/settings.test.js` e o roteiro no navegador | Texto não numérico, negativo, decimal, com expoente, com espaços ou acima de 999999 vira 0 |
| `localStorage` indisponível | Script com `localStorage` bloqueado | O jogo continua funcionando |
| Sem segredos e sem rede | Busca por `http://` e `https://` no código e aba Rede do navegador | Só pedidos a `127.0.0.1:8080`. Nenhuma URL externa no código |
| Sem dependências de terceiros | `package.json` | Sem `dependencies` e sem `devDependencies`. `npm audit` não se aplica |

Rotas conferidas com o servidor real: `/package.json` e `/tests/game.test.js` voltam 200. `/scripts/serve.mjs`, `/aidlc-docs/audit.md`, `/node_modules/x.js` e a codificação inválida voltam 404.

Nota: o servidor entrega qualquer arquivo do projeto cuja extensão esteja na lista do `tech-env.md` (`.html`, `.js`, `.css`, `.png`, `.wav`, `.json`). Por isso os testes (`.js`) e o `package.json` também são servidos. Eles não têm dado sensível (não há segredos no projeto) e o jogo é local, só em loopback. O comportamento segue o exemplo do `tech-env.md`. Restringir a `index.html`, `src/` e `assets/` seria uma mudança no `resolveSafe`, fora do escopo atual.
