// Mundo 09 · dispersão de verdade: desvio, quantis, histograma, cerca de Tukey e a escolha da boia.
const q = (xs, p) => { const o = [...xs].sort((a, b) => a - b), k = (o.length - 1) * p, i = Math.floor(k); return i + 1 < o.length ? o[i] + (o[i + 1] - o[i]) * (k - i) : o[i]; };
const vao = b => q(b.leituras, 0.75) - q(b.leituras, 0.25);
const LEITURAS_A = [9.8, 10.1, 10.0, 9.9, 10.2, 10.0, 10.1, 9.9, 10.0, 10.0, 9.7, 10.3];
const LEITURAS_B = [4.2, 15.9, 10.4, 6.1, 13.8, 9.5, 3.9, 16.2, 10.1, 7.7, 12.6, 9.6];
export default {
  id: 'av-dispersao', n: 5, mundo: 9, prof: 2200, min: 50,
  titulo: ['Mesma média, mares diferentes', 'Same mean, different seas'],
  resumo: ['Construa desvio-padrão, quartis e histograma, e use os três para dizer em qual boia confiar.', 'Build standard deviation, quartiles and histogram, and use all three to say which buoy to trust.'],
  dic: { boia_a: 'buoy_a', boia_b: 'buoy_b', media: 'mean', desvio: 'deviation', total: 'total', valores: 'values', quantil: 'quantile', lista: 'list', posicao: 'position', baixo: 'below', resto_da_posicao: 'fraction', faixas: 'bins', inicio: 'start', largura: 'width', quantas: 'how_many', contagem: 'counts', fora_da_cerca: 'outside_fence', distancia: 'spread', suspeitas: 'suspects', boias: 'buoys', boia: 'buoy', nome: 'name', leituras: 'readings', alvo: 'target', melhor: 'best', menor: 'smallest', escolher_boia: 'choose_buoy', 'escreva aqui': 'write here', Norte: 'North', Sul: 'South', Fenda: 'Rift', Arco: 'Arch', k: 'k', quadrados: 'squares', q1: 'q1', q3: 'q3', 'média A': 'mean A', 'média B': 'mean B', 'menor e maior de A': 'smallest and largest of A', 'menor e maior de B': 'smallest and largest of B' },
  dados: { boia_a: LEITURAS_A, boia_b: LEITURAS_B },
  vista: [{ nome: 'boia_a', legenda: ['Boia A: temperatura a cada 10 minutos (°C, dados simulados)', 'Buoy A: temperature every 10 minutes (°C, simulated data)'] }, { nome: 'boia_b', legenda: ['Boia B: mesmo lugar, mesma hora', 'Buoy B: same place, same time'] }],
  caso: [
    ['Duas boias medem a mesma água, lado a lado. As duas têm média de 10,0 °C. Marea quer aposentar uma delas e pergunta qual. O relatório só traz a média, e por ele tanto faz.', 'Two buoys measure the same water, side by side. Both have a mean of 10.0 °C. Marea wants to retire one of them and asks which. The report only gives the mean, and by that measure it makes no difference.'],
    ['Só que a boia A diz sempre algo perto de 10, e a B vai de 3,9 a 16,2. A média esconde isso. Aqui você constrói as medidas que mostram o espalhamento e descobre quando cada uma engana.', 'Yet buoy A always says something close to 10, while B ranges from 3.9 to 16.2. The mean hides that. Here you build the measures that show the spread and find out when each one misleads.'],
  ],
  licao: [
    { h: ['Quão longe da média, em geral?', 'How far from the mean, typically?'], p: ['Para cada leitura, veja a distância até a média. Se você somar as distâncias como estão, dá zero: as de cima anulam as de baixo. Por isso elas vão **ao quadrado**. Some os quadrados, divida por `n - 1` e tire a raiz: é o **desvio-padrão** da amostra, na mesma unidade das leituras.', 'For each reading, look at its distance to the mean. If you add the distances as they are, you get zero: the ones above cancel the ones below. That is why they are **squared**. Add the squares, divide by `n - 1` and take the square root: that is the sample **standard deviation**, in the same unit as the readings.'] },
    { p: ['Por que `n - 1` e não `n`? Porque a média foi calculada com as mesmas leituras, e elas ficam um pouco mais perto dela do que da média verdadeira. Dividir por `n - 1` compensa esse encolhimento.', 'Why `n - 1` and not `n`? Because the mean was computed from the same readings, and they sit slightly closer to it than to the true mean. Dividing by `n - 1` makes up for that shrinkage.'] },
    { codigo: `função media(valores):
    devolva soma(valores) / tamanho(valores)

mostre("média A", media(boia_a))
mostre("média B", media(boia_b))
mostre("menor e maior de A", mínimo(boia_a), máximo(boia_a))
mostre("menor e maior de B", mínimo(boia_b), máximo(boia_b))`, p: ['A distância entre a menor e a maior leitura (a amplitude) já denuncia a boia B. Mas ela só olha dois valores: uma única leitura maluca muda tudo.', 'The distance between the smallest and largest reading (the range) already gives buoy B away. But it only looks at two values: a single crazy reading changes everything.'] },
    { h: ['Quartis não se assustam', 'Quartiles do not scare easily'], p: ['Ponha as leituras em ordem. O primeiro quartil deixa 25% delas abaixo; o terceiro, 75%. A distância entre os dois guarda a metade do meio, e um valor absurdo na ponta não mexe com ela. Quando a posição cai entre duas leituras, vá um pedaço do caminho de uma até a outra: com 6 leituras, o quartil de 25% fica na posição 1 + 5 × 0,25 = 2,25, ou seja, um quarto do caminho entre a 2ª e a 3ª.', 'Put the readings in order. The first quartile leaves 25% of them below; the third, 75%. The distance between the two holds the middle half, and an absurd value at the end does not move it. When the position falls between two readings, go part of the way from one to the other: with 6 readings, the 25% quartile is at position 1 + 5 × 0.25 = 2.25, that is, a quarter of the way between the 2nd and the 3rd.'] },
  ],
  etapas: [
    { id: 'desvio', tipo: 'codigo', titulo: ['O desvio-padrão, por dentro', 'Standard deviation, from the inside'], funcao: 'desvio',
      texto: ['Escreva `desvio(valores)`: o desvio-padrão da amostra, dividindo por `n - 1`. Com menos de 2 valores não há como medir espalhamento: devolva `nada`.', 'Write `desvio(valores)`: the sample standard deviation, dividing by `n - 1`. With fewer than 2 values there is no way to measure spread: return `nada`.'],
      inicio: `função desvio(valores):
    media ← soma(valores) / tamanho(valores)
    total ← 0
    para cada x em valores:
        # escreva aqui
        total ← total + (x - media)
    devolva total

mostre(desvio(boia_a))
mostre(desvio(boia_b))`,
      solucao: `função desvio(valores):
    se tamanho(valores) < 2:
        devolva nada
    media ← soma(valores) / tamanho(valores)
    total ← 0
    para cada x em valores:
        total ← total + (x - media) ^ 2
    devolva raiz(total / (tamanho(valores) - 1))

mostre(desvio(boia_a))
mostre(desvio(boia_b))`,
      outras: [`função desvio(valores):
    n ← tamanho(valores)
    se n <= 1:
        devolva nada
    quadrados ← 0
    para cada x em valores:
        quadrados ← quadrados + x * x
    media ← soma(valores) / n
    devolva raiz(máximo(0, (quadrados - n * media * media) / (n - 1)))`],
      casos: [[['Leituras simples', 'Simple readings'], [[2, 4, 4, 4, 5, 5, 7, 9]]], [['Todas iguais: desvio zero', 'All the same: zero deviation'], [[3, 3, 3]]], [['Uma leitura só', 'A single reading'], [[10]]]],
      gerar: r => [r.lista(r.int(2, 12), () => r.int(0, 30))], tol: 1e-5,
      tipicos: [
        { codigo: `função desvio(valores):\n    media ← soma(valores) / tamanho(valores)\n    total ← 0\n    para cada x em valores:\n        total ← total + (x - media)\n    devolva total`, diz: ['Somadas com sinal, as distâncias se anulam e o total é sempre zero. Eleve cada uma ao quadrado antes de somar: `(x - media) ^ 2`.', 'Added with their signs, the distances cancel out and the total is always zero. Square each one before adding: `(x - mean) ^ 2`.'] },
        { troca: [['(tamanho(valores) - 1)', 'tamanho(valores)']], diz: ['Você dividiu por `n`. Aqui as leituras são uma amostra, então a divisão é por `n - 1`. Com poucas leituras a diferença aparece.', 'You divided by `n`. Here the readings are a sample, so divide by `n - 1`. With few readings the difference shows.'] },
        { troca: [['raiz(total / (tamanho(valores) - 1))', 'total / (tamanho(valores) - 1)']], diz: ['Isto é a variância, em graus ao quadrado. Falta a `raiz( )` para voltar à unidade das leituras.', 'This is the variance, in squared degrees. You still need `sqrt( )` to return to the unit of the readings.'] },
        { troca: [['    se tamanho(valores) < 2:\n        devolva nada\n', '']], diz: ['A conta está certa. Com uma leitura só, `n - 1` é 0 e a divisão quebra: trate esse caso no começo.', 'The calculation is right. With a single reading, `n - 1` is 0 and the division breaks: handle that case at the start.'] },
      ],
      dicas: [['O que fazer com cada distância para que as negativas não anulem as positivas?', 'What can you do to each distance so that negatives do not cancel positives?'], ['Some `(x - media) ^ 2`. No fim, `devolva raiz(total / (tamanho(valores) - 1))`, e antes de tudo trate listas com menos de 2 valores.', 'Add `(x - media) ^ 2`. At the end, `devolva raiz(total / (tamanho(valores) - 1))`, and first of all handle lists with fewer than 2 values.']] },
    { id: 'quantil', tipo: 'codigo', titulo: ['Qualquer quantil', 'Any quantile'], funcao: 'quantil',
      texto: ['Escreva `quantil(valores, p)`, com `p` de 0 a 1. Ordene; a posição é `1 + (n - 1) * p`. Se cair entre duas leituras, avance a fração do caminho entre elas. `quantil(valores, 0.5)` é a mediana. A lista tem pelo menos um valor e pode vir fora de ordem.', 'Write `quantil(valores, p)`, with `p` from 0 to 1. Sort; the position is `1 + (n - 1) * p`. If it falls between two readings, move that fraction of the way between them. `quantil(valores, 0.5)` is the median. The list has at least one value and may come unsorted.'],
      inicio: `função quantil(valores, p):
    lista ← ordene(valores)
    posicao ← 1 + (tamanho(lista) - 1) * p
    baixo ← inteiro(posicao)
    # escreva aqui
    devolva lista[baixo]

mostre(quantil([10, 20, 30, 40], 0.5))
mostre(quantil(boia_b, 0.25), quantil(boia_b, 0.75))`,
      solucao: `função quantil(valores, p):
    lista ← ordene(valores)
    posicao ← 1 + (tamanho(lista) - 1) * p
    baixo ← inteiro(posicao)
    se baixo = tamanho(lista):
        devolva lista[baixo]
    devolva lista[baixo] + (lista[baixo + 1] - lista[baixo]) * (posicao - baixo)

mostre(quantil([10, 20, 30, 40], 0.5))
mostre(quantil(boia_b, 0.25), quantil(boia_b, 0.75))`,
      outras: [`função quantil(valores, p):
    lista ← ordene(valores)
    acrescente(lista, lista[tamanho(lista)])
    posicao ← 1 + (tamanho(valores) - 1) * p
    k ← inteiro(posicao)
    resto_da_posicao ← posicao - k
    devolva lista[k] * (1 - resto_da_posicao) + lista[k + 1] * resto_da_posicao`],
      casos: [[['Mediana de quatro valores', 'Median of four values'], [[40, 10, 30, 20], 0.5]], [['O primeiro quartil de seis', 'First quartile of six'], [[6, 1, 5, 2, 4, 3], 0.25]], [['p = 1: o maior', 'p = 1: the largest'], [[5, 9, 7], 1]], [['Um valor só', 'A single value'], [[8], 0.75]]],
      gerar: r => [r.lista(r.int(1, 12), () => r.int(0, 60)), r.um([0, 0.1, 0.25, 0.5, 0.75, 0.9, 1])],
      tipicos: [
        { troca: [['    se baixo = tamanho(lista):\n        devolva lista[baixo]\n    devolva lista[baixo] + (lista[baixo + 1] - lista[baixo]) * (posicao - baixo)', '    devolva lista[baixo]']], diz: ['Você pegou a leitura de baixo e parou ali. Na mediana de 10, 20, 30, 40 a posição é 2,5: falta andar metade do caminho entre 20 e 30.', 'You took the lower reading and stopped there. For the median of 10, 20, 30, 40 the position is 2.5: you still need to go half the way between 20 and 30.'] },
        { troca: [['lista ← ordene(valores)', 'lista ← valores']], diz: ['As leituras não estão em ordem, então "a posição de 25%" não quer dizer nada ainda. Ordene primeiro.', 'The readings are not in order, so "the 25% position" means nothing yet. Sort first.'] },
        { troca: [['    se baixo = tamanho(lista):\n        devolva lista[baixo]\n', '']], diz: ['Quando `p` é 1, a posição é a última e não existe vizinha depois dela. Nesse caso devolva a própria leitura.', 'When `p` is 1, the position is the last one and there is no neighbour after it. In that case return the reading itself.'] },
      ],
      dicas: [['`posicao - baixo` é que parte do caminho entre as duas vizinhas?', '`posicao - baixo` is what part of the way between the two neighbours?'], ['`lista[baixo] + (lista[baixo + 1] - lista[baixo]) * (posicao - baixo)`, com cuidado para quando `baixo` é a última posição.', '`lista[baixo] + (lista[baixo + 1] - lista[baixo]) * (posicao - baixo)`, taking care of when `baixo` is the last position.']] },
    { id: 'histograma', tipo: 'codigo', titulo: ['Contar em faixas', 'Counting in bins'], funcao: 'faixas',
      texto: ['Um histograma é uma contagem por faixa. Escreva `faixas(valores, inicio, largura, quantas)`: uma lista com `quantas` números. A primeira faixa vai de `inicio` até antes de `inicio + largura`, e assim por diante: cada faixa **inclui** o começo e **não inclui** o fim. Valores fora de todas as faixas não contam.', 'A histogram is a count per bin. Write `faixas(valores, inicio, largura, quantas)`: a list with `quantas` numbers. The first bin goes from `inicio` up to just before `inicio + largura`, and so on: each bin **includes** its start and **excludes** its end. Values outside every bin do not count.'],
      inicio: `função faixas(valores, inicio, largura, quantas):
    contagem ← []
    para i de 1 até quantas:
        acrescente(contagem, 0)
    # escreva aqui
    devolva contagem

mostre(faixas(boia_b, 3, 2, 7))`,
      solucao: `função faixas(valores, inicio, largura, quantas):
    contagem ← []
    para i de 1 até quantas:
        acrescente(contagem, 0)
    para cada x em valores:
        k ← inteiro((x - inicio) / largura) + 1
        se k >= 1 E k <= quantas:
            contagem[k] ← contagem[k] + 1
    devolva contagem

mostre(faixas(boia_b, 3, 2, 7))`,
      outras: [`função faixas(valores, inicio, largura, quantas):
    contagem ← []
    para i de 1 até quantas:
        total ← 0
        para cada x em valores:
            se x >= inicio + (i - 1) * largura E x < inicio + i * largura:
                total ← total + 1
        acrescente(contagem, total)
    devolva contagem`],
      desenho: (v, args) => (Array.isArray(v) ? { tipo: 'barras', itens: v.map((c, i) => [`${args[1] + i * args[2]}–${args[1] + (i + 1) * args[2]}`, c]), rotulo: ['leituras por faixa', 'readings per bin'] } : null),
      casos: [[['A boia B em faixas de 2 °C', 'Buoy B in 2 °C bins'], [LEITURAS_B, 3, 2, 7]], [['Valor exatamente na divisa', 'Value exactly on the border'], [[0, 5, 10], 0, 5, 2]], [['Valores fora das faixas', 'Values outside the bins'], [[-3, 1, 99], 0, 2, 3]]],
      gerar: r => [r.lista(r.int(0, 15), () => r.int(-3, 30)), r.int(0, 4), r.int(2, 6), r.int(1, 5)],
      tipicos: [
        { codigo: `função faixas(valores, inicio, largura, quantas):\n    contagem ← []\n    para i de 1 até quantas:\n        total ← 0\n        para cada x em valores:\n            se x > inicio + (i - 1) * largura E x <= inicio + i * largura:\n                total ← total + 1\n        acrescente(contagem, total)\n    devolva contagem`, diz: ['As divisas estão trocadas: a faixa inclui o começo e não inclui o fim. Use `>=` de um lado e `<` do outro.', 'The borders are swapped: the bin includes its start and excludes its end. Use `>=` on one side and `<` on the other.'] },
        { codigo: `função faixas(valores, inicio, largura, quantas):\n    contagem ← []\n    para i de 1 até quantas:\n        total ← 0\n        para cada x em valores:\n            se x >= inicio + (i - 1) * largura E x <= inicio + i * largura:\n                total ← total + 1\n        acrescente(contagem, total)\n    devolva contagem`, diz: ['Um valor na divisa está contando em duas faixas. O fim de uma é o começo da outra: use `<` no fim.', 'A value on the border is counting in two bins. The end of one is the start of the next: use `<` at the end.'] },
        { troca: [['        se k >= 1 E k <= quantas:\n            contagem[k] ← contagem[k] + 1', '        contagem[máximo(1, mínimo(quantas, k))] ← contagem[máximo(1, mínimo(quantas, k))] + 1']], diz: ['Os valores de fora foram empurrados para a primeira ou a última faixa e criaram um pico que não existe. Eles não contam.', 'Outside values were pushed into the first or last bin and created a peak that does not exist. They do not count.'] },
      ],
      dicas: [['Para uma leitura `x`, em que faixa ela cai? Pense em quantas larguras cabem entre `inicio` e `x`.', 'For a reading `x`, which bin does it fall in? Think of how many widths fit between `inicio` and `x`.'], ['`k ← inteiro((x - inicio) / largura) + 1`, e só conte se `k` estiver entre 1 e `quantas`.', '`k ← inteiro((x - inicio) / largura) + 1`, and only count if `k` is between 1 and `quantas`.']] },
    { id: 'dois-picos', tipo: 'escolha', titulo: ['Dois picos', 'Two peaks'],
      texto: ['Uma terceira boia tem média 10 e desvio 4, quase igual à B. O histograma dela mostra um pico em 6 e outro em 14, e quase nada perto de 10. O que você escreve no relatório?', 'A third buoy has a mean of 10 and a deviation of 4, almost the same as B. Its histogram shows one peak at 6 and another at 14, and almost nothing near 10. What do you write in the report?'],
      opcoes: [
        [['Que a temperatura típica ali é de 10 °C, com variação de uns 4 °C para cima ou para baixo.', 'That the typical temperature there is 10 °C, varying by about 4 °C up or down.'], ['Dez é justamente o valor que quase nunca aparece. Média e desvio descrevem mal uma distribuição de dois picos.', 'Ten is precisely the value that almost never shows up. Mean and deviation describe a two-peaked distribution badly.']],
        [['Que há duas situações misturadas, e que vale separá-las (maré? hora?) antes de resumir em um número.', 'That two situations are mixed together, and they should be separated (tide? time?) before summarising in one number.'], ['Isso. Dois picos quase sempre são dois grupos. Resuma cada um por si, e procure o que os separa.', 'Right. Two peaks are almost always two groups. Summarise each on its own, and look for what separates them.'], true],
        [['Que o sensor está com defeito, porque uma boia boa sempre dá um único pico em volta da média.', 'That the sensor is faulty, because a good buoy always gives a single peak around the mean.'], ['Pode até ser defeito, mas o histograma não prova isso. Água de maré cheia e de maré vazia já daria dois picos.', 'It might be a fault, but the histogram does not prove it. High-tide and low-tide water would already give two peaks.']],
      ],
      dicas: [['Quantas leituras estão perto da média?', 'How many readings are near the mean?'], ['Quase nenhuma. A média ficou no vazio entre dois grupos.', 'Almost none. The mean landed in the gap between two groups.']] },
    { id: 'cerca', tipo: 'codigo', titulo: ['A cerca dos valores estranhos', 'A fence for odd values'], funcao: 'fora_da_cerca',
      texto: ['Uma regra clássica (de John Tukey): some e subtraia 1,5 vez a distância entre os quartis, a partir deles. O que ficar **além** dessa cerca merece ser olhado. Escreva `fora_da_cerca(valores)`: a lista das **posições** (na ordem original) dos valores abaixo de `q1 - 1.5 * distancia` ou acima de `q3 + 1.5 * distancia`. Use a sua função `quantil`.', 'A classic rule (by John Tukey): add and subtract 1.5 times the distance between the quartiles, starting from them. Whatever lies **beyond** that fence deserves a look. Write `fora_da_cerca(valores)`: the list of the **positions** (in the original order) of values below `q1 - 1.5 * distancia` or above `q3 + 1.5 * distancia`. Use your `quantil` function.'],
      inicio: `função quantil(valores, p):
    lista ← ordene(valores)
    posicao ← 1 + (tamanho(lista) - 1) * p
    baixo ← inteiro(posicao)
    se baixo = tamanho(lista):
        devolva lista[baixo]
    devolva lista[baixo] + (lista[baixo + 1] - lista[baixo]) * (posicao - baixo)

função fora_da_cerca(valores):
    # escreva aqui
    devolva []

mostre(fora_da_cerca([10, 11, 9, 10, 48, 11, 10, 9]))`,
      solucao: `função quantil(valores, p):
    lista ← ordene(valores)
    posicao ← 1 + (tamanho(lista) - 1) * p
    baixo ← inteiro(posicao)
    se baixo = tamanho(lista):
        devolva lista[baixo]
    devolva lista[baixo] + (lista[baixo + 1] - lista[baixo]) * (posicao - baixo)

função fora_da_cerca(valores):
    q1 ← quantil(valores, 0.25)
    q3 ← quantil(valores, 0.75)
    distancia ← q3 - q1
    suspeitas ← []
    para i de 1 até tamanho(valores):
        se valores[i] < q1 - 1.5 * distancia OU valores[i] > q3 + 1.5 * distancia:
            acrescente(suspeitas, i)
    devolva suspeitas

mostre(fora_da_cerca([10, 11, 9, 10, 48, 11, 10, 9]))`,
      casos: [[['Uma leitura maluca', 'One crazy reading'], [[10, 11, 9, 10, 48, 11, 10, 9]]], [['Estranho para baixo', 'Odd on the low side'], [[20, 21, 22, 1, 21, 20, 22]]], [['Ninguém fora', 'Nobody outside'], [[1, 2, 3, 4, 5]]]],
      gerar: r => { const l = r.lista(r.int(6, 14), () => r.int(20, 32)); if (r() < 0.7) l[r.int(0, l.length - 1)] = r.um([-15, 3, 70, 95]); return [l]; },
      tipicos: [
        { troca: [['acrescente(suspeitas, i)', 'acrescente(suspeitas, valores[i])']], diz: ['Vieram os valores, e o pedido é a **posição** de cada um, para dar para voltar ao registro: acrescente `i`.', 'You returned the values, and the request is the **position** of each one, so the record can be traced: append `i`.'] },
        { troca: [['valores[i] < q1 - 1.5 * distancia OU valores[i] > q3 + 1.5 * distancia', 'valores[i] < q1 OU valores[i] > q3']], diz: ['Fora dos quartis fica cerca de metade de qualquer lista, por construção. A cerca fica 1,5 distância além deles.', 'About half of any list lies outside the quartiles, by construction. The fence sits 1.5 spreads beyond them.'] },
        { troca: [['valores[i] < q1 - 1.5 * distancia OU ', '']], diz: ['Só os valores altos estão sendo pegos. Uma leitura baixa demais também é suspeita.', 'Only the high values are being caught. A reading that is far too low is suspicious too.'] },
      ],
      dicas: [['Você precisa de três números antes do laço. Quais?', 'You need three numbers before the loop. Which ones?'], ['`q1`, `q3` e `distancia ← q3 - q1`. No laço por posição, compare `valores[i]` com as duas cercas e acrescente `i`.', '`q1`, `q3` and `distancia ← q3 - q1`. In a loop by position, compare `valores[i]` with both fences and append `i`.']] },
    { id: 'boia', tipo: 'codigo', final: true, titulo: ['Em qual boia confiar', 'Which buoy to trust'], funcao: 'escolher_boia',
      dados: { boias: [{ nome: 'Norte', leituras: [9.8, 10.1, 10.0, 9.9, 10.2, 55] }, { nome: 'Sul', leituras: [4.2, 15.9, 10.4, 6.1, 13.8, 9.5] }, { nome: 'Fenda', leituras: [12.0, 12.1, 12.0, 11.9, 12.0, 12.1] }] }, vista: [{ nome: 'boias', legenda: ['Três boias no tanque de calibração, com água a 10 °C', 'Three buoys in the calibration tank, with water at 10 °C'] }],
      texto: ['No tanque de calibração a temperatura verdadeira é conhecida: o `alvo`. Uma boia **serve** se a mediana dela fica a no máximo 0.5 do alvo. Entre as que servem, a melhor é a de **menor distância entre quartis**. Escreva `escolher_boia(boias, alvo)`: o nome da melhor, ou `nada` se nenhuma servir. Repare que a Norte tem uma leitura absurda e mesmo assim pode ganhar.', 'In the calibration tank the true temperature is known: the `alvo`. A buoy **qualifies** if its median is within 0.5 of the target. Among those that qualify, the best has the **smallest distance between quartiles**. Write `escolher_boia(boias, alvo)`: the name of the best one, or `nada` if none qualifies. Notice that North has one absurd reading and can still win.'],
      inicio: `função escolher_boia(boias, alvo):
    # escreva aqui
    devolva nada

mostre(escolher_boia(boias, 10))
mostre(escolher_boia(boias, 30))`,
      solucao: `função quantil(valores, p):
    lista ← ordene(valores)
    posicao ← 1 + (tamanho(lista) - 1) * p
    baixo ← inteiro(posicao)
    se baixo = tamanho(lista):
        devolva lista[baixo]
    devolva lista[baixo] + (lista[baixo + 1] - lista[baixo]) * (posicao - baixo)

função escolher_boia(boias, alvo):
    melhor ← nada
    menor ← 0
    para cada boia em boias:
        se absoluto(quantil(boia.leituras, 0.5) - alvo) <= 0.5:
            distancia ← quantil(boia.leituras, 0.75) - quantil(boia.leituras, 0.25)
            se melhor = nada OU distancia < menor:
                melhor ← boia.nome
                menor ← distancia
    devolva melhor

mostre(escolher_boia(boias, 10))
mostre(escolher_boia(boias, 30))`,
      casos: [[['O tanque do exemplo', 'The example tank'], [[{ nome: 'Norte', leituras: [9.8, 10.1, 10.0, 9.9, 10.2, 55] }, { nome: 'Sul', leituras: [4.2, 15.9, 10.4, 6.1, 13.8, 9.5] }, { nome: 'Fenda', leituras: [12.0, 12.1, 12.0, 11.9, 12.0, 12.1] }], 10]], [['Nenhuma serve', 'None qualifies'], [[{ nome: 'Fenda', leituras: [12, 12, 12] }], 10]]],
      gerar: r => { const alvo = r.int(8, 20); let bs; do { bs = r.mistura(['Norte', 'Sul', 'Fenda', 'Arco']).slice(0, r.int(2, 4)).map(nome => { const c = alvo + r.um([0, 0, 0, 0.1, 3]), w = r.dec(0.3, 6); const l = r.lista(r.int(6, 10), () => Number((c + (r() - 0.5) * w).toFixed(2))); if (r() < 0.4) l[0] = 90; return { nome, leituras: l }; }); } while (bs.some(b => Math.abs(Math.abs(q(b.leituras, 0.5) - alvo) - 0.5) < 0.02) || bs.some((b, i) => bs.some((c, j) => j > i && Math.abs(vao(b) - vao(c)) < 0.001))); return [bs, alvo]; }, quantos: 20,
      tipicos: [
        { troca: [['quantil(boia.leituras, 0.5) - alvo', 'soma(boia.leituras) / tamanho(boia.leituras) - alvo']], diz: ['Uma única leitura absurda puxa a média e desclassifica uma boia boa. O combinado usa a **mediana**: `quantil(leituras, 0.5)`.', 'A single absurd reading drags the mean and disqualifies a good buoy. The agreement uses the **median**: `quantile(readings, 0.5)`.'] },
        { troca: [['quantil(boia.leituras, 0.75) - quantil(boia.leituras, 0.25)', 'máximo(boia.leituras) - mínimo(boia.leituras)']], diz: ['A amplitude só olha as duas pontas, e a leitura absurda está justamente numa delas. Use a distância entre os quartis.', 'The range only looks at the two ends, and the absurd reading is precisely at one of them. Use the distance between quartiles.'] },
        { codigo: `função quantil(valores, p):\n    lista ← ordene(valores)\n    posicao ← 1 + (tamanho(lista) - 1) * p\n    baixo ← inteiro(posicao)\n    se baixo = tamanho(lista):\n        devolva lista[baixo]\n    devolva lista[baixo] + (lista[baixo + 1] - lista[baixo]) * (posicao - baixo)\n\nfunção escolher_boia(boias, alvo):\n    melhor ← nada\n    menor ← 0\n    para cada boia em boias:\n        distancia ← quantil(boia.leituras, 0.75) - quantil(boia.leituras, 0.25)\n        se melhor = nada OU distancia < menor:\n            melhor ← boia.nome\n            menor ← distancia\n    devolva melhor`, diz: ['Você escolheu a mais estável, mesmo que ela erre sempre para o mesmo lado. A Fenda repete 12 com muita firmeza, e a água está a 10. Primeiro confira a mediana.', 'You chose the steadiest one, even if it is always off to the same side. Rift repeats 12 very firmly, and the water is at 10. Check the median first.'] },
      ],
      dicas: [['São duas perguntas diferentes: a boia acerta o alvo? E o quanto ela varia? Qual vem primeiro?', 'These are two different questions: does the buoy hit the target? And how much does it vary? Which comes first?'], ['Dentro do laço: `se absoluto(quantil(…, 0.5) - alvo) <= 0.5`, calcule a distância entre quartis e guarde a boia se for a primeira ou se a distância for menor que a guardada.', 'Inside the loop: `se absoluto(quantil(…, 0.5) - alvo) <= 0.5`, compute the distance between quartiles and keep the buoy if it is the first one or if its distance is smaller than the stored one.']] },
  ],
  fim: {
    limites: ['A cerca de 1,5 é um convite para olhar, e não uma ordem para apagar. Em dados com cauda longa (renda, tempo de espera), ela aponta muita gente que é só diferente. E há mais de uma fórmula de quartil: diga qual usou.', 'The 1.5 fence is an invitation to look, not an order to delete. In long-tailed data (income, waiting time) it flags many values that are merely different. And there is more than one quartile formula: say which one you used.'],
    trabalho: ['Quem calibra sensor, mede tempo de resposta ou controla qualidade separa sempre estas duas perguntas: está no alvo (viés) e varia pouco (precisão). O gráfico de caixa mostra as duas de uma vez.', 'Anyone who calibrates sensors, measures response times or controls quality always separates these two questions: is it on target (bias) and does it vary little (precision). The box plot shows both at once.'],
    ponte: ['Finch.stat aprofunda distribuições e o que o desvio-padrão promete.', 'Finch.stat goes deeper into distributions and what the standard deviation promises.'], curso: ['Finch.stat', 'finch-stat'],
  },
};
