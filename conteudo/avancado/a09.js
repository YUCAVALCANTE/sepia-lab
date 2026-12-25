// Mundo 14 · árvore de decisão escrita do zero: maioria, corte, melhor corte, caminhar e crescer.
const EX = [
  { temp: 3, prof: 900, especie: 'lula' }, { temp: 4, prof: 850, especie: 'lula' }, { temp: 5, prof: 700, especie: 'lula' }, { temp: 6, prof: 620, especie: 'lula' },
  { temp: 7, prof: 300, especie: 'polvo' }, { temp: 8, prof: 260, especie: 'polvo' }, { temp: 6, prof: 220, especie: 'polvo' }, { temp: 9, prof: 340, especie: 'polvo' },
  { temp: 12, prof: 80, especie: 'lula' }, { temp: 13, prof: 60, especie: 'lula' }, { temp: 14, prof: 120, especie: 'lula' }, { temp: 12, prof: 40, especie: 'polvo' },
];
const ARV = { campo: 'prof', corte: 460, abaixo: { campo: 'temp', corte: 10.5, abaixo: { resposta: 'polvo' }, acima: { resposta: 'lula' } }, acima: { resposta: 'lula' } };
const anda = (a, x) => { let n = 0; while (a && typeof a === 'object' && !('resposta' in a) && !('answer' in a)) { if (++n > 40) return [undefined, n]; const c = a.campo ?? a.field, k = a.corte ?? a.cut; a = x[c] <= k ? (a.abaixo ?? a.below) : (a.acima ?? a.above); } return [a?.resposta ?? a?.answer, n]; };
const erros = (a, xs) => xs.filter(x => anda(a, x)[0] !== (x.especie ?? x.species)).length;
const altura = a => (!a || typeof a !== 'object' || 'resposta' in a || 'answer' in a ? 0 : 1 + Math.max(altura(a.abaixo ?? a.below), altura(a.acima ?? a.above)));
const sorteia = (r, n) => r.lista(n, () => { const temp = r.int(2, 16), prof = r.int(3, 95) * 10; const e = prof > 500 ? 'lula' : temp > 10 ? 'lula' : 'polvo'; return { temp, prof, especie: r() < 0.08 ? (e === 'lula' ? 'polvo' : 'lula') : e }; });
// Quantos erros as árvores válidas podem ter: outra ordem de campos, outro desempate, ou Gini e entropia no lugar da contagem.
const cresce = (xs, p, nota, campos, ultimo) => {
  const sp = x => x.especie ?? x.species, cont = v => Object.values(v.reduce((o, x) => ({ ...o, [sp(x)]: (o[sp(x)] || 0) + 1 }), {})), err = v => (v.length ? v.length - Math.max(...cont(v)) : 0);
  if (!p || !err(xs)) return err(xs);
  let m = null;
  for (const c of campos) {
    const vs = [...new Set(xs.map(x => x[c]))].sort((a, b) => a - b);
    for (let i = 0; i < vs.length - 1; i++) { const k = (vs[i] + vs[i + 1]) / 2, a = xs.filter(x => x[c] <= k), b = xs.filter(x => x[c] > k), n = a.length * nota(cont(a), a.length) + b.length * nota(cont(b), b.length); if (!m || n < m.n - 1e-9 || (ultimo && n < m.n + 1e-9)) m = { n, a, b }; }
  }
  return m ? cresce(m.a, p - 1, nota, campos, ultimo) + cresce(m.b, p - 1, nota, campos, ultimo) : err(xs);
};
const NOTAS = [(c, n) => (n - Math.max(...c)) / n, (c, n) => 1 - c.reduce((s, k) => s + (k / n) ** 2, 0), (c, n) => -c.reduce((s, k) => s + k / n * Math.log(k / n), 0)];
const errosAceitos = (xs, p) => { const d = 'depth' in xs[0] ? 'depth' : 'prof'; return Math.max(...NOTAS.flatMap(f => [[d, 'temp'], ['temp', d]].flatMap(cs => [false, true].map(u => cresce(xs, p, f, cs, u))))); };
const BASE = `função maioria(exemplos):
    contagem ← {}
    para cada x em exemplos:
        se x.especie em contagem:
            contagem[x.especie] ← contagem[x.especie] + 1
        senão:
            contagem[x.especie] ← 1
    melhor ← nada
    para cada especie em chaves(contagem):
        se melhor = nada OU contagem[especie] > contagem[melhor]:
            melhor ← especie
    devolva melhor

função erros_de(exemplos):
    comum ← maioria(exemplos)
    erros ← 0
    para cada x em exemplos:
        se x.especie ≠ comum:
            erros ← erros + 1
    devolva erros

função separar(exemplos, campo, corte):
    abaixo ← []
    acima ← []
    para cada x em exemplos:
        se x[campo] <= corte:
            acrescente(abaixo, x)
        senão:
            acrescente(acima, x)
    devolva [abaixo, acima]
`;
const MELHOR = `
função melhor_corte(exemplos, campo):
    valores ← []
    para cada x em exemplos:
        se NÃO (x[campo] em valores):
            acrescente(valores, x[campo])
    valores ← ordene(valores)
    melhor ← nada
    para i de 1 até tamanho(valores) - 1:
        corte ← (valores[i] + valores[i + 1]) / 2
        partes ← separar(exemplos, campo, corte)
        erros ← erros_de(partes[1]) + erros_de(partes[2])
        se melhor = nada OU erros < melhor.erros:
            melhor ← {"corte": corte, "erros": erros}
    devolva melhor
`;
export default {
  id: 'av-arvore', n: 9, mundo: 14, prof: 4000, min: 60,
  titulo: ['Cresça a sua árvore', 'Grow your own tree'],
  resumo: ['Escreva do zero o algoritmo que escolhe perguntas, corta os dados e cresce uma árvore de decisão.', 'Write from scratch the algorithm that chooses questions, splits the data and grows a decision tree.'],
  dic: { exemplos: 'examples', temp: 'temp', prof: 'depth', especie: 'species', lula: 'squid', polvo: 'octopus', maioria: 'majority', maior: 'largest', menor: 'smallest', meio: 'middle', contagem: 'counts', melhor: 'best', x: 'x', erros_de: 'errors_of', comum: 'common', erros: 'errors', separar: 'split_by', campo: 'field', corte: 'cut', abaixo: 'below', acima: 'above', resposta: 'answer', melhor_corte: 'best_cut', valores: 'values', partes: 'parts', prever: 'predict', arvore: 'tree', exemplo: 'example', no: 'node', crescer: 'grow', profundidade: 'max_depth', escolhido: 'chosen', achado: 'found', 'escreva aqui': 'write here', errou: 'wrong', i: 'i', campo_escolhido: 'chosen_field', atual: 'current', lista: 'list', vieira: 'scallop', 'pergunta: prof <= 460?': 'question: depth <= 460?' },
  dados: { exemplos: EX },
  vista: [{ nome: 'exemplos', legenda: ['Avistamentos conferidos por um biólogo (dados simulados)', 'Sightings checked by a biologist (simulated data)'] }],
  caso: [
    ['A câmera da planície registra temperatura e profundidade, e alguém precisa anotar se o vulto era lula ou polvo. São 300 vultos por dia e um biólogo. O pedido: um programa que aprenda com os casos já conferidos e **mostre o motivo** de cada resposta.', 'The camera on the plain records temperature and depth, and someone has to note whether the shape was a squid or an octopus. That is 300 shapes a day and one biologist. The request: a program that learns from the cases already checked and **shows the reason** for each answer.'],
    ['No Mundo 14 você podou árvores prontas. Agora vai escrever a máquina que as cresce. Ela cabe em cinco funções pequenas, e a última chama a si mesma.', 'In World 14 you pruned ready-made trees. Now you will write the machine that grows them. It fits in five small functions, and the last one calls itself.'],
  ],
  licao: [
    { h: ['Uma pergunta boa separa bem', 'A good question separates well'], p: ['A árvore faz perguntas do tipo `prof <= 460?`. Quem responde sim vai para **abaixo**, quem responde não vai para **acima**. Cada lado passa a responder com a espécie mais comum nele. A qualidade da pergunta é quantos exemplos ficam com a resposta errada.', 'The tree asks questions such as `prof <= 460?`. Whoever answers yes goes **below**, whoever answers no goes **above**. Each side then answers with the most common species in it. The quality of the question is how many examples end up with the wrong answer.'] },
    { codigo: `abaixo ← []
acima ← []
para cada x em exemplos:
    se x.prof <= 460:
        acrescente(abaixo, x.especie)
    senão:
        acrescente(acima, x.especie)
mostre("pergunta: prof <= 460?")
mostre("abaixo", abaixo)
mostre("acima", acima)`, p: ['Acima ficou puro: 4 lulas. Abaixo sobraram 5 polvos e 3 lulas; respondendo "polvo", erra 3. A próxima pergunta só precisa cuidar deste lado.', 'Above came out pure: 4 squids. Below there are 5 octopuses and 3 squids; answering "octopus" gets 3 wrong. The next question only needs to deal with this side.'] },
    { h: ['De onde saem os cortes', 'Where the cuts come from'], p: ['Entre 340 e 620 m não há exemplo nenhum, então cortar em 350 ou 600 dá a mesma separação. Basta testar o **meio entre dois valores vizinhos**: com 10 valores diferentes, são 9 cortes possíveis. O computador testa todos e fica com o de menos erros.', 'Between 340 and 620 m there are no examples, so cutting at 350 or at 600 gives the same split. It is enough to try the **midpoint between two neighbouring values**: with 10 different values there are 9 possible cuts. The computer tries them all and keeps the one with the fewest errors.'] },
    { h: ['Uma árvore dentro da outra', 'A tree inside another'], p: ['Cada lado é um problema igual ao original, só que menor. Por isso `crescer` chama `crescer` para cada lado. Ela para quando o grupo é puro, quando a profundidade acabou ou quando nenhum corte é possível. Guardamos a árvore em mapas: uma folha é `{"resposta": "lula"}`; uma pergunta é `{"campo": "prof", "corte": 460, "abaixo": …, "acima": …}`.', 'Each side is the same problem as the original, only smaller. That is why `crescer` calls `crescer` for each side. It stops when the group is pure, when the depth has run out or when no cut is possible. We store the tree in maps: a leaf is `{"resposta": "lula"}`; a question is `{"campo": "prof", "corte": 460, "abaixo": …, "acima": …}`.'] },
  ],
  etapas: [
    { id: 'maioria', tipo: 'codigo', titulo: ['A resposta de um grupo', 'A group’s answer'], funcao: 'erros_de',
      texto: ['Um grupo responde com a sua espécie mais comum. A função `maioria` já vem pronta. Escreva `erros_de(exemplos)`: quantos exemplos do grupo **não** são da espécie mais comum. Grupo vazio tem 0 erros.', 'A group answers with its most common species. The function `maioria` is already written. Write `erros_de(exemplos)`: how many examples in the group are **not** of the most common species. An empty group has 0 errors.'],
      inicio: BASE.slice(0, BASE.indexOf('função erros_de')) + `função erros_de(exemplos):
    # escreva aqui
    devolva 0

mostre(maioria(exemplos), erros_de(exemplos))`,
      solucao: BASE.slice(0, BASE.indexOf('função separar')) + 'mostre(maioria(exemplos), erros_de(exemplos))',
      outras: [`função erros_de(exemplos):
    contagem ← {}
    maior ← 0
    para cada x em exemplos:
        se NÃO (x.especie em contagem):
            contagem[x.especie] ← 0
        contagem[x.especie] ← contagem[x.especie] + 1
        maior ← máximo(maior, contagem[x.especie])
    devolva tamanho(exemplos) - maior`],
      casos: [[['Os 12 avistamentos', 'The 12 sightings'], [EX]], [['Só lulas', 'Only squids'], [EX.slice(0, 4)]], [['Grupo vazio', 'Empty group'], [[]]], [['Três espécies', 'Three species'], [[{ especie: 'vieira' }, { especie: 'polvo' }, { especie: 'polvo' }, { especie: 'lula' }]]]],
      gerar: r => [r.lista(r.int(1, 14), () => ({ especie: r.um(['lula', 'lula', 'polvo', 'vieira']) }))],
      tipicos: [
        { codigo: `função erros_de(exemplos):\n    erros ← 0\n    para cada x em exemplos:\n        se x.especie ≠ "lula":\n            erros ← erros + 1\n    devolva erros`, diz: ['A espécie mais comum muda de grupo para grupo. Pergunte a `maioria(exemplos)` em vez de escrever "lula".', 'The most common species changes from group to group. Ask `maioria(exemplos)` instead of writing "squid".'] },
        { codigo: BASE.slice(0, BASE.indexOf('função erros_de')) + `função erros_de(exemplos):\n    comum ← maioria(exemplos)\n    erros ← 0\n    para cada x em exemplos:\n        se x.especie = comum:\n            erros ← erros + 1\n    devolva erros`, diz: ['Você contou os acertos. Os erros são os exemplos **diferentes** da espécie comum.', 'You counted the correct ones. Errors are the examples **different** from the common species.'] },
      ],
      dicas: [['Guarde `maioria(exemplos)` numa variável antes do laço.', 'Store `maioria(exemplos)` in a variable before the loop.'], ['Percorra os exemplos e some 1 quando `x.especie ≠ comum`.', 'Go through the examples and add 1 when `x.especie ≠ comum`.']] },
    { id: 'corte', tipo: 'codigo', titulo: ['O melhor corte', 'The best cut'], funcao: 'melhor_corte',
      texto: ['Escreva `melhor_corte(exemplos, campo)`: teste o meio entre cada par de valores vizinhos **diferentes** desse campo e devolva `{"corte": …, "erros": …}` do corte com menos erros somados dos dois lados. Empate: fica o menor corte. Se todos têm o mesmo valor, não há corte: devolva `nada`. `x[campo]` lê o campo cujo nome está na variável.', 'Write `melhor_corte(exemplos, campo)`: try the midpoint between each pair of neighbouring **different** values of that field and return `{"corte": …, "erros": …}` for the cut with the fewest errors added over both sides. Tie: keep the smaller cut. If all have the same value, there is no cut: return `nada`. `x[campo]` reads the field whose name is in the variable.'],
      inicio: BASE + `
função melhor_corte(exemplos, campo):
    melhor ← nada
    # escreva aqui
    devolva melhor

mostre(melhor_corte(exemplos, "prof"))
mostre(melhor_corte(exemplos, "temp"))`,
      solucao: BASE + MELHOR + `
mostre(melhor_corte(exemplos, "prof"))
mostre(melhor_corte(exemplos, "temp"))`,
      outras: [BASE + `
função melhor_corte(exemplos, campo):
    valores ← []
    para cada x em exemplos:
        acrescente(valores, x[campo])
    valores ← ordene(valores)
    corte ← nada
    menor ← tamanho(exemplos) + 1
    para i de 2 até tamanho(valores):
        se valores[i] ≠ valores[i - 1]:
            meio ← (valores[i] + valores[i - 1]) / 2
            partes ← separar(exemplos, campo, meio)
            errou ← erros_de(partes[1]) + erros_de(partes[2])
            se errou < menor:
                menor ← errou
                corte ← meio
    se corte = nada:
        devolva nada
    devolva {"corte": corte, "erros": menor}`],
      casos: [[['Profundidade dos 12', 'Depth of the 12'], [EX, 'prof']], [['Temperatura dos 12', 'Temperature of the 12'], [EX, 'temp']], [['Todos na mesma temperatura', 'All at the same temperature'], [[{ temp: 5, prof: 10, especie: 'lula' }, { temp: 5, prof: 20, especie: 'polvo' }], 'temp']]],
      gerar: r => [sorteia(r, r.int(4, 14)), r.um(['temp', 'prof'])],
      tipicos: [
        { codigo: BASE + MELHOR.replace('(valores[i] + valores[i + 1]) / 2', 'valores[i]'), diz: ['O corte ficou em cima de um exemplo. Separa igual nestes dados, mas o combinado é o **meio** entre os dois vizinhos, que erra menos com avistamentos novos.', 'The cut landed right on an example. It splits these data the same way, but the agreement is the **midpoint** between the two neighbours, which errs less on new sightings.'] },
        { codigo: BASE + MELHOR.replace('erros < melhor.erros', 'erros <= melhor.erros'), diz: ['No empate você ficou com o último corte. Troque `<=` por `<` para ficar com o primeiro, que é o menor.', 'On a tie you kept the last cut. Change `<=` to `<` to keep the first, which is the smallest.'] },
        { codigo: BASE + MELHOR.replace('erros_de(partes[1]) + erros_de(partes[2])', 'erros_de(partes[1])'), diz: ['Você contou os erros de um lado só. A pergunta cria **dois** grupos, e os dois erram.', 'You counted the errors on one side only. The question creates **two** groups, and both make errors.'] },
        { codigo: BASE + MELHOR.replace('        se NÃO (x[campo] em valores):\n            acrescente(valores, x[campo])', '        acrescente(valores, x[campo])'), diz: ['Entraram valores repetidos: o "meio" entre 6 e 6 é 6, que não separa os dois. Guarde cada valor uma vez só.', 'Repeated values got in: the "midpoint" between 6 and 6 is 6, which does not separate them. Store each value only once.'] },
      ],
      dicas: [['Três passos: juntar os valores sem repetir, ordenar, testar o meio de cada par vizinho.', 'Three steps: gather the values with no repeats, sort, try the midpoint of each neighbouring pair.'], ['Para cada corte: `partes ← separar(exemplos, campo, corte)` e `erros ← erros_de(partes[1]) + erros_de(partes[2])`. Guarde se `erros < melhor.erros`.', 'For each cut: `partes ← separar(exemplos, campo, corte)` and `erros ← erros_de(partes[1]) + erros_de(partes[2])`. Keep it if `erros < melhor.erros`.']] },
    { id: 'prever', tipo: 'codigo', titulo: ['Caminhar pela árvore', 'Walk down the tree'], funcao: 'prever',
      dados: { arvore: ARV },
      texto: ['Escreva `prever(arvore, exemplo)`: comece na raiz e, enquanto houver pergunta, siga por `abaixo` se `exemplo[campo] <= corte` e por `acima` se não. Ao chegar numa folha, devolva a `resposta`. A árvore pode ter qualquer tamanho. `"resposta" em arvore` diz se é folha.', 'Write `prever(arvore, exemplo)`: start at the root and, while there is a question, go to `abaixo` if `exemplo[campo] <= corte` and to `acima` otherwise. On reaching a leaf, return its `resposta`. The tree can be any size. `"resposta" em arvore` tells whether it is a leaf.'],
      inicio: `função prever(arvore, exemplo):
    # escreva aqui
    devolva nada

mostre(prever(arvore, {"temp": 8, "prof": 260}))
mostre(prever(arvore, {"temp": 13, "prof": 60}))`,
      solucao: `função prever(arvore, exemplo):
    se "resposta" em arvore:
        devolva arvore.resposta
    se exemplo[arvore.campo] <= arvore.corte:
        devolva prever(arvore.abaixo, exemplo)
    devolva prever(arvore.acima, exemplo)

mostre(prever(arvore, {"temp": 8, "prof": 260}))
mostre(prever(arvore, {"temp": 13, "prof": 60}))`,
      outras: [`função prever(arvore, exemplo):
    no ← arvore
    enquanto NÃO ("resposta" em no):
        se exemplo[no.campo] > no.corte:
            no ← no.acima
        senão:
            no ← no.abaixo
    devolva no.resposta`],
      casos: [[['Raso e frio', 'Shallow and cold'], [ARV, { temp: 8, prof: 260 }]], [['Fundo', 'Deep'], [ARV, { temp: 3, prof: 900 }]], [['Bem em cima do corte', 'Exactly on the cut'], [ARV, { temp: 5, prof: 460 }]], [['A árvore é só uma folha', 'The tree is just a leaf'], [{ resposta: 'vieira' }, { temp: 5, prof: 460 }]]],
      gerar: r => { const f = n => (n === 0 || r() < 0.2 ? { resposta: r.um(['lula', 'polvo', 'vieira']) } : { campo: r.um(['temp', 'prof']), corte: r.int(4, 14) * 1, abaixo: f(n - 1), acima: f(n - 1) }); return [f(4), { temp: r.int(3, 15), prof: r.int(3, 15) }]; }, quantos: 24,
      tipicos: [
        { troca: [['<= arvore.corte', '< arvore.corte']], diz: ['O exemplo exatamente em cima do corte foi para o lado errado. A pergunta é `<=`: quem empata vai para `abaixo`.', 'The example exactly on the cut went to the wrong side. The question is `<=`: ties go to `below`.'] },
        { codigo: `função prever(arvore, exemplo):\n    se "resposta" em arvore:\n        devolva arvore.resposta\n    se exemplo[arvore.campo] <= arvore.corte:\n        devolva arvore.abaixo.resposta\n    devolva arvore.acima.resposta`, diz: ['Você desceu um degrau só. O próximo nó também pode ser uma pergunta: repita até chegar numa folha.', 'You went down only one step. The next node may also be a question: repeat until you reach a leaf.'] },
      ],
      dicas: [['O que fazer se já está numa folha? E se não está, qual é a árvore menor que sobra?', 'What to do if you are already at a leaf? And if not, what is the smaller tree that remains?'], ['Folha: `devolva arvore.resposta`. Pergunta: `devolva prever(arvore.abaixo, exemplo)` ou `prever(arvore.acima, exemplo)`.', 'Leaf: `devolva arvore.resposta`. Question: `devolva prever(arvore.abaixo, exemplo)` or `prever(arvore.acima, exemplo)`.']] },
    { id: 'fundo', tipo: 'escolha', titulo: ['Até onde crescer', 'How far to grow'],
      texto: ['A equipe cresceu cinco árvores e conferiu cada uma em avistamentos que ela **nunca viu**. Profundidade 1: acerta 71% no treino e 70% nos novos. Profundidade 2: 90% e 88%. Profundidade 3: 93% e 88%. Profundidade 6: 99% e 81%. Profundidade 10: 100% e 77%. Qual vai para a câmera?', 'The team grew five trees and checked each one on sightings it had **never seen**. Depth 1: 71% right on training and 70% on new ones. Depth 2: 90% and 88%. Depth 3: 93% and 88%. Depth 6: 99% and 81%. Depth 10: 100% and 77%. Which one goes to the camera?'],
      opcoes: [
        [['A de profundidade 10, porque foi a única que aprendeu os exemplos inteiros sem cometer nenhum erro.', 'Depth 10, because it was the only one that learned all the examples without a single mistake.'], ['Ela decorou até os erros de anotação. Nos avistamentos novos, que são os da câmera, é a penúltima.', 'It memorised even the labelling mistakes. On new sightings, which are what the camera sees, it is second to last.']],
        [['A de profundidade 2: acerta tanto quanto a de 3 nos novos, com menos perguntas para explicar.', 'Depth 2: it does as well as depth 3 on the new ones, with fewer questions to explain.'], ['Isso. Olhe a coluna dos novos e, no empate, fique com a mais simples. Como essa coluna já foi usada para escolher, a nota final pede um terceiro monte, que ninguém viu.', 'Right. Look at the column for new ones and, on a tie, keep the simpler one. Since that column was already used to choose, the final score needs a third pile that nobody has seen.'], true],
        [['A de profundidade 1, porque a distância entre o treino e os novos é a menor de todas as cinco.', 'Depth 1, because the gap between training and new ones is the smallest of all five.'], ['Distância pequena entre dois números baixos não ajuda: ela erra 30% nos novos. O que conta é o acerto nos novos.', 'A small gap between two low numbers does not help: it gets 30% of the new ones wrong. What counts is accuracy on the new ones.']],
      ],
      dicas: [['Que tipo de avistamento a câmera vai mandar amanhã?', 'What kind of sighting will the camera send tomorrow?'], ['Procure o maior acerto nos novos. Há dois empatados.', 'Look for the highest accuracy on new ones. Two are tied.']] },
    { id: 'crescer', tipo: 'codigo', final: true, titulo: ['A máquina inteira', 'The whole machine'], funcao: 'crescer',
      texto: ['Escreva `crescer(exemplos, profundidade)`, que devolve uma árvore com no máximo essa quantidade de perguntas da raiz até uma folha. Com 0, ela é uma folha só. Há mais de um jeito certo de escolher as perguntas; a estação vai caminhar pela sua árvore e contar os erros. O campo pode ser `"temp"` ou `"prof"`.', 'Write `crescer(exemplos, profundidade)`, which returns a tree with at most that many questions from the root to a leaf. With 0, it is a single leaf. There is more than one right way to choose the questions; the station will walk down your tree and count the errors. The field can be `"temp"` or `"prof"`.'],
      inicio: BASE + MELHOR + `
função crescer(exemplos, profundidade):
    # escreva aqui
    devolva {"resposta": maioria(exemplos)}

mostre(crescer(exemplos, 2))`,
      solucao: BASE + MELHOR + `
função crescer(exemplos, profundidade):
    se profundidade = 0 OU erros_de(exemplos) = 0:
        devolva {"resposta": maioria(exemplos)}
    escolhido ← nada
    melhor ← nada
    para cada campo em ["prof", "temp"]:
        achado ← melhor_corte(exemplos, campo)
        se achado ≠ nada:
            se melhor = nada OU achado.erros < melhor.erros:
                melhor ← achado
                escolhido ← campo
    se melhor = nada:
        devolva {"resposta": maioria(exemplos)}
    partes ← separar(exemplos, escolhido, melhor.corte)
    devolva {"campo": escolhido, "corte": melhor.corte, "abaixo": crescer(partes[1], profundidade - 1), "acima": crescer(partes[2], profundidade - 1)}

mostre(crescer(exemplos, 2))`,
      casos: [[['Profundidade 0: só uma folha', 'Depth 0: a single leaf'], [EX, 0]], [['Os 12, com uma pergunta', 'The 12, with one question'], [EX, 1]], [['Os 12, com duas', 'The 12, with two'], [EX, 2]], [['Os 12, com quatro', 'The 12, with four'], [EX, 4]], [['Grupo já puro', 'Already pure group'], [EX.slice(0, 4), 3]], [['Aqui só a temperatura separa', 'Here only temperature separates'], [EX.slice(0, 8).map((x, i) => ({ temp: 2 + i, prof: [300, 500, 700, 900, 400, 600, 800, 200][i], especie: i < 4 ? 'lula' : 'polvo' })), 1]], [['Exemplos idênticos com nomes diferentes', 'Identical examples with different names'], [[{ temp: 5, prof: 10, especie: 'lula' }, { temp: 5, prof: 10, especie: 'polvo' }, { temp: 5, prof: 10, especie: 'polvo' }], 2]]],
      gerar: r => [sorteia(r, r.int(12, 26)), r.int(1, 4)], quantos: 8,
      confere: (v, [xs, p], certo) => {
        if (!v || typeof v !== 'object' || Array.isArray(v)) return ['Devolva um mapa: uma folha `{"resposta": …}` ou uma pergunta com `campo`, `corte`, `abaixo` e `acima`.', 'Return a map: a leaf `{"answer": …}` or a question with `field`, `cut`, `below` and `above`.'];
        const h = altura(v); if (h > p) return [`A árvore tem ${h} perguntas no caminho mais longo, e o limite era ${p}. Cada chamada precisa receber \`profundidade - 1\`.`, `The tree has ${h} questions on its longest path, and the limit was ${p}. Each call must receive \`max_depth - 1\`.`];
        if (xs.some(x => anda(v, x)[0] == null)) return ['Um exemplo caminhou pela árvore e não chegou a nenhuma `resposta`. Confira se os dois lados de cada pergunta são árvores.', 'An example walked down the tree and reached no `answer`. Check that both sides of every question are trees.'];
        const e = erros(v, xs), o = erros(certo, xs); if (e <= Math.max(o + (p > 1 ? 1 : 0), errosAceitos(xs, p))) return true;
        return [`Com profundidade ${p}, a sua árvore erra ${e} de ${xs.length} exemplos, e dá para errar ${o}. Ela compara os **dois** campos antes de escolher, em cada nível? E só para quando o grupo é puro, a profundidade acabou ou não há corte?`, `With depth ${p}, your tree gets ${e} of ${xs.length} examples wrong, and ${o} is achievable. Does it compare **both** fields before choosing, at every level? And does it stop only when the group is pure, the depth has run out or there is no cut?`];
      },
      tipicos: [
        { codigo: BASE + MELHOR + `\nfunção crescer(exemplos, profundidade):\n    achado ← melhor_corte(exemplos, "prof")\n    se profundidade = 0 OU achado = nada:\n        devolva {"resposta": maioria(exemplos)}\n    partes ← separar(exemplos, "prof", achado.corte)\n    devolva {"campo": "prof", "corte": achado.corte, "abaixo": {"resposta": maioria(partes[1])}, "acima": {"resposta": maioria(partes[2])}}`, mesma: (v, _, [xs, p]) => p > 1 && altura(v) === 1, diz: ['A sua árvore parou na primeira pergunta. Os dois lados precisam crescer também: chame `crescer` para cada parte, com `profundidade - 1`.', 'Your tree stopped at the first question. Both sides need to grow too: call `grow` for each part, with `max_depth - 1`.'] },
      ],
      dicas: [['Quando parar? Liste os três casos em que a resposta é uma folha.', 'When to stop? List the three cases in which the answer is a leaf.'], ['Compare `melhor_corte` dos dois campos, separe pelo vencedor e devolva um mapa cujos lados são `crescer(partes[1], profundidade - 1)` e `crescer(partes[2], profundidade - 1)`.', 'Compare `melhor_corte` for both fields, split by the winner and return a map whose sides are `crescer(partes[1], profundidade - 1)` and `crescer(partes[2], profundidade - 1)`.']] },
  ],
  fim: {
    limites: ['A máquina escolhe a melhor pergunta **agora**, sem olhar adiante, e por isso nem sempre acha a melhor árvore. E troca de forma quando alguns exemplos mudam: é instável.', 'The machine picks the best question **now**, without looking ahead, so it does not always find the best tree. And it changes shape when a few examples change: it is unstable.'],
    trabalho: ['As bibliotecas usam a mesma ideia com medidas mais finas que contar erros, como a impureza de Gini. Centenas dessas árvores, cada uma vendo um sorteio dos dados, formam a floresta aleatória, muito usada em tabelas.', 'Libraries use the same idea with finer measures than counting errors, such as Gini impurity. Hundreds of these trees, each seeing a random draw of the data, form the random forest, widely used on tables.'],
    ponte: ['Raccoon.ml treina árvores e florestas com scikit-learn em bases maiores.', 'Raccoon.ml trains trees and forests with scikit-learn on larger datasets.'], curso: ['Raccoon.ml', 'raccoon-ml'],
  },
};
