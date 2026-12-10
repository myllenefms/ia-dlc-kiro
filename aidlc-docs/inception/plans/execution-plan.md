# Execution Plan: Flappy Kiro

## Detailed Analysis Summary

### Change Impact Assessment
- **User-facing changes**: Sim. É um jogo novo: telas de início e de game over, placar, sons e controles por teclado (ESPAÇO e M).
- **Structural changes**: Sim, mas a estrutura já está definida no `tech-env.md` (`src/game/`, `src/render/`, `src/audio.js`, `src/main.js`, `scripts/serve.mjs`, `tests/`). Não há decisão de arquitetura em aberto.
- **Data model changes**: Pequenas. Estado do jogo em memória (Ghosty, paredes, pontuação, fase da partida) e duas chaves no `localStorage` (recorde e som).
- **API changes**: Não. Não há API de rede. O servidor local só entrega arquivos estáticos.
- **NFR impact**: Sim, mas todos já estão definidos nos requisitos (60 FPS, física por `dt`, cobertura de 80%, zero dependências, servidor só em loopback).

### Risk Assessment
- **Risk Level**: Baixo
- **Rollback Complexity**: Fácil (projeto novo, todo o código fica fora de `aidlc-docs/` e pode ser removido ou revertido)
- **Testing Complexity**: Simples a moderada. A lógica é testada com `node:test`. Renderização e áudio são validados manualmente no navegador.
- **Pontos de atenção**: (1) Node 22.23.4 instalado contra o Node 24+ do `tech-env.md` (aceito pelo usuário). (2) Topo da tela agora é fatal, o que exige ajuste fino de altura inicial e força do pulo. (3) Renderização e áudio não têm teste automatizado.

### Decisão sobre unidades de trabalho
O sistema é um único app estático, sem serviços separados. Ele será tratado como **uma única unidade** de trabalho chamada `flappy-kiro`. Os artefatos da Construction ficam em `aidlc-docs/construction/flappy-kiro/`.

## Workflow Visualization

```mermaid
flowchart TD
    Start(["Pedido do usuario"])

    subgraph INCEPTION["INCEPTION PHASE"]
        WD["Workspace Detection<br/><b>COMPLETED</b>"]
        RE["Reverse Engineering<br/><b>SKIP</b>"]
        RA["Requirements Analysis<br/><b>COMPLETED</b>"]
        US["User Stories<br/><b>SKIP</b>"]
        WP["Workflow Planning<br/><b>COMPLETED</b>"]
        AD["Application Design<br/><b>SKIP</b>"]
        UG["Units Generation<br/><b>SKIP</b>"]
    end

    subgraph CONSTRUCTION["CONSTRUCTION PHASE - unidade flappy-kiro"]
        FD["Functional Design<br/><b>EXECUTE</b>"]
        NFRA["NFR Requirements<br/><b>SKIP</b>"]
        NFRD["NFR Design<br/><b>SKIP</b>"]
        ID["Infrastructure Design<br/><b>SKIP</b>"]
        CG["Code Generation<br/>Planning + Generation<br/><b>EXECUTE</b>"]
        BT["Build and Test<br/><b>EXECUTE</b>"]
    end

    subgraph OPERATIONS["OPERATIONS PHASE"]
        OPS["Operations<br/><b>PLACEHOLDER</b>"]
    end

    Start --> WD
    WD --> RA
    RA --> WP
    WP --> FD
    FD --> CG
    CG --> BT
    BT --> End(["Concluido"])

    style WD fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style WP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style CG fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BT fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style FD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style RE fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style US fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style AD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style UG fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRA fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style OPS fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style INCEPTION fill:#BBDEFB,stroke:#1565C0,stroke-width:3px,color:#000
    style CONSTRUCTION fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px,color:#000
    style OPERATIONS fill:#FFF59D,stroke:#F57F17,stroke-width:3px,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000

    linkStyle default stroke:#333,stroke-width:2px
```

Legenda: verde = executa sempre (ou já concluído), laranja tracejado = condicional que vai executar, cinza tracejado = ignorado.

### Alternativa em texto

```text
INCEPTION
  1. Workspace Detection ........ COMPLETED
  2. Reverse Engineering ........ SKIP (greenfield)
  3. Requirements Analysis ...... COMPLETED (aprovado)
  4. User Stories ............... SKIP
  5. Workflow Planning .......... COMPLETED (aguarda aprovacao)
  6. Application Design ......... SKIP
  7. Units Generation ........... SKIP (unidade unica: flappy-kiro)
CONSTRUCTION (unidade flappy-kiro)
  8. Functional Design .......... EXECUTE
  9. NFR Requirements ........... SKIP
 10. NFR Design ................. SKIP
 11. Infrastructure Design ...... SKIP
 12. Code Generation ............ EXECUTE (plano + geracao)
 13. Build and Test ............. EXECUTE
OPERATIONS
 14. Operations ................. PLACEHOLDER
```

## Phases to Execute

### 🔵 INCEPTION PHASE
- [x] Workspace Detection (COMPLETED)
- [x] Reverse Engineering (SKIPPED)
  - **Rationale**: Greenfield, sem código existente.
- [x] Requirements Analysis (COMPLETED, aprovado pelo usuário)
- [x] User Stories (SKIPPED)
  - **Rationale**: Um único tipo de usuário (jogador) e uma única tela. As regras e os critérios de aceite já estão nos requisitos (FR-01 a FR-25) e na tabela de rastreabilidade com o `vision.md`. O usuário não pediu a inclusão da etapa.
- [x] Workflow Planning (IN PROGRESS, aguarda aprovação)
- [ ] Application Design - SKIP
  - **Rationale**: O `tech-env.md` já define os componentes e as fronteiras (`game`, `render`, `audio`, `main`, `serve`), incluindo a regra de que `src/game/` não importa render, áudio nem DOM. Os módulos e as funções internas de `src/game/` serão detalhados no Functional Design.
- [ ] Units Generation - SKIP
  - **Rationale**: App estático único, sem serviços ou pacotes separados. Uma só unidade (`flappy-kiro`).

### 🟢 CONSTRUCTION PHASE (unidade `flappy-kiro`)
- [ ] Functional Design - EXECUTE
  - **Rationale**: Há regras de negócio a detalhar e a testar: máquina de estados (início, jogando, game over), pontuação única por par, colisão com parede, chão e topo, evolução da velocidade com a pontuação, geração e remoção de paredes, validação do recorde e do estado do som. Também fecha os valores em aberto (espaçamento e largura das paredes, caixa de colisão de Ghosty, altura inicial, força do pulo, se o primeiro ESPAÇO também gera pulo).
- [ ] NFR Requirements - SKIP
  - **Rationale**: Stack e restrições já definidos no `tech-env.md`. Os NFR (60 FPS, `dt` limitado, cobertura de 80%, zero dependências, loopback) já estão em `requirements.md` e serão verificados no Build and Test.
- [ ] NFR Design - SKIP
  - **Rationale**: Depende do NFR Requirements, que foi ignorado. Os padrões necessários (`dt` limitado, `rng` injetado, validação do `localStorage`) já constam dos requisitos.
- [ ] Infrastructure Design - SKIP
  - **Rationale**: Sem nuvem. O servidor local e o modo de execução (`npm start`, `127.0.0.1:8080`) já estão definidos no `tech-env.md`.
- [ ] Code Generation - EXECUTE (ALWAYS)
  - **Rationale**: Gera `index.html`, `package.json`, `src/`, `scripts/serve.mjs` e `tests/`, seguindo o `tech-env.md` como referência obrigatória. Começa com um plano com checkboxes, que você aprova antes da geração.
- [ ] Build and Test - EXECUTE (ALWAYS)
  - **Rationale**: Roda `npm test`, mede a cobertura de `src/game/` com `node --test --experimental-test-coverage` e entrega o roteiro de verificação manual no navegador (jogabilidade, sons, recorde após recarregar, 10 partidas sem erro no console).

### 🟡 OPERATIONS PHASE
- [ ] Operations - PLACEHOLDER
  - **Rationale**: Sem implantação no MVP.

## Pontos de aprovação previstos

| # | Ponto | Quando |
| --- | --- | --- |
| 1 | Aprovação deste plano | Agora |
| 2 | Aprovação do Functional Design | Ao fim do Functional Design |
| 3 | Aprovação do plano de Code Generation | Antes de escrever código |
| 4 | Aprovação do código gerado | Ao fim da Code Generation |
| 5 | Aprovação do Build and Test | Ao fim do Build and Test |

## Conformidade com `tech-env.md` (checagem em cada etapa da Construction)

- Sem dependências npm e sem build (`package.json` só com os scripts `start` e `test`).
- Sem `Math.random()` em `src/game/` e sem `setInterval` no game loop.
- `src/game/` não importa `src/render/`, `src/audio.js` nem o DOM.
- Servidor só em `127.0.0.1`, só `GET`, sem pastas ocultas.
- Nenhum recurso externo (CDN, fontes, scripts).
- `assets/` e `img/` existentes ficam como estão (sem renomear).

## Estimated Timeline
- **Etapas que ainda vão executar**: 3 (Functional Design, Code Generation, Build and Test), com 5 pontos de aprovação contando este plano.
- **Duração estimada**: uma sessão de trabalho, sem contar o tempo de revisão entre as aprovações.

## Success Criteria
- **Objetivo principal**: jogo Flappy Kiro jogável em `http://127.0.0.1:8080` só com ESPAÇO (e M para o som), com as 5 regras do `vision.md` mais o topo fatal.
- **Entregáveis**: `index.html`, `package.json`, `src/`, `scripts/serve.mjs`, `tests/`, documentação em `aidlc-docs/` e instruções de build e teste.
- **Quality gates**:
  - `npm test` com 100% dos testes passando.
  - Cobertura de pelo menos 80% das linhas de `src/game/`.
  - Cada regra FR-01 a FR-06 com pelo menos um teste.
  - 10 partidas seguidas sem erro no console do navegador.
  - Recorde correto depois de recarregar a página.
  - Conformidade com todas as proibições do `tech-env.md`.
