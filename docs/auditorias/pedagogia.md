# Auditoria pedagógica

Referência: GDD do Sepia.lab v1.0 (competências e critérios de domínio dos 18 mundos, ciclo observar → prever → experimentar → interpretar → revisar, rubrica de 4 níveis). A tabela completa, gerada do conteúdo, está em [matriz-pedagogica.md](matriz-pedagogica.md).

## O que foi conferido em cada missão

| Item do GDD | Como aparece | Situação |
|---|---|---|
| Critério de domínio do mundo | Ao menos uma etapa exige exatamente o que o critério pede (ver matriz) | 18/18 |
| Prever antes de ver | Etapas com previsão registrada no caderno (rastrear variáveis, contar no laço, Echo, alarme, média) ou experimento antes da pergunta (simulação, controles) | 18/18 têm previsão ou experimento |
| Pistas graduais | 3 níveis; a demonstração marca a etapa e não conta como domínio | 18/18 |
| Transferência | Caso novo do mesmo conceito, com contexto diferente das etapas | 18/18 |
| Caderno de campo | Pergunta de síntese com feedback em todas as opções e um parágrafo de limites | 18/18 |
| Erro como informação | Toda opção errada tem retorno que explica o raciocínio, não só "errado" | 18/18 |

## Progressão

- **Ato I (lógica):** sequência (01) → estado e tipos (02) → condições (03) → repetição (04) → estruturas e funções (05) → depuração com casos de teste (06). Cada mundo reaproveita o anterior: o 06 depura laços, condições e funções.
- **Ato II (dados):** de onde vêm os dados (07) → qualidade (08) → resumir (09) → padrões e causalidade (10) → acaso (11) → experimento e comunicação (12).
- **Atos III e IV (IA):** decidir se a IA é necessária (13) → prever com referência (14) → descobrir grupos (15) → validar e escolher métrica (16) → por dentro das redes e da geração (17) → governança e decisão final (18).
- O projeto final (18) cobra competências dos três eixos: avaliar por grupo (dados), drift e validação (IA), ordem de um processo (lógica) e uma decisão justificada.

## Escolhas e limites

- **Uma missão por mundo.** O GDD prevê lições curtas, oficina e investigação; aqui cada mundo tem uma investigação completa (3 etapas, transferência e caderno, 7 a 12 minutos). Depois vieram a lição curta antes de cada investigação, a revisão espaçada e a oficina livre de cada mundo (`#/oficina/<n>`), em que a pessoa manipula o conceito sem nota antes ou depois da investigação.
- **Código opcional respeitado:** o pseudocódigo aparece como representação para ler e rastrear; ninguém precisa escrever sintaxe.
- **Equívocos atacados de propósito:** `+` que concatena texto, laço sem término, divisão por tamanho fixo, valor inicial que inventa dados, coletar onde é fácil, apagar o que é estranho, confundir P(A|B) com P(B|A), falácia do apostador, efeito sem incerteza, IA onde uma regra basta, modelo pior que a referência, agrupar sem padronizar, fluência como verdade, média que esconde um grupo.

## Pendências

- Testes com estudantes para medir se a transferência realmente confirma o domínio (o GDD pede isso antes do MVP).
- Calibrar as durações estimadas com tempos reais.
