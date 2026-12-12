# Auditoria de acessibilidade

**Ferramenta:** axe-core 4 rodando no Chromium (Playwright), regras WCAG 2.0, 2.1 e 2.2, níveis A e AA.
**Escopo:** abertura, mapa, ficha de mundo, caderno, biblioteca, sobre e a primeira etapa de cada uma das 18 missões, em três modos: desktop (1280 px), alto contraste e celular (390 px). Total: **72 telas**.
**Resultado final: nenhuma violação.**

## Encontrado e corrigido

| Problema | Onde | Correção |
|---|---|---|
| Região rolável sem foco por teclado (`scrollable-region-focusable`) | blocos de código e tabelas largas no celular (6 missões) | `tabindex="0"`, rótulo e foco visível nos blocos de código e nas tabelas de dados |
| Alvo parcialmente coberto (`target-size`) | botão "Voltar ao mapa" escondido pelo topo fixo ao rolar até o título | `scroll-padding-top` no documento, para o foco nunca parar debaixo do topo |

## Verificado além do axe

- **Teclado:** todas as atividades novas usam controles nativos (botões, `select`, campos de texto, controle deslizante). Ordenar usa botões "subir" e "descer" com o nome do item, e o foco acompanha o item movido.
- **Leitores de tela:** cada controle deslizante anuncia o valor (`aria-valuetext`) e a leitura atual numa região viva; simulações anunciam a última rodada; campos corrigidos recebem ✓ ou ✗ além da cor.
- **Gráficos:** os novos gráficos de barras e de linha têm `aria-label` com todos os valores e o botão "Ver como tabela".
- **Movimento:** com "Reduzir movimento" ou `prefers-reduced-motion`, a Sepia e a cena de abertura trocam para arquivos parados e as animações CSS da Lumen, da Echo, da Marea e da Ada param.
- **Som:** nada essencial depende do som; o ambiente só começa depois de um gesto, tem botão de mudo e volumes separados.

## Ainda depende de pessoas

- Testar com NVDA, VoiceOver e TalkBack, principalmente o simulador de pings, o controle de k e a grade 10×10 do detector.
- Ampliação de 200% e 400% em todas as missões.
- Conformidade WCAG 2.2 AA só pode ser declarada depois desses testes; o axe cobre cerca de metade dos critérios.
