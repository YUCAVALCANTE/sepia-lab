# Sepia.lab

**Think. Discover. Learn.** Jogo grátis e open source da [Code Fauna](https://yucavalcante.com/code-fauna/) para aprender **lógica de programação, ciência de dados e inteligência artificial** pela investigação, em português e inglês.

![Sepia, a sépia-guia, sobre os domos do Observatório Nereida](img/og.png)

O Observatório Nereida perdeu parte da capacidade de interpretar os sinais do oceano. Com a Sepia, você transforma perguntas em experimentos, dados em evidências e modelos em decisões justificadas. Nos 18 mundos o código aparece só como representação opcional, nunca como barreira: o foco é o método. Quem quer ir além desce à **Fossa**, o nível avançado, e escreve os programas.

*English below.*

## Estado: versão 1.0, os 18 mundos

Os **18 mundos** dos três eixos (lógica, dados e IA) estão jogáveis, com a narrativa dos Atos I a IV, duas missões integradoras (o protocolo de mergulho e maré de evidências) e o projeto final Operação Nereida, em 5 entregas. Toda missão tem dados simulados, pistas em três níveis, uma etapa de transferência e o caderno de campo.

| Ato | Mundo | Missão | O que se aprende |
|---|---|---|---|
| I | 01 · Signal | Acordar a Echo | sequência, previsão e regra geral com repetição |
| I | 02 · Variables | A leitura impossível | variáveis, estado, atribuição, texto x número |
| I | 03 · Gates | O alarme que não dispara | condições, `<` x `≤`, casos-limite, E/OU |
| I | 04 · Loops | O escaneamento sem fim | contadores, repetição, condição de parada |
| I | 05 · Structures | O inventário do observatório | listas, mapas, funções, busca e ordenação |
| I | 06 · Debug | O protocolo com defeito + integradora: O protocolo de mergulho | rastreamento, casos de teste, erros lógicos; sequência, condição e repetição juntas |
| II | 07 · Sampling | Onde coletar | população, amostra, representatividade |
| II | 08 · Cleaning | Registros bagunçados | ausentes, duplicados, unidades, chaves, junção |
| II | 09 · Distribution | A média que esconde o problema | média, mediana, quantis e valores extremos |
| II | 10 · Patterns | Previsão ou invenção | associação x causalidade, verificar uma IA generativa |
| II | 11 · Chance | Ruído ou cardume? | probabilidade, simulação, variação do acaso |
| II | 12 · Evidence | O teste do novo filtro + integradora: Maré de evidências | hipótese, grupo de comparação, randomização, efeito; quando a evidência é insuficiente |
| III | 13 · Learning | Regra ou aprendizado? | quando uma regra basta e quando a IA é necessária |
| III | 14 · Prediction | Prever a turbidez | baseline, regressão, erro médio, árvore de decisão |
| III | 15 · Discovery | Grupos de sons | distância, escala, k-means, escolher k |
| III | 16 · Validation | Um detector aparentemente perfeito | matriz de confusão, acurácia, recall, precisão, limiar |
| IV | 17 · Neural | Dentro da Lumen | pesos, perda, gradiente, tokens e geração |
| IV | 18 · Stewardship | Operação Nereida (5 entregas) | problema, dados, teste reservado, viés, drift, supervisão humana |

Sons do fundo do mar e personagens animados (a Sepia mexe os tentáculos, a Lumen reage aos acertos e erros) têm ajustes próprios e respeitam o movimento reduzido. As auditorias de acessibilidade, conteúdo, pedagogia, desempenho e privacidade estão em [docs/auditorias](docs/auditorias/README.md).

## Nível avançado: a Fossa

São **15 mergulhos**, cerca de 14 horas, do intermediário ao profissional. O pseudocódigo do curso passa a rodar no navegador: cada etapa pede uma função, que é conferida em casos fixos e em casos sorteados na hora. Há editor com destaque, passo a passo com o valor de cada variável, pistas em degraus, recado próprio para erros comuns e a versão em Python do programa que passou. O último mergulho é um projeto aberto, com ficha do modelo para baixar.

| Nº | Profundidade | Mergulho | O que se faz | Abre com o mundo |
|---|---|---|---|---|
| 1 | 1.000 m | A função que a frota repete | Escreva funções com laço, condição e retorno que acertem em listas que você nunca viu. | 5 |
| 2 | 1.800 m | O protocolo que passou no teste | Escolha casos que pegam defeito, escreva uma regra que vale sempre e ache a versão ruim em poucos passos. | 6 |
| 3 | 2.100 m | A média das três camadas | Corrija uma amostra que coletou demais onde era fácil e meça quanto uma amostra costuma errar. | 7 |
| 4 | 2.200 m | Uma linha por região | Limpe registros, tire repetidos, agrupe e entregue o relatório que a duplicata ia estragar. | 8 |
| 5 | 2.300 m | Mesma média, mares diferentes | Construa desvio-padrão, quartis e histograma, e use os três para dizer em qual boia confiar. | 9 |
| 6 | 2.400 m | O gráfico que engana | Separe tendência de estação do ano, desmonte um eixo cortado e ache a inversão ao juntar grupos. | 10 |
| 7 | 2.500 m | Alerta raro, alarme falso | Descubra por que um sensor de 95% erra a maioria dos alertas, e o que fazer com isso. | 11 |
| 8 | 2.600 m | Embaralhe e veja | Teste uma diferença embaralhando os rótulos, meça a incerteza e decida com um critério escrito antes. | 12 |
| 9 | 4.000 m | Cresça a sua árvore | Escreva do zero o algoritmo que escolhe perguntas, corta os dados e cresce uma árvore de decisão. | 14 |
| 10 | 4.300 m | Rebanhos no escuro | Escreva o k-médias do zero e descubra em que direção uma nuvem de dados mais varia. | 15 |
| 11 | 4.600 m | O detector que decorou | Escreva um classificador por vizinhança e monte a avaliação que não se deixa enganar por ele. | 16 |
| 12 | 4.900 m | Uma rede aprende | Calcule um gradiente, escreva o laço de treino e monte a menor rede que resolve o que uma reta não consegue. | 17 |
| 13 | 5.200 m | Do texto ao vetor | Transforme palavras em números, meça semelhança pelo ângulo e escreva uma busca que acha o aviso certo. | 17 |
| 14 | 5.500 m | Atenção e a próxima palavra | Escreva as três contas por dentro de um modelo de linguagem: softmax, atenção e sorteio da próxima palavra. | 17 |
| 15 | 8.000 m | O dossiê da triagem | Projeto final: meça, separe por região, escolha o limiar, vigie a mudança e assine a decisão de usar ou não. | 18 |

O nível avançado não dá XP e não muda o certificado do curso: a recompensa é a profundidade alcançada.

## Como se joga

- **Observar, prever, experimentar, interpretar, revisar.** Antes de rodar ou revelar, você prevê.
- **Pistas em 3 níveis**: pergunta orientadora, exemplo parcial e demonstração completa. A demonstração não conta como domínio: a transferência confirma depois.
- **Níveis por missão** (rubrica do GDD): reconhecer, aplicar, transferir, avaliar. XP mostra atividade e não libera nada.
- **Caderno de campo** com previsões, conclusões e limites de cada investigação, exportável em Markdown.
- **Biblioteca de conceitos** sempre à mão.
- **Para não desistir**: cada missão começa com uma lição curta com exemplo resolvido; sair no meio retoma na mesma etapa; revisão espaçada e meta semanal opcional; selos e certificado por ato; portfólio para baixar; diagnóstico opcional para quem já sabe parte do conteúdo; lembrete na agenda (.ics), sem e-mail nem notificação.
- Sem vidas, sem cronômetro, sem ranking. Não precisa de conta: o progresso fica no seu navegador. Quem quiser entra com Google, GitHub ou Microsoft (a mesma conta do Coral.py) e continua de qualquer aparelho.
- Acessível: teclado em tudo, tabela para todo gráfico, texto maior, alto contraste, movimento reduzido, nada depende só de cor ou som. Auditado com axe-core em 132 telas, sem violações WCAG 2.2 AA ([docs/auditorias/acessibilidade.md](docs/auditorias/acessibilidade.md)); faltam testes com leitores de tela reais.
- Funciona offline depois da primeira visita.

## Rodar localmente

```bash
python3 -m http.server
# abra http://localhost:8000
```

Testes:

```bash
python testes/verificar_conteudo.py
node --test testes/logica.test.mjs
node --test testes/avancado.test.mjs
node testes/respostas.mjs
# ponta a ponta (com o servidor em http://localhost:8765 e npm i --no-save playwright axe-core):
node testes/e2e/investigacoes.cjs
node testes/e2e/acessibilidade.cjs
node testes/e2e/conta.cjs
node testes/e2e/retencao.cjs
node testes/e2e/revisao.cjs
node testes/e2e/metricas.cjs
node testes/e2e/licoes.cjs
node testes/e2e/marcos.cjs
node testes/e2e/certificado-codigo.cjs
node testes/e2e/fossa.cjs
```

Depois de mudar o conteúdo, gere de novo o texto para busca (bloco do `index.html`, dados estruturados `Course` e as páginas `mundos/<assunto>/`): `python3 ferramentas/gerar_paginas.py`. O CI confere com `--verificar`.

## Documentação

- [Arquitetura](docs/arquitetura.md) · [Modelo de missão](docs/modelo-de-missao.md) · [Acessibilidade](docs/acessibilidade.md) · [Auditorias](docs/auditorias/README.md) · [Roadmap](docs/roadmap.md)
- O GDD e o documento mestre da Code Fauna ficam no [hub da coleção](https://github.com/YUCAVALCANTE/code-fauna).
- As ilustrações são pranchas em pontilhado desenhadas por código: `node ferramentas/arte/gerar_pranchas.cjs` lê [pontilhado.js](ferramentas/arte/pontilhado.js) e grava `img/pranchas/`. Depois, `python3 ferramentas/gerar_sw.py`.

## Licença

- Código: [AGPL-3.0](LICENSE). Pode estudar, modificar e redistribuir, mas quem publicar uma cópia ou versão modificada, mesmo só hospedando num site, precisa manter o código aberto sob a mesma licença.
- Conteúdo (`conteudo/`) e arte original (`img/`): [CC BY-NC-SA 4.0](conteudo/LICENSE). Use em aulas e projetos sem fins lucrativos, citando a fonte. Uso comercial não é permitido.
- Nomes e logos da Code Fauna e do Sepia.lab: [política de marca](https://github.com/YUCAVALCANTE/code-fauna/blob/main/MARCA.md).
- Versões publicadas até 12/12/2026 seguem sob MIT e CC BY 4.0 ([decisão 0009](https://github.com/YUCAVALCANTE/code-fauna/blob/main/decisoes/0009-licencas-da-colecao.md)).

O jogo não é uma certificação profissional.

---

## English

**Sepia.lab** is a free, open-source Code Fauna game for learning programming logic, data science and AI through investigation, in Portuguese and English. Sepia the cuttlefish guides you through the Nereida undersea observatory, where questions become experiments, data becomes evidence and models become justified decisions.

**Version 1.0**: all 18 worlds are playable (logic, data and AI), through Acts I to IV and the final project, Operation Nereida. Each mission has three-level hints, a transfer step and a field notebook, with deep-sea sounds and animated characters. Accessibility, content, pedagogy, performance and privacy audits are in [docs/auditorias](docs/auditorias/README.md). No lives, no timer, and no account needed: progress stays in your browser, or sign in with Google, GitHub or Microsoft (the same Code Fauna account as Coral.py) to continue on any device. Keyboard-accessible, every chart has a table, and nothing depends on colour or sound alone.

**Advanced level, the Trench**: 15 dives, about 14 hours. The course pseudocode runs in the browser, and you write functions, tests, statistics, a decision tree, a small neural network and attention. Each program is checked on hidden and randomly drawn cases. The last dive is an open project with a model card to download. It gives no XP and does not change the certificate.

Run locally with `python3 -m http.server`. Code is AGPL-3.0; content and art are CC BY-NC-SA 4.0 (no commercial use); names and logos follow the [trademark policy](https://github.com/YUCAVALCANTE/code-fauna/blob/main/MARCA.md).
