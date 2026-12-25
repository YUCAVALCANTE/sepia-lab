// Mundo 17 · atenção, temperatura e geração de texto palavra por palavra.
const soft = v => { const m = Math.max(...v), e = v.map(x => Math.exp(x - m)), s = e.reduce((a, b) => a + b, 0); return e.map(x => x / s); };
const DIARIO = 'o polvo viu a lula e a lula viu o polvo e o polvo fugiu';
const SOFT = `função softmax(notas):
    maior ← máximo(notas)
    total ← 0
    para cada v em notas:
        total ← total + exp(v - maior)
    saida ← []
    para cada v em notas:
        acrescente(saida, exp(v - maior) / total)
    devolva saida
`;
const ATENDER = `
função atender(consulta, etiquetas, valores):
    notas ← []
    para cada c em etiquetas:
        nota ← 0
        para i de 1 até tamanho(consulta):
            nota ← nota + consulta[i] * c[i]
        acrescente(notas, nota / raiz(tamanho(consulta)))
    pesos ← softmax(notas)
    saida ← []
    para j de 1 até tamanho(valores[1]):
        total ← 0
        para k de 1 até tamanho(valores):
            total ← total + pesos[k] * valores[k][j]
        acrescente(saida, total)
    devolva saida
`;
const CONT = `função continuar(texto, inicio, quantas):
    palavras ← separe(texto, " ")
    saida ← [inicio]
    atual ← inicio
    para vez de 1 até quantas:
        contagem ← {}
        para i de 1 até tamanho(palavras) - 1:
            se palavras[i] = atual:
                proxima ← palavras[i + 1]
                se proxima em contagem:
                    contagem[proxima] ← contagem[proxima] + 1
                senão:
                    contagem[proxima] ← 1
        melhor ← nada
        para cada p em chaves(contagem):
            se melhor = nada:
                melhor ← p
            senão se contagem[p] > contagem[melhor]:
                melhor ← p
        se melhor = nada:
            devolva saida
        acrescente(saida, melhor)
        atual ← melhor
    devolva saida
`;
const FR = ['a lula subiu e a lula desceu e a lula desceu', 'o polvo viu a lula e a lula viu o polvo e o polvo fugiu', 'a lula subiu e a lula desceu e a lula subiu', 'o polvo dorme o polvo come o polvo dorme', 'a baleia canta e o polvo dorme e a baleia canta'];
export default {
  id: 'av-atencao', n: 14, mundo: 17, prof: 5500, min: 60,
  titulo: ['Atenção e a próxima palavra', 'Attention and the next word'],
  resumo: ['Escreva as três contas por dentro de um modelo de linguagem: softmax, atenção e sorteio da próxima palavra.', 'Write the three calculations inside a language model: softmax, attention and drawing the next word.'],
  dic: { diario: 'logbook', softmax: 'softmax', notas: 'scores', nota: 'score', maior: 'highest', total: 'total', v: 'v', saida: 'result', atender: 'attend', consulta: 'query', etiquetas: 'keys', valores: 'values', c: 'c', i: 'i', j: 'j', k: 'k', pesos: 'weights', sortear: 'sample', palavras: 'words', temperatura: 'temperature', chances: 'chances', acumulado: 'running', continuar: 'continue_text', texto: 'text', inicio: 'start', quantas: 'how_many', atual: 'current', vez: 'turn', contagem: 'counts', proxima: 'next_word', melhor: 'best', p: 'p', x: 'x', 'escreva aqui': 'write here', polvo: 'octopus', lula: 'squid', baleia: 'whale', viu: 'saw', fugiu: 'fled', o: 'the', a: 'one', subiu: 'rose', desceu: 'sank', dorme: 'sleeps', come: 'eats', canta: 'sings', ' ': ' ', ajustadas: 'adjusted', n: 'n', 'pesos com temperatura': 'weights with temperature', t: 't',
    'o polvo viu a lula e a lula viu o polvo e o polvo fugiu': 'the octopus saw one squid and one squid saw the octopus and the octopus fled', 'a lula subiu e a lula desceu e a lula subiu': 'one squid rose and one squid sank and one squid rose', 'a lula subiu e a lula desceu e a lula desceu': 'one squid rose and one squid sank and one squid sank', 'o polvo dorme o polvo come o polvo dorme': 'the octopus sleeps the octopus eats the octopus sleeps', 'a baleia canta e o polvo dorme e a baleia canta': 'one whale sings and the octopus sleeps and one whale sings' },
  dados: { diario: DIARIO },
  vista: [],
  caso: [
    ['A estação ganhou um assistente que completa o diário de bordo. Ele escreveu, com toda a segurança, que o robô visitou a Fossa das Marianas em 1974. Nunca houve robô aqui em 1974.', 'The station got an assistant that completes the logbook. It wrote, with full confidence, that the robot visited the Mariana Trench in 1974. There was never a robot here in 1974.'],
    ['Para saber quando confiar, é preciso ver a máquina aberta. Um modelo de linguagem repete uma tarefa só: dado o texto até aqui, dar uma chance a cada próxima palavra, escolher uma, e recomeçar. Você vai escrever as três contas principais.', 'To know when to trust it, you need to see the machine open. A language model repeats a single task: given the text so far, give a chance to each next word, choose one, and start again. You will write the three main calculations.'],
  ],
  licao: [
    { h: ['De notas a chances', 'From scores to chances'], p: ['A rede dá uma nota a cada opção, de qualquer tamanho, até negativa. O **softmax** transforma as notas em chances: calcula `exp` de cada nota e divide pela soma. O resultado é positivo, soma 1 e mantém a ordem.', 'The network gives each option a score of any size, even negative. **Softmax** turns the scores into chances: it computes `exp` of each score and divides by the sum. The result is positive, adds up to 1 and keeps the order.'] },
    { codigo: SOFT + `
mostre(softmax([2, 1, 0]))
para cada t em [0.5, 1, 3]:
    mostre("pesos com temperatura", t, softmax([2 / t, 1 / t, 0 / t]))`, p: ['Dividir as notas pela **temperatura** antes do softmax muda a coragem do sorteio. Baixa: quase sempre a favorita. Alta: as azaronas ganham vez.', 'Dividing the scores by the **temperature** before softmax changes how daring the draw is. Low: almost always the favourite. High: the outsiders get a turn.'] },
    { h: ['Atenção: a quem ouvir', 'Attention: whom to listen to'], p: ['Em "o polvo viu a lula e fugiu", quem fugiu? Para processar "fugiu", o modelo precisa olhar para trás. A palavra atual faz uma **consulta**, cada palavra anterior mostra uma **etiqueta** (em inglês, key) e guarda um **valor**. Consulta e etiqueta parecidas dão nota alta; o softmax vira as notas em pesos; e a resposta é a média dos valores com esses pesos.', 'In "the octopus saw the squid and fled", who fled? To process "fled", the model must look back. The current word makes a **query**, each earlier word shows a **key** and holds a **value**. A similar query and key give a high score; softmax turns scores into weights; and the answer is the average of the values with those weights.'] },
    { h: ['Por que dividir pela raiz', 'Why divide by the square root'], p: ['A nota é a soma dos produtos, posição a posição. Com vetores compridos essa soma fica enorme, o softmax põe quase tudo em uma palavra só, e o gradiente quase some. Por isso o artigo que criou o Transformer, de 2017, divide as notas por `raiz(d)`, em que d é o comprimento da etiqueta.', 'The score is the sum of the products, position by position. With long vectors that sum becomes huge, softmax puts almost everything on a single word, and the gradient almost vanishes. That is why the 2017 paper that created the Transformer divides the scores by `raiz(d)`, where d is the length of the key.'] },
  ],
  etapas: [
    { id: 'softmax', tipo: 'codigo', titulo: ['Notas viram chances', 'Scores become chances'], funcao: 'softmax', tol: 1e-6,
      texto: ['Escreva `softmax(notas)`. Cuidado: `exp(1000)` não cabe no computador. O truque é subtrair a maior nota de todas antes do `exp`; as chances ficam idênticas, e a maior conta vira `exp(0) = 1`.', 'Write `softmax(notas)`. Careful: `exp(1000)` does not fit in the computer. The trick is to subtract the highest score from all of them before `exp`; the chances stay identical, and the largest calculation becomes `exp(0) = 1`.'],
      inicio: `função softmax(notas):
    maior ← máximo(notas)
    # escreva aqui
    devolva notas

mostre(softmax([2, 1, 0]))
mostre(softmax([1000, 1000]))`,
      solucao: SOFT + `
mostre(softmax([2, 1, 0]))
mostre(softmax([1000, 1000]))`,
      casos: [[['Três notas', 'Three scores'], [[2, 1, 0]]], [['Notas gigantes', 'Giant scores'], [[1000, 1000, 998]]], [['Todas negativas', 'All negative'], [[-900, -901]]]],
      gerar: r => [r.lista(r.int(2, 6), () => r.dec(-6, 6, 1))],
      tipicos: [
        { codigo: `função softmax(notas):\n    total ← 0\n    para cada v em notas:\n        total ← total + exp(v)\n    saida ← []\n    para cada v em notas:\n        acrescente(saida, exp(v) / total)\n    devolva saida`, diz: ['Certo para notas pequenas. Com 1000 o `exp` estoura, e com -900 tudo vira 0. Subtraia a maior nota antes.', 'Right for small scores. With 1000 `exp` overflows, and with -900 everything becomes 0. Subtract the highest score first.'] },
        { codigo: `função softmax(notas):\n    saida ← []\n    para cada v em notas:\n        acrescente(saida, v / soma(notas))\n    devolva saida`, diz: ['Dividir pela soma só serve para números positivos: com notas negativas sai chance menor que 0. Passe cada nota pelo `exp` antes.', 'Dividing by the sum only works for positive numbers: with negative scores a chance below 0 comes out. Pass each score through `exp` first.'] },
        { codigo: `função softmax(notas):\n    saida ← []\n    para cada v em notas:\n        acrescente(saida, exp(v - máximo(notas)))\n    devolva saida`, diz: ['Faltou dividir pela soma: as chances precisam somar 1.', 'You did not divide by the sum: the chances must add up to 1.'] },
      ],
      dicas: [['Dois laços: o primeiro soma os `exp`, o segundo divide cada um pela soma.', 'Two loops: the first adds up the `exp`, the second divides each by the sum.'], ['Use `exp(v - maior)` nos dois laços.', 'Use `exp(v - maior)` in both loops.']] },
    { id: 'atender', tipo: 'codigo', titulo: ['Uma cabeça de atenção', 'One attention head'], funcao: 'atender', tol: 1e-6,
      texto: ['Escreva `atender(consulta, etiquetas, valores)`. Para cada etiqueta, a nota é a soma dos produtos com a consulta, dividida por `raiz(tamanho(consulta))`. O softmax das notas dá os pesos. Devolva a média dos vetores de `valores` com esses pesos, posição a posição.', 'Write `atender(consulta, etiquetas, valores)`. For each key, the score is the sum of products with the query, divided by `raiz(tamanho(consulta))`. The softmax of the scores gives the weights. Return the average of the vectors in `valores` with those weights, position by position.'],
      inicio: SOFT + `
função atender(consulta, etiquetas, valores):
    notas ← []
    # escreva aqui
    devolva valores[1]

mostre(atender([4, 0], [[4, 0], [0, 4], [1, 1]], [[1, 0], [0, 1], [5, 5]]))`,
      solucao: SOFT + ATENDER + `
mostre(atender([4, 0], [[4, 0], [0, 4], [1, 1]], [[1, 0], [0, 1], [5, 5]]))`,
      casos: [[['Uma etiqueta combina muito', 'One key matches strongly'], [[4, 0], [[4, 0], [0, 4], [1, 1]], [[1, 0], [0, 1], [5, 5]]]], [['Consulta zerada: todos pesam igual', 'Zero query: all weigh the same'], [[0, 0], [[1, 2], [3, 4]], [[10], [20]]]], [['Uma palavra só', 'A single word'], [[1, 2, 3], [[1, 1, 1]], [[7, 8]]]]],
      gerar: r => { const d = r.int(2, 4), n = r.int(2, 4), t = r.int(1, 3); return [r.lista(d, () => r.int(-2, 3)), r.lista(n, () => r.lista(d, () => r.int(-2, 3))), r.lista(n, () => r.lista(t, () => r.int(0, 9)))]; },
      tipicos: [
        { codigo: SOFT + ATENDER.replace('nota / raiz(tamanho(consulta))', 'nota'), diz: ['Faltou dividir a nota por `raiz(tamanho(consulta))`. Sem isso, o peso se concentra demais na etiqueta vencedora.', 'You did not divide the score by `sqrt(size(query))`. Without it, the weight concentrates too much on the winning key.'] },
        { codigo: SOFT + ATENDER.replace('raiz(tamanho(consulta))', 'tamanho(consulta)'), diz: ['Você dividiu pelo comprimento inteiro. É pela **raiz** dele.', 'You divided by the full length. It is by its **square root**.'] },
        { codigo: SOFT + ATENDER.replace('pesos ← softmax(notas)', 'pesos ← notas'), diz: ['As notas foram usadas como pesos. Elas não somam 1 e podem ser negativas: passe pelo softmax.', 'The scores were used as weights. They do not add up to 1 and can be negative: pass them through softmax.'] },
      ],
      dicas: [['Três partes: notas, pesos, média. Faça e mostre uma de cada vez.', 'Three parts: scores, weights, average. Do and show one at a time.'], ['A média: para cada posição j, some `pesos[k] * valores[k][j]` para todos os k e acrescente na saída.', 'The average: for each position j, add up `pesos[k] * valores[k][j]` for all k and append to the output.']] },
    { id: 'sortear', tipo: 'codigo', titulo: ['O sorteio da palavra', 'Drawing the word'], funcao: 'sortear', passos: 3e6,
      texto: ['Escreva `sortear(palavras, notas, temperatura)`: divida as notas pela temperatura, passe pelo softmax e sorteie **uma** palavra com essas chances. Com temperatura 0 não há divisão: devolva a palavra de maior nota. A estação vai chamar a sua função muitas vezes e contar.', 'Write `sortear(palavras, notas, temperatura)`: divide the scores by the temperature, pass them through softmax and draw **one** word with those chances. With temperature 0 there is no division: return the word with the highest score. The station will call your function many times and count.'],
      inicio: SOFT + `
função sortear(palavras, notas, temperatura):
    # escreva aqui
    devolva palavras[1]

para i de 1 até 5:
    mostre(sortear(["polvo", "lula", "baleia"], [2, 1, 0], 1))`,
      solucao: SOFT + `
função sortear(palavras, notas, temperatura):
    se temperatura = 0:
        para i de 1 até tamanho(notas):
            se notas[i] = máximo(notas):
                devolva palavras[i]
    ajustadas ← []
    para cada v em notas:
        acrescente(ajustadas, v / temperatura)
    chances ← softmax(ajustadas)
    x ← sorteie()
    acumulado ← 0
    para i de 1 até tamanho(palavras):
        acumulado ← acumulado + chances[i]
        se x < acumulado:
            devolva palavras[i]
    devolva palavras[tamanho(palavras)]

para i de 1 até 5:
    mostre(sortear(["polvo", "lula", "baleia"], [2, 1, 0], 1))`,
      casos: [[['Temperatura 1', 'Temperature 1'], [['polvo', 'lula', 'baleia'], [2, 1, 0], 1]], [['Temperatura 0: sempre a favorita', 'Temperature 0: always the favourite'], [['polvo', 'lula', 'baleia'], [1, 3, 2], 0]], [['Temperatura alta', 'High temperature'], [['polvo', 'lula', 'baleia'], [4, 0, 0], 4]]],
      gerar: r => [r.mistura(['polvo', 'lula', 'baleia']), r.lista(3, () => r.int(0, 4) + r() / 10), r.um([0.5, 1, 2])], quantos: 3, repete: 600,
      confere: (vs, [ps, ns, t]) => {
        if (vs.some(v => !ps.includes(v))) return ['Devolva uma das palavras da lista.', 'Return one of the words in the list.'];
        const ch = t === 0 ? ns.map(n => (n === Math.max(...ns) ? 1 : 0)) : soft(ns.map(n => n / t));
        const fr = ps.map(p => vs.filter(v => v === p).length / vs.length);
        const pior = ch.findIndex((c, i) => Math.abs(fr[i] - c) > 5 * Math.sqrt(c * (1 - c) / vs.length) + 0.01);
        if (pior < 0) return true;
        const pc = x => Math.round(x * 100);
        if (t === 0) return ['Com temperatura 0 a palavra de maior nota precisa sair sempre.', 'With temperature 0 the word with the highest score must always come out.'];
        return [`Em ${vs.length} sorteios, "${ps[pior]}" saiu em ${pc(fr[pior])}% e deveria sair em ${pc(ch[pior])}%. ${t !== 1 ? 'A temperatura entra **antes** do softmax?' : 'Compare um único `sorteie()` com a soma acumulada das chances.'}`, `In ${vs.length} draws, "${ps[pior]}" came out ${pc(fr[pior])}% of the time and should be ${pc(ch[pior])}%. ${t !== 1 ? 'Does the temperature go in **before** softmax?' : 'Compare a single `random()` with the running sum of the chances.'}`];
      },
      tipicos: [
        { codigo: SOFT + `\nfunção sortear(palavras, notas, temperatura):\n    para i de 1 até tamanho(notas):\n        se notas[i] = máximo(notas):\n            devolva palavras[i]`, mesma: vs => Array.isArray(vs) && new Set(vs).size === 1, diz: ['Saiu sempre a mesma palavra. Isso é temperatura 0. Nos outros casos, cada palavra sai de acordo com a sua chance.', 'The same word always came out. That is temperature 0. In the other cases, each word comes out according to its chance.'] },
      ],
      dicas: [['Imagine as chances como faixas coladas de 0 a 1. Um único `sorteie()` cai em uma delas.', 'Picture the chances as strips laid end to end from 0 to 1. A single `sorteie()` lands on one of them.'], ['Guarde `x ← sorteie()` **antes** do laço; some as chances em `acumulado` e devolva a palavra assim que `x < acumulado`.', 'Store `x ← sorteie()` **before** the loop; add the chances into `acumulado` and return the word as soon as `x < acumulado`.']] },
    { id: 'verdade', tipo: 'escolha', titulo: ['Temperatura zero resolve?', 'Does temperature zero fix it?'],
      texto: ['Para acabar com o "robô de 1974", alguém propõe temperatura 0: "sem sorteio, ele para de inventar". O que você responde?', 'To get rid of the "1974 robot", someone proposes temperature 0: "with no draw, it stops making things up". What do you answer?'],
      opcoes: [
        [['Funciona: o que faz o modelo inventar é o sorteio, e a palavra mais provável é sempre a verdadeira.', 'It works: the draw is what makes the model invent, and the most likely word is always the true one.'], ['Provável é o que combina com os textos do treino. Se neles visitas costumam ter data, a data mais provável aparece, exista ou não.', 'Likely means what fits the training texts. If visits there usually come with a date, the likeliest date appears, whether it is real or not.']],
        [['Não resolve: ele passa a errar sempre igual. O remédio é dar a fonte na pergunta e conferir a resposta.', 'It does not fix it: it will now make the same mistake every time. The remedy is to supply the source in the question and check the answer.'], ['Isso. Temperatura controla variação, e não verdade. Dê o diário real ao modelo e peça que aponte a linha.', 'Right. Temperature controls variation, not truth. Give the model the real logbook and ask it to point to the line.'], true],
        [['Melhor subir a temperatura: com mais variedade nas respostas, a informação certa acaba aparecendo sozinha.', 'Better to raise the temperature: with more variety in the answers, the right information ends up appearing by itself.'], ['Mais variedade traz mais erros diferentes, e ninguém avisa qual das respostas era a certa.', 'More variety brings more different mistakes, and nobody tells you which answer was the right one.']],
      ],
      dicas: [['O modelo tem onde consultar se houve robô em 1974?', 'Does the model have anywhere to check whether there was a robot in 1974?'], ['Ele só tem as chances das palavras. Mudar o sorteio não coloca informação nova lá dentro.', 'It only has word chances. Changing the draw does not put new information in there.']] },
    { id: 'continuar', tipo: 'codigo', final: true, titulo: ['Um modelo de linguagem de bolso', 'A pocket language model'], funcao: 'continuar',
      texto: ['O modelo de linguagem mais simples conta que palavra costuma vir **depois** de cada uma. Escreva `continuar(texto, inicio, quantas)`: comece com a lista `[inicio]` e acrescente até `quantas` palavras, sempre a que mais vezes segue a atual no texto (empate: a que apareceu primeiro como seguinte). Se a palavra atual nunca é seguida por nada, pare. Devolva a lista.', 'The simplest language model counts which word usually comes **after** each one. Write `continuar(texto, inicio, quantas)`: start with the list `[inicio]` and append up to `quantas` words, always the one that most often follows the current one in the text (tie: the one that appeared first as a follower). If the current word is never followed by anything, stop. Return the list.'],
      inicio: `função continuar(texto, inicio, quantas):
    palavras ← separe(texto, " ")
    # escreva aqui
    devolva [inicio]

mostre(diario)
mostre(continuar(diario, "lula", 6))`,
      solucao: CONT + `
mostre(diario)
mostre(continuar(diario, "lula", 6))`,
      casos: [[['O diário, a partir de "lula"', 'The logbook, starting from "squid"'], [FR[1], 'lula', 6]], [['A primeira seguinte não é a mais comum', 'The first follower is not the most common'], [FR[0], 'lula', 3]], [['Palavra que termina o texto', 'Word that ends the text'], [FR[1], 'fugiu', 4]], [['Palavra que não existe no texto', 'Word that is not in the text'], [FR[1], 'baleia', 4]]],
      gerar: r => { const f = r.um(FR); return [f, r.um(f.split(' ')), r.int(1, 7)]; }, quantos: 20,
      tipicos: [
        { codigo: `função continuar(texto, inicio, quantas):\n    palavras ← separe(texto, " ")\n    saida ← [inicio]\n    atual ← inicio\n    para vez de 1 até quantas:\n        proxima ← nada\n        para i de 1 até tamanho(palavras) - 1:\n            se palavras[i] = atual E proxima = nada:\n                proxima ← palavras[i + 1]\n        se proxima = nada:\n            devolva saida\n        acrescente(saida, proxima)\n        atual ← proxima\n    devolva saida`, diz: ['Você ficou com a **primeira** seguinte que apareceu. Conte todas e fique com a mais frequente.', 'You kept the **first** follower that appeared. Count them all and keep the most frequent.'] },
        { codigo: CONT.replace('        atual ← melhor\n', ''), diz: ['A palavra atual nunca muda, então a mesma continuação se repete. Depois de acrescentar, a nova palavra vira a atual.', 'The current word never changes, so the same continuation repeats. After appending, the new word becomes the current one.'] },
      ],
      dicas: [['Uma volta do laço de fora escreve uma palavra: conte quem segue `atual`, escolha a mais frequente, avance.', 'One turn of the outer loop writes one word: count what follows `atual`, choose the most frequent, move on.'], ['Conte num mapa: para i até `tamanho(palavras) - 1`, se `palavras[i] = atual`, some 1 em `contagem[palavras[i + 1]]`. Mapa vazio: devolva a saída.', 'Count in a map: for i up to `tamanho(palavras) - 1`, if `palavras[i] = atual`, add 1 to `contagem[palavras[i + 1]]`. Empty map: return the output.']] },
  ],
  fim: {
    limites: ['O seu modelo olha uma palavra para trás e logo entra em círculos. Um modelo grande usa muitas camadas de atenção sobre milhares de palavras. A tarefa é a mesma, prever a próxima, e a falta de garantia de verdade também.', 'Your model looks one word back and soon goes in circles. A large model uses many layers of attention over thousands of words. The task is the same, predicting the next one, and so is the lack of any guarantee of truth.'],
    trabalho: ['Quem usa modelos de linguagem mexe em temperatura, no que entra no contexto e na conferência das respostas. Agora você sabe o que cada um desses botões faz por dentro.', 'People who use language models adjust temperature, what goes into the context and how answers are checked. Now you know what each of those knobs does inside.'],
    ponte: ['Meerkat.bot constrói aplicações com modelos de linguagem; Axolotl.dl mostra a rede por dentro.', 'Meerkat.bot builds applications with language models; Axolotl.dl shows the network inside.'], curso: ['Meerkat.bot', 'meerkat-bot'],
  },
};
