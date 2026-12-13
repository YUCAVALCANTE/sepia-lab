# Acessibilidade

Meta do GDD: WCAG 2.2 AA. **Conformidade só poderá ser afirmada depois de uma auditoria**; esta página lista o que foi construído e o que ainda falta verificar.

## O que já está no protótipo

- **Teclado em tudo.** Não há arrastar: cartões, regras, classificações e limiares usam botões, selects e controles deslizantes nativos. Foco visível em âmbar com 3 px.
- **Foco gerenciado.** Ao trocar de tela ou de etapa, o foco vai para o título; ao concluir, para o botão de seguir. Link "Pular para o conteúdo".
- **Leitores de tela.** Região viva (`aria-live`) anuncia falas, feedback e leituras do experimento. Botões de alternância usam `aria-pressed`; os ajustes usam `role="switch"`; a trilha de etapas usa `aria-current`.
- **Gráfico nunca é a única fonte.** Toda figura tem o botão "Ver como tabela", e os SVG têm `aria-label` com os valores.
- **Nada depende só de cor ou som.** Anomalias têm forma (triângulo com "!") além da cor; alarmes têm moldura grossa; acertos e erros têm texto e símbolo (✓/✗). O som (ambiente do fundo do mar e efeitos) vem ligado, mas só começa depois do primeiro clique ou tecla, tem botão de mudo no topo e volumes separados nos ajustes. Nenhuma informação existe só no som.
- **Ajustes:** texto normal, maior ou grande; alto contraste; reduzir movimento (também segue `prefers-reduced-motion`); partículas de fundo; som ambiente e efeitos sonoros, cada um com volume.
- **Personagens animados:** a Sepia mexe braços e barbatana, a Lumen flutua e muda de expressão, a Echo emite sonar. Com movimento reduzido (ajuste ou `prefers-reduced-motion`), entram as versões paradas (`img/*-parada.svg`) e as animações CSS param. As expressões da Lumen nunca são a única forma de saber se a resposta está certa: o texto do retorno sempre diz.
- **Contraste.** Textos pequenos usam versões escurecidas da paleta (`--petroleo-txt`, `--ambar-txt`, `--coral-txt`) para passar de 4,5:1 sobre o marfim.
- **Telas pequenas.** Bancada e lateral se empilham sem esconder informação; alvos de toque com pelo menos 40 px.
- **Linguagem.** Instruções em texto, termos técnicos com definição na biblioteca, PT e EN equivalentes.

## Auditoria automática (revisão de 13/12/2026)

O teste `testes/e2e/acessibilidade.cjs` roda no CI com axe-core (WCAG 2.0 a 2.2 A/AA) em 50 telas (todas as telas, a lição e a primeira etapa de cada missão), nos modos normal, alto contraste e celular. Na revisão de 13/12/2026, ele passou a rodar também numa **tela de 320 px**, a incluir as **boas práticas do axe** e a conferir **rolagem lateral** (WCAG 1.4.10) e **alvos de toque menores que 24 px** (WCAG 2.5.8), no mesmo padrão do Silk.web.

| Problema | Critério | Correção |
|---|---|---|
| Nas etapas com campos (ex.: "Regra ou aprendizado?", "Escaneamento"), o seletor ficava mais largo que a tela no celular e a página rolava até 153 px para o lado (49 telas somando celular e 320 px) | 1.4.10 | Os campos encolhem com a tela e o seletor nunca passa da largura disponível. |
| Em 320 px, os links do topo (Mapa, Caderno de campo, Biblioteca) passavam 41 px da borda | 1.4.10 | Em telas estreitas, os links quebram em duas linhas. |

**Resultado:** 0 violações nas 200 verificações (50 telas × 4 modos).

## Ainda a verificar

- Auditoria completa com leitores de tela (NVDA, VoiceOver, TalkBack).
- Medição de contraste em todos os estados, inclusive no modo alto contraste.
- Teste com pessoas usando ampliação de 200% e 400%.
- Ordem de leitura do gráfico de dispersão e da grade 10×10 com leitor de tela.
