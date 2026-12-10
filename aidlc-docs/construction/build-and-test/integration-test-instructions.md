# Integration Test Instructions: Flappy Kiro

O sistema é uma única unidade, sem serviços. As integrações que importam são: servidor local entregando os arquivos, módulos de interface carregados pelo navegador, e a ponte entre a lógica (`src/game/`), o desenho, o áudio e o `localStorage` feita pelo `src/main.js`. Não existe suíte de integração no repositório (o `tech-env.md` não prevê testes de UI no MVP). A verificação abaixo foi feita com um script descartável e pode ser repetida à mão.

## Cenário 1: servidor entrega o jogo e bloqueia o resto

- **Setup**: `npm start` (ou `node scripts/serve.mjs`).
- **Passos**: pedir cada rota abaixo, por exemplo com `curl -i http://127.0.0.1:8080/<rota>` ou `Invoke-WebRequest`.
- **Esperado**:

| Rota | Status | Tipo |
| --- | --- | --- |
| `/` e `/index.html` | 200 | `text/html; charset=utf-8` |
| `/src/main.js`, `/src/game/game.js`, `/src/render/hud.js` | 200 | `text/javascript; charset=utf-8` |
| `/assets/ghosty.png` | 200 | `image/png` |
| `/assets/jump.wav`, `/assets/game_over.wav` | 200 | `audio/wav` |
| `/.git/config`, `/.kiro/...`, `/README.md`, `/aidlc-docs/audit.md` | 404 | |
| `/%2e%2e/%2e%2e/etc/passwd` | 404 | |
| `POST /index.html` | 404 | |

- **Também**: o processo deve escutar só em `127.0.0.1:8080` (`netstat -ano | findstr :8080` mostra `127.0.0.1`, nunca `0.0.0.0`).
- **Resultado obtido**: todas as linhas conferem. Escuta apenas em `127.0.0.1:8080`.

## Cenário 2: navegador carrega todos os módulos sem erro

- **Setup**: servidor de pé, Edge ou Chrome em `http://127.0.0.1:8080` com o console aberto.
- **Esperado**: tela inicial desenhada, console sem erros, sem requisições com falha na aba Rede (inclusive sem pedido de `favicon.ico`, porque a página declara um ícone embutido).
- **Resultado obtido**: sem erros e sem 404 nas 10 partidas seguidas e nas recargas da página.

## Cenário 3: lógica, desenho, áudio e armazenamento trabalhando juntos

- **Passos**: ver o roteiro em `e2e-test-instructions.md`.
- **Esperado e obtido** (Edge 158 headless, controlado por script):
  - O primeiro ESPAÇO começa a partida e não toca som.
  - Cada pulo chama `play()` de `jump.wav` exatamente uma vez (39 pulos, 39 reproduções).
  - A batida chama `play()` de `game_over.wav` exatamente uma vez.
  - O recorde é gravado no `localStorage` na batida e volta igual depois de recarregar a página.
  - Com o som desligado pela tecla M, nenhuma reprodução acontece, e a escolha sobrevive à recarga.
  - Valores inválidos no `localStorage` (`abc`, `-5`, `3.5`, `1e3`, `1000000`) viram recorde 0. O valor `12` aparece como 12.
  - Com o `localStorage` bloqueado (lança `SecurityError`), o jogo continua: começa, pula, silencia e termina a partida.

## Limpeza

Encerre o servidor com `Ctrl+C` no terminal. O jogo não cria arquivos nem pastas. Para limpar o estado do navegador: `localStorage.clear()` no console.
