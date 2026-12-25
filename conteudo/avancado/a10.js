// Mundo 15 · k-médias e direção principal: grupos e resumo sem rótulo nenhum.
const d2 = (p, q) => p.reduce((s, v, i) => s + (v - q[i]) ** 2, 0);
const PTS = [[4, 210], [5, 190], [6, 230], [4, 180], [18, 220], [20, 200], [19, 240], [21, 190], [11, 620], [12, 650], [10, 600], [12, 580]];
const PAD = [[1, 2], [2, 1], [1.5, 1.5], [2, 2], [8, 9], [9, 8], [8.5, 8], [9, 9]];
const nuvem = (r, n, k) => { const cs = r.mistura([[2, 2], [12, 3], [3, 13], [13, 14]]).slice(0, k); return r.lista(n, i => { const c = cs[i % k]; return [Number(r.normal(c[0], 1).toFixed(1)), Number(r.normal(c[1], 1).toFixed(1))]; }); };
const vari = (pts, d) => { const n = pts.length, m = [0, 1].map(i => pts.reduce((s, p) => s + p[i], 0) / n), t = Math.hypot(...d); return pts.reduce((s, p) => s + (((p[0] - m[0]) * d[0] + (p[1] - m[1]) * d[1]) / t) ** 2, 0) / n; };
const maxV = pts => { const n = pts.length, m = [0, 1].map(i => pts.reduce((s, p) => s + p[i], 0) / n); let a = 0, b = 0, c = 0; pts.forEach(p => { a += (p[0] - m[0]) ** 2; b += (p[1] - m[1]) ** 2; c += (p[0] - m[0]) * (p[1] - m[1]); }); a /= n; b /= n; c /= n; return (a + b) / 2 + Math.sqrt(((a - b) / 2) ** 2 + c * c); };
const DIST = `função distancia(p, q):
    total ← 0
    para i de 1 até tamanho(p):
        total ← total + (p[i] - q[i]) ^ 2
    devolva raiz(total)
`;
const PERTO = `
função mais_perto(ponto, centros):
    melhor ← 1
    para i de 2 até tamanho(centros):
        se distancia(ponto, centros[i]) < distancia(ponto, centros[melhor]):
            melhor ← i
    devolva melhor
`;
const NOVOS = `
função novos_centros(pontos, donos, centros):
    novos ← []
    para k de 1 até tamanho(centros):
        soma_x ← 0
        soma_y ← 0
        quantos ← 0
        para i de 1 até tamanho(pontos):
            se donos[i] = k:
                soma_x ← soma_x + pontos[i][1]
                soma_y ← soma_y + pontos[i][2]
                quantos ← quantos + 1
        se quantos = 0:
            acrescente(novos, centros[k])
        senão:
            acrescente(novos, [soma_x / quantos, soma_y / quantos])
    devolva novos
`;
const desenhaGrupos = (v, [pts, cs]) => ({ tipo: 'pontos', series: [...cs.map((_, k) => ({ nome: [`grupo ${k + 1}`, `group ${k + 1}`], pontos: pts.filter((_, i) => Array.isArray(v) && v[i] === k + 1) })), { nome: ['centros de partida', 'starting centres'], pontos: cs, marca: 'x' }] });
export default {
  id: 'av-grupos', n: 10, mundo: 15, prof: 4300, min: 60,
  titulo: ['Rebanhos no escuro', 'Herds in the dark'],
  resumo: ['Escreva o k-médias do zero e descubra em que direção uma nuvem de dados mais varia.', 'Write k-means from scratch and find the direction in which a cloud of data varies most.'],
  dic: { passadas: 'tracks', distancia: 'distance', p: 'p', q: 'q', total: 'total', padronizar: 'standardise', pontos: 'points', ponto: 'point', centros: 'centres', mais_perto: 'nearest', melhor: 'best', donos: 'owners', novos_centros: 'new_centres', novos: 'fresh', soma_x: 'sum_x', soma_y: 'sum_y', quantos: 'how_many', agrupar: 'cluster', antes: 'before', media: 'mean', desvio: 'deviation', coluna: 'column', saida: 'result', valores: 'values', variacao: 'variation', direcao: 'direction', melhor_direcao: 'best_direction', 'escreva aqui': 'write here', norma: 'length', angulo: 'angle', achado: 'found', maior: 'largest', dx: 'dx', dy: 'dy', v: 'v', sombra: 'shadow', partida: 'start', k: 'k', i: 'i', linha: 'row', quadrados: 'squares', 'sem padronizar': 'not standardised', 'padronizado': 'standardised', mx: 'mx', my: 'my', nx: 'nx', ny: 'ny' },
  dados: { passadas: PTS, partida: [[1, 1], [9, 9]] },
  vista: [{ nome: 'passadas', legenda: ['Rastros na lama: [tamanho em cm, distância entre passos em mm]. Dados simulados.', 'Tracks in the mud: [size in cm, distance between steps in mm]. Simulated data.'] }],
  caso: [
    ['Os porcos-do-mar cruzam a planície e deixam rastros. O robô mediu milhares deles, e ninguém sabe quantos rebanhos são, nem quem é de qual. Não há resposta certa anotada em lugar nenhum: só medidas.', 'Sea pigs cross the plain and leave tracks. The robot has measured thousands, and nobody knows how many herds there are, or which belongs to which. There is no right answer written down anywhere: only measurements.'],
    ['Você vai ensinar o computador a juntar o que é parecido. Antes disso, uma armadilha: a segunda medida está em milímetros, e números grandes gritam mais alto.', 'You will teach the computer to put together what is alike. Before that, a trap: the second measurement is in millimetres, and large numbers shout louder.'],
  ],
  licao: [
    { h: ['Parecido é estar perto', 'Alike means close'], p: ['Cada rastro é um ponto. A distância entre dois pontos soma as diferenças ao quadrado de cada medida. Se uma vai de 4 a 21 e a outra de 180 a 650, a segunda decide tudo sozinha.', 'Each track is a point. The distance between two points adds the squared differences of each measurement. If one goes from 4 to 21 and the other from 180 to 650, the second decides everything alone.'] },
    { codigo: DIST + `
mostre("sem padronizar", distancia([4, 210], [20, 200]), distancia([4, 210], [6, 230]))
mostre("padronizado", distancia([-1.3, -0.7], [1.3, -0.7]), distancia([-1.3, -0.7], [-1.0, -0.6]))`, p: ['Sem padronizar, um rastro de 4 cm parece mais perto de um de 20 cm (18,9) que de um de 6 cm (20,1). Depois de **padronizar** cada coluna (tirar a média, dividir pelo desvio-padrão), o engano some.', 'Without standardising, a 4 cm track looks closer to a 20 cm one (18.9) than to a 6 cm one (20.1). After **standardising** each column (subtract the mean, divide by the standard deviation), the mistake disappears.'] },
    { h: ['Dois passos que se repetem', 'Two steps that repeat'], p: ['O **k-médias** começa com k centros em qualquer lugar e repete: (1) cada ponto vai para o centro mais perto; (2) cada centro anda para a média dos seus pontos. Quando nada mais muda, terminou. A soma das distâncias ao quadrado cai ou fica igual a cada passo, e só existe um número limitado de jeitos de dividir os pontos: por isso ele sempre para.', '**K-means** starts with k centres anywhere and repeats: (1) each point goes to the nearest centre; (2) each centre moves to the mean of its points. When nothing changes any more, it is done. The sum of squared distances falls or stays the same at each step, and there is only a limited number of ways to divide the points: that is why it always stops.'] },
    { h: ['Resumir duas medidas em uma', 'Summarise two measurements in one'], p: ['Se tamanho e passo crescem juntos, um número só quase resume os dois. Ache a **direção** em que a nuvem mais se espalha e anote a sombra de cada ponto nela: `(x - média de x) * dx + (y - média de y) * dy`, com a direção `[dx, dy]` de comprimento 1. É a ideia da análise de componentes principais.', 'If size and step grow together, a single number almost sums up both. Find the **direction** in which the cloud spreads most and record each point’s shadow on it: `(x - mean of x) * dx + (y - mean of y) * dy`, with a direction `[dx, dy]` of length 1. That is the idea of principal component analysis.'] },
  ],
  etapas: [
    { id: 'padronizar', tipo: 'codigo', titulo: ['Ninguém grita mais alto', 'Nobody shouts louder'], funcao: 'padronizar',
      texto: ['Escreva `padronizar(valores)`: devolva a lista em que cada valor virou `(valor - média) / desvio-padrão`. Use o desvio que divide por n: aqui ele serve só de régua comum, e não para estimar nada além destes pontos. Se todos os valores são iguais, o desvio é 0: devolva uma lista de zeros.', 'Write `padronizar(valores)`: return the list in which each value became `(value - mean) / standard deviation`. Use the deviation that divides by n: here it is only a shared ruler, not an estimate of anything beyond these points. If all values are equal, the deviation is 0: return a list of zeros.'],
      inicio: `função padronizar(valores):
    media ← soma(valores) / tamanho(valores)
    saida ← []
    # escreva aqui
    devolva saida

mostre(padronizar([4, 5, 6, 18, 20]))`,
      solucao: `função padronizar(valores):
    media ← soma(valores) / tamanho(valores)
    quadrados ← 0
    para cada v em valores:
        quadrados ← quadrados + (v - media) ^ 2
    desvio ← raiz(quadrados / tamanho(valores))
    saida ← []
    para cada v em valores:
        se desvio = 0:
            acrescente(saida, 0)
        senão:
            acrescente(saida, (v - media) / desvio)
    devolva saida

mostre(padronizar([4, 5, 6, 18, 20]))`,
      casos: [[['Cinco tamanhos', 'Five sizes'], [[4, 5, 6, 18, 20]]], [['Tudo igual', 'All equal'], [[7, 7, 7]]], [['Milímetros', 'Millimetres'], [[210, 190, 620, 650]]]],
      gerar: r => [r.lista(r.int(3, 9), () => r.int(1, 500))],
      tipicos: [
        { codigo: `função padronizar(valores):\n    saida ← []\n    para cada v em valores:\n        se máximo(valores) = mínimo(valores):\n            acrescente(saida, 0)\n        senão:\n            acrescente(saida, (v - mínimo(valores)) / (máximo(valores) - mínimo(valores)))\n    devolva saida`, diz: ['Isto leva tudo para entre 0 e 1. Também é uma escala possível, mas um único valor extremo espreme os outros. Aqui, use a média e o desvio.', 'This takes everything to between 0 and 1. It is a possible scale too, but a single extreme value squeezes the others. Here, use the mean and the deviation.'] },
        { troca: [['quadrados / tamanho(valores)', 'quadrados / (tamanho(valores) - 1)']], diz: ['Você dividiu por `n - 1`, que é o certo para estimar a partir de uma amostra. Aqui o combinado é `n`. Para agrupar, os dois dão no mesmo: tudo encolhe pelo mesmo fator.', 'You divided by `n - 1`, which is right when estimating from a sample. Here the agreement is `n`. For grouping, both work the same: everything shrinks by the same factor.'] },
        { troca: [['raiz(quadrados / tamanho(valores))', 'quadrados / tamanho(valores)']], diz: ['Você dividiu pela variância. O desvio-padrão é a **raiz** dela.', 'You divided by the variance. The standard deviation is its **square root**.'] },
        { troca: [['        se desvio = 0:\n            acrescente(saida, 0)\n        senão:\n            acrescente(saida, (v - media) / desvio)', '        acrescente(saida, (v - media) / desvio)']], diz: ['Quando todos os valores são iguais, o desvio é 0 e a divisão falha. Trate esse caso: devolva zeros.', 'When all values are equal, the deviation is 0 and the division fails. Handle that case: return zeros.'] },
      ],
      dicas: [['O desvio-padrão precisa de um laço só para ele, antes do laço que monta a saída.', 'The standard deviation needs a loop of its own, before the loop that builds the output.'], ['Some `(v - media) ^ 2`, divida por `tamanho(valores)` e tire a `raiz`. Depois, para cada v, guarde `(v - media) / desvio`, ou 0.', 'Add up `(v - media) ^ 2`, divide by `tamanho(valores)` and take the `raiz`. Then, for each v, store `(v - media) / desvio`, or 0.']] },
    { id: 'perto', tipo: 'codigo', titulo: ['O centro mais perto', 'The nearest centre'], funcao: 'mais_perto',
      texto: ['Escreva `mais_perto(ponto, centros)`: a **posição** (1, 2, 3…) do centro com a menor distância até o ponto. No empate, a menor posição.', 'Write `mais_perto(ponto, centros)`: the **position** (1, 2, 3…) of the centre with the smallest distance to the point. On a tie, the smaller position.'],
      inicio: DIST + `
função mais_perto(ponto, centros):
    # escreva aqui
    devolva 1

mostre(mais_perto([2, 1], [[8, 8], [1, 1]]))`,
      solucao: DIST + PERTO + `
mostre(mais_perto([2, 1], [[8, 8], [1, 1]]))`,
      casos: [[['Segundo mais perto', 'Second is nearest'], [[2, 1], [[8, 8], [1, 1]]]], [['Empate', 'Tie'], [[5, 5], [[4, 5], [6, 5]]]], [['Um centro só', 'A single centre'], [[3, 3], [[9, 9]]]]],
      gerar: r => [[r.int(0, 10), r.int(0, 10)], r.lista(r.int(2, 5), () => [r.int(0, 10), r.int(0, 10)])],
      tipicos: [
        { codigo: DIST + PERTO.replace('    devolva melhor', '    devolva centros[melhor]'), diz: ['Você devolveu o centro. O pedido é a **posição** dele na lista: é ela que diz a qual grupo o ponto pertence.', 'You returned the centre. The request is its **position** in the list: that is what says which group the point belongs to.'] },
        { codigo: DIST + PERTO.replace(') < distancia', ') <= distancia'), diz: ['No empate você ficou com o último. Use `<` para manter o primeiro.', 'On a tie you kept the last one. Use `<` to keep the first.'] },
        { codigo: DIST + PERTO.replace(') < distancia', ') > distancia'), diz: ['Este é o centro mais **longe**. Vire o sinal da comparação.', 'This is the **farthest** centre. Flip the comparison sign.'] },
      ],
      dicas: [['É a busca do menor valor, guardando a posição no lugar do valor.', 'It is the search for the smallest value, storing the position instead of the value.'], ['Comece com `melhor ← 1` e, para i de 2 em diante, troque se `distancia(ponto, centros[i]) < distancia(ponto, centros[melhor])`.', 'Start with `melhor ← 1` and, for i from 2 on, switch if `distancia(ponto, centros[i]) < distancia(ponto, centros[melhor])`.']] },
    { id: 'agrupar', tipo: 'codigo', titulo: ['O k-médias completo', 'The complete k-means'], funcao: 'agrupar', passos: 5e6,
      dados: { pontos: PAD }, vista: [{ nome: 'pontos', legenda: ['Rastros já numa escala justa', 'Tracks already on a fair scale'] }],
      texto: ['Escreva `agrupar(pontos, centros)`: repita os dois passos (cada ponto ao centro mais perto; cada centro à média dos seus) até os donos pararem de mudar. Devolva a lista de **donos**: a posição do centro de cada ponto. `novos_centros` já vem pronta e deixa parado o centro que ficou sem pontos.', 'Write `agrupar(pontos, centros)`: repeat the two steps (each point to the nearest centre; each centre to the mean of its own) until the owners stop changing. Return the list of **owners**: the position of each point’s centre. `novos_centros` is already written and leaves a centre with no points where it is.'],
      inicio: DIST + PERTO + NOVOS + `
função agrupar(pontos, centros):
    donos ← []
    para cada ponto em pontos:
        acrescente(donos, mais_perto(ponto, centros))
    # escreva aqui
    devolva donos

mostre(agrupar(pontos, partida))`,
      solucao: DIST + PERTO + NOVOS + `
função agrupar(pontos, centros):
    antes ← nada
    donos ← []
    enquanto donos ≠ antes:
        antes ← donos
        donos ← []
        para cada ponto em pontos:
            acrescente(donos, mais_perto(ponto, centros))
        centros ← novos_centros(pontos, donos, centros)
    devolva donos

mostre(agrupar(pontos, partida))`,
      outras: [DIST + PERTO + NOVOS + `
função agrupar(pontos, centros):
    donos ← []
    para i de 1 até 60:
        donos ← []
        para cada ponto em pontos:
            acrescente(donos, mais_perto(ponto, centros))
        centros ← novos_centros(pontos, donos, centros)
    devolva donos`],
      casos: [[['Dois rebanhos', 'Two herds'], [PAD, [[1, 1], [9, 9]]]], [['Partida ruim: os dois centros no mesmo rebanho', 'Bad start: both centres in the same herd'], [PAD, [[1, 2], [2, 2]]]], [['Partida que demora a assentar', 'A start that takes a while to settle'], [[[8, 5], [7, 2], [1, 0], [5, 0], [8, 2], [10, 2], [7, 3], [6, 3]], [[8, 5], [7, 2]]]], [['Um centro fica sem ninguém', 'One centre ends up with nobody'], [PAD, [[5, 5], [100, 100]]]]],
      gerar: r => { const k = r.int(2, 3), p = nuvem(r, r.int(9, 18), k); return [p, r.mistura(p).slice(0, k)]; }, quantos: 8,
      desenho: desenhaGrupos,
      tipicos: [
        { codigo: DIST + PERTO + `\nfunção agrupar(pontos, centros):\n    donos ← []\n    para cada ponto em pontos:\n        acrescente(donos, mais_perto(ponto, centros))\n    devolva donos`, diz: ['Os centros nunca andaram: isto é só o primeiro passo. Com uma partida ruim o grupo sai errado. Mova os centros e repita.', 'The centres never moved: this is only the first step. With a bad start the groups come out wrong. Move the centres and repeat.'] },
        { codigo: DIST + PERTO + NOVOS + `\nfunção agrupar(pontos, centros):\n    donos ← []\n    para i de 1 até 2:\n        donos ← []\n        para cada ponto em pontos:\n            acrescente(donos, mais_perto(ponto, centros))\n        centros ← novos_centros(pontos, donos, centros)\n    devolva donos`, diz: ['Uma repetição só não basta quando a partida é ruim. Repita até a lista de donos sair igual à da volta anterior.', 'A single repetition is not enough when the start is bad. Repeat until the list of owners comes out equal to the previous one.'] },
      ],
      dicas: [['Como saber que terminou? Guarde os donos da volta anterior e compare: `donos ≠ antes` funciona com listas.', 'How do you know it is done? Store the owners from the previous turn and compare: `donos ≠ antes` works with lists.'], ['`enquanto donos ≠ antes:` guarde `antes ← donos`, refaça `donos` do zero e depois `centros ← novos_centros(pontos, donos, centros)`.', '`enquanto donos ≠ antes:` store `antes ← donos`, rebuild `donos` from scratch and then `centros ← novos_centros(pontos, donos, centros)`.']] },
    { id: 'quantos', tipo: 'escolha', titulo: ['Quantos rebanhos?', 'How many herds?'],
      texto: ['A soma das distâncias ao quadrado até o centro deu: k=1: 940; k=2: 410; k=3: 95; k=4: 88; k=5: 80; k=12: 0. Que k você leva para a bióloga, e com que frase?', 'The sum of squared distances to the centre was: k=1: 940; k=2: 410; k=3: 95; k=4: 88; k=5: 80; k=12: 0. Which k do you take to the biologist, and with what sentence?'],
      opcoes: [
        [['k=12, "a soma das distâncias chegou a zero, então esta é a divisão perfeita dos nossos dados".', 'k=12, "the sum of distances reached zero, so this is the perfect division of our data".'], ['São 12 rastros: com k=12 cada um virou o próprio grupo. A soma sempre cai quando k cresce, e zero aqui não quer dizer nada.', 'There are 12 tracks: with k=12 each became its own group. The sum always falls as k grows, and zero here means nothing.']],
        [['k=3, "a queda é grande até 3 e quase para depois; vale conferir se os três fazem sentido no campo".', 'k=3, "the drop is large up to 3 and almost stops after; check whether the three make sense in the field".'], ['Isso: a dobra da curva é uma pista, e não uma prova. Quem confirma rebanho é a biologia.', 'Right: the bend in the curve is a clue, not proof. Biology is what confirms a herd.'], true],
        [['k=3, "o algoritmo provou que existem exatamente três rebanhos diferentes vivendo aqui na planície".', 'k=3, "the algorithm proved that exactly three different herds live here on the plain".'], ['O número é bom, a frase não. O k-médias divide em 3 até uma nuvem sem grupo nenhum. Ele sugere, sem provar.', 'The number is good, the sentence is not. K-means will split even a cloud with no groups into 3. It suggests, without proving.']],
      ],
      dicas: [['Entre quais valores de k a soma despenca? A partir de onde ela só escorrega?', 'Between which values of k does the sum plunge? From where on does it only slide?'], ['De 410 para 95 é um tombo; de 95 para 88, um degrau. Agora escolha a frase que não promete demais.', 'From 410 to 95 is a plunge; from 95 to 88, a small step. Now choose the sentence that does not promise too much.']] },
    { id: 'sombra', tipo: 'codigo', titulo: ['A sombra numa direção', 'The shadow on a direction'], funcao: 'variacao',
      texto: ['Escreva `variacao(pontos, direcao)`: a variância das sombras dos pontos na direção. A direção `[dx, dy]` pode vir com **qualquer comprimento**: divida antes pelo comprimento dela, `raiz(dx ^ 2 + dy ^ 2)`. Direção `[0, 0]` não existe e não será testada.', 'Write `variacao(pontos, direcao)`: the variance of the points’ shadows along the direction. The direction `[dx, dy]` may come with **any length**: first divide by its length, `raiz(dx ^ 2 + dy ^ 2)`. The direction `[0, 0]` does not exist and will not be tested.'],
      inicio: `função variacao(pontos, direcao):
    norma ← raiz(direcao[1] ^ 2 + direcao[2] ^ 2)
    # escreva aqui
    devolva 0

mostre(variacao([[1, 1], [2, 2], [3, 3]], [1, 1]))
mostre(variacao([[1, 1], [2, 2], [3, 3]], [1, -1]))`,
      solucao: `função variacao(pontos, direcao):
    norma ← raiz(direcao[1] ^ 2 + direcao[2] ^ 2)
    dx ← direcao[1] / norma
    dy ← direcao[2] / norma
    valores ← []
    para cada p em pontos:
        acrescente(valores, p[1] * dx + p[2] * dy)
    media ← soma(valores) / tamanho(valores)
    total ← 0
    para cada v em valores:
        total ← total + (v - media) ^ 2
    devolva total / tamanho(valores)

mostre(variacao([[1, 1], [2, 2], [3, 3]], [1, 1]))
mostre(variacao([[1, 1], [2, 2], [3, 3]], [1, -1]))`,
      casos: [[['Na diagonal da nuvem', 'Along the cloud’s diagonal'], [[[1, 1], [2, 2], [3, 3]], [1, 1]]], [['Atravessada: nenhuma variação', 'Across it: no variation'], [[[1, 1], [2, 2], [3, 3]], [1, -1]]], [['Direção comprida', 'Long direction'], [[[1, 0], [5, 0]], [10, 0]]]],
      gerar: r => [r.lista(r.int(3, 9), () => [r.int(0, 20), r.int(0, 20)]), r.um([[1, 0], [3, 4], [-2, 5], [1, 1], [7, -1]])],
      tipicos: [
        { troca: [['dx ← direcao[1] / norma', 'dx ← direcao[1]'], ['dy ← direcao[2] / norma', 'dy ← direcao[2]']], diz: ['Uma direção mais comprida deu mais variação. O que importa é para onde ela aponta: divida `dx` e `dy` pela norma.', 'A longer direction gave more variation. What matters is where it points: divide `dx` and `dy` by the length.'] },
        { codigo: `função variacao(pontos, direcao):\n    norma ← raiz(direcao[1] ^ 2 + direcao[2] ^ 2)\n    total ← 0\n    para cada p em pontos:\n        total ← total + ((p[1] * direcao[1] + p[2] * direcao[2]) / norma) ^ 2\n    devolva total / tamanho(pontos)`, diz: ['Faltou tirar a média das sombras. Sem isso, você mede a distância até a origem, e não o espalhamento.', 'You did not subtract the mean of the shadows. Without that, you measure the distance to the origin, not the spread.'] },
      ],
      dicas: [['Primeiro uma lista com a sombra de cada ponto. Depois, a variância dessa lista.', 'First a list with each point’s shadow. Then, the variance of that list.'], ['A sombra é `p[1] * dx + p[2] * dy`, com dx e dy já divididos pela norma.', 'The shadow is `p[1] * dx + p[2] * dy`, with dx and dy already divided by the length.']] },
    { id: 'direcao', tipo: 'codigo', final: true, titulo: ['A melhor direção', 'The best direction'], funcao: 'melhor_direcao', passos: 6e6,
      dados: { pontos: [[1, 1.2], [2, 1.8], [3, 3.3], [4, 3.9], [5, 5.2], [6, 5.7]] }, vista: [{ nome: 'pontos', legenda: ['Tamanho e passo de seis rastros, os dois em centímetros', 'Size and step of six tracks, both in centimetres'] }],
      texto: ['Escreva `melhor_direcao(pontos)`: a direção `[dx, dy]` em que a variação das sombras é a maior possível. Qualquer comprimento e qualquer sentido servem. Vale testar muitos ângulos, andar aos poucos ou usar uma fórmula. A estação mede quanto da variação máxima a sua direção alcança: precisa de 99,9%.', 'Write `melhor_direcao(pontos)`: the direction `[dx, dy]` in which the variation of the shadows is as large as possible. Any length and either sense will do. You may try many angles, move little by little or use a formula. The station measures how much of the maximum variation your direction reaches: it needs 99.9%.'],
      inicio: `função melhor_direcao(pontos):
    # escreva aqui
    devolva [1, 0]

mostre(melhor_direcao(pontos))`,
      solucao: `função variacao(pontos, direcao):
    norma ← raiz(direcao[1] ^ 2 + direcao[2] ^ 2)
    valores ← []
    para cada p em pontos:
        acrescente(valores, (p[1] * direcao[1] + p[2] * direcao[2]) / norma)
    media ← soma(valores) / tamanho(valores)
    total ← 0
    para cada v em valores:
        total ← total + (v - media) ^ 2
    devolva total / tamanho(valores)

função melhor_direcao(pontos):
    melhor ← [1, 0]
    maior ← variacao(pontos, melhor)
    para i de -100 até 100:
        para cada direcao em [[100, i], [i, 100]]:
            achado ← variacao(pontos, direcao)
            se achado > maior:
                maior ← achado
                melhor ← direcao
    devolva melhor

mostre(melhor_direcao(pontos))`,
      outras: [`função melhor_direcao(pontos):
    mx ← 0
    my ← 0
    para cada p em pontos:
        mx ← mx + p[1] / tamanho(pontos)
        my ← my + p[2] / tamanho(pontos)
    dx ← 1
    dy ← 0.37
    para i de 1 até 200:
        nx ← 0
        ny ← 0
        para cada p em pontos:
            sombra ← (p[1] - mx) * dx + (p[2] - my) * dy
            nx ← nx + sombra * (p[1] - mx)
            ny ← ny + sombra * (p[2] - my)
        norma ← raiz(nx ^ 2 + ny ^ 2)
        dx ← nx / norma
        dy ← ny / norma
    devolva [dx, dy]`],
      casos: [[['Tamanho e passo', 'Size and step'], [[[1, 1.2], [2, 1.8], [3, 3.3], [4, 3.9], [5, 5.2], [6, 5.7]]]], [['Quando um cresce, o outro cai', 'When one grows, the other falls'], [[[1, 9], [2, 7.5], [3, 6.2], [4, 3.8], [5, 2.1]]]], [['Quase tudo na vertical', 'Almost all vertical'], [[[3, 0], [3.1, 10], [2.9, 20], [3, 30]]]]],
      gerar: r => { const a = r() * Math.PI, c = Math.cos(a), s = Math.sin(a); return [r.lista(r.int(6, 14), () => { const g = r.normal(0, 5), p = r.normal(0, 1); return [Number((10 + g * c - p * s).toFixed(2)), Number((10 + g * s + p * c).toFixed(2))]; })]; }, quantos: 8,
      confere: (v, [pts]) => {
        if (!Array.isArray(v) || v.length !== 2 || v.some(x => typeof x !== 'number' || !isFinite(x)) || !Math.hypot(...v)) return ['Devolva uma direção: uma lista com dois números, que não sejam os dois zero.', 'Return a direction: a list with two numbers, not both zero.'];
        const f = vari(pts, v) / maxV(pts); if (f >= 0.999) return true;
        const cruz = vari(pts, [-v[1], v[0]]) / maxV(pts);
        if (cruz >= 0.999) return ['Esta é a direção em que a nuvem **menos** varia, bem atravessada na certa. Procure a maior variação.', 'This is the direction in which the cloud varies **least**, right across the correct one. Look for the largest variation.'];
        return [`A sua direção alcança ${(f * 100).toFixed(1)}% da variação máxima. ${f > 0.95 ? 'Perto: teste ângulos mais finos.' : 'Ela testou inclinações para cima, para baixo e perto da vertical?'}`, `Your direction reaches ${(f * 100).toFixed(1)}% of the maximum variation. ${f > 0.95 ? 'Close: try finer angles.' : 'Did it try slopes upwards, downwards and near the vertical?'}`];
      },
      desenho: (v, [pts]) => { const n = pts.length, m = [0, 1].map(i => pts.reduce((s, p) => s + p[i], 0) / n), t = Array.isArray(v) ? Math.hypot(...v) || 1 : 1, a = Math.sqrt(maxV(pts)) * 1.8; return { tipo: 'pontos', series: [{ nome: ['pontos', 'points'], pontos: pts }], reta: Array.isArray(v) ? [[m[0] - v[0] / t * a, m[1] - v[1] / t * a], [m[0] + v[0] / t * a, m[1] + v[1] / t * a]] : null }; },
      tipicos: [
        { codigo: `função melhor_direcao(pontos):\n    devolva [1, 1]`, mesma: v => Array.isArray(v) && v[0] === v[1], diz: ['A diagonal só serve quando as duas medidas crescem juntas e no mesmo ritmo. A direção precisa sair dos pontos: teste várias e compare a variação.', 'The diagonal only works when both measurements grow together at the same rate. The direction must come from the points: try several and compare the variation.'] },
      ],
      dicas: [['Você já sabe medir qualquer direção com `variacao`. Quantas direções cabem num laço?', 'You already know how to measure any direction with `variacao`. How many directions fit in a loop?'], ['Traga `variacao`. Para i de -100 até 100, teste `[100, i]` e `[i, 100]`: isso cobre a volta toda. Guarde a de maior variação.', 'Bring `variacao`. For i from -100 to 100, try `[100, i]` and `[i, 100]`: that covers the whole turn. Keep the one with the largest variation.']] },
  ],
  fim: {
    limites: ['O k-médias supõe grupos redondos e de tamanho parecido, e o resultado depende da partida: rode com várias e fique com a menor soma. A direção de maior variação também pode ser só ruído grande. E com só duas medidas padronizadas ela cai sempre numa diagonal: o método rende quando há muitas colunas.', 'K-means assumes round groups of similar size, and the result depends on the start: run it with several and keep the smallest sum. The direction of greatest variation may also be just large noise. And with only two standardised measurements it always falls on a diagonal: the method pays off when there are many columns.'],
    trabalho: ['Segmentar clientes, comprimir imagens, reduzir cem colunas a duas para enxergar os dados: são estes dois algoritmos. Padronizar antes é o passo que mais se esquece.', 'Segmenting customers, compressing images, reducing a hundred columns to two so you can see the data: it is these two algorithms. Standardising first is the most forgotten step.'],
    ponte: ['Raccoon.ml usa agrupamento e PCA com scikit-learn em dados de verdade.', 'Raccoon.ml uses clustering and PCA with scikit-learn on real data.'], curso: ['Raccoon.ml', 'raccoon-ml'],
  },
};
