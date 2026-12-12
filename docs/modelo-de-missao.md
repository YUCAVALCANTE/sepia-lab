# Modelo de missão

O GDD (cap. 9) pede que toda missão especifique: **cenário, pergunta, dados, ação, regra de avaliação, feedback de erro, pistas graduais, alternativa acessível e evidência de transferência**. Este é o formato usado em `conteudo/missoes/<id>.json`.

| Campo do GDD | Onde fica |
|---|---|
| Cenário | `abertura` (falas dos personagens) e `resumo` |
| Pergunta | `pergunta` (fica fixa na lateral durante toda a missão) |
| Dados | campos do tipo (`dados`, `serie`, `registros`, `rota`…), com `simulado: true` quando forem sintéticos |
| Ação | definida pelo `tipo` da missão (`js/missoes/<tipo>.js`) |
| Regra de avaliação | `js/logica.js` (funções puras) + respostas no JSON (`ok`, `referencia`, `meta`…) |
| Feedback de erro | `fb` de cada opção e mensagens do tipo de missão |
| Pistas graduais | `pistas`: sempre 3 (pergunta orientadora, exemplo parcial, demonstração completa) |
| Alternativa acessível | toda ação funciona por botões e teclado; todo gráfico tem tabela |
| Transferência | `transferencia`: um caso novo do mesmo conceito, resolvido sem a demonstração |

## Lição curta antes da investigação

Depois das falas de abertura, cada missão mostra uma lição curta, guardada em `conteudo/licoes.json` (uma por missão, pelo `id`): a ideia em duas frases, um **exemplo resolvido** em 3 passos num contexto diferente do da missão e uma pergunta rápida de 3 opções (1 certa, cada uma com `fb`). Quem já sabe pode pular; a lição fica em "Rever a lição", na lateral. O verificador de conteúdo exige uma lição para cada missão.

Em missões longas, o jogo sugere uma pausa antes da transferência (e antes da última etapa, se a visita já passou de 12 minutos), lembrando que o progresso está salvo.

## Missões integradoras

Um mundo pode ter mais de uma missão em `missoes` (em `mundos.json`). A primeira é a principal: é ela que conta para selos e certificado. As seguintes aparecem no mapa abaixo do cartão do mundo. Missões com `"integradora": true` juntam o conteúdo de um ato inteiro, ficam fora do diagnóstico e entram no caminho sugerido (`ordemSugerida`). Nas métricas, as etapas delas aparecem como `<mundo>i.<etapa>`.

## Campos comuns

```json
{
  "id": "alarme",                       // igual ao nome do arquivo; nunca mude depois de publicado
  "mundo": 3,                           // número do mundo em mundos.json
  "tipo": "alarme",                     // rota | alarme | distribuicao | lumen | detector | investigacao
  "titulo": { "pt": "…", "en": "…" },
  "resumo": { "pt": "…", "en": "…" },
  "duracao": 7,                         // minutos estimados
  "conceitos": ["condicao", "limite"],  // ids da biblioteca
  "simulado": true,                     // mostra o selo "Dados simulados"
  "abertura": [{ "quem": "marea", "texto": { "pt": "…", "en": "…" } }],
  "pergunta": { "pt": "…", "en": "…" },
  "etapas": [ { "id": "…", "titulo": {}, "instrucao": {}, "pistas": [{}, {}, {}], "...": "campos do tipo" } ],
  "transferencia": { "id": "…", "titulo": {}, "fala": { "quem": "…", "texto": {} }, "instrucao": {}, "pistas": [{}, {}, {}] },
  "caderno": { "pergunta": {}, "opcoes": [{ "texto": {}, "ok": true, "fb": {} }], "limites": {} },
  "fecho": { "quem": "sepia", "texto": {} }
}
```

Opções de escolha: `{ "texto": {}, "ok": true|false, "fb": {}, "parcial": true }`. `parcial` mostra "Quase" em vez de "Ainda não". Cada grupo tem exatamente uma opção certa (o teste confere).

## Tipo `investigacao` (missão só com JSON)

As missões dos mundos 02, 04 a 08, 11 a 15, 17 e 18 usam o motor genérico `js/missoes/investigacao.js`. Uma etapa tem `visual`/`visuais` e `atividade`, ou uma lista `partes` em que cada parte tem os seus (a parte seguinte aparece quando a anterior é resolvida).

Visuais (`"tipo"`): `tabela` (`colunas`, `linhas`), `codigo` (`linhas`), `cartoes`, `pontos`, `dispersao`, `barras` (`categorias`, `series`), `linha` (`rotulos`, `series`) e `simulacao` (botões "Simular N"). Todos têm `legenda`; gráficos vêm sempre com tabela.

Atividades (`"modo"`):

| Modo | Campos | Certo quando |
|---|---|---|
| `escolha` | `pergunta`, `opcoes` (com `ok`, `fb`, `parcial`); `previsao: true` aceita qualquer resposta e a guarda no caderno | a opção tem `ok` |
| `valores` | `campos`: `rotulo`, `resposta`, `tolerancia` ou `opcoes` (lista suspensa) | todos os campos batem |
| `ordenar` | `itens` na ordem certa (`id`, `texto`, `fb`), `embaralhado`, `aceitas` (outras ordens válidas) | a ordem é uma das aceitas |
| `selecionar` | `itens` com `certo: true` nos que devem ser marcados | marcou todos os certos e nenhum errado |
| `controle` | `rotulo`, `estados` (`valor`, `leitura`, `visual`, `alvo`, `fb`), `inicial`, `minVisitas` | o estado escolhido tem `alvo` |

`exigeSimular: { "rodadas": 3, "n": 1000 }` pede que a pessoa rode a simulação antes de responder. Números escritos como texto (`"0.35"`) aparecem com vírgula em português.

## Criar uma missão nova

1. Escreva o JSON em `conteudo/missoes/` e acrescente o id em `missoes` do mundo, em `conteudo/mundos.json` (e em `ordemSugerida`, se for o caso).
2. Se a interação já existe, use um `tipo` existente. Se não, crie `js/missoes/<tipo>.js` exportando `etapa(ctx, def)` e registre em `js/missoes/index.js`.
3. Regras de avaliação novas vão em `js/logica.js`, com teste em `testes/logica.test.mjs`.
4. Rode `python3 ferramentas/gerar_sw.py` para pôr os arquivos novos na lista offline do `sw.js` e trocar a versão do cache.
5. Rode `python testes/verificar_conteudo.py` e `node --test testes/logica.test.mjs`; com o servidor local, `node testes/e2e/investigacoes.cjs <id>` joga a missão nova até o fim.
6. Rode `python3 ferramentas/gerar_matriz.py` para atualizar a matriz pedagógica.

## Regras de conteúdo (do GDD)

- Dados sintéticos só quando controlam uma variável didática, e sempre identificados. Dados reais exigem fonte, licença, período, método, unidades, limitações e registro de alterações. Nunca inventar valores atribuídos a instituições.
- O jogo não recompensa a hipótese mais dramática; recompensa a conclusão que os dados sustentam. "Evidência insuficiente" e "não usar o modelo" podem ser respostas certas.
- Sem emergência artificial, vidas, cronômetro ou punição por pedir ajuda. A dificuldade cresce pelo raciocínio, não pelo tempo.
- Sepia não entrega respostas: pergunta o que o jogador espera observar. Lumen é útil e falível. Marea desafia conclusões apressadas. Ada cuida da procedência.
