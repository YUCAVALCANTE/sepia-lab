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

## Campos comuns

```json
{
  "id": "alarme",                       // igual ao nome do arquivo; nunca mude depois de publicado
  "mundo": 3,                           // número do mundo em mundos.json
  "tipo": "alarme",                     // rota | alarme | distribuicao | lumen | detector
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

## Criar uma missão nova

1. Escreva o JSON em `conteudo/missoes/` e acrescente o id em `missoes` do mundo, em `conteudo/mundos.json` (e em `ordemSugerida`, se for o caso).
2. Se a interação já existe, use um `tipo` existente. Se não, crie `js/missoes/<tipo>.js` exportando `etapa(ctx, def)` e registre em `js/missoes/index.js`.
3. Regras de avaliação novas vão em `js/logica.js`, com teste em `testes/logica.test.mjs`.
4. Rode `python3 ferramentas/gerar_sw.py` para pôr os arquivos novos na lista offline do `sw.js` e trocar a versão do cache.
5. Rode `python testes/verificar_conteudo.py` e `node --test testes/logica.test.mjs`.

## Regras de conteúdo (do GDD)

- Dados sintéticos só quando controlam uma variável didática, e sempre identificados. Dados reais exigem fonte, licença, período, método, unidades, limitações e registro de alterações. Nunca inventar valores atribuídos a instituições.
- O jogo não recompensa a hipótese mais dramática; recompensa a conclusão que os dados sustentam. "Evidência insuficiente" e "não usar o modelo" podem ser respostas certas.
- Sem emergência artificial, vidas, cronômetro ou punição por pedir ajuda. A dificuldade cresce pelo raciocínio, não pelo tempo.
- Sepia não entrega respostas: pergunta o que o jogador espera observar. Lumen é útil e falível. Marea desafia conclusões apressadas. Ada cuida da procedência.
