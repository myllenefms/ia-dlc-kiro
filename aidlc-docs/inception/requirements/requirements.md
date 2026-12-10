# Requirements: Flappy Kiro

## 1. Intent Analysis

| Item | Valor |
| --- | --- |
| Pedido do usuário | Construir o jogo Flappy Kiro seguindo `vision.md` e `tech-env.md` (obrigatório na Construction) |
| Tipo de solicitação | Novo projeto (greenfield) |
| Clareza | Clara. `vision.md` define as 5 regras e `tech-env.md` define stack, estrutura e restrições |
| Escopo estimado | Múltiplos componentes de um único app: lógica (`src/game/`), renderização, áudio, bootstrap, servidor local |
| Complexidade estimada | Simples a moderada (lógica pequena, mas com regras testáveis e restrições estritas) |
| Profundidade da análise | Standard |
| Referências | `vision.md`, `tech-env.md`, `img/example-ui.png`, `requirement-verification-questions.md` (respondido) |

## 2. Decisões do usuário (resumo das respostas)

| # | Tema | Decisão |
| --- | --- | --- |
| Q1 | Topo da tela | Encerra a partida, junto com parede e chão (revisado: a resposta original era "não encerra") |
| Q2 | Telas | Tela inicial e tela de game over, ambas com ESPAÇO para começar e reiniciar |
| Q3 | Dificuldade | A velocidade de rolagem aumenta com a pontuação, até um limite. A abertura é constante |
| Q4 | Som | Tecla M liga e desliga o som. O estado fica salvo no `localStorage` |
| Q5 | Canvas | Fixo: área de jogo de 800 x 600 px mais barra de placar abaixo (cerca de 800 x 650 px) |
| Q6 | Abertura das paredes | 160 px (valor do exemplo de `tech-env.md`) |
| Q7 | Idioma | Português (Brasil) em todo o jogo, incluindo o placar: "Pontos \| Recorde" |
| Q8 | Node.js | Seguir com o Node 22.23.4 instalado. Divergência do `tech-env.md` (Node 24+) aceita e registrada |
| Extensões | Security, Resiliency, Property-Based Testing | Todas recusadas (B, B, C). Nenhuma regra de extensão é aplicada |

## 3. Requisitos funcionais

### 3.1 Regras do jogo (`vision.md`, Desired Outcome)

| ID | Requisito |
| --- | --- |
| FR-01 | Ghosty avança continuamente para a direita. Na tela, Ghosty fica numa posição horizontal fixa e o cenário (paredes) rola para a esquerda. |
| FR-02 | Os obstáculos são pares de paredes (uma de cima e uma de baixo) com uma abertura de **160 px** em todos os pares. A altura da abertura é aleatória, dentro de uma margem mínima das bordas da área de jogo. A aleatoriedade vem de uma função `rng` injetada. |
| FR-03 | Ghosty desce sozinho por gravidade e só sobe quando o jogador pressiona a barra de espaço (o pulo define uma velocidade vertical para cima). A velocidade de queda tem um limite máximo. |
| FR-04 | Cada par de paredes ultrapassado vale 1 ponto. Cada par pontua uma única vez. |
| FR-05 | Encostar numa parede ou no chão encerra a partida. Encostar apenas na borda (sem sobreposição) não é colisão. |
| FR-06 | Encostar no topo da tela também encerra a partida. A colisão com o topo ocorre quando a caixa de colisão de Ghosty ultrapassa o limite superior da área de jogo. Isso amplia a regra 5 do `vision.md`, que cita só parede e chão. Quem decide é o usuário (Q1 = B), então o `vision.md` não é alterado. |

### 3.2 Fluxo de partida e telas

| ID | Requisito |
| --- | --- |
| FR-07 | O jogo tem três estados: **início**, **jogando** e **game over**. |
| FR-08 | Estado **início**: o jogo mostra o cenário, Ghosty parado e a mensagem em português para pressionar ESPAÇO. ESPAÇO começa a partida. |
| FR-09 | Estado **game over**: o jogo mostra a mensagem de fim de partida, a pontuação final, o recorde e a instrução de reinício. ESPAÇO inicia uma nova partida com estado limpo (pontuação 0, paredes novas, Ghosty na posição inicial). |
| FR-10 | Segurar a barra de espaço não gera pulos repetidos: cada pressionamento gera um único pulo. A tecla não deve rolar a página. |

### 3.3 Dificuldade

| ID | Requisito |
| --- | --- |
| FR-11 | A velocidade de rolagem das paredes aumenta conforme a pontuação, em degraus, até uma velocidade máxima. O tamanho da abertura **não** muda. |
| FR-12 | Os valores de velocidade inicial, tamanho do degrau, pontos por degrau e velocidade máxima são definidos no Functional Design, com a evolução em função pura e coberta por testes. Valores iniciais sugeridos (a confirmar): 160 px/s, +10 px/s a cada 5 pontos, máximo de 260 px/s. |

### 3.4 Placar e persistência

| ID | Requisito |
| --- | --- |
| FR-13 | Uma barra abaixo da área de jogo (cerca de 50 px) mostra "Pontos: N \| Recorde: M", como em `img/example-ui.png`, com os textos em português. |
| FR-14 | O recorde é salvo no `localStorage` e continua correto depois de recarregar a página. O valor lido é tratado como texto não confiável: ausente, inválido, negativo, não inteiro ou grande demais vira 0. |
| FR-15 | O recorde é atualizado quando a pontuação da partida o supera. O valor salvo é gravado no fim da partida. |
| FR-16 | Se o `localStorage` não estiver disponível ou falhar ao ler ou gravar (por exemplo, navegação privada ou cota cheia), o jogo continua funcionando e o recorde vale só para a sessão atual. |

### 3.5 Áudio

| ID | Requisito |
| --- | --- |
| FR-17 | `assets/jump.wav` toca a cada pulo. `assets/game_over.wav` toca ao encerrar a partida. |
| FR-18 | O primeiro som só pode tocar depois da primeira tecla pressionada (política de autoplay dos navegadores). Falha ao tocar um som não pode interromper o jogo. |
| FR-19 | A tecla M liga e desliga o som. O estado (ligado ou desligado) fica salvo no `localStorage`, numa chave separada do recorde, e é validado ao ler (valor inválido vira "ligado"). O estado do som aparece na tela. |

### 3.6 Renderização

| ID | Requisito |
| --- | --- |
| FR-20 | O jogo é desenhado em um único `canvas` fixo de cerca de 800 x 650 px: área de jogo de 800 x 600 px mais barra de placar. A aparência segue `img/example-ui.png`: fundo azul claro, nuvens, paredes verdes com tampa, Ghosty (`assets/ghosty.png`) e barra escura embaixo com texto branco. |
| FR-21 | Fundo, nuvens e paredes são desenhados com a API do canvas (sem novos arquivos de imagem e sem recursos externos). Os assets existentes não são renomeados. |
| FR-22 | O desenho é separado da lógica: `src/render/` só lê o estado do jogo e desenha. |

### 3.7 Servidor local e scripts

| ID | Requisito |
| --- | --- |
| FR-23 | `npm start` roda `node scripts/serve.mjs` e serve o jogo em `http://127.0.0.1:8080` (porta alterável por `PORT`). |
| FR-24 | O servidor escuta só em `127.0.0.1`, atende só `GET`, serve só arquivos dentro do projeto com extensão permitida e nunca serve pastas ocultas (`.git`, `.kiro`). |
| FR-25 | `npm test` roda `node --test`. O `package.json` não tem `dependencies` nem `devDependencies`. |

## 4. Requisitos não funcionais

| ID | Categoria | Requisito |
| --- | --- | --- |
| NFR-01 | Desempenho | Animação fluida (meta de 60 FPS) num notebook comum. O loop usa `requestAnimationFrame`. |
| NFR-02 | Desempenho | A física usa o tempo decorrido (`dt` em segundos), limitado a 0,05 s. A velocidade do jogo não depende do FPS. |
| NFR-03 | Testabilidade | `src/game/` é lógica pura: não importa DOM, `src/render/` nem `src/audio.js` e não usa `Math.random()`. O `rng` entra por parâmetro. |
| NFR-04 | Testes | Cada regra FR-01 a FR-06 tem pelo menos um teste automatizado, e também as regras de pontuação única, estados, dificuldade e leitura do recorde. Todos passam com `node --test`. |
| NFR-05 | Qualidade | Cobertura de pelo menos 80% das linhas de `src/game/`, medida com `node --test --experimental-test-coverage`. |
| NFR-06 | Dependências | Nenhuma dependência npm. Só a biblioteca padrão do Node e as APIs do navegador. |
| NFR-07 | Offline | Nenhum CDN, fonte ou script externo. O jogo roda sem internet. |
| NFR-08 | Compatibilidade | Chrome e Edge atuais. O jogo é aberto por `http://127.0.0.1:8080`, nunca por `file://`. |
| NFR-09 | Confiabilidade | 10 partidas seguidas sem erro no console do navegador. |
| NFR-10 | Segurança | Sem segredos, sem autenticação e sem chamadas de rede. Entradas lidas do `localStorage` são validadas. O servidor segue FR-24. Não se aplicam as regras da extensão Security (opt-out). |
| NFR-11 | Manutenção | Código em ES2022 com ES modules, no mesmo estilo dos exemplos do `tech-env.md`, com a estrutura de pastas definida lá. |
| NFR-12 | Usabilidade | Jogável só com o teclado (ESPAÇO e M). A página tem `lang="pt-BR"`. |

## 5. Restrições do `tech-env.md` (obrigatórias na Construction)

- Proibidos: motores de jogo, frameworks de UI, TypeScript e etapas de build, qualquer pacote npm (inclusive Jest, Vitest e Mocha), CDN ou recursos externos, `setInterval` no game loop, `Math.random()` em `src/game/`, servidor em `0.0.0.0`.
- Estrutura: `index.html`, `package.json`, `src/main.js`, `src/game/`, `src/render/`, `src/audio.js`, `scripts/serve.mjs`, `tests/`, `assets/` e `img/` existentes.
- Os exemplos de código do `tech-env.md` (servidor, `physics.js`, testes) servem de padrão de estilo. Os valores iniciais de física (`GRAVITY` 1400, `FLAP_VELOCITY` -420, `MAX_FALL_SPEED` 700) são o ponto de partida e podem ser ajustados no Functional Design.
- **Divergência aceita (Q8):** o Node instalado é o 22.23.4 e o `tech-env.md` pede Node 24 ou mais recente. O código usa só recursos que existem no Node 22. A divergência será registrada nas instruções de Build and Test, com aviso se algum comando se comportar de forma diferente.

## 6. Pontos a definir nas próximas etapas

| Ponto | Onde será decidido |
| --- | --- |
| Valores numéricos de dificuldade (FR-12), espaçamento entre pares de paredes (referência: cerca de 200 px) e largura das paredes (referência: cerca de 50 px) | Functional Design |
| Tamanho da caixa de colisão de Ghosty em relação ao sprite (com abertura de 160 px, uma caixa um pouco menor que o sprite deixa o jogo mais justo). A mesma caixa vale para parede, chão e topo | Functional Design |
| Altura inicial de Ghosty e força do pulo, de modo que um pulo seguido de outro não leve Ghosty ao topo com facilidade, já que o topo agora encerra a partida | Functional Design |
| Posição horizontal fixa de Ghosty (referência: cerca de 48% da largura) e altura inicial | Functional Design |
| Se o primeiro ESPAÇO na tela inicial também gera um pulo | Functional Design |
| Texto exato das mensagens em português | Code Generation |

## 7. Rastreabilidade com `vision.md`

| Critério do vision.md | Requisitos | Verificação |
| --- | --- | --- |
| Regra 1: Ghosty avança, cenário rola | FR-01 | Teste da lógica de rolagem e inspeção no navegador |
| Regra 2: paredes com abertura igual, altura aleatória | FR-02 | Teste com `rng` fixo |
| Regra 3: gravidade e pulo | FR-03, FR-10 | Testes de física |
| Regra 4: 1 ponto por par | FR-04 | Teste de pontuação |
| Regra 5: colisão com parede e chão (ampliada para incluir o topo, Q1 = B) | FR-05, FR-06 | Testes de colisão com parede, chão e topo |
| Placar e recorde persistente | FR-13 a FR-16 | Teste de leitura validada e verificação manual ao recarregar |
| Sons nos momentos certos | FR-17 a FR-19 | Verificação manual no navegador |
| Jogabilidade (10 partidas sem erro) | NFR-09 | Verificação manual |
| Cobertura de 80% em `src/game/` | NFR-05 | `node --test --experimental-test-coverage` |
| Desempenho e física por `dt` | NFR-01, NFR-02 | Teste de `dt` limitado e verificação manual |

## 8. Fora do escopo (MVP)

Ranking online e contas, controles por toque e layout para celular, publicação na internet, fases, power-ups e personagens extras, tela de pausa, dificuldade por redução da abertura.

## 9. Conformidade com extensões

| Extensão | Status | Observação |
| --- | --- | --- |
| Security Baseline | Desativada (opt-out) | Regras não carregadas. Os cuidados de segurança do `tech-env.md` continuam valendo (FR-24, FR-14, NFR-10) |
| Resiliency Baseline | Desativada (opt-out) | Regras não carregadas |
| Property-Based Testing | Desativada (opt-out) | Regras não carregadas. Os testes usam exemplos com `node:test` |
