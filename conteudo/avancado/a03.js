// Mundo 07 · amostra desequilibrada: média por camada, peso, repartição da coleta e erro de amostragem.
const med = v => v.reduce((a, b) => a + b, 0) / v.length;
// 240 pontos de 2,0 a 9,0: população grande o bastante para a regra da raiz aparecer (n de 4 para 16 divide o erro por 2)
const BAIA = Array.from({ length: 240 }, (_, i) => Number((2 + ((i * 97) % 240) * 7 / 239).toFixed(1)));
export default {
  id: 'av-amostra', n: 3, mundo: 7, prof: 2100, min: 45,
  titulo: ['A média das três camadas', 'The mean of the three layers'],
  resumo: ['Corrija uma amostra que coletou demais onde era fácil e meça quanto uma amostra costuma errar.', 'Correct a sample that collected too much where it was easy, and measure how far off a sample usually is.'],
  dic: { valores_da_camada: 'layer_values', ponderada: 'weighted', k: 'k', i: 'i', coletas: 'samples', camada: 'layer', oxigenio: 'oxygen', 'superfície': 'surface', meio: 'middle', fundo: 'bottom', volumes: 'volumes', media_da_camada: 'layer_mean', valores: 'values', total: 'total', media_ponderada: 'weighted_mean', repartir: 'allocate', percentuais: 'percentages', plano: 'plan', sobra: 'left_over', restos: 'remainders', melhor: 'best', distribuidas: 'given_out', populacao: 'population', erro_medio: 'mean_error', n: 'n', vezes: 'times', verdade: 'truth', erros: 'errors', amostra: 'sample', media: 'mean', lista: 'list', soma_dos_erros: 'error_sum', estimar: 'estimate', cobertura: 'coverage', faltam: 'missing', minimo_de_coletas: 'min_samples', parte: 'part', 'escreva aqui': 'write here', c: 'c', simples: 'simple', quantas: 'how_many', maior: 'largest' },
  dados: {
    coletas: [['superfície', 8.1], ['superfície', 8.4], ['superfície', 7.9], ['superfície', 8.2], ['superfície', 8.0], ['superfície', 8.3], ['meio', 5.2], ['meio', 4.8], ['fundo', 2.9], ['fundo', 3.3]].map(([camada, oxigenio]) => ({ camada, oxigenio })),
    volumes: { superfície: 0.1, meio: 0.3, fundo: 0.6 },
  },
  vista: [{ nome: 'coletas', legenda: ['Oxigênio dissolvido por coleta (mg/L, dados simulados)', 'Dissolved oxygen per sample (mg/L, simulated data)'] }, { nome: 'volumes', legenda: ['Parte do volume de água em cada camada', 'Share of the water volume in each layer'] }],
  caso: [
    ['A baía tem três camadas de água. A do fundo guarda 60% do volume, e a da superfície só 10%. Só que descer é caro: das 10 coletas do mês, 6 vieram da superfície. A média simples deu 6,5 mg/L de oxigênio, e o relatório comemorou.', 'The bay has three layers of water. The bottom one holds 60% of the volume, the surface one only 10%. But going down is expensive: of the month’s 10 samples, 6 came from the surface. The simple mean was 6.5 mg/L of oxygen, and the report celebrated.'],
    ['Os peixes do fundo discordam. A média simples responde "quanto deu nas coletas", e a pergunta era "quanto há na baía". Dá para consertar com o que já se tem, desde que se saiba quanto cada camada pesa.', 'The fish at the bottom disagree. The simple mean answers "what did the samples give", while the question was "what is in the bay". It can be repaired with what is already there, as long as you know how much each layer weighs.'],
  ],
  licao: [
    { h: ['Cada camada fala pelo seu tamanho', 'Each layer speaks for its own size'], p: ['Primeiro tire a média **dentro** de cada camada: superfície 8,15, meio 5,0, fundo 3,1. Depois junte, dando a cada uma o peso do volume que ela representa: 0,1 × 8,15 + 0,3 × 5,0 + 0,6 × 3,1 = **4,175**. Bem longe de 6,5. Institutos de pesquisa fazem o mesmo com idade e região: chama-se ponderação por estratos.', 'First take the mean **within** each layer: surface 8.15, middle 5.0, bottom 3.1. Then put them together, giving each one the weight of the volume it represents: 0.1 × 8.15 + 0.3 × 5.0 + 0.6 × 3.1 = **4.175**. A long way from 6.5. Polling institutes do the same with age and region: it is called weighting by strata.'] },
    { codigo: `total ← 0
para cada c em coletas:
    total ← total + c.oxigenio
mostre("simples", total / tamanho(coletas))

media ← {superfície: 8.15, meio: 5.0, fundo: 3.1}
total ← 0
para cada camada em volumes:
    total ← total + volumes[camada] * media[camada]
mostre("ponderada", total)`, p: ['`c.oxigenio` lê um campo da ficha. `volumes[camada]` procura no mapa pela chave. Um `para cada` sobre um mapa percorre as chaves dele.', '`c.oxigenio` reads one field of the record. `volumes[camada]` looks up the map by key. A `para cada` over a map goes through its keys.'] },
    { h: ['O que o peso não conserta', 'What weights cannot fix'], p: ['Peso corrige **proporção**. Se as duas coletas do fundo foram feitas do lado de um cano, elas continuam ruins, e agora valem 60% da resposta. E uma camada sem nenhuma coleta não tem média para pesar: o certo é dizer que ela ficou de fora.', 'Weights correct **proportion**. If the two bottom samples were taken beside a pipe, they are still bad, and now they are worth 60% of the answer. And a layer with no samples has no mean to weigh: the right thing is to say it was left out.'] },
    { h: ['Quanto uma amostra costuma errar?', 'How far off is a sample, usually?'], p: ['Dá para descobrir simulando: pegue uma população conhecida, sorteie uma amostra, veja o erro, repita centenas de vezes e tire a média dos erros. Você vai notar uma regra teimosa: para cortar o erro pela metade, a amostra precisa ser **quatro** vezes maior.', 'You can find out by simulating: take a known population, draw a sample, see the error, repeat hundreds of times and average the errors. You will notice a stubborn rule: to halve the error, the sample must be **four** times larger.'] },
  ],
  etapas: [
    { id: 'camada', tipo: 'codigo', titulo: ['A média de uma camada', 'The mean of one layer'], funcao: 'media_da_camada', proibidas: [],
      texto: ['Escreva `media_da_camada(coletas, camada)`: a média de `oxigenio` só das coletas daquela camada. Se não houver nenhuma, devolva `nada`: dizer 0 seria inventar água sem oxigênio.', 'Write `media_da_camada(coletas, camada)`: the mean of `oxigenio` for that layer’s samples only. If there are none, return `nada`: saying 0 would be making up water without oxygen.'],
      inicio: `função media_da_camada(coletas, camada):
    valores ← []
    para cada c em coletas:
        # escreva aqui
        acrescente(valores, c.oxigenio)
    devolva soma(valores) / tamanho(valores)

mostre(media_da_camada(coletas, "fundo"))`,
      solucao: `função media_da_camada(coletas, camada):
    valores ← []
    para cada c em coletas:
        se c.camada = camada:
            acrescente(valores, c.oxigenio)
    se tamanho(valores) = 0:
        devolva nada
    devolva soma(valores) / tamanho(valores)

mostre(media_da_camada(coletas, "fundo"))`,
      outras: [`função media_da_camada(coletas, camada):
    total ← 0
    quantas ← 0
    para cada c em coletas:
        se c.camada = camada:
            total ← total + c.oxigenio
            quantas ← quantas + 1
    se quantas > 0:
        devolva total / quantas
    devolva nada`],
      casos: [[['O fundo da baía', 'The bottom of the bay'], [[{ camada: 'superfície', oxigenio: 8 }, { camada: 'fundo', oxigenio: 2.9 }, { camada: 'fundo', oxigenio: 3.3 }], 'fundo']], [['Camada sem coleta', 'Layer with no samples'], [[{ camada: 'superfície', oxigenio: 8 }], 'meio']]],
      gerar: r => [r.lista(r.int(1, 12), () => ({ camada: r.um(['superfície', 'meio', 'fundo']), oxigenio: r.dec(1, 9) })), r.um(['superfície', 'meio', 'fundo'])],
      tipicos: [
        { codigo: `função media_da_camada(coletas, camada):\n    valores ← []\n    para cada c em coletas:\n        acrescente(valores, c.oxigenio)\n    devolva soma(valores) / tamanho(valores)`, diz: ['Esta é a média de todas as coletas juntas. Só entram na lista as que têm `c.camada = camada`.', 'This is the mean of all samples together. Only those with `c.layer = layer` go into the list.'] },
        { troca: [['    se tamanho(valores) = 0:\n        devolva nada\n', '']], diz: ['Funciona até aparecer uma camada sem coleta: aí é soma 0 dividida por 0 valores. Trate a lista vazia antes de dividir.', 'It works until a layer with no samples shows up: then it is a sum of 0 divided by 0 values. Handle the empty list before dividing.'] },
        { troca: [['devolva nada', 'devolva 0']], diz: ['Zero é uma medida, e aqui não houve medida nenhuma. Devolva `nada` para ninguém confundir falta de dado com falta de oxigênio.', 'Zero is a measurement, and here there was none. Return `none` so nobody mistakes missing data for missing oxygen.'] },
      ],
      dicas: [['Quais coletas devem entrar na lista `valores`?', 'Which samples should go into the `valores` list?'], ['Use `se c.camada = camada:` antes do `acrescente`. E, antes de dividir, trate `tamanho(valores) = 0`.', 'Use `se c.camada = camada:` before `acrescente`. And before dividing, handle `tamanho(valores) = 0`.']] },
    { id: 'peso', tipo: 'codigo', titulo: ['A média da baía', 'The mean of the bay'], funcao: 'media_ponderada',
      texto: ['Agora junte as camadas. `media_ponderada(coletas, volumes)` devolve a soma de volume × média de cada camada. Neste exercício toda camada tem coleta e os volumes somam 1. Traga a função anterior para dentro do programa, se quiser usá-la.', 'Now put the layers together. `media_ponderada(coletas, volumes)` returns the sum of volume × mean over the layers. In this exercise every layer has samples and the volumes add up to 1. Bring the previous function into the program if you want to use it.'],
      inicio: `função media_ponderada(coletas, volumes):
    total ← 0
    para cada c em coletas:
        total ← total + c.oxigenio
    devolva total / tamanho(coletas)

mostre(media_ponderada(coletas, volumes))`,
      solucao: `função media_da_camada(coletas, camada):
    valores ← []
    para cada c em coletas:
        se c.camada = camada:
            acrescente(valores, c.oxigenio)
    devolva soma(valores) / tamanho(valores)

função media_ponderada(coletas, volumes):
    total ← 0
    para cada camada em volumes:
        total ← total + volumes[camada] * media_da_camada(coletas, camada)
    devolva total

mostre(media_ponderada(coletas, volumes))`,
      outras: [`função media_ponderada(coletas, volumes):
    quantas ← {}
    para cada c em coletas:
        se NÃO (c.camada em quantas):
            quantas[c.camada] ← 0
        quantas[c.camada] ← quantas[c.camada] + 1
    total ← 0
    para cada c em coletas:
        total ← total + c.oxigenio * volumes[c.camada] / quantas[c.camada]
    devolva total`],
      casos: [[['O exemplo do mês', 'The month’s example'], [[{ camada: 'superfície', oxigenio: 8 }, { camada: 'superfície', oxigenio: 8.4 }, { camada: 'meio', oxigenio: 5 }, { camada: 'fundo', oxigenio: 3 }], { superfície: 0.1, meio: 0.3, fundo: 0.6 }]]],
      gerar: r => { const a = r.int(1, 8), b = r.int(1, 9 - a); return [r.mistura(['superfície', 'meio', 'fundo', ...r.lista(r.int(0, 9), () => r.um(['superfície', 'meio', 'fundo']))]).map(camada => ({ camada, oxigenio: r.dec(1, 9) })), { superfície: a / 10, meio: b / 10, fundo: (10 - a - b) / 10 }]; },
      tipicos: [
        { codigo: `função media_ponderada(coletas, volumes):\n    total ← 0\n    para cada c em coletas:\n        total ← total + c.oxigenio\n    devolva total / tamanho(coletas)`, diz: ['Esta ainda é a média simples: quem coletou mais manda mais. Cada camada precisa entrar com a média dela vezes o volume.', 'This is still the simple mean: whoever sampled more rules. Each layer must come in with its own mean times its volume.'] },
        { codigo: `função media_ponderada(coletas, volumes):\n    total ← 0\n    para cada c em coletas:\n        total ← total + c.oxigenio * volumes[c.camada]\n    devolva total`, diz: ['Você deu o peso da camada a **cada coleta**. Com 6 coletas na superfície, os 10% dela viraram 60%. Tire a média da camada antes de aplicar o peso.', 'You gave the layer’s weight to **each sample**. With 6 surface samples, its 10% became 60%. Take the layer’s mean before applying the weight.'] },
        { troca: [['    devolva total\n\nmostre', '    devolva total / tamanho(volumes)\n\nmostre']], diz: ['Os volumes já somam 1, então os pesos já fazem a divisão. Dividir de novo pelo número de camadas encolhe a resposta.', 'The volumes already add up to 1, so the weights already do the dividing. Dividing again by the number of layers shrinks the answer.'] },
      ],
      dicas: [['Percorra as camadas, e não as coletas. O que cada camada acrescenta ao total?', 'Go through the layers, not the samples. What does each layer add to the total?'], ['`para cada camada em volumes:` some `volumes[camada] * media_da_camada(coletas, camada)`.', '`para cada camada em volumes:` add `volumes[camada] * media_da_camada(coletas, camada)`.']] },
    { id: 'repartir', tipo: 'codigo', titulo: ['O próximo mês, sem remendo', 'Next month, with no patching'], funcao: 'repartir',
      dados: { percentuais: { superfície: 10, meio: 30, fundo: 60 } }, vista: [{ nome: 'percentuais', legenda: ['Percentual do volume em cada camada', 'Percentage of the volume in each layer'] }],
      texto: ['Melhor que corrigir é coletar certo. `repartir(total, percentuais)` devolve um mapa com quantas coletas fazer em cada camada, proporcional ao percentual (que soma 100). Dê a cada uma a parte inteira de `total * percentual / 100`; as coletas que sobrarem vão, uma a uma, para as camadas com **maior resto** (`total * percentual resto 100`). No empate, a primeira do mapa.', 'Better than correcting is sampling right. `repartir(total, percentuais)` returns a map with how many samples to take in each layer, proportional to the percentage (which adds up to 100). Give each one the whole part of `total * percentual / 100`; the samples left over go, one by one, to the layers with the **largest remainder** (`total * percentual resto 100`). On a tie, the first in the map.'],
      inicio: `função repartir(total, percentuais):
    plano ← {}
    para cada camada em percentuais:
        plano[camada] ← arredonde(total * percentuais[camada] / 100)
    devolva plano

mostre(repartir(10, percentuais))
mostre(repartir(7, percentuais))`,
      solucao: `função repartir(total, percentuais):
    plano ← {}
    restos ← {}
    sobra ← total
    para cada camada em percentuais:
        plano[camada] ← inteiro(total * percentuais[camada] / 100)
        restos[camada] ← total * percentuais[camada] resto 100
        sobra ← sobra - plano[camada]
    enquanto sobra > 0:
        melhor ← nada
        para cada camada em restos:
            se melhor = nada:
                melhor ← camada
            senão se restos[camada] > restos[melhor]:
                melhor ← camada
        plano[melhor] ← plano[melhor] + 1
        restos[melhor] ← -1
        sobra ← sobra - 1
    devolva plano

mostre(repartir(10, percentuais))
mostre(repartir(7, percentuais))`,
      outras: [`função repartir(total, percentuais):
    lista ← chaves(percentuais)
    plano ← {}
    distribuidas ← 0
    para cada camada em lista:
        plano[camada] ← inteiro(total * percentuais[camada] / 100)
        distribuidas ← distribuidas + plano[camada]
    simples ← []
    para k de distribuidas + 1 até total:
        maior ← 0
        para i de 1 até tamanho(lista):
            se NÃO (i em simples) E (maior = 0 OU total * percentuais[lista[i]] resto 100 > total * percentuais[lista[máximo(maior, 1)]] resto 100):
                maior ← i
        acrescente(simples, maior)
        plano[lista[maior]] ← plano[lista[maior]] + 1
    devolva plano`],
      casos: [[['Dez coletas', 'Ten samples'], [10, { superfície: 10, meio: 30, fundo: 60 }]], [['Sete coletas: não divide certinho', 'Seven samples: no exact split'], [7, { superfície: 10, meio: 30, fundo: 60 }]], [['Três partes quase iguais', 'Three nearly equal shares'], [10, { superfície: 33, meio: 33, fundo: 34 }]], [['Nenhuma coleta', 'No samples'], [0, { superfície: 50, meio: 50 }]]],
      // dois restos iguais vindos de percentuais diferentes ficam de fora: quem calcula o resto com decimais desempataria pelo ruído da conta
      gerar: r => { let t, ps; do { const a = r.int(1, 70), b = r.int(1, 95 - a); t = r.int(1, 60); ps = [a, b, 100 - a - b]; } while (ps.some((p, i) => ps.some((q, j) => j > i && p !== q && (t * p) % 100 === (t * q) % 100 && (t * p) % 100))); return [t, { superfície: ps[0], meio: ps[1], fundo: ps[2] }]; }, quantos: 20,
      tipicos: [
        { codigo: `função repartir(total, percentuais):\n    plano ← {}\n    para cada camada em percentuais:\n        plano[camada] ← arredonde(total * percentuais[camada] / 100)\n    devolva plano`, diz: ['Arredondar cada camada por conta própria pode somar uma coleta a mais ou a menos que o total. Dê primeiro a parte inteira e depois distribua as que sobraram.', 'Rounding each layer on its own can add up to one sample more or fewer than the total. First give the whole part and then hand out what is left.'] },
        { codigo: `função repartir(total, percentuais):\n    plano ← {}\n    para cada camada em percentuais:\n        plano[camada] ← inteiro(total * percentuais[camada] / 100)\n    devolva plano`, diz: ['A parte inteira está certa, mas sobraram coletas sem dono. Elas vão para as camadas com maior resto.', 'The whole part is right, but some samples were left with no owner. They go to the layers with the largest remainder.'] },
        { troca: [['        restos[melhor] ← -1\n', '']], diz: ['Todas as sobras foram para a mesma camada. Depois de dar uma coleta, tire a camada da disputa: `restos[melhor] ← -1`.', 'All the left-overs went to the same layer. After giving one sample, take that layer out of the race: `remainders[best] ← -1`.'] },
      ],
      dicas: [['Quantas coletas sobram depois de dar a parte inteira a todo mundo?', 'How many samples are left after giving everyone the whole part?'], ['Guarde os restos num mapa. `enquanto sobra > 0:` ache a camada de maior resto, some 1 no plano dela e marque o resto dela como -1.', 'Keep the remainders in a map. `enquanto sobra > 0:` find the layer with the largest remainder, add 1 to its plan and mark its remainder as -1.']] },
    { id: 'erro', tipo: 'codigo', titulo: ['Quanto a amostra erra', 'How far off the sample is'], funcao: 'erro_medio',
      dados: { populacao: BAIA }, vista: [{ nome: 'populacao', legenda: ['Oxigênio em todos os 240 pontos da baía (mg/L)', 'Oxygen at all 240 points of the bay (mg/L)'] }],
      texto: ['`erro_medio(populacao, n, vezes)`: repita `vezes` vezes o sorteio de uma amostra de `n` valores **sem repetição**, veja a distância (sem sinal) entre a média da amostra e a média da população, e devolva a média dessas distâncias. `embaralhe(lista)` devolve uma cópia embaralhada; `fatia(lista, 1, n)` pega os `n` primeiros.', '`erro_medio(populacao, n, vezes)`: repeat `vezes` times the draw of a sample of `n` values **without repetition**, look at the distance (no sign) between the sample mean and the population mean, and return the average of those distances. `embaralhe(lista)` returns a shuffled copy; `fatia(lista, 1, n)` takes the first `n`.'],
      inicio: `função erro_medio(populacao, n, vezes):
    verdade ← soma(populacao) / tamanho(populacao)
    # escreva aqui
    devolva 0

mostre("n = 4 ", erro_medio(populacao, 4, 400))
mostre("n = 16", erro_medio(populacao, 16, 400))`,
      solucao: `função erro_medio(populacao, n, vezes):
    verdade ← soma(populacao) / tamanho(populacao)
    total ← 0
    para i de 1 até vezes:
        amostra ← fatia(embaralhe(populacao), 1, n)
        total ← total + absoluto(soma(amostra) / n - verdade)
    devolva total / vezes

mostre("n = 4 ", erro_medio(populacao, 4, 400))
mostre("n = 16", erro_medio(populacao, 16, 400))`,
      casos: [[['Amostra de 4', 'Sample of 4'], [Array.from({ length: 60 }, (_, i) => (i * 37) % 60), 4, 500]], [['Amostra de 16', 'Sample of 16'], [Array.from({ length: 60 }, (_, i) => (i * 37) % 60), 16, 500]], [['A população inteira: erro zero', 'The whole population: zero error'], [[1, 2, 3, 4], 4, 20]]],
      gerar: r => [r.lista(r.int(30, 50), () => r.dec(0, 50)), r.um([3, 6, 12]), 500], quantos: 4,
      confere: (v, [pop, n]) => {
        if (typeof v !== 'number') return ['A função precisa devolver um número: a média das distâncias.', 'The function must return a number: the average of the distances.'];
        const m = med(pop), N = pop.length, dp = Math.sqrt(pop.reduce((s, x) => s + (x - m) ** 2, 0) / (N - 1)), certo = Math.sqrt(2 / Math.PI) * dp * Math.sqrt((1 - n / N) / n);
        if (n === N) return Math.abs(v) < 1e-9 || ['Se a amostra é a população inteira, o erro precisa ser 0.', 'If the sample is the whole population, the error must be 0.'];
        if (Math.abs(v - certo) <= 0.2 * certo) return true;
        return v < certo ? [`Com n = ${n}, o erro médio deveria ficar perto de ${certo.toFixed(2)}, e deu ${v.toFixed(3)}. Baixo demais: os erros para cima e para baixo estão se cancelando, ou o sorteio não muda?`, `With n = ${n}, the mean error should be near ${certo.toFixed(2)}, and it was ${v.toFixed(3)}. Too low: are errors above and below cancelling out, or does the draw never change?`] : [`Com n = ${n}, o erro médio deveria ficar perto de ${certo.toFixed(2)}, e deu ${v.toFixed(3)}. Alto demais: confira se dividiu pelo número de repetições e se a amostra tem mesmo ${n} valores.`, `With n = ${n}, the mean error should be near ${certo.toFixed(2)}, and it was ${v.toFixed(3)}. Too high: check that you divided by the number of repetitions and that the sample really has ${n} values.`];
      },
      outras: [`função erro_medio(populacao, n, vezes):
    erros ← []
    enquanto tamanho(erros) < vezes:
        lista ← embaralhe(populacao)
        media ← 0
        para i de 1 até n:
            media ← media + lista[i] / n
        acrescente(erros, absoluto(media - soma(populacao) / tamanho(populacao)))
    devolva soma(erros) / tamanho(erros)`],
      tipicos: [
        { troca: [['absoluto(soma(amostra) / n - verdade)', '(soma(amostra) / n - verdade)']], mesma: (a, b, [pop, n]) => n === pop.length || (typeof a === 'number' && Math.abs(a) < 0.12 * Math.sqrt(med(pop.map(x => (x - med(pop)) ** 2)) / n)), diz: ['Os erros para cima cancelaram os erros para baixo, e sobrou quase zero. Isso mostra que a amostra não puxa para nenhum lado, mas a pergunta é o **tamanho** do erro: use `absoluto( )`.', 'Errors above cancelled errors below, leaving almost zero. That shows the sample does not lean to any side, but the question is the **size** of the error: use `abs( )`.'] },
        { troca: [['fatia(embaralhe(populacao), 1, n)', 'fatia(populacao, 1, n)']], diz: ['Todas as repetições usam os mesmos `n` primeiros valores. Sem `embaralhe`, não há sorteio: é a mesma amostra centenas de vezes.', 'Every repetition uses the same first `n` values. Without `shuffle` there is no draw: it is the same sample hundreds of times.'] },
      ],
      dicas: [['O que acontece em uma repetição? Escreva essa parte primeiro, sem laço.', 'What happens in one repetition? Write that part first, with no loop.'], ['Em cada volta: `amostra ← fatia(embaralhe(populacao), 1, n)` e some `absoluto(soma(amostra) / n - verdade)`. No fim, divida por `vezes`.', 'On each turn: `amostra ← fatia(embaralhe(populacao), 1, n)` and add `absoluto(soma(amostra) / n - verdade)`. At the end, divide by `vezes`.']] },
    { id: 'orcamento', tipo: 'escolha', titulo: ['O orçamento dobrou', 'The budget doubled'],
      texto: ['Com 25 coletas por camada, o erro médio é de 0,40 mg/L. A direção oferece verba para 50 e quer saber o que ganha. O que você responde?', 'With 25 samples per layer, the mean error is 0.40 mg/L. Management offers funds for 50 and wants to know what it gains. What do you answer?'],
      opcoes: [
        [['O erro cai para perto de 0,28. Para chegar a 0,20 seriam precisas umas 100 coletas por camada.', 'The error drops to about 0.28. Getting to 0.20 would take around 100 samples per layer.'], ['Isso. O erro cai com a raiz do tamanho: o dobro de coletas divide por 1,41, e só o quádruplo divide por 2.', 'Right. The error falls with the square root of the size: twice the samples divides it by 1.41, and only four times as many divides it by 2.'], true],
        [['O erro cai para 0,20, porque com o dobro de dados cada coleta passa a errar a metade do que errava.', 'The error drops to 0.20, because with twice the data each sample is off by half of what it was before.'], ['É a conta que todo mundo faz de cabeça, e ela promete demais. Compare n = 4 e n = 16 na etapa anterior: quatro vezes mais dados, cerca de metade do erro.', 'It is the sum everyone does in their head, and it promises too much. Compare n = 4 and n = 16 in the previous step: four times the data, about half the error.']],
        [['O erro não muda, porque amostra maior só ajuda quando a população da baía também cresce junto.', 'The error does not change, because a larger sample only helps when the population of the bay grows along with it.'], ['Quando a população é bem maior que a amostra, o tamanho dela quase não importa. O que manda é o tamanho da amostra e o quanto os valores variam.', 'When the population is much larger than the sample, its size hardly matters. What rules is the sample size and how much the values vary.']],
      ],
      dicas: [['Volte aos números da etapa anterior: o que aconteceu com o erro quando n passou de 4 para 16?', 'Go back to the numbers from the previous step: what happened to the error when n went from 4 to 16?'], ['O erro se divide pela raiz de quanto a amostra cresceu. A raiz de 2 é cerca de 1,41.', 'The error is divided by the square root of how much the sample grew. The square root of 2 is about 1.41.']] },
    { id: 'estimar', tipo: 'codigo', final: true, titulo: ['Uma estimativa honesta', 'An honest estimate'], funcao: 'estimar',
      texto: ['No mês real, alguma camada fica sem coleta suficiente. Escreva `estimar(coletas, volumes, minimo_de_coletas)`, que devolve um mapa com três campos: `cobertura` (soma dos volumes das camadas com pelo menos `minimo_de_coletas` coletas), `media` (média ponderada **só dessas camadas**, com os pesos refeitos para somarem 1) e `faltam` (lista das camadas que ficaram de fora, na ordem do mapa). Se nenhuma camada servir, `media` é `nada` e `cobertura` é 0.', 'In a real month, some layer ends up without enough samples. Write `estimar(coletas, volumes, minimo_de_coletas)`, which returns a map with three fields: `cobertura` (sum of the volumes of layers with at least `minimo_de_coletas` samples), `media` (weighted mean of **only those layers**, with the weights rescaled to add up to 1) and `faltam` (list of the layers left out, in map order). If no layer qualifies, `media` is `nada` and `cobertura` is 0.'],
      inicio: `função estimar(coletas, volumes, minimo_de_coletas):
    # escreva aqui
    devolva {media: nada, cobertura: 0, faltam: []}

mostre(estimar(coletas, volumes, 2))
mostre(estimar(coletas, volumes, 3))`,
      solucao: `função valores_da_camada(coletas, camada):
    valores ← []
    para cada c em coletas:
        se c.camada = camada:
            acrescente(valores, c.oxigenio)
    devolva valores

função estimar(coletas, volumes, minimo_de_coletas):
    total ← 0
    cobertura ← 0
    faltam ← []
    para cada camada em volumes:
        valores ← valores_da_camada(coletas, camada)
        se tamanho(valores) >= minimo_de_coletas:
            total ← total + volumes[camada] * soma(valores) / tamanho(valores)
            cobertura ← cobertura + volumes[camada]
        senão:
            acrescente(faltam, camada)
    media ← nada
    se cobertura > 0:
        media ← total / cobertura
    devolva {media: media, cobertura: cobertura, faltam: faltam}

mostre(estimar(coletas, volumes, 2))
mostre(estimar(coletas, volumes, 3))`,
      casos: [[['Falta gente no fundo', 'The bottom is under-sampled'], [[{ camada: 'superfície', oxigenio: 8 }, { camada: 'superfície', oxigenio: 9 }, { camada: 'meio', oxigenio: 5 }, { camada: 'meio', oxigenio: 6 }, { camada: 'fundo', oxigenio: 2 }], { superfície: 0.1, meio: 0.3, fundo: 0.6 }, 2]], [['Todas as camadas servem', 'Every layer qualifies'], [[{ camada: 'superfície', oxigenio: 8 }, { camada: 'fundo', oxigenio: 2 }], { superfície: 0.25, fundo: 0.75 }, 1]], [['Nenhuma camada serve', 'No layer qualifies'], [[], { superfície: 0.4, fundo: 0.6 }, 1]]],
      gerar: r => { const a = r.int(1, 8), b = r.int(1, 9 - a); return [r.lista(r.int(0, 14), () => ({ camada: r.um(['superfície', 'meio', 'fundo']), oxigenio: r.dec(1, 9) })), { superfície: a / 10, meio: b / 10, fundo: (10 - a - b) / 10 }, r.int(1, 4)]; }, quantos: 20,
      tipicos: [
        { troca: [['media ← total / cobertura', 'media ← total']], diz: ['Quando falta uma camada, os pesos que restam não somam 1, e a média encolhe. Divida o total pela `cobertura` para refazer os pesos.', 'When a layer is missing, the remaining weights do not add up to 1, and the mean shrinks. Divide the total by `coverage` to rescale the weights.'] },
        { troca: [['tamanho(valores) >= minimo_de_coletas', 'tamanho(valores) > minimo_de_coletas']], diz: ['"Pelo menos" inclui o próprio mínimo: use `>=`.', '"At least" includes the minimum itself: use `>=`.'] },
        { troca: [['    media ← nada\n    se cobertura > 0:\n        media ← total / cobertura\n', '    media ← total / cobertura\n']], diz: ['Quando nenhuma camada serve, a cobertura é 0 e a divisão quebra. Nesse caso a média é `nada`.', 'When no layer qualifies, coverage is 0 and the division breaks. In that case the mean is `none`.'] },
      ],
      dicas: [['Para cada camada há dois destinos: entra na conta ou vai para `faltam`. O que decide?', 'Each layer has two destinations: it enters the calculation or goes to `faltam`. What decides?'], ['Some `volumes[camada] * média` em `total` e `volumes[camada]` em `cobertura` só para as que têm coletas suficientes. No fim, `media ← total / cobertura`, se a cobertura passar de 0.', 'Add `volumes[camada] * mean` to `total` and `volumes[camada]` to `cobertura` only for the ones with enough samples. At the end, `media ← total / cobertura`, if coverage is above 0.']] },
  ],
  fim: {
    limites: ['A ponderação confia nos volumes. Se eles estiverem velhos ou errados, o erro entra com cara de precisão. E ela não corrige coleta enviesada dentro da própria camada.', 'Weighting trusts the volumes. If they are old or wrong, the error comes in looking precise. And it does not correct biased sampling within the layer itself.'],
    trabalho: ['Pesquisas eleitorais, censos por amostra e estudos de satisfação publicam resultados ponderados. A pergunta profissional é sempre a mesma: ponderado por quê, com pesos de quando, e quem ficou de fora?', 'Opinion polls, sample censuses and satisfaction studies publish weighted results. The professional question is always the same: weighted by what, with weights from when, and who was left out?'],
    ponte: ['Finch.stat aprofunda amostragem, margem de erro e intervalos de confiança.', 'Finch.stat goes deeper into sampling, margins of error and confidence intervals.'], curso: ['Finch.stat', 'finch-stat'],
  },
};
