// Mundo 16 · vizinhos mais próximos e avaliação honesta: treino, validação e teste, escritos do zero.
const D2 = (p, q) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
const knn = (tr, p, k) => { const o = tr.map((t, i) => [D2(t, p), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, k); return o.filter(([, i]) => tr[i].baleia).length * 2 > o.length; };
const mar = (r, n, ruido = 0.18) => r.lista(n, () => { const x = r.int(0, 60) + r.int(0, 9) / 10, y = r.int(0, 60) + r.int(0, 9) / 10; const b = (x - 20) ** 2 + (y - 38) ** 2 < 420; return { x, y, baleia: r() < ruido ? !b : b }; });
// base fixa dos exemplos, sorteada uma vez com semente 5
const FIXA = [[12, 40, 1], [18, 30, 1], [25, 45, 1], [30, 38, 1], [22, 22, 1], [15, 52, 1], [8, 33, 0], [48, 12, 0], [52, 40, 0], [44, 50, 0], [40, 8, 0], [10, 8, 0], [55, 25, 0], [50, 20, 1], [35, 15, 0], [20, 42, 1], [28, 28, 1], [58, 55, 0], [5, 20, 0], [33, 48, 1]].map(([x, y, b]) => ({ x, y, baleia: !!b }));
const KNN = `função distancia(p, q):
    devolva raiz((p.x - q.x) ^ 2 + (p.y - q.y) ^ 2)

função prever(treino, ponto, k):
    ordem ← []
    para i de 1 até tamanho(treino):
        acrescente(ordem, [distancia(treino[i], ponto), i])
    ordem ← ordene(ordem)
    votos ← 0
    para i de 1 até k:
        se treino[ordem[i][2]].baleia:
            votos ← votos + 1
    devolva votos * 2 > k
`;
const ACERTO = `
função acerto(treino, provas, k):
    certos ← 0
    para cada p em provas:
        se prever(treino, p, k) = p.baleia:
            certos ← certos + 1
    devolva certos / tamanho(provas)
`;
const ESCOLHER = `
função escolher_k(treino, validacao, opcoes):
    melhor ← nada
    maior ← -1
    para cada k em opcoes:
        nota ← acerto(treino, validacao, k)
        se nota > maior:
            maior ← nota
            melhor ← k
    devolva melhor
`;
export default {
  id: 'av-decorou', n: 11, mundo: 16, prof: 4600, min: 60,
  titulo: ['O detector que decorou', 'The detector that memorised'],
  resumo: ['Escreva um classificador por vizinhança e monte a avaliação que não se deixa enganar por ele.', 'Write a nearest-neighbour classifier and build the evaluation that is not fooled by it.'],
  dic: { exemplos: 'examples', x: 'x', y: 'y', baleia: 'whale', distancia: 'distance', p: 'p', q: 'q', k: 'k', prever: 'predict', treino: 'training', ponto: 'point', ordem: 'order', votos: 'votes', i: 'i', acerto: 'accuracy', provas: 'tests', certos: 'correct', validacao: 'validation', teste: 'test', opcoes: 'options', escolher_k: 'choose_k', melhor: 'best', maior: 'highest', nota: 'score', dividir: 'split_three', a: 'a', b: 'b', n: 'n', avaliar: 'evaluate', partes: 'parts', 'escreva aqui': 'write here', 'k = 1, no próprio treino': 'k = 1, on the training itself', 'k = 1, em 8 que ele não viu': 'k = 1, on 8 it has not seen', visto: 'seen', novo: 'unseen', vizinho: 'neighbour', perto: 'near' },
  dados: { exemplos: FIXA },
  vista: [{ nome: 'exemplos', legenda: ['Vinte escutas: ritmo (x) e tom (y) do som, já na mesma escala de 0 a 60, e se havia baleia (dados simulados)', 'Twenty recordings: rhythm (x) and pitch (y) of the sound, already on the same 0 to 60 scale, and whether there was a whale (simulated data)'] }],
  caso: [
    ['Um laboratório parceiro mandou um detector de baleias com 100% de acerto. A demonstração foi impecável. Na primeira semana na água, ele errou 3 em cada 10 escutas.', 'A partner lab sent a whale detector with 100% accuracy. The demonstration was flawless. In its first week in the water, it got 3 out of 10 recordings wrong.'],
    ['O relatório dizia, na página 9: "avaliado nas mesmas gravações usadas para treinar". Você vai construir um detector parecido, ver com os próprios olhos como ele decora, e montar a avaliação que teria evitado a compra.', 'The report said, on page 9: "evaluated on the same recordings used for training". You will build a similar detector, see with your own eyes how it memorises, and set up the evaluation that would have prevented the purchase.'],
  ],
  licao: [
    { h: ['Diga-me quem são seus vizinhos', 'Tell me who your neighbours are'], p: ['O classificador por **vizinhos mais próximos** não calcula fórmula nenhuma. Ele guarda os exemplos. Quando chega um som novo, procura os k mais parecidos e segue a maioria deles.', 'The **nearest neighbours** classifier computes no formula at all. It stores the examples. When a new sound arrives, it looks for the k most similar and follows their majority.'] },
    { codigo: `função distancia(p, q):
    devolva raiz((p.x - q.x) ^ 2 + (p.y - q.y) ^ 2)

função vizinho(treino, ponto):
    perto ← treino[1]
    para cada p em treino:
        se distancia(p, ponto) < distancia(perto, ponto):
            perto ← p
    devolva perto.baleia

função acerto(treino, provas):
    certos ← 0
    para cada p em provas:
        se vizinho(treino, p) = p.baleia:
            certos ← certos + 1
    devolva certos / tamanho(provas)

visto ← fatia(exemplos, 1, 12)
novo ← fatia(exemplos, 13, 20)
mostre("k = 1, no próprio treino", acerto(visto, visto))
mostre("k = 1, em 8 que ele não viu", acerto(visto, novo))`, p: ['Com k = 1, cada exemplo do treino é o vizinho mais próximo de si mesmo. O 100% estava garantido antes de começar, mesmo que as anotações fossem sorteadas.', 'With k = 1, each training example is its own nearest neighbour. The 100% was guaranteed before starting, even if the labels had been drawn at random.'] },
    { h: ['Três montes, três papéis', 'Three piles, three roles'], p: ['Os exemplos se dividem em três. O **treino** é o que o modelo guarda. A **validação** compara opções (que k usar?). O **teste** é aberto uma única vez, no fim, para dizer a nota. Por que não usar a validação como nota? Porque você escolheu o k que foi melhor **nela**, e parte dessa vitória é sorte.', 'The examples are divided in three. The **training** set is what the model stores. The **validation** set compares options (which k?). The **test** set is opened only once, at the end, to give the score. Why not use the validation score? Because you chose the k that did best **on it**, and part of that win is luck.'] },
  ],
  etapas: [
    { id: 'dividir', tipo: 'codigo', titulo: ['Três montes', 'Three piles'], funcao: 'dividir',
      texto: ['Escreva `dividir(exemplos)`, que devolve `[treino, validacao, teste]` com 60%, 20% e o resto. Use `inteiro(n * 0.6)` e `inteiro(n * 0.2)` para os dois primeiros tamanhos. **Embaralhe antes**: os exemplos chegam em ordem de data, e o fim da lista pode ser só inverno.', 'Write `dividir(exemplos)`, which returns `[training, validation, test]` with 60%, 20% and the rest. Use `inteiro(n * 0.6)` and `inteiro(n * 0.2)` for the first two sizes. **Shuffle first**: the examples arrive in date order, and the end of the list may be all winter.'],
      inicio: `função dividir(exemplos):
    # escreva aqui
    devolva [exemplos, [], []]

mostre(dividir([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]))`,
      solucao: `função dividir(exemplos):
    ordem ← embaralhe(exemplos)
    n ← tamanho(ordem)
    a ← inteiro(n * 0.6)
    b ← a + inteiro(n * 0.2)
    devolva [fatia(ordem, 1, a), fatia(ordem, a + 1, b), fatia(ordem, b + 1, n)]

mostre(dividir([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]))`,
      casos: [[['Vinte escutas', 'Twenty recordings'], [Array.from({ length: 20 }, (_, i) => i + 1)]], [['Dezessete: a conta não é exata', 'Seventeen: it does not divide evenly'], [Array.from({ length: 17 }, (_, i) => i + 1)]]],
      gerar: r => [r.lista(r.int(12, 40), i => i * 3 + 1)], quantos: 6,
      confere: (v, [l]) => {
        if (!Array.isArray(v) || v.length !== 3 || !v.every(Array.isArray)) return ['Devolva uma lista com três listas: `[treino, validacao, teste]`.', 'Return a list with three lists: `[training, validation, test]`.'];
        const n = l.length, t = [Math.floor(n * 0.6 + 1e-9), Math.floor(n * 0.2 + 1e-9)]; t.push(n - t[0] - t[1]);
        const todos = v.flat(); if (new Set(todos).size < todos.length) return ['Há um exemplo em dois montes ao mesmo tempo. É assim que o modelo "adivinha" a prova: cada exemplo entra em um só.', 'There is an example in two piles at once. That is how a model "guesses" the test: each example goes into only one.'];
        if (todos.length !== n) return [`Entraram ${n} exemplos e saíram ${todos.length}. O teste leva tudo o que sobrar.`, `${n} examples went in and ${todos.length} came out. The test set takes everything left over.`];
        if (v.some((g, i) => g.length !== t[i])) return [`Os tamanhos vieram ${v.map(g => g.length).join(', ')}; o combinado era ${t.join(', ')}.`, `The sizes came out as ${v.map(g => g.length).join(', ')}; the agreement was ${t.join(', ')}.`];
        if (todos.every((x, i) => x === l[i])) return ['Os montes saíram na ordem original. Se a lista está em ordem de data, o teste fica com uma época só. Embaralhe antes de cortar.', 'The piles came out in the original order. If the list is in date order, the test gets a single season. Shuffle before cutting.'];
        return true;
      },
      tipicos: [{ codigo: `função dividir(exemplos):\n    n ← tamanho(exemplos)\n    devolva [fatia(embaralhe(exemplos), 1, inteiro(n * 0.6)), fatia(embaralhe(exemplos), 1, inteiro(n * 0.2)), fatia(embaralhe(exemplos), 1, n - inteiro(n * 0.6) - inteiro(n * 0.2))]`, mesma: () => false, diz: ['Há um exemplo em dois montes ao mesmo tempo. É assim que o modelo "adivinha" a prova: cada exemplo entra em um só.', 'There is an example in two piles at once. That is how a model "guesses" the test: each example goes into only one.'] }],
      dicas: [['Embaralhe uma vez só e corte o resultado em três pedaços seguidos.', 'Shuffle only once and cut the result into three consecutive pieces.'], ['Com `a ← inteiro(n * 0.6)` e `b ← a + inteiro(n * 0.2)`, os pedaços vão de 1 a `a`, de `a + 1` a `b` e de `b + 1` a `n`.', 'With `a ← inteiro(n * 0.6)` and `b ← a + inteiro(n * 0.2)`, the pieces go from 1 to `a`, from `a + 1` to `b` and from `b + 1` to `n`.']] },
    { id: 'vizinhos', tipo: 'codigo', titulo: ['A maioria dos vizinhos', 'The majority of neighbours'], funcao: 'prever', passos: 5e6,
      texto: ['Escreva `prever(treino, ponto, k)`: `verdadeiro` se **mais da metade** dos k exemplos mais próximos de `ponto` são baleia. Uma ajuda: `ordene` com uma lista de pares `[distancia, posicao]` ordena pela distância e, no empate, pela posição.', 'Write `prever(treino, ponto, k)`: `verdadeiro` if **more than half** of the k examples closest to `ponto` are whales. A tip: `ordene` on a list of pairs `[distance, position]` sorts by distance and, on a tie, by position.'],
      inicio: `função distancia(p, q):
    devolva raiz((p.x - q.x) ^ 2 + (p.y - q.y) ^ 2)

função prever(treino, ponto, k):
    # escreva aqui
    devolva falso

mostre(prever(exemplos, {"x": 21, "y": 36}, 3))
mostre(prever(exemplos, {"x": 53, "y": 22}, 1))
mostre(prever(exemplos, {"x": 53, "y": 22}, 3))`,
      solucao: KNN + `
mostre(prever(exemplos, {"x": 21, "y": 36}, 3))
mostre(prever(exemplos, {"x": 53, "y": 22}, 1))
mostre(prever(exemplos, {"x": 53, "y": 22}, 3))`,
      casos: [[['No meio das baleias', 'Among the whales'], [FIXA, { x: 21, y: 36 }, 3]], [['Um vizinho enganado, k = 1', 'One misled neighbour, k = 1'], [FIXA, { x: 51, y: 21 }, 1]], [['O mesmo lugar, k = 5', 'The same place, k = 5'], [FIXA, { x: 51, y: 21 }, 5]], [['Empate com k = 2', 'Tie with k = 2'], [[{ x: 1, y: 0, baleia: true }, { x: 2, y: 0, baleia: false }, { x: 9, y: 9, baleia: true }], { x: 0, y: 0 }, 2]]],
      gerar: r => [mar(r, r.int(9, 16), 0.3), { x: r.int(0, 60), y: r.int(0, 60) }, r.um([1, 3, 5, 7])], quantos: 24,
      tipicos: [
        { codigo: KNN.replace('    ordem ← ordene(ordem)\n', ''), diz: ['Sem ordenar, você consulta os k **primeiros** da lista, e não os mais próximos.', 'Without sorting, you consult the **first** k in the list, not the nearest.'] },
        { codigo: KNN.replace('votos * 2 > k', 'votos * 2 >= k'), diz: ['No empate, metade não é maioria. Peça **mais** da metade: `votos * 2 > k`.', 'On a tie, half is not a majority. Ask for **more** than half: `votos * 2 > k`.'] },
        { codigo: KNN.replace('votos * 2 > k', 'votos > 0'), diz: ['Um voto só já bastou para dizer baleia. É preciso mais da metade dos k vizinhos.', 'A single vote was enough to say whale. It takes more than half of the k neighbours.'] },
        { codigo: KNN.replace('    para i de 1 até k:\n        se treino', '    para i de 1 até 1:\n        se treino').replace('votos * 2 > k', 'votos * 2 > 1'), diz: ['Você ouviu só o vizinho mais próximo. Percorra os k primeiros da lista ordenada.', 'You listened only to the nearest neighbour. Go through the first k of the sorted list.'] },
      ],
      dicas: [['Monte uma lista de pares `[distancia, i]`, ordene e conte votos nos k primeiros.', 'Build a list of pairs `[distance, i]`, sort it and count votes in the first k.'], ['Depois de ordenar, a posição do i-ésimo mais próximo é `ordem[i][2]`, e o exemplo é `treino[ordem[i][2]]`.', 'After sorting, the position of the i-th nearest is `ordem[i][2]`, and the example is `treino[ordem[i][2]]`.']] },
    { id: 'escolher', tipo: 'codigo', titulo: ['Quem escolhe o k', 'Who chooses k'], funcao: 'escolher_k', passos: 9e6,
      texto: ['`prever` já vem pronta. Escreva `acerto(treino, provas, k)`, a parte das provas que ela acerta, e `escolher_k(treino, validacao, opcoes)`: o k da lista `opcoes` com maior acerto **na validação**. No empate, o que aparece primeiro.', '`prever` is already written. Write `acerto(treino, provas, k)`, the share of tests it gets right, and `escolher_k(treino, validacao, opcoes)`: the k from the list `opcoes` with the highest accuracy **on the validation set**. On a tie, the one that appears first.'],
      inicio: KNN + `
função acerto(treino, provas, k):
    # escreva aqui
    devolva 0

função escolher_k(treino, validacao, opcoes):
    # escreva aqui
    devolva opcoes[1]

mostre(escolher_k(fatia(exemplos, 1, 12), fatia(exemplos, 13, 20), [1, 3, 5]))`,
      solucao: KNN + ACERTO + ESCOLHER + `
mostre(escolher_k(fatia(exemplos, 1, 12), fatia(exemplos, 13, 20), [1, 3, 5]))`,
      casos: [[['Doze para treinar, oito para validar', 'Twelve to train, eight to validate'], [FIXA.slice(0, 12), FIXA.slice(12), [1, 3, 5]]], [['Uma opção só', 'A single option'], [FIXA.slice(0, 12), FIXA.slice(12), [7]]]],
      gerar: r => [mar(r, 24, 0.28), mar(r, 14, 0.28), r.um([[1, 3, 7], [1, 5, 11], [9, 3, 1], [15, 5, 1]])], quantos: 14,
      tipicos: [
        { codigo: KNN + ACERTO + ESCOLHER.replace('acerto(treino, validacao, k)', 'acerto(treino, treino, k)'), diz: ['Você deu a nota no próprio treino, e aí o k = 1 sempre ganha. Meça em `validacao`.', 'You scored on the training set itself, and there k = 1 always wins. Measure on `validacao`.'] },
        { codigo: KNN + ACERTO + ESCOLHER.replace('nota > maior', 'nota >= maior'), diz: ['No empate você ficou com a última opção. Use `>` para manter a primeira.', 'On a tie you kept the last option. Use `>` to keep the first.'] },
        { codigo: KNN + ACERTO + ESCOLHER.replace('    devolva melhor', '    devolva maior'), diz: ['Você devolveu a nota. O pedido é o **k** que conseguiu essa nota.', 'You returned the score. The request is the **k** that achieved it.'] },
      ],
      dicas: [['`acerto` conta quantas vezes `prever(treino, p, k) = p.baleia` e divide pelo total.', '`acerto` counts how many times `prever(treino, p, k) = p.baleia` and divides by the total.'], ['Em `escolher_k`, guarde a maior nota e o k dela, e só troque quando `nota > maior`.', 'In `escolher_k`, keep the highest score and its k, and switch only when `nota > maior`.']] },
    { id: 'vazou', tipo: 'escolha', titulo: ['Vazou, e ninguém viu', 'It leaked, and nobody noticed'],
      texto: ['Cada baleia foi gravada umas 20 vezes. A equipe embaralhou todas as gravações, dividiu em três montes e conseguiu 97% no teste. Em baleias novas, acerta 74%. O que aconteceu?', 'Each whale was recorded about 20 times. The team shuffled all the recordings, divided them into three piles and got 97% on the test. On new whales, it gets 74%. What happened?'],
      opcoes: [
        [['Embaralhar foi o erro: com as gravações em ordem de data, os três montes ficariam bem separados.', 'Shuffling was the mistake: with the recordings in date order, the three piles would be well separated.'], ['Em ordem de data a mesma baleia ainda poderia cair nos dois montes, e as épocas ficariam desiguais. O problema é **o que** foi sorteado.', 'In date order the same whale could still land in both piles, and the seasons would be uneven. The problem is **what** was drawn.']],
        [['A mesma baleia caiu no treino e no teste. Era preciso sortear baleias, e não gravações.', 'The same whale landed in training and in test. Whales should have been drawn, not recordings.'], ['Isso. O modelo reconhecia o indivíduo, e não o som de baleia. Chama-se vazamento, e a divisão por grupo resolve.', 'Right. The model was recognising the individual, not the whale sound. It is called leakage, and splitting by group fixes it.'], true],
        [['O teste ficou pequeno demais: com 20% das gravações, a nota oscila mais de 20 pontos por sorteio.', 'The test was too small: with 20% of the recordings, the score swings over 20 points from draw to draw.'], ['Com muitas gravações o teste não oscila tanto, e um novo sorteio daria 97% de novo. A nota está errada sempre para o mesmo lado.', 'With many recordings the test does not swing that much, and a new draw would give 97% again. The score is wrong always in the same direction.']],
      ],
      dicas: [['Uma gravação do teste tem 19 irmãs. Onde elas estão?', 'A test recording has 19 siblings. Where are they?'], ['Quase todas no treino, e muito parecidas com ela. O vizinho mais próximo é a mesma baleia.', 'Almost all in training, and very similar to it. The nearest neighbour is the same whale.']] },
    { id: 'avaliar', tipo: 'codigo', final: true, titulo: ['A avaliação honesta', 'The honest evaluation'], funcao: 'avaliar', passos: 1.2e7,
      texto: ['Os exemplos já vêm embaralhados. Escreva `avaliar(exemplos, opcoes)`: os primeiros 60% são treino, os 20% seguintes validação, o resto teste (com `inteiro`, como antes). Escolha o k na validação e devolva `{"k": …, "teste": …}`, em que `teste` é o acerto no teste, com o modelo que guarda só o treino.', 'The examples are already shuffled. Write `avaliar(exemplos, opcoes)`: the first 60% are training, the next 20% validation, the rest test (with `inteiro`, as before). Choose k on the validation set and return `{"k": …, "teste": …}`, where `teste` is the accuracy on the test set, with the model that stores only the training set.'],
      inicio: `função avaliar(exemplos, opcoes):
    # escreva aqui
    devolva {"k": 0, "teste": 0}

mostre(avaliar(exemplos, [1, 3, 5]))`,
      solucao: KNN + ACERTO + ESCOLHER + `
função avaliar(exemplos, opcoes):
    n ← tamanho(exemplos)
    a ← inteiro(n * 0.6)
    b ← a + inteiro(n * 0.2)
    treino ← fatia(exemplos, 1, a)
    k ← escolher_k(treino, fatia(exemplos, a + 1, b), opcoes)
    devolva {"k": k, "teste": acerto(treino, fatia(exemplos, b + 1, n), k)}

mostre(avaliar(exemplos, [1, 3, 5]))`,
      casos: [[['As vinte escutas', 'The twenty recordings'], [FIXA, [1, 3, 5]]], [['Uma opção só', 'A single option'], [FIXA, [3]]]],
      gerar: r => [mar(r, r.int(35, 45), 0.25), r.um([[1, 3, 7], [1, 5, 9], [11, 5, 1]])], quantos: 10,
      tipicos: [
        { codigo: KNN + ACERTO + ESCOLHER + `\nfunção avaliar(exemplos, opcoes):\n    n ← tamanho(exemplos)\n    a ← inteiro(n * 0.6)\n    b ← a + inteiro(n * 0.2)\n    treino ← fatia(exemplos, 1, a)\n    k ← escolher_k(treino, fatia(exemplos, b + 1, n), opcoes)\n    devolva {"k": k, "teste": acerto(treino, fatia(exemplos, b + 1, n), k)}`, diz: ['O k foi escolhido olhando o teste, e a nota saiu do mesmo teste. Escolha na **validação** e abra o teste só no fim.', 'The k was chosen by looking at the test set, and the score came from the same test set. Choose on the **validation** set and open the test only at the end.'] },
        { codigo: KNN + ACERTO + ESCOLHER + `\nfunção avaliar(exemplos, opcoes):\n    n ← tamanho(exemplos)\n    a ← inteiro(n * 0.6)\n    b ← a + inteiro(n * 0.2)\n    treino ← fatia(exemplos, 1, a)\n    validacao ← fatia(exemplos, a + 1, b)\n    k ← escolher_k(treino, validacao, opcoes)\n    devolva {"k": k, "teste": acerto(treino, validacao, k)}`, diz: ['A nota saiu da validação, que já foi usada para escolher o k. Ela costuma vir alta demais. Meça no monte que ninguém tocou.', 'The score came from the validation set, which was already used to choose k. It tends to be too high. Measure on the pile nobody touched.'] },
        { codigo: KNN + ACERTO + ESCOLHER + `\nfunção avaliar(exemplos, opcoes):\n    n ← tamanho(exemplos)\n    a ← inteiro(n * 0.6)\n    b ← a + inteiro(n * 0.2)\n    k ← escolher_k(fatia(exemplos, 1, a), fatia(exemplos, a + 1, b), opcoes)\n    devolva {"k": k, "teste": acerto(exemplos, fatia(exemplos, b + 1, n), k)}`, diz: ['O modelo guardou **todos** os exemplos, inclusive os do teste: cada prova acha a si mesma entre os vizinhos. Passe só o treino.', 'The model stored **all** the examples, including the test ones: each test finds itself among the neighbours. Pass only the training set.'] },
      ],
      dicas: [['Quem pode ver o teste? Só a última linha da função.', 'Who may see the test set? Only the last line of the function.'], ['Traga `prever`, `acerto` e `escolher_k`. Corte em três com `fatia`, escolha o k na validação e devolva o acerto no teste.', 'Bring `prever`, `acerto` and `escolher_k`. Cut in three with `fatia`, choose k on the validation set and return the accuracy on the test set.']] },
  ],
  fim: {
    limites: ['Com poucos exemplos, um único corte em três é loteria. Nesses casos se usa validação cruzada: repetir a divisão várias vezes e olhar a média e a variação.', 'With few examples, a single three-way cut is a lottery. In those cases people use cross-validation: repeat the split several times and look at the mean and the variation.'],
    trabalho: ['"Em que dados você mediu isso?" é a pergunta que mais derruba modelo em reunião. Separar o teste no primeiro dia e não abrir até o fim é hábito de equipe boa.', '"What data did you measure this on?" is the question that sinks most models in meetings. Setting the test aside on day one and not opening it until the end is the habit of a good team.'],
    ponte: ['Raccoon.ml aprofunda validação cruzada, vazamento e escolha de modelo com scikit-learn.', 'Raccoon.ml goes deeper into cross-validation, leakage and model selection with scikit-learn.'], curso: ['Raccoon.ml', 'raccoon-ml'],
  },
};
