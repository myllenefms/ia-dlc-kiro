# Execution Plan: Obstáculos móveis e contador de jogadas (ciclo 2)

Unidade de trabalho: `obstaculos-moveis`. Entradas: `vision-obstaculos-moveis.md` (PRF aprovado), `obstaculos-moveis-requirements.md` (aprovado), artefatos de Reverse Engineering e `tech-env.md` (referência obrigatória).

## Detailed Analysis Summary

### Transformation Scope
- **Transformation Type**: mudança em um único componente (a aplicação inteira é um pacote só). Sem infraestrutura.
- **Primary Changes**: regras novas em `src/game/` (movimento das aberturas e contadores), ajuste do desenho dos painéis, gravação no `main.js` e testes.
- **Related Components**: nenhum fora do projeto.

### Change Impact Assessment
- **User-facing changes**: Sim. Paredes cujas aberturas sobem e descem a partir de 15 pontos, e dois contadores nas telas de início e de fim de jogo.
- **Structural changes**: Pequenas. Um módulo novo em `src/game/` (contadores) e campos novos no estado dos pares de paredes. A estrutura de pastas do `tech-env.md` não muda.
- **Data model changes**: Sim. Campos de movimento em `WallPair`, campos de sorteio e de relógio no estado, e uma chave nova no `localStorage` (`flappyKiro.dailyStats`).
- **API changes**: Não. Não há API de rede. O contrato interno de `update` ganha novos eventos ou campos, a definir no Functional Design.
- **NFR impact**: Mínimo. Sem queda de FPS (até 4 pares na tela) e leitura validada do novo dado do `localStorage`.

### Component Relationships (brownfield)

Arquivos candidatos a mudança, a partir dos pontos levantados no Reverse Engineering. A decisão final é do Functional Design.

| Arquivo | Mudança esperada | Tipo | Razão | Prioridade |
| --- | --- | --- | --- | --- |
| `src/game/config.js` | Constantes do movimento (gatilho de 15, 40%, 90 px, 3 s) e dos contadores (20 pontos, 8 dias, chave) | Minor | Mantém todas as constantes num só lugar | Crítica |
| `src/game/walls.js` | Sorteio de pares móveis, avanço do movimento, limites | Major | Ciclo de vida das paredes já mora aqui | Crítica |
| `src/game/game.js` | Gatilho aos 15 pontos, avanço no quadro, evento de fim com dados para os contadores | Major | Máquina de fases e passo de simulação | Crítica |
| `src/game/stats.js` (novo) | Funções puras dos contadores: somar uma partida, podar 8 dias, validar a leitura | Major | Regras novas, testáveis sem DOM | Importante (parte 2) |
| `src/render/walls.js` | Possivelmente nenhuma, se `gapTop` e `gapBottom` forem atualizados | Minor | Já lê esses campos a cada quadro | Opcional |
| `src/render/hud.js` | Linhas de contadores nos painéis de início e de fim de jogo | Minor | Telas já são desenhadas aqui | Importante (parte 2) |
| `src/main.js` | Ler e gravar `flappyKiro.dailyStats`, obter a data local, passar ao `update` | Minor | Único ponto com `localStorage` e relógio | Importante (parte 2) |
| `tests/` | Testes novos para cada regra nova. Os 70 atuais devem continuar passando | Major | NFR-15 | Crítica |
| `README.md` | Como ler os dias anteriores no console e a limitação por navegador | Minor | FR-43 e FR-44 | Opcional |

### Risk Assessment
- **Risk Level**: Médio.
- **Rollback Complexity**: Fácil. Mudanças pequenas, com git e testes. O ciclo 1 está versionado.
- **Testing Complexity**: Moderada. A lógica é testável com `rng` fixo. Justiça do movimento e telas dependem de verificação manual.
- **Pontos de atenção**:
  1. **Prazo:** a entrega é hoje (2026-12-11) e o processo tem cinco pontos de aprovação.
  2. **Janela de reação do primeiro par móvel** de cerca de 1,04 s a 170 px/s, com deslocamento de cerca de 74 px. Ponto central do Functional Design.
  3. **Mudança de forma do estado:** campos novos podem exigir ajuste em testes existentes. NFR-15 exige que isso seja registrado.
  4. **Pendência do ciclo 1:** o Build and Test e o roteiro manual continuam sem aprovação. O código do ciclo 2 parte do código do ciclo 1 como está.

## Workflow Visualization

```mermaid
flowchart TD
    Start(["Pedido do usuario"])

    subgraph INCEPTION["INCEPTION PHASE"]
        WD["Workspace Detection<br/><b>COMPLETED</b>"]
        RE["Reverse Engineering<br/><b>COMPLETED</b>"]
        RA["Requirements Analysis<br/><b>COMPLETED</b>"]
        US["User Stories<br/><b>SKIP</b>"]
        WP["Workflow Planning<br/><b>COMPLETED</b>"]
        AD["Application Design<br/><b>SKIP</b>"]
        UG["Units Generation<br/><b>SKIP</b>"]
    end

    subgraph CONSTRUCTION["CONSTRUCTION PHASE - unidade obstaculos-moveis"]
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
    WD --> RE
    RE --> RA
    RA --> WP
    WP --> FD
    FD --> CG
    CG --> BT
    BT --> End(["Concluido"])

    style WD fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RE fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style WP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style CG fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BT fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style FD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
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
  1. Workspace Detection ........ COMPLETED (brownfield)
  2. Reverse Engineering ........ COMPLETED (aprovado)
  3. Requirements Analysis ...... COMPLETED (aprovado)
  4. User Stories ............... SKIP
  5. Workflow Planning .......... COMPLETED (aguarda aprovacao)
  6. Application Design ......... SKIP
  7. Units Generation ........... SKIP (unidade unica: obstaculos-moveis)
CONSTRUCTION (unidade obstaculos-moveis)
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
- [x] Reverse Engineering (COMPLETED, aprovado)
- [x] Requirements Analysis (COMPLETED, aprovado)
- [x] User Stories (SKIPPED)
  - **Rationale**: Mesmo usuário e mesma tela do ciclo 1. Os critérios de aceite já estão nos requisitos (FR-26 a FR-45) e na rastreabilidade com o PRF. O usuário não pediu a etapa.
- [x] Workflow Planning (IN PROGRESS, aguarda aprovação)
- [ ] Application Design - SKIP
  - **Rationale**: Os componentes e suas fronteiras já existem e estão documentados. O único módulo novo (`src/game/stats.js`) segue a estrutura do `tech-env.md`, e suas funções serão definidas no Functional Design.
- [ ] Units Generation - SKIP
  - **Rationale**: Uma unidade só. As duas partes (obstáculos móveis e contadores) são independentes no código e entram em ordem dentro do plano de Code Generation, de modo que a segunda pode ficar para depois sem quebrar a primeira (FR-45), sem dobrar os pontos de aprovação.

### 🟢 CONSTRUCTION PHASE (unidade `obstaculos-moveis`)
- [ ] Functional Design - EXECUTE
  - **Rationale**: Há regras de negócio novas a detalhar e testar: gatilho aos 15 pontos para pares já na tela, sorteio por par, fórmula do movimento e seus limites, janela de reação, validação do JSON dos contadores, poda de 8 dias e layout dos painéis.
  - **Adaptação ao prazo**: as perguntas deste design cobrem só decisões que o usuário vê (por exemplo, o aspecto dos painéis). As decisões puramente técnicas serão tomadas e **listadas no design para sua revisão**, sem arquivo de perguntas. Se preferir ser consultado em todas, peça "Request Changes" neste plano.
- [ ] NFR Requirements - SKIP
  - **Rationale**: Stack e restrições já definidos. Os NFR novos estão em `NFR-13` a `NFR-20`.
- [ ] NFR Design - SKIP
  - **Rationale**: Depende do NFR Requirements. Os padrões necessários (`rng`, `dt` e data injetados, validação do `localStorage`) já existem no projeto.
- [ ] Infrastructure Design - SKIP
  - **Rationale**: Sem nuvem e sem mudança de implantação.
- [ ] Code Generation - EXECUTE (ALWAYS)
  - **Rationale**: Plano com checkboxes aprovado por você antes de gerar. Ordem planejada: (A) obstáculos móveis com testes, (B) contadores com testes, (C) desenho dos painéis e `main.js`, (D) verificação e documentação. Ponto de corte: se o prazo apertar, para depois de A.
- [ ] Build and Test - EXECUTE (ALWAYS)
  - **Rationale**: Roda os 70 testes atuais mais os novos, mede a cobertura de `src/game/`, repete a verificação no navegador e entrega os documentos em `aidlc-docs/construction/obstaculos-moveis/build-and-test/`, sem sobrescrever os do ciclo 1.

### 🟡 OPERATIONS PHASE
- [ ] Operations - PLACEHOLDER
  - **Rationale**: Sem implantação no MVP.

## Package Change Sequence

1. `config.js` (constantes). 2. `walls.js` e `game.js` com seus testes (parte A). 3. `stats.js` com seus testes (parte B). 4. `hud.js` e `main.js` (parte B na tela e no armazenamento). 5. `README.md`.

## Pontos de aprovação previstos

| # | Ponto | Quando |
| --- | --- | --- |
| 1 | Este plano | Agora |
| 2 | Functional Design | Ao fim do design |
| 3 | Plano de Code Generation | Antes de escrever código |
| 4 | Código gerado | Ao fim da geração |
| 5 | Build and Test | Ao fim dos testes |

Para reduzir as idas e vindas, posso juntar os pontos 2 e 3 (design e plano de código numa única aprovação), se você pedir.

## Conformidade com `tech-env.md` (checada em cada etapa)

- Sem dependências npm e sem build.
- Sem `Math.random()` em `src/game/` e sem `setInterval`. `rng`, `dt` e data entram por parâmetro.
- `src/game/` não importa `src/render/`, `src/audio.js` nem o DOM, e não lê relógio.
- Sem recursos externos. Servidor só em `127.0.0.1`.
- `assets/` e `img/` não mudam.
- Os 70 testes atuais continuam passando (NFR-20).

## Estimated Timeline
- **Etapas que ainda vão executar**: 3 (Functional Design, Code Generation, Build and Test), com 5 pontos de aprovação contando este plano.
- **Prazo do PRF**: 2026-12-11, hoje. O tempo depende da velocidade das suas aprovações. Se não couber, a ordem de corte é a do FR-45: obstáculos móveis primeiro.

## Success Criteria
- **Primary Goal**: obstáculos móveis a partir de 15 pontos e contadores diários nas telas de início e de fim de jogo, sem regressão do jogo atual.
- **Key Deliverables**: código novo em `src/game/`, `src/render/` e `src/main.js`, testes novos, `README.md` atualizado e documentação em `aidlc-docs/`.
- **Quality Gates**:
  - `node --test`: os 70 testes atuais mais os novos, todos passando.
  - Cobertura de linhas de `src/game/` de pelo menos 80%.
  - Cada regra FR-26 a FR-42 com pelo menos um teste.
  - Um teste determinístico mostra que um par móvel é passável (FR-35).
  - Verificação no navegador sem erros de console.
  - Conformidade com o `tech-env.md`.
