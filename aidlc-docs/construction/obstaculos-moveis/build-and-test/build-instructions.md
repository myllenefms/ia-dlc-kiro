# Build Instructions: obstaculos-moveis (ciclo 2)

O projeto continua sem etapa de build (o `tech-env.md` proíbe TypeScript, Vite, Webpack e qualquer compilação). O ciclo 2 não adiciona dependências, scripts nem arquivos de configuração. Estas instruções valem para o ciclo 1 e para o ciclo 2.

## Pré-requisitos

| Item | Requisito | Verificado nesta etapa |
| --- | --- | --- |
| Node.js | 24 LTS ou mais recente (`tech-env.md`) | **Node 26.15.0** (o seu, instalado pelo nvm) e Node 22.23.4 (o embutido no Kiro CLI): a suíte passa nos dois |
| npm | Qualquer versão que acompanhe o Node | npm 11.21.3, com `npm test` executado de verdade |
| Navegador | Chrome ou Edge atuais | Microsoft Edge 158.0.4370.61. Chrome não testado |
| Dependências | Nenhuma | `package.json` sem `dependencies` nem `devDependencies` |
| Variáveis de ambiente | Nenhuma obrigatória. `PORT` é opcional (padrão 8080) | |

## Passos

1. **Instalar dependências:** não há nada para instalar. Não rode `npm install`.
2. **Checar a sintaxe dos módulos de interface (opcional):**
   ```bash
   node --check src/main.js
   node --check src/render/hud.js
   node --check src/render/renderer.js
   ```
   Esperado: nenhuma saída.
3. **Rodar os testes:**
   ```bash
   npm test
   ```
4. **Subir o jogo:**
   ```bash
   npm start
   ```
   Esperado: `Flappy Kiro: http://127.0.0.1:8080`. Abra esse endereço no Chrome ou no Edge.

## Artefatos

Nenhum. O que é servido é o próprio código-fonte.

## Solução de problemas

### `npm test` falha em `game-motion.test.js` com "o quadro que marca o 15º ponto ainda não sorteia"
- **Causa:** a constante `MOVE_TRIGGER_SCORE` em `src/game/config.js` não está em 15. Esse teste protege o valor aprovado nos requisitos (FR-26). Quando a constante está em 2, ele acusa que o sorteio já aconteceu antes do 15º ponto.
- **Solução:** `MOVE_TRIGGER_SCORE = 15`. Se você quiser baixar o valor de propósito, por exemplo para ver os obstáculos móveis cedo no jogo, os testes que dependem do 15 precisam ser ajustados junto.

### Porta 8080 em uso
- Use outra porta: `PORT=8081 npm start` (bash) ou `$env:PORT = 8081; npm start` (PowerShell).

### A página abre em branco
- O `index.html` foi aberto direto do disco (`file://`). Abra por `http://127.0.0.1:8080`.

### Os contadores ficaram com valores estranhos
- No console do navegador (F12): `localStorage.removeItem('flappyKiro.dailyStats')` e recarregue. Ou `localStorage.clear()` para apagar também o recorde e o som.
