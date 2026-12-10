# Technical Environment: Flappy Kiro

## Project Technical Summary

- **Project Type:** greenfield (o repositório só tem assets e documentação)
- **Primary Runtime Environment:** navegador (Chrome ou Edge atuais) na máquina do desenvolvedor
- **Cloud Provider:** nenhum no MVP
- **Target Deployment Model:** arquivos estáticos servidos localmente

## Language and Package Manager

- **JavaScript (ES2022) com ES modules** (`type: "module"`), sem TypeScript e sem etapa de build.
- **Node.js 24 LTS ou mais recente**, usado só para rodar os testes e o servidor local.
- **npm** apenas para os scripts do `package.json`. **Nenhuma dependência** em `dependencies` ou
  `devDependencies`: o projeto usa só a biblioteca padrão do Node e as APIs do navegador.
- Scripts esperados no `package.json`:
  - `npm start` → `node scripts/serve.mjs` (servidor local em `http://127.0.0.1:8080`)
  - `npm test` → `node --test`

## Web Framework

- **HTML5 Canvas 2D** desenhado com a API nativa do navegador. Sem framework de UI e sem motor
  de jogo.
- **Game loop com `requestAnimationFrame`**, passo de física calculado pelo tempo decorrido (`dt`
  em segundos, limitado a no máximo 0,05 s para evitar saltos ao trocar de aba).
- **Áudio** com `HTMLAudioElement` (ou Web Audio API) usando os arquivos de `assets/`. O primeiro
  som só pode tocar depois da primeira tecla pressionada (política de autoplay dos navegadores).
- **Recorde** salvo em `localStorage`, lido com validação (valor ausente ou inválido vira 0).

## Project Structure

```text
<raiz>/
├── index.html            ← página única, carrega src/main.js como módulo
├── package.json          ← scripts start e test, sem dependências
├── src/
│   ├── main.js           ← bootstrap: canvas, teclado, game loop
│   ├── game/             ← lógica pura do jogo (sem DOM): física, paredes, colisão, placar, estado
│   ├── render/           ← desenho no canvas (fundo, nuvens, paredes, Ghosty, placar)
│   └── audio.js          ← carregamento e reprodução dos sons
├── scripts/serve.mjs     ← servidor local de arquivos estáticos
├── tests/                ← testes *.test.js (node:test)
├── assets/               ← existente: ghosty.png, jump.wav, game_over.wav (não renomear)
└── img/example-ui.png    ← existente: referência visual
```

Regra de arquitetura: `src/game/` não importa nada de `src/render/`, `src/audio.js` nem do DOM.
Tudo o que for aleatório (altura das aberturas) recebe a função `rng` por parâmetro.

## Cloud and Deployment

- **Nenhum serviço de nuvem no MVP.** O jogo roda com `npm start` e é aberto em
  `http://127.0.0.1:8080`.
- O servidor local escuta **só em 127.0.0.1** (loopback). Não usar `0.0.0.0`.
- Não abrir o `index.html` direto do disco (`file://`): o navegador bloqueia ES modules nesse modo.

## Testing

- **`node:test` + `node:assert/strict`**, testes em `tests/*.test.js`, rodando com `npm test`.
- **Cobertura:** pelo menos 80% das linhas de `src/game/`, medida com
  `node --test --experimental-test-coverage`.
- Toda regra do `vision.md` (gravidade, pulo, paredes com abertura igual, pontuação, colisão com
  parede e chão) tem pelo menos um teste.
- A renderização e o áudio são validados manualmente no navegador (sem testes automatizados de UI
  no MVP).

## Do NOT Use

| Prohibited | Reason | Use Instead |
| --- | --- | --- |
| Motores de jogo (Phaser, PixiJS, Kaboom) | Dependência externa e esconde as regras que queremos testar | Canvas 2D nativo |
| Frameworks de UI (React, Vue, Svelte) | Desnecessários para uma tela de canvas | DOM e Canvas nativos |
| TypeScript, Vite, Webpack ou qualquer build | Etapa extra sem ganho para o MVP | ES modules servidos direto |
| Qualquer pacote npm (inclusive Jest, Vitest, Mocha) | Mantém o projeto sem dependências externas e com menos risco de segurança | `node:test` e `node:assert` |
| CDN ou recursos externos (fontes, scripts) | O jogo precisa rodar offline | Arquivos locais |
| `setInterval` para o game loop | Não sincroniza com a tela | `requestAnimationFrame` com `dt` |
| `Math.random()` dentro de `src/game/` | Deixa os testes não determinísticos | `rng` injetado por parâmetro |
| Servidor escutando em `0.0.0.0` | Expõe a máquina na rede | `127.0.0.1` |

## Security Basics

- **Autenticação:** não se aplica (jogo local, sem usuários).
- **Segredos:** nenhum. Não há chaves, tokens nem chamadas de rede.
- **Validação de entrada:** o único dado lido é o recorde do `localStorage`, tratado como texto não
  confiável e convertido para inteiro não negativo.
- **Servidor local:** só loopback, só `GET`, só arquivos dentro do projeto e com extensão
  permitida; pastas ocultas (`.git`, `.kiro`) nunca são servidas.
- **Conformidade:** nenhuma específica (sem dados pessoais).

## Example Code Patterns

Os três exemplos abaixo funcionam como estão (os 8 testes passam com `npm test`). Use o mesmo
estilo no restante do código.

### Endpoint: servidor local (`scripts/serve.mjs`)

```javascript
// Zero-dependency static server for local development only.
// Binds to loopback (127.0.0.1): the game is reachable only from this machine.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT ?? 8080);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.wav': 'audio/wav',
  '.json': 'application/json; charset=utf-8',
};

/** Maps a request URL to a file inside ROOT, or null if it is outside ROOT,
 *  hidden (.git, .kiro) or not an allowed file type. */
export function resolveSafe(url) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  } catch {
    return null;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  if (pathname.split('/').some((part) => part.startsWith('.'))) return null;
  const file = resolve(ROOT, '.' + pathname);
  if (!file.startsWith(ROOT + sep) || !TYPES[extname(file)]) return null;
  return file;
}

export const server = createServer(async (req, res) => {
  const file = req.method === 'GET' ? resolveSafe(req.url) : null;
  if (!file) {
    res.writeHead(404).end('Not found');
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)], 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(PORT, HOST, () => console.log(`Flappy Kiro: http://${HOST}:${PORT}`));
}
```

### Domain function: física, colisão e paredes (`src/game/physics.js`)

```javascript
// Pure domain logic: no DOM, no canvas, no Math.random. Units: px and seconds.
export const GRAVITY = 1400;          // px/s²
export const FLAP_VELOCITY = -420;    // px/s (negative = up)
export const MAX_FALL_SPEED = 700;    // px/s

/** Advances Ghosty by dt seconds. Returns a new object; never mutates the input. */
export function stepGhost(ghost, dt, flapRequested) {
  const vy = flapRequested
    ? FLAP_VELOCITY
    : Math.min(ghost.vy + GRAVITY * dt, MAX_FALL_SPEED);
  return { ...ghost, vy, y: ghost.y + vy * dt };
}

/** Axis-aligned bounding-box overlap. Boxes are { x, y, w, h }. */
export function intersects(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** Creates a wall pair at x with a gap of fixed size at a random height.
 *  rng is injected (returns [0, 1)) so tests are deterministic. */
export function createWallPair(x, rng, { gapSize, minMargin, playfieldHeight, width }) {
  const range = playfieldHeight - 2 * minMargin - gapSize;
  const gapTop = minMargin + Math.floor(rng() * (range + 1));
  return {
    x, width, gapTop, gapBottom: gapTop + gapSize, scored: false,
  };
}
```

### Tests (`tests/physics.test.js` e `tests/serve.test.js`)

```javascript
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  stepGhost, intersects, createWallPair, FLAP_VELOCITY, MAX_FALL_SPEED,
} from '../src/game/physics.js';

const CFG = { gapSize: 160, minMargin: 40, playfieldHeight: 600, width: 60 };

test('gravity pulls Ghosty down when there is no flap', () => {
  const next = stepGhost({ y: 100, vy: 0 }, 0.1, false);
  assert.ok(next.vy > 0);
  assert.ok(next.y > 100);
});

test('a flap sets an upward velocity', () => {
  const next = stepGhost({ y: 100, vy: 300 }, 0.016, true);
  assert.equal(next.vy, FLAP_VELOCITY);
  assert.ok(next.y < 100);
});

test('fall speed is capped', () => {
  const next = stepGhost({ y: 0, vy: MAX_FALL_SPEED }, 1, false);
  assert.equal(next.vy, MAX_FALL_SPEED);
});

test('stepGhost does not mutate its input', () => {
  const ghost = Object.freeze({ y: 10, vy: 0 });
  assert.doesNotThrow(() => stepGhost(ghost, 0.1, false));
});

test('touching edges do not count as a collision', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  assert.equal(intersects(a, { x: 10, y: 0, w: 10, h: 10 }), false);
  assert.equal(intersects(a, { x: 9, y: 9, w: 10, h: 10 }), true);
});

test('every wall gap has the same size and stays inside the margins', () => {
  for (const r of [0, 0.5, 0.999999]) {
    const wall = createWallPair(400, () => r, CFG);
    assert.equal(wall.gapBottom - wall.gapTop, CFG.gapSize);
    assert.ok(wall.gapTop >= CFG.minMargin);
    assert.ok(wall.gapBottom <= CFG.playfieldHeight - CFG.minMargin);
  }
});
```

```javascript
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveSafe } from '../scripts/serve.mjs';

test('serves files inside the project', () => {
  assert.match(resolveSafe('/index.html'), /index\.html$/);
  assert.match(resolveSafe('/'), /index\.html$/);
});

test('refuses path traversal, hidden folders and unknown types', () => {
  assert.equal(resolveSafe('/../etc/passwd'), null);
  assert.equal(resolveSafe('/%2e%2e/%2e%2e/etc/passwd'), null);
  assert.equal(resolveSafe('/.git/config'), null);
  assert.equal(resolveSafe('/.kiro/steering/aws-aidlc-rules/core-workflow.md'), null);
  assert.equal(resolveSafe('/README.md'), null);
  assert.equal(resolveSafe('/%E0%A4%A'), null);
});
```

### package.json

```json
{ "name": "flappy-kiro", "private": true, "type": "module",
  "scripts": { "start": "node scripts/serve.mjs", "test": "node --test" } }
```
