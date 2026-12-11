# Build and Test Summary: obstaculos-moveis (ciclo 2)

Data: 2026-12-11 (horário local, UTC−3). Ambiente: Windows. Node.js 26.15.0 com npm 11.21.3 (o seu, pelo nvm) e Node 22.23.4 (embutido no Kiro CLI). Microsoft Edge 158.0.4370.61.

## Decisão pendente que afeta o resultado

O `src/game/config.js` do seu workspace está com **`MOVE_TRIGGER_SCORE = 2`**. A geração gravou **15**, que é o valor aprovado nos requisitos (FR-26) e no PRF ("a partir de 15 pontos"). O arquivo foi salvo às 11:12:24, depois da geração, e eu não fiz essa alteração.

| | Gatilho em 15 (aprovado) | Gatilho em 2 (seu arquivo hoje) |
| --- | --- | --- |
| `npm test` (Node 26) | 136 de 136 | **135 de 136**: falha "o quadro que marca o 15º ponto ainda não sorteia" |
| Obstáculos móveis na tela | A partir dos 15 pontos | A partir dos 2 pontos |
| Verificado no navegador nesta etapa | Sim (numa cópia do projeto) | Não |

O Build and Test **não alterou** o seu arquivo. Todo o teste no navegador usou uma cópia do projeto com 15, e a única diferença para o seu `src/` era essa constante.

Opções:
- **A)** Voltar para 15. É o escopo aprovado, e a suíte inteira passa. Eu faço a alteração se você disser.
- **B)** Manter outro valor de propósito (por exemplo, 2 para testar). Neste caso o requisito FR-26, o PRF e o teste que protege o 15 precisam ser atualizados junto, e a métrica "chegaram a 20 pontos" muda de significado, porque a fase de obstáculos móveis passaria a cobrir quase a partida inteira.

## Build

Não há etapa de build. Sem dependências, sem artefatos. A divergência de versão do `tech-env.md` (Node 24 ou mais recente) deixou de existir: a suíte passa no Node 26.15.0 e no 22.23.4. `npm start` também está comprovado: o servidor que está rodando na porta 8080 desde as 11:11 foi iniciado por `npm start` (cadeia de processos `npm-cli.js start`, `cmd.exe`, `node scripts/serve.mjs`).

## Resultados

| Categoria | Resultado |
| --- | --- |
| **Unitários** | **136 de 136** com gatilho 15, em npm test real no Node 26 e no Node 22. 70 do ciclo 1 sem edição + 66 novos. Cobertura de `src/game/`: 100% em seis arquivos e 99,30% em `game.js` (meta 80%) |
| **Integração / navegador (script, Edge)** | **36 de 36** na execução final: movimento, limites, congelamento, contadores, virada de dia, segunda aba, poda, `localStorage` bloqueado, 0 erros de console |
| **Desempenho** | 60,0 FPS com obstáculos móveis na tela (Edge sem interface). Medição em janela visível fica com você |
| **Segurança** | Leitura do novo dado do `localStorage` validada (23 testes), `__proto__` ignorado, sem rede nem segredo. Extensão Security desativada por decisão sua |
| **End-to-end manual** | **Não executado.** Roteiro em `e2e-test-instructions.md` |
| **Contrato** | Não se aplica |

## O que o navegador mostrou

- Aos 18 pontos, em duas capturas com 0,5 s de intervalo, o par que entra na tela subiu cerca de 51 px (de 166 a 327 px para 115 a 275 px de abertura) e os outros dois pares ficaram com as mesmas aberturas. O par móvel tem a mesma aparência dos outros.
- Em todas as amostras: abertura sempre com 160 px, `gapTop` sempre entre 40 e 400, nenhum movimento antes dos 15 pontos, nenhum par já ultrapassado no 15º ponto se moveu, salto máximo de 3,19 px entre quadros, amplitude total máxima de 180 px.
- Telas: tela inicial e de fim de jogo com os contadores legíveis, centralizadas e sem sobreposição.

## Erros meus nesta etapa, todos corrigidos

| O que aconteceu | Como foi resolvido |
| --- | --- |
| Rodei `npm test` no seu arquivo e achei 1 falha. Concluí primeiro que era diferença entre Node 22 e Node 26 | Reproduzi o cenário nos dois Nodes e o resultado era o mesmo. O estado impresso mostrou `MOVE_TRIGGER_SCORE=2`. Com o gatilho em 15 o Node 26 passa tudo. A hipótese do Node estava errada |
| No navegador, "paredes congeladas no fim de jogo" falhou (162 de 244 quadros) | O registro de cada partida começava com quadros da tela de fim de jogo da partida anterior. A lógica pura confirmou 0 mudanças em 141 quadros. Corrigi o script e a execução seguinte deu 0 de 241 |
| Descrevi as aberturas de uma captura com valores trocados | Corrigi na mesma resposta |
| Vários comandos meus leram arquivos antes de eles existirem | Passei a esperar o término antes de ler |

## Registro de horários

Os horários gravados no `audit.md` com o sufixo `Z` são do **relógio local (UTC−3)**, e não UTC. Os horários do script de teste (por exemplo, 14:56) estão em UTC. A diferença é de 3 horas. A ordem das entradas está correta.

## O que não foi verificado

| Item | Como cobrir |
| --- | --- |
| Jogar de verdade: justiça do primeiro obstáculo móvel (cerca de 1 s de aviso), leitura do movimento e sensação de jogo | Roteiro manual |
| Chrome (só o Edge foi usado) | Roteiro manual |
| Som audível, aparência geral e troca de aba | Roteiro manual do ciclo 1, ainda pendente |
| 60 FPS em janela visível, num notebook comum | Seção "Como medir" de `performance-test-instructions.md` |
| O jogo com o gatilho em 2 no navegador | Não foi aberto |
| A hipótese do tédio aos 15 pontos e as metas do PRF (5 para 10 jogadas por dia): só dá para avaliar depois de uma semana de dados | Contadores já gravam por dia |

## Overall Status

- **Build:** não se aplica.
- **Testes automatizados:** passam (136 de 136 e 36 de 36) **com o gatilho em 15**. Com o arquivo atual, 135 de 136.
- **Pronto para Operations:** Operations é um espaço reservado e não há implantação. O ciclo 2 está tecnicamente pronto assim que o gatilho for decidido. Recomendo também executar o roteiro manual antes de considerar a feature entregue.

## Próximos passos

1. Decidir o gatilho: voltar para 15 (opção A) ou manter outro valor de propósito (opção B).
2. Executar o roteiro manual deste ciclo e o do ciclo 1.
3. Aprovar este Build and Test e o do ciclo 1.
