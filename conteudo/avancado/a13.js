// Mundo 17 · do texto ao vetor: contar palavras, medir ângulo e buscar por sentido.
const ESP = { tubarão: [9, 1, 2], orca: [8, 2, 3], atum: [6, 1, 8], sardinha: [1, 2, 9], alga: [0, 9, 1], coral: [1, 8, 2], plâncton: [0, 7, 6] };
const AVISOS = ['corrente forte no canal norte hoje', 'manutenção do guindaste às nove', 'mergulho suspenso por corrente forte', 'jantar de lula na cantina', 'guindaste liberado para carga'];
const cos = (a, b) => { const n = v => Math.hypot(...v), t = n(a) * n(b); return t ? a.reduce((s, x, i) => s + x * b[i], 0) / t : 0; };
const VOC = ['corrente', 'forte', 'canal', 'norte', 'mergulho', 'guindaste', 'carga', 'cantina', 'jantar', 'manutenção'];
const FRASES = {
    ' ': ' ', '': '', corrente: 'current', forte: 'strong', canal: 'channel', norte: 'north', mergulho: 'dive', guindaste: 'crane', carga: 'cargo', cantina: 'canteen', jantar: 'dinner', manutenção: 'maintenance', lula: 'squid',
    'corrente forte no canal norte hoje': 'strong current in the north channel today', 'manutenção do guindaste às nove': 'crane maintenance at nine', 'mergulho suspenso por corrente forte': 'dive suspended due to strong current', 'jantar de lula na cantina': 'squid dinner in the canteen', 'guindaste liberado para carga': 'crane cleared for cargo',
    'corrente forte forte': 'strong strong current', 'Corrente  FORTE no canal': 'STRONG  current in the channel', 'guindaste do canal norte': 'crane of the north channel', 'o mergulho foi suspenso': 'the dive was suspended', 'horário do jantar': 'dinner time', 'polvo gigante': 'giant octopus', 'corrente canal': 'current channel', 'guindaste carga': 'crane cargo', 'mergulho corrente': 'dive current', 'jantar cantina': 'dinner canteen', 'canal corrente norte': 'north channel current', 'carga do guindaste': 'crane cargo load', 'cantina fechada': 'canteen closed', 'maré alta': 'high tide', 'mesma direção': 'same direction', 'nada em comum': 'nothing in common', 'corrente fraca': 'weak current', 'forte corrente no mergulho norte': 'strong current on the north dive' };
// Dois avisos com a mesma nota por contas diferentes empatam no papel e desempatam pelo ruído do computador: ficam de fora, nas duas línguas.
const semRuido = (perg, avs) => [x => x, x => FRASES[x] ?? x].every(tr => { const ps = x => tr(x).toLowerCase().split(' ').filter(Boolean), q = ps(perg), voc = new Set(avs.flatMap(ps)), alvo = [...voc].map(w => q.filter(x => x === w).length); const ns = avs.map(a => { const v = [...voc].map(w => ps(a).filter(x => x === w).length); return [v.reduce((s, x, i) => s + x * alvo[i], 0), v.reduce((s, x) => s + x * x, 0)]; }); const nota = ([p, n]) => p / Math.sqrt(n); return !ns.some((a, i) => ns.some((b, j) => j > i && (a[0] !== b[0] || a[1] !== b[1]) && a[0] && Math.abs(nota(a) - nota(b)) < 1e-6)); });
const TOK = `função palavras(texto):
    saida ← []
    para cada p em separe(minúsculas(texto), " "):
        se p ≠ "":
            acrescente(saida, p)
    devolva saida
`;
const CONTAR = `
função contar(texto, vocabulario):
    lista ← palavras(texto)
    vetor ← []
    para cada v em vocabulario:
        vezes ← 0
        para cada p em lista:
            se p = v:
                vezes ← vezes + 1
        acrescente(vetor, vezes)
    devolva vetor
`;
const COS = `função cosseno(a, b):
    produto ← 0
    na ← 0
    nb ← 0
    para i de 1 até tamanho(a):
        produto ← produto + a[i] * b[i]
        na ← na + a[i] ^ 2
        nb ← nb + b[i] ^ 2
    se na = 0 OU nb = 0:
        devolva 0
    devolva produto / (raiz(na) * raiz(nb))
`;
const VIZ = `
função vizinha(palavra, vetores):
    melhor ← nada
    maior ← -2
    para cada outra em chaves(vetores):
        se outra ≠ palavra:
            c ← cosseno(vetores[palavra], vetores[outra])
            se c > maior:
                maior ← c
                melhor ← outra
    devolva melhor
`;
const BUSCAR = `
função buscar(pergunta, avisos):
    vocabulario ← []
    para cada aviso em avisos:
        para cada p em palavras(aviso):
            se NÃO (p em vocabulario):
                acrescente(vocabulario, p)
    alvo ← contar(pergunta, vocabulario)
    melhor ← 0
    maior ← 0
    para i de 1 até tamanho(avisos):
        c ← cosseno(alvo, contar(avisos[i], vocabulario))
        se c > maior + 0.000001:
            maior ← c
            melhor ← i
    devolva melhor
`;
export default {
  id: 'av-vetores', n: 13, mundo: 17, prof: 5200, min: 55,
  titulo: ['Do texto ao vetor', 'From text to vector'],
  resumo: ['Transforme palavras em números, meça semelhança pelo ângulo e escreva uma busca que acha o aviso certo.', 'Turn words into numbers, measure similarity by angle and write a search that finds the right notice.'],
  dic: { avisos: 'notices', aviso: 'notice', palavras: 'words', texto: 'text', saida: 'result', p: 'p', contar: 'count_words', vocabulario: 'vocabulary', lista: 'list', vetor: 'vector', vezes: 'times', v: 'v', cosseno: 'cosine', a: 'a', b: 'b', produto: 'product', na: 'na', nb: 'nb', i: 'i', vizinha: 'closest_word', palavra: 'word', vetores: 'vectors', outra: 'other', melhor: 'best', maior: 'highest', c: 'c', buscar: 'search', pergunta: 'question', alvo: 'target', 'escreva aqui': 'write here', tubarão: 'shark', orca: 'orca', atum: 'tuna', sardinha: 'sardine', alga: 'seaweed', coral: 'coral', plâncton: 'plankton', animais: 'creatures', nota: 'score', d: 'd', resultado: 'outcome',
    ...FRASES },
  dados: { avisos: AVISOS, animais: ESP },
  vista: [{ nome: 'avisos', legenda: ['Os avisos do mural', 'The notices on the board'] }],
  caso: [
    ['O mural da estação tem 4 mil avisos, e a busca procura a frase inteira, letra por letra. Quem digita "o mergulho foi suspenso" não encontra "mergulho suspenso por corrente forte". Ontem alguém mergulhou.', 'The station board has 4 thousand notices, and the search looks for the whole sentence, letter by letter. Typing "the dive was suspended" does not find "dive suspended due to strong current". Yesterday someone dived.'],
    ['Computador não compara sentido. Compara números. O truque que está por trás das buscas modernas e dos modelos de linguagem é transformar cada texto numa **lista de números**, de modo que textos parecidos virem listas parecidas.', 'Computers do not compare meaning. They compare numbers. The trick behind modern search and language models is turning each text into a **list of numbers**, so that similar texts become similar lists.'],
  ],
  licao: [
    { h: ['Contar é o primeiro vetor', 'Counting is the first vector'], p: ['Combine um vocabulário, por exemplo `["corrente", "forte", "canal"]`. O texto vira a contagem de cada palavra, nessa ordem: "corrente forte forte" é `[1, 2, 0]`. A ordem das palavras se perde, e mesmo assim funciona surpreendentemente bem para buscar.', 'Agree on a vocabulary, for example `["corrente", "forte", "canal"]`. The text becomes the count of each word, in that order: "strong strong current" is `[1, 2, 0]`. Word order is lost, and it still works surprisingly well for search.'] },
    { codigo: COS + `
mostre("mesma direção", cosseno([1, 2, 0], [3, 6, 0]))
mostre("nada em comum", cosseno([1, 2, 0], [0, 0, 5]))
mostre(cosseno(animais["tubarão"], animais["orca"]), cosseno(animais["tubarão"], animais["alga"]))`, p: ['O **cosseno** mede o ângulo entre dois vetores: 1 quando apontam para o mesmo lado, 0 quando não têm nada em comum. O tamanho não importa, e por isso um aviso longo não ganha só por ser longo.', 'The **cosine** measures the angle between two vectors: 1 when they point the same way, 0 when they have nothing in common. Length does not matter, so a long notice does not win just for being long.'] },
    { h: ['E quando a palavra é outra?', 'And when the word is different?'], p: ['Contar não sabe que "tubarão" e "orca" têm algo a ver. Para isso cada palavra ganha o seu próprio vetor, chamado **embedding**. Aqui anotamos três notas à mão (caçador, preso ao fundo, vive em cardume). Nos modelos de verdade são centenas de números, aprendidos com a companhia que cada palavra costuma ter nos textos.', 'Counting does not know that "shark" and "orca" are related. For that, each word gets its own vector, called an **embedding**. Here we wrote three scores by hand (hunter, fixed to the bottom, lives in shoals). In real models there are hundreds of numbers, learned from the company each word usually keeps in texts.'] },
  ],
  etapas: [
    { id: 'contar', tipo: 'codigo', titulo: ['O texto vira contagem', 'Text becomes counts'], funcao: 'contar',
      texto: ['`palavras(texto)` já separa em minúsculas. Escreva `contar(texto, vocabulario)`: uma lista com quantas vezes cada palavra do vocabulário aparece no texto, na ordem do vocabulário. Palavras de fora são ignoradas.', '`palavras(texto)` already splits in lowercase. Write `contar(texto, vocabulario)`: a list with how many times each vocabulary word appears in the text, in vocabulary order. Words outside it are ignored.'],
      inicio: TOK + `
função contar(texto, vocabulario):
    lista ← palavras(texto)
    # escreva aqui
    devolva []

mostre(contar("corrente forte forte", ["corrente", "forte", "canal"]))`,
      solucao: TOK + CONTAR + `
mostre(contar("corrente forte forte", ["corrente", "forte", "canal"]))`,
      casos: [[['Palavra repetida', 'Repeated word'], ['corrente forte forte', ['corrente', 'forte', 'canal']]], [['Maiúsculas e espaço dobrado', 'Capitals and double space'], ['Corrente  FORTE no canal', ['canal', 'corrente', 'forte', 'norte']]], [['Texto vazio', 'Empty text'], ['', ['canal', 'norte']]]],
      gerar: r => [r.um([...AVISOS, 'corrente forte forte', 'guindaste do canal norte', 'canal corrente norte', 'forte corrente no mergulho norte']), r.mistura(VOC).slice(0, r.int(4, 9))], quantos: 20,
      tipicos: [
        { codigo: TOK + `\nfunção contar(texto, vocabulario):\n    vetor ← []\n    para cada v em vocabulario:\n        se v em palavras(texto):\n            acrescente(vetor, 1)\n        senão:\n            acrescente(vetor, 0)\n    devolva vetor`, diz: ['Você marcou se a palavra aparece. O pedido é **quantas vezes**: "forte forte" vale 2.', 'You marked whether the word appears. The request is **how many times**: "strong strong" is worth 2.'] },
        { codigo: TOK + `\nfunção contar(texto, vocabulario):\n    vetor ← []\n    para cada p em palavras(texto):\n        vezes ← 0\n        para cada v em vocabulario:\n            se p = v:\n                vezes ← vezes + 1\n        acrescente(vetor, vezes)\n    devolva vetor`, diz: ['A lista saiu com um número por palavra do **texto**. Para comparar textos, a lista precisa ter sempre o tamanho do **vocabulário**.', 'The list came out with one number per word of the **text**. To compare texts, the list must always have the size of the **vocabulary**.'] },
      ],
      dicas: [['O laço de fora percorre o vocabulário: cada palavra dele produz um número.', 'The outer loop goes through the vocabulary: each of its words produces one number.'], ['Para cada `v`, conte quantos `p` da `lista` são iguais a ele e use `acrescente(vetor, vezes)`.', 'For each `v`, count how many `p` in `lista` are equal to it and use `acrescente(vetor, vezes)`.']] },
    { id: 'cosseno', tipo: 'codigo', titulo: ['O ângulo entre dois textos', 'The angle between two texts'], funcao: 'cosseno',
      texto: ['Escreva `cosseno(a, b)`: some os produtos posição a posição e divida pelo comprimento de `a` vezes o comprimento de `b`. O comprimento é a raiz da soma dos quadrados. Se um dos vetores só tem zeros, devolva 0.', 'Write `cosseno(a, b)`: add the products position by position and divide by the length of `a` times the length of `b`. The length is the square root of the sum of squares. If one of the vectors is all zeros, return 0.'],
      inicio: `função cosseno(a, b):
    produto ← 0
    # escreva aqui
    devolva produto

mostre(cosseno([1, 2, 0], [3, 6, 0]))`,
      solucao: COS + `
mostre(cosseno([1, 2, 0], [3, 6, 0]))`,
      casos: [[['Mesma direção, tamanhos diferentes', 'Same direction, different lengths'], [[1, 2, 0], [3, 6, 0]]], [['Nada em comum', 'Nothing in common'], [[1, 2, 0], [0, 0, 5]]], [['Um vetor de zeros', 'A vector of zeros'], [[0, 0, 0], [1, 2, 3]]], [['Sentidos opostos', 'Opposite directions'], [[1, 1], [-2, -2]]]],
      gerar: r => { const n = r.int(2, 6); return [r.lista(n, () => r.int(-3, 9)), r.lista(n, () => r.int(-3, 9))]; },
      tipicos: [
        { codigo: `função cosseno(a, b):\n    produto ← 0\n    para i de 1 até tamanho(a):\n        produto ← produto + a[i] * b[i]\n    devolva produto`, diz: ['Este é o produto, e ele cresce com o tamanho dos vetores: um texto longo sempre ganharia. Divida pelos dois comprimentos.', 'This is the product, and it grows with the length of the vectors: a long text would always win. Divide by both lengths.'] },
        { codigo: COS.replace('    se na = 0 OU nb = 0:\n        devolva 0\n', ''), diz: ['Um vetor de zeros tem comprimento 0, e a divisão falha. Isso acontece quando nenhuma palavra está no vocabulário. Devolva 0.', 'A vector of zeros has length 0, and the division fails. It happens when no word is in the vocabulary. Return 0.'] },
        { codigo: COS.replace('(raiz(na) * raiz(nb))', '(na * nb)'), diz: ['Faltou a raiz: o comprimento é a **raiz** da soma dos quadrados.', 'The square root is missing: the length is the **square root** of the sum of squares.'] },
      ],
      dicas: [['Um laço só basta para somar três coisas: os produtos, os quadrados de a e os quadrados de b.', 'A single loop is enough to add up three things: the products, the squares of a and the squares of b.'], ['No fim: `produto / (raiz(na) * raiz(nb))`, com o caso `na = 0 OU nb = 0` tratado antes.', 'At the end: `produto / (raiz(na) * raiz(nb))`, with the case `na = 0 OU nb = 0` handled first.']] },
    { id: 'vizinha', tipo: 'codigo', titulo: ['A palavra mais próxima', 'The closest word'], funcao: 'vizinha',
      dados: { animais: ESP }, vista: [{ nome: 'animais', legenda: ['Notas de 0 a 9: caçador, preso ao fundo, vive em cardume', 'Scores from 0 to 9: hunter, fixed to the bottom, lives in shoals'] }],
      texto: ['`vetores` é um mapa de palavra para vetor. Escreva `vizinha(palavra, vetores)`: a **outra** palavra com maior cosseno. `cosseno` já vem pronta.', '`vetores` is a map from word to vector. Write `vizinha(palavra, vetores)`: the **other** word with the highest cosine. `cosseno` is already written.'],
      inicio: COS + `
função vizinha(palavra, vetores):
    # escreva aqui
    devolva nada

mostre(vizinha("tubarão", animais))
mostre(vizinha("alga", animais))`,
      solucao: COS + VIZ + `
mostre(vizinha("tubarão", animais))
mostre(vizinha("alga", animais))`,
      casos: [[['Tubarão', 'Shark'], ['tubarão', ESP]], [['Alga', 'Seaweed'], ['alga', ESP]], [['Todas em sentido oposto', 'All in the opposite direction'], ['atum', { atum: [1, 1], alga: [-1, -2], coral: [-3, -3] }]]],
      gerar: r => { const ks = r.mistura(Object.keys(ESP)).slice(0, 5); let v, p; do { v = {}; ks.forEach(k => { v[k] = r.lista(3, () => r.int(1, 9)); }); p = ks[0]; } while (new Set(ks.slice(1).map(k => cos(v[p], v[k]).toFixed(4))).size < 4); return [p, v]; },
      tipicos: [
        { codigo: COS + VIZ.replace('        se outra ≠ palavra:\n            c ← cosseno(vetores[palavra], vetores[outra])\n            se c > maior:\n                maior ← c\n                melhor ← outra', '        c ← cosseno(vetores[palavra], vetores[outra])\n        se c > maior:\n            maior ← c\n            melhor ← outra'), diz: ['A mais parecida com uma palavra é ela mesma, com cosseno 1. Pule a própria palavra.', 'The word most similar to a word is itself, with cosine 1. Skip the word itself.'] },
        { codigo: COS + VIZ.replace('maior ← -2', 'maior ← 0'), diz: ['O cosseno pode ser negativo. Começando `maior` em 0, nenhuma palavra entra nesse caso. Comece abaixo de -1.', 'The cosine can be negative. Starting `highest` at 0, no word gets in in that case. Start below -1.'] },
      ],
      dicas: [['`chaves(vetores)` dá todas as palavras. Qual delas não pode ganhar?', '`chaves(vetores)` gives all the words. Which one cannot win?'], ['Comece com `maior ← -2`, pule `outra = palavra` e guarde a de maior `cosseno(vetores[palavra], vetores[outra])`.', 'Start with `maior ← -2`, skip `outra = palavra` and keep the one with the highest `cosseno(vetores[palavra], vetores[outra])`.']] },
    { id: 'opostos', tipo: 'escolha', titulo: ['Quente, frio e parecidos', 'Hot, cold and alike'],
      texto: ['Num modelo treinado em muitos textos, "quente" e "frio" saem com cosseno **alto**. A equipe acha que é defeito. O que você explica?', 'In a model trained on many texts, "hot" and "cold" come out with a **high** cosine. The team thinks it is a bug. What do you explain?'],
      opcoes: [
        [['É defeito mesmo: palavras de sentido contrário deveriam ter cosseno -1, e o modelo precisa de mais texto.', 'It is a bug: words of opposite meaning should have cosine -1, and the model needs more text.'], ['Mais texto reforçaria o mesmo resultado. Cosseno -1 é direção oposta no espaço dos números, que não é o oposto no dicionário.', 'More text would reinforce the same result. Cosine -1 is the opposite direction in number space, which is not the dictionary opposite.']],
        [['O vetor aprende a companhia das palavras, e as duas aparecem nas mesmas frases: "a água está quente", "a água está fria".', 'The vector learns the company words keep, and both appear in the same sentences: "the water is hot", "the water is cold".'], ['Isso. Perto quer dizer "usada em contextos parecidos". Para saber se dois avisos se contradizem, a busca sozinha não basta.', 'Right. Close means "used in similar contexts". To know whether two notices contradict each other, search alone is not enough.'], true],
        [['O cosseno só mede o comprimento dos vetores, e as duas palavras têm quase a mesma quantidade de letras.', 'Cosine only measures the length of the vectors, and the two words have almost the same number of letters.'], ['É o contrário: o cosseno ignora o comprimento e mede a direção. E as letras não entram no vetor.', 'It is the other way round: cosine ignores length and measures direction. And letters do not enter the vector.']],
      ],
      dicas: [['Complete a frase: "a água está ___". Que palavras cabem?', 'Complete the sentence: "the water is ___". Which words fit?'], ['Quem cabe na mesma lacuna acaba com vetores parecidos.', 'Words that fit the same gap end up with similar vectors.']] },
    { id: 'buscar', tipo: 'codigo', final: true, titulo: ['A busca do mural', 'The board’s search'], funcao: 'buscar',
      texto: ['Escreva `buscar(pergunta, avisos)`: a **posição** do aviso mais parecido com a pergunta, pelo cosseno das contagens. O vocabulário são as palavras dos avisos, sem repetir. No empate, a menor posição; se nenhum aviso tem palavra em comum, devolva 0.', 'Write `buscar(pergunta, avisos)`: the **position** of the notice most similar to the question, by the cosine of the counts. The vocabulary is the words of the notices, with no repeats. On a tie, the smaller position; if no notice shares a word, return 0.'],
      inicio: `função buscar(pergunta, avisos):
    # escreva aqui
    devolva 0

mostre(buscar("o mergulho foi suspenso", avisos))
mostre(buscar("horário do jantar", avisos))
mostre(buscar("polvo gigante", avisos))`,
      solucao: TOK + CONTAR + '\n' + COS + BUSCAR + `
mostre(buscar("o mergulho foi suspenso", avisos))
mostre(buscar("horário do jantar", avisos))
mostre(buscar("polvo gigante", avisos))`,
      casos: [[['Quem salvaria o mergulhador', 'The one that would save the diver'], ['o mergulho foi suspenso', AVISOS]], [['Nada em comum', 'Nothing in common'], ['polvo gigante', AVISOS]], [['Aviso curto contra aviso longo', 'Short notice against long notice'], ['corrente canal', ['forte corrente no mergulho norte', 'corrente fraca']]]],
      gerar: r => { let perg, avs; do { [perg, avs] = [r.um(['guindaste carga', 'mergulho corrente', 'jantar cantina', 'canal corrente norte', 'carga do guindaste', 'corrente forte forte', 'maré alta', 'corrente canal']), r.mistura([...AVISOS, 'cantina fechada', 'canal corrente norte', 'guindaste do canal norte', 'corrente fraca', 'forte corrente no mergulho norte']).slice(0, r.int(3, 7))]; } while (!semRuido(perg, avs)); return [perg, avs]; }, quantos: 24,
      tipicos: [
        { codigo: TOK + CONTAR + '\n' + COS + BUSCAR.replace('    melhor ← 0\n    maior ← 0', '    melhor ← 1\n    maior ← 0'), diz: ['Sem nenhuma palavra em comum você devolveu o primeiro aviso, como se fosse resposta. Uma busca honesta diz que não achou: 0.', 'With no word in common you returned the first notice, as if it were an answer. An honest search says it found nothing: 0.'] },
        { codigo: TOK + CONTAR + `\nfunção buscar(pergunta, avisos):\n    melhor ← 0\n    maior ← 0\n    para i de 1 até tamanho(avisos):\n        nota ← soma(contar(avisos[i], palavras(pergunta)))\n        se nota > maior:\n            maior ← nota\n            melhor ← i\n    devolva melhor`, diz: ['Você contou as palavras em comum, e o aviso mais longo leva vantagem. Compare pelo cosseno, que desconta o comprimento.', 'You counted the words in common, and the longest notice has the edge. Compare by cosine, which discounts length.'] },
      ],
      dicas: [['Você já tem as quatro peças: separar, contar, medir o ângulo e guardar o maior.', 'You already have the four pieces: split, count, measure the angle and keep the largest.'], ['Monte o vocabulário com as palavras de todos os avisos, conte a pergunta e cada aviso nele e fique com o maior `cosseno`, começando de `melhor ← 0` e `maior ← 0`.', 'Build the vocabulary from the words of all notices, count the question and each notice on it and keep the highest `cosseno`, starting from `melhor ← 0` and `maior ← 0`.']] },
  ],
  fim: {
    limites: ['Contar palavras não vê sinônimo nem ordem: "corrente sem mergulho" e "mergulho sem corrente" viram o mesmo vetor. E palavras como "de" e "no" pesam tanto quanto "suspenso", problema que se resolve dando menos peso ao que aparece em todo lugar.', 'Counting words misses synonyms and order: "current without dive" and "dive without current" become the same vector. And words like "of" and "in" weigh as much as "suspended", which is solved by giving less weight to what appears everywhere.'],
    trabalho: ['Trocar a contagem por embeddings e manter o resto igual dá a busca semântica. Colocar o trecho encontrado junto da pergunta, antes de um modelo de linguagem responder, é o que se chama RAG.', 'Swapping the counts for embeddings and keeping the rest gives semantic search. Placing the passage found next to the question, before a language model answers, is what is called RAG.'],
    ponte: ['Meerkat.bot constrói buscas e assistentes com embeddings e RAG.', 'Meerkat.bot builds search and assistants with embeddings and RAG.'], curso: ['Meerkat.bot', 'meerkat-bot'],
  },
};
