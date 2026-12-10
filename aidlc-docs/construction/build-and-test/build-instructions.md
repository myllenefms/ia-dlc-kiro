# Build Instructions: Flappy Kiro

O projeto não tem etapa de build (o `tech-env.md` proíbe TypeScript, Vite, Webpack e qualquer compilação). Os arquivos são servidos como estão. "Build" aqui significa preparar o ambiente e confirmar que o projeto sobe.

## Pré-requisitos

| Item | Requisito |
| --- | --- |
| Node.js | 24 LTS ou mais recente (`tech-env.md`). Foi desenvolvido e testado com **22.23.4** (divergência aceita pelo usuário) |
| npm | Qualquer versão que acompanhe o Node. Usado só para os scripts `start` e `test` |
| Navegador | Chrome ou Edge atuais. Testado no Microsoft Edge 158.0.4370.61 |
| Dependências | Nenhuma. Não existe `npm install` |
| Variáveis de ambiente | Nenhuma obrigatória. `PORT` é opcional (padrão 8080) |
| Sistema | Qualquer um com Node. Testado no Windows |

## Passos

### 1. Conferir as versões
```bash
node --version
npm --version
```
Esperado: Node 22 ou mais recente. Com Node abaixo de 20 o `node --test` pode não ter a opção de cobertura.

### 2. Instalar dependências
Não há nada para instalar. **Não rode `npm install`**: o `package.json` não tem `dependencies` nem `devDependencies`, e nenhum `node_modules` deve aparecer.

### 3. Verificar a sintaxe dos módulos (opcional)
Os módulos de interface não têm teste automatizado. Esta checagem pega erros de sintaxe:
```bash
node --check src/main.js
node --check src/audio.js
node --check src/render/renderer.js
```
Esperado: nenhuma saída e código de saída 0.

### 4. Subir o servidor local
```bash
npm start
```
Esperado no terminal: `Flappy Kiro: http://127.0.0.1:8080`.

Para outra porta:
```powershell
$env:PORT = 8081; npm start      # PowerShell
```
```bash
PORT=8081 npm start              # bash
```

### 5. Abrir o jogo
Abra `http://127.0.0.1:8080` no Chrome ou no Edge. Deve aparecer a tela inicial "Flappy Kiro / Pressione ESPAÇO para começar".

## Artefatos
Não há artefatos de build. O que é servido é o próprio código-fonte: `index.html`, `src/`, `assets/`.

## Solução de problemas

### O terminal diz `EADDRINUSE` (porta em uso)
- **Causa**: outro programa usa a porta 8080.
- **Solução**: use outra porta com `PORT` (passo 4) e abra `http://127.0.0.1:<porta>`.

### A página abre em branco ou o console mostra erro de módulo
- **Causa**: o `index.html` foi aberto direto do disco (`file://`). O navegador bloqueia ES modules nesse modo.
- **Solução**: abra sempre por `http://127.0.0.1:8080`.

### `npm` não é reconhecido
- **Causa**: o npm não está no PATH (acontece no shell embutido do Kiro CLI, que só tem o `node`).
- **Solução**: instale o Node.js completo, ou use os comandos equivalentes: `node scripts/serve.mjs` no lugar de `npm start` e `node --test` no lugar de `npm test`.

### Não há som
- **Causa**: o navegador só libera o áudio depois da primeira tecla pressionada, ou o som está desligado (barra mostra "Som: desligado (M)").
- **Solução**: pressione ESPAÇO uma vez e confira a tecla M.

### O recorde ou o som ficaram com um valor estranho
- **Solução**: no console do navegador, `localStorage.clear()` e recarregue a página.
