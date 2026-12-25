// Mundo 10 · séries no tempo: média móvel, comparação com o ano anterior, sazonalidade, eixo cortado, Simpson e previsão.
const EST = [4, 3.5, 2, 0, -2, -3.5, -4, -3.5, -2, 0, 2, 3.5];
const RU = [0.2, -0.1, 0.1, -0.2, 0, 0.1, -0.1, 0.2, 0, -0.1, 0.1, -0.2];
const TEMP = Array.from({ length: 36 }, (_, i) => Number((20 + EST[i % 12] + 0.04 * i + RU[(i * 5) % 12]).toFixed(1)));
const serie = (r, n) => { const a = r.dec(5, 25), t = r.dec(-0.2, 0.2, 2); return r.lista(n, i => Number((a + 4 * Math.cos(i * Math.PI / 6) + t * i + (r() - 0.5)).toFixed(1))); };
export default {
  id: 'av-serie', n: 6, mundo: 10, prof: 2400, min: 50,
  titulo: ['O gráfico que engana', 'The chart that misleads'],
  resumo: ['Separe tendência de estação do ano, desmonte um eixo cortado e ache a inversão ao juntar grupos.', 'Separate trend from season, take a cropped axis apart and find the reversal when groups are merged.'],
  dic: { temperaturas: 'temperatures', serie: 'series', janela: 'window', media_movel: 'moving_average', saida: 'result', mudanca_anual: 'yearly_change', indice_sazonal: 'seasonal_index', media: 'mean', mes: 'month', anos: 'years', total: 'total', inverte: 'reverses', grupos: 'groups', g: 'g', sucessos_a: 'successes_a', total_a: 'total_a', sucessos_b: 'successes_b', total_b: 'total_b', grupo: 'group', raso: 'shallow', meio: 'middle', fundo: 'deep', placar: 'score', previsao: 'forecast', meses: 'months', aumento: 'increase', completa: 'full', valor: 'value', n: 'n', a: 'a', b: 'b', ta: 'ta', tb: 'tb', 'escreva aqui': 'write here', 'janeiro de cada ano': 'January of each year', 'janeiro contra julho': 'January versus July', diferencas: 'differences', inicio: 'start', quantas: 'how_many', lista: 'list' },
  dados: { temperaturas: TEMP },
  vista: [{ nome: 'temperaturas', tipo: 'linha', legenda: ['Temperatura média mensal da superfície, 3 anos a partir de janeiro (°C, dados simulados, hemisfério sul)', 'Monthly mean surface temperature, 3 years starting in January (°C, simulated data, southern hemisphere)'] }],
  caso: [
    ['A Lumen publicou um alerta: "a água esfriou 8 graus em seis meses". Os números estavam certos: janeiro tinha 24 e julho, 16. Só que julho é inverno. Uma semana depois ela publicou outro: "a água voltou a esquentar".', 'Lumen published an alert: "the water cooled by 8 degrees in six months". The numbers were right: January had 24 and July, 16. Except that July is winter. A week later it published another: "the water is warming again".'],
    ['Enquanto isso, a mudança que importa passou em silêncio: janeiro de um ano comparado com o janeiro anterior está meio grau mais quente, todo ano. Séries no tempo misturam três coisas: a tendência, a estação e o ruído. Você vai separar.', 'Meanwhile, the change that matters went by in silence: January compared with the previous January is half a degree warmer, every year. Time series mix three things: trend, season and noise. You are going to separate them.'],
  ],
  licao: [
    { h: ['Compare o comparável', 'Compare like with like'], p: ['A estação se repete a cada 12 meses. Se você compara um mês com o **mesmo mês do ano anterior**, a estação aparece dos dois lados e some na subtração. O que sobra é a mudança de verdade, mais um pouco de ruído.', 'The season repeats every 12 months. If you compare a month with the **same month of the previous year**, the season appears on both sides and vanishes in the subtraction. What is left is the real change, plus a little noise.'] },
    { codigo: `mostre("janeiro contra julho", temperaturas[1], temperaturas[7])
para cada i em [1, 13, 25]:
    mostre("janeiro de cada ano", temperaturas[i])`, p: ['A primeira linha é o alerta da Lumen. As outras três são a notícia de verdade: 24,2, depois 24,7, depois 25,2.', 'The first line is Lumen’s alert. The other three are the real news: 24.2, then 24.7, then 25.2.'] },
    { h: ['Alisar com média móvel', 'Smoothing with a moving average'], p: ['Troque cada ponto pela média de uma janela de pontos vizinhos. O ruído encolhe, porque uns erros anulam outros. Se a janela tiver exatamente 12 meses, cada média leva um verão e um inverno inteiros, e a estação também some. O preço: a série fica mais curta e reage com atraso.', 'Replace each point by the mean of a window of neighbouring points. Noise shrinks, because some errors cancel others. If the window is exactly 12 months, each mean takes in a whole summer and a whole winter, and the season vanishes too. The price: the series gets shorter and reacts late.'] },
    { h: ['O todo pode desmentir as partes', 'The whole can contradict the parts'], p: ['Se um filtro ganha em água rasa e também ganha em água funda, ele ganha no total? Nem sempre. Se ele foi mais usado no lugar difícil, o total dele cai por causa do **lugar**. Chama-se paradoxo de Simpson, e a saída é comparar dentro de cada grupo.', 'If a filter wins in shallow water and also wins in deep water, does it win overall? Not always. If it was used more often in the difficult place, its total drops because of the **place**. This is called Simpson’s paradox, and the way out is to compare within each group.'] },
  ],
  etapas: [
    { id: 'eixo', tipo: 'numeros', titulo: ['O eixo que começa em 95', 'The axis that starts at 95'],
      texto: ['Um gráfico de barras mostra a pureza da água: filtro antigo 96%, filtro novo 98%. O eixo começa em 95 em vez de 0. Quantas vezes a barra nova **parece** mais alta, e quantas vezes ela **é** maior?', 'A bar chart shows water purity: old filter 96%, new filter 98%. The axis starts at 95 instead of 0. How many times taller does the new bar **look**, and how many times larger **is** it?'],
      desenho: { tipo: 'barras', itens: [[['antigo', 'old'], 96], [['novo', 'new'], 98]], base: 95, topo: 99, rotulo: ['pureza (%), eixo a partir de 95', 'purity (%), axis from 95'] },
      campos: [
        { rotulo: ['Altura desenhada da barra antiga (96 menos o começo do eixo)', 'Drawn height of the old bar (96 minus the axis start)'], r: 1, erros: [[96, ['A barra vai do começo do eixo até o valor. O eixo começa em 95.', 'The bar goes from the start of the axis to the value. The axis starts at 95.']]] },
        { rotulo: ['Quantas vezes a barra nova parece mais alta', 'How many times taller the new bar looks'], r: 3, erros: [[2, ['2 é a diferença entre os valores. A pergunta é a razão entre as alturas desenhadas: 3 e 1.', '2 is the difference between the values. The question is the ratio of the drawn heights: 3 and 1.']]] },
        { rotulo: ['Quantas vezes o valor é maior de fato (duas casas)', 'How many times larger the value really is (two decimals)'], r: 1.02, tol: 0.005, erros: [[2, ['É a diferença em pontos percentuais. A razão é 98 dividido por 96.', 'That is the difference in percentage points. The ratio is 98 divided by 96.']], [1, ['Quase. Com duas casas, 98 ÷ 96 = 1,02.', 'Close. With two decimals, 98 ÷ 96 = 1.02.']]] },
      ],
      certo: ['No desenho, uma diferença de 2% vira uma barra três vezes mais alta. Em barras, o olho lê o comprimento, e por isso o eixo precisa começar em zero. Em linhas, cortar o eixo é aceitável, desde que esteja escrito.', 'In the drawing, a 2% difference becomes a bar three times taller. In bars, the eye reads length, so the axis must start at zero. In line charts, cropping the axis is acceptable as long as it is stated.'],
      dicas: [['Meça as barras a partir do 95, e não do 0.', 'Measure the bars from 95, not from 0.'], ['Desenhadas, elas têm 1 e 3 de altura. De verdade, 98 ÷ 96.', 'As drawn, they are 1 and 3 tall. In reality, 98 ÷ 96.']] },
    { id: 'movel', tipo: 'codigo', titulo: ['Média móvel', 'Moving average'], funcao: 'media_movel',
      texto: ['Escreva `media_movel(serie, janela)`: a lista das médias de cada trecho de `janela` valores seguidos. Só entram janelas completas: com 36 meses e janela 12, saem 25 médias. Se a janela não couber na série, devolva a lista vazia.', 'Write `media_movel(serie, janela)`: the list of means of each stretch of `janela` consecutive values. Only full windows count: with 36 months and a window of 12, you get 25 means. If the window does not fit in the series, return the empty list.'],
      inicio: `função media_movel(serie, janela):
    saida ← []
    # escreva aqui
    devolva saida

mostre(media_movel([2, 4, 6, 8], 2))
mostre(media_movel(temperaturas, 12))`,
      solucao: `função media_movel(serie, janela):
    saida ← []
    para i de 1 até tamanho(serie) - janela + 1:
        acrescente(saida, soma(fatia(serie, i, i + janela - 1)) / janela)
    devolva saida

mostre(media_movel([2, 4, 6, 8], 2))
mostre(media_movel(temperaturas, 12))`,
      outras: [`função media_movel(serie, janela):
    saida ← []
    total ← 0
    para i de 1 até tamanho(serie):
        total ← total + serie[i]
        se i > janela:
            total ← total - serie[i - janela]
        se i >= janela:
            acrescente(saida, total / janela)
    devolva saida`],
      desenho: (v, [serie, w]) => (Array.isArray(v) ? { tipo: 'linhas', series: [{ nome: ['série', 'series'], ys: serie }, { nome: ['média móvel', 'moving average'], ys: v, x0: w - 1 }] } : null), casoDoDesenho: 0,
      casos: [[['Três anos, janela de 12 meses', 'Three years, 12-month window'], [TEMP, 12]], [['Quatro valores, janela 2', 'Four values, window 2'], [[2, 4, 6, 8], 2]], [['Janela maior que a série', 'Window larger than the series'], [[1, 2], 5]], [['Janela do tamanho da série', 'Window as long as the series'], [[3, 6, 9], 3]]],
      gerar: r => [r.lista(r.int(1, 15), () => r.int(0, 40)), r.int(1, 6)], tol: 1e-5,
      tipicos: [
        { troca: [['tamanho(serie) - janela + 1', 'tamanho(serie) - janela']], diz: ['Falta a última janela. Com 4 valores e janela 2, os trechos são 1-2, 2-3 e 3-4: três, que é 4 - 2 + 1.', 'The last window is missing. With 4 values and window 2, the stretches are 1-2, 2-3 and 3-4: three, which is 4 - 2 + 1.'] },
        { troca: [['tamanho(serie) - janela + 1', 'tamanho(serie)']], diz: ['No fim da série, a janela passa da borda e soma menos valores do que divide. Pare em `tamanho(serie) - janela + 1`.', 'At the end of the series the window goes over the edge and adds fewer values than it divides by. Stop at `size(series) - window + 1`.'] },
        { troca: [['i + janela - 1', 'i + janela']], diz: ['Cada trecho está com um valor a mais. De `i` até `i + janela - 1` há exatamente `janela` valores.', 'Each stretch has one value too many. From `i` to `i + window - 1` there are exactly `window` values.'] },
      ],
      dicas: [['Em que posição começa a última janela completa?', 'At which position does the last full window start?'], ['Para `i` de 1 até `tamanho(serie) - janela + 1`, a média de `fatia(serie, i, i + janela - 1)`.', 'For `i` from 1 to `tamanho(serie) - janela + 1`, the mean of `fatia(serie, i, i + janela - 1)`.']] },
    { id: 'anual', tipo: 'codigo', titulo: ['Contra o mesmo mês', 'Against the same month'], funcao: 'mudanca_anual',
      texto: ['Escreva `mudanca_anual(serie)`: uma lista com a diferença entre cada mês e o **mesmo mês do ano anterior**, a partir do 13º mês. Com 36 meses saem 24 diferenças. Com 12 meses ou menos, a lista vazia. Rode com `temperaturas` e procure a estação do ano no resultado.', 'Write `mudanca_anual(serie)`: a list with the difference between each month and the **same month of the previous year**, starting at the 13th month. With 36 months you get 24 differences. With 12 months or fewer, the empty list. Run it with `temperaturas` and look for the season in the result.'],
      inicio: `função mudanca_anual(serie):
    saida ← []
    para i de 2 até tamanho(serie):
        acrescente(saida, serie[i] - serie[i - 1])
    devolva saida

mostre(mudanca_anual(temperaturas))`,
      solucao: `função mudanca_anual(serie):
    saida ← []
    para i de 13 até tamanho(serie):
        acrescente(saida, serie[i] - serie[i - 12])
    devolva saida

mostre(mudanca_anual(temperaturas))`,
      desenho: v => (Array.isArray(v) ? { tipo: 'linhas', series: [{ nome: ['mudança em 12 meses', '12-month change'], ys: v }], zero: true } : null),
      casos: [[['As temperaturas da baía', 'The bay temperatures'], [TEMP]], [['Um ano só', 'A single year'], [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]]], [['Treze meses', 'Thirteen months'], [[5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9]]]],
      gerar: r => [serie(r, r.int(8, 40))], tol: 1e-5,
      tipicos: [
        { codigo: `função mudanca_anual(serie):\n    saida ← []\n    para i de 2 até tamanho(serie):\n        acrescente(saida, serie[i] - serie[i - 1])\n    devolva saida`, diz: ['Esta é a mudança de um mês para o outro, e ela mede principalmente a estação chegando. Compare com `serie[i - 12]`.', 'This is the change from one month to the next, and it mostly measures the season arriving. Compare with `series[i - 12]`.'] },
        { troca: [['serie[i] - serie[i - 12]', 'serie[i - 12] - serie[i]']], diz: ['O sinal está trocado: esquentar precisa dar positivo. É o mês atual menos o do ano anterior.', 'The sign is flipped: warming must be positive. It is the current month minus last year’s.'] },
      ],
      dicas: [['Qual é o primeiro mês que tem um "mesmo mês do ano passado"?', 'Which is the first month that has a "same month last year"?'], ['Comece em 13 e subtraia `serie[i - 12]`.', 'Start at 13 and subtract `serie[i - 12]`.']] },
    { id: 'indice', tipo: 'codigo', titulo: ['O desenho da estação', 'The shape of the season'], funcao: 'indice_sazonal',
      texto: ['Quanto cada mês costuma ficar acima ou abaixo da média? Escreva `indice_sazonal(serie)`, para uma série com anos completos: uma lista de 12 números, em que o de janeiro é a média de todos os janeiros menos a média da série inteira, e assim por diante.', 'How far above or below the mean does each month usually sit? Write `indice_sazonal(serie)`, for a series of full years: a list of 12 numbers, where January’s is the mean of all Januaries minus the mean of the whole series, and so on.'],
      inicio: `função indice_sazonal(serie):
    media ← soma(serie) / tamanho(serie)
    anos ← inteiro(tamanho(serie) / 12)
    saida ← []
    para mes de 1 até 12:
        # escreva aqui
        acrescente(saida, serie[mes] - media)
    devolva saida

mostre(indice_sazonal(temperaturas))`,
      solucao: `função indice_sazonal(serie):
    media ← soma(serie) / tamanho(serie)
    anos ← inteiro(tamanho(serie) / 12)
    saida ← []
    para mes de 1 até 12:
        total ← 0
        para k de 0 até anos - 1:
            total ← total + serie[mes + 12 * k]
        acrescente(saida, total / anos - media)
    devolva saida

mostre(indice_sazonal(temperaturas))`,
      outras: [`função indice_sazonal(serie):
    lista ← [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    n ← tamanho(serie)
    media ← soma(serie) / n
    para i de 1 até n:
        mes ← (i - 1) resto 12 + 1
        lista[mes] ← lista[mes] + (serie[i] - media) / (n / 12)
    devolva lista`],
      desenho: v => (Array.isArray(v) ? { tipo: 'barras', itens: v.map((x, i) => [String(i + 1), x]), rotulo: ['mês: distância da média', 'month: distance from the mean'] } : null),
      casos: [[['Três anos da baía', 'Three years of the bay'], [TEMP]], [['Um ano só', 'A single year'], [TEMP.slice(0, 12)]]],
      gerar: r => [serie(r, 12 * r.int(1, 4))], tol: 1e-5, quantos: 8,
      tipicos: [
        { codigo: `função indice_sazonal(serie):\n    media ← soma(serie) / tamanho(serie)\n    saida ← []\n    para mes de 1 até 12:\n        acrescente(saida, serie[mes] - media)\n    devolva saida`, diz: ['Só o primeiro ano entrou. Um janeiro sozinho pode ter sido estranho: junte todos os janeiros, que ficam nas posições 1, 13, 25…', 'Only the first year went in. A single January may have been odd: gather all Januaries, at positions 1, 13, 25…'] },
        { troca: [['total / anos - media', 'total / anos']], diz: ['Esta é a média de cada mês. Falta subtrair a média da série toda, para ver quanto o mês foge dela.', 'This is each month’s mean. You still need to subtract the mean of the whole series, to see how far the month strays from it.'] },
      ],
      dicas: [['Se janeiro está na posição 1, em que posições estão os outros janeiros?', 'If January is at position 1, where are the other Januaries?'], ['`serie[mes + 12 * k]`, com `k` de 0 até `anos - 1`. Some, divida por `anos` e subtraia `media`.', '`serie[mes + 12 * k]`, with `k` from 0 to `anos - 1`. Add, divide by `anos` and subtract `media`.']] },
    { id: 'simpson', tipo: 'codigo', titulo: ['O todo contra as partes', 'The whole against the parts'], funcao: 'inverte',
      dados: { grupos: [{ grupo: 'raso', sucessos_a: 81, total_a: 87, sucessos_b: 234, total_b: 270 }, { grupo: 'fundo', sucessos_a: 192, total_a: 263, sucessos_b: 55, total_b: 80 }] }, vista: [{ nome: 'grupos', legenda: ['Coletas bem-sucedidas dos filtros A e B, por profundidade. A história é inventada; os números são de um estudo real de 1986 sobre pedras nos rins', 'Successful samples for filters A and B, by depth. The story is made up; the numbers come from a real 1986 study on kidney stones'] }],
      texto: ['Escreva `inverte(grupos)`: `verdadeiro` se um dos filtros tem taxa de sucesso maior em **todos** os grupos e mesmo assim tem taxa menor (ou igual) no **total**. Taxa é sucessos dividido por total. Vale para A ganhando nos grupos e também para B. Os totais nunca são 0.', 'Write `inverte(grupos)`: `verdadeiro` if one of the filters has a higher success rate in **every** group and yet a lower (or equal) rate **overall**. The rate is successes divided by total. It applies to A winning in the groups and also to B. Totals are never 0.'],
      inicio: `função inverte(grupos):
    # escreva aqui
    devolva falso

mostre(inverte(grupos))`,
      solucao: `função inverte(grupos):
    placar ← 0
    a ← 0
    b ← 0
    ta ← 0
    tb ← 0
    para cada g em grupos:
        se g.sucessos_a / g.total_a > g.sucessos_b / g.total_b:
            placar ← placar + 1
        se g.sucessos_a / g.total_a < g.sucessos_b / g.total_b:
            placar ← placar - 1
        a ← a + g.sucessos_a
        ta ← ta + g.total_a
        b ← b + g.sucessos_b
        tb ← tb + g.total_b
    se placar = tamanho(grupos) E a / ta <= b / tb:
        devolva verdadeiro
    se placar = -tamanho(grupos) E b / tb <= a / ta:
        devolva verdadeiro
    devolva falso

mostre(inverte(grupos))`,
      casos: [[['Os dois filtros do exemplo', 'The two example filters'], [[{ grupo: 'raso', sucessos_a: 81, total_a: 87, sucessos_b: 234, total_b: 270 }, { grupo: 'fundo', sucessos_a: 192, total_a: 263, sucessos_b: 55, total_b: 80 }]]], [['A ganha em tudo', 'A wins everywhere'], [[{ grupo: 'raso', sucessos_a: 9, total_a: 10, sucessos_b: 5, total_b: 10 }, { grupo: 'fundo', sucessos_a: 6, total_a: 10, sucessos_b: 2, total_b: 10 }]]], [['Cada um ganha em um grupo', 'Each one wins a group'], [[{ grupo: 'raso', sucessos_a: 9, total_a: 10, sucessos_b: 5, total_b: 10 }, { grupo: 'fundo', sucessos_a: 1, total_a: 10, sucessos_b: 2, total_b: 10 }]]], [['A ganha em dois de três', 'A wins two out of three'], [[{ grupo: 'raso', sucessos_a: 9, total_a: 10, sucessos_b: 80, total_b: 100 }, { grupo: 'meio', sucessos_a: 5, total_a: 10, sucessos_b: 6, total_b: 10 }, { grupo: 'fundo', sucessos_a: 30, total_a: 100, sucessos_b: 2, total_b: 10 }]]], [['Agora é B que ganha nas partes', 'Now B wins in the parts'], [[{ grupo: 'raso', sucessos_a: 234, total_a: 270, sucessos_b: 81, total_b: 87 }, { grupo: 'fundo', sucessos_a: 55, total_a: 80, sucessos_b: 192, total_b: 263 }]]]],
      gerar: r => { const g = (grupo, base, grande) => { const ta = grande ? r.int(70, 95) : r.int(8, 20), tb = grande ? r.int(8, 20) : r.int(70, 95); const pa = base + 0.06 + r() * 0.05, pb = base; return { grupo, sucessos_a: Math.round(ta * pa), total_a: ta, sucessos_b: Math.round(tb * pb), total_b: tb }; }; const troca = r() < 0.5; const l = [g('raso', 0.8, r() < 0.3), g('fundo', 0.35, r() < 0.7)]; return [troca ? l.map(x => ({ grupo: x.grupo, sucessos_a: x.sucessos_b, total_a: x.total_b, sucessos_b: x.sucessos_a, total_b: x.total_a })) : l]; }, quantos: 24,
      tipicos: [
        { troca: [['    se placar = -tamanho(grupos) E b / tb <= a / ta:\n        devolva verdadeiro\n', '']], diz: ['A inversão está certa quando A ganha nas partes. Falta o caso espelhado: B ganha em todos os grupos e perde no total.', 'The reversal is right when A wins in the parts. The mirrored case is missing: B wins every group and loses overall.'] },
        { troca: [['placar = tamanho(grupos) E a / ta', 'placar > 0 E a / ta'], ['placar = -tamanho(grupos) E b / tb', 'placar < 0 E b / tb']], diz: ['O paradoxo exige vitória em **todos** os grupos, sem empate no meio. Compare o placar com o número de grupos.', 'The paradox requires winning **every** group, with no tie along the way. Compare the score with the number of groups.'] },
        { codigo: `função inverte(grupos):\n    devolva falso`, diz: ['A função sempre diz que não há inversão. No exemplo, compare as taxas: A tem 93% e 73%, B tem 87% e 69%. E no total?', 'The function always says there is no reversal. In the example, compare the rates: A has 93% and 73%, B has 87% and 69%. And overall?'] },
      ],
      dicas: [['Você precisa de duas coisas no fim do laço: quem ganhou em cada grupo e as somas de cada filtro.', 'You need two things at the end of the loop: who won each group and the sums for each filter.'], ['Some 1 no `placar` quando A ganha o grupo e tire 1 quando perde. Se `placar = tamanho(grupos)`, A ganhou todos; se for o negativo, foi B. Compare com `a / ta` e `b / tb`.', 'Add 1 to `placar` when A wins the group and take 1 when it loses. If `placar = tamanho(grupos)`, A won them all; if it is the negative, B did. Compare with `a / ta` and `b / tb`.']] },
    { id: 'previsao', tipo: 'codigo', final: true, titulo: ['O próximo ano', 'Next year'], funcao: 'previsao',
      texto: ['Uma previsão simples e difícil de bater: cada mês futuro é o **mesmo mês do ano anterior** mais o `aumento` anual. O `aumento` é a média das 12 últimas mudanças em 12 meses da série conhecida (a média dos 12 últimos meses menos a média dos 12 antes deles). Escreva `previsao(serie, meses)`: a lista com os próximos `meses` valores. Se passar de 12 meses, use os valores já previstos como ano anterior. A série tem pelo menos 24 meses.', 'A simple forecast that is hard to beat: each future month is the **same month of the previous year** plus the yearly `aumento`. The `aumento` is the mean of the last 12 twelve-month changes in the known series (the mean of the last 12 months minus the mean of the 12 before them). Write `previsao(serie, meses)`: the list with the next `meses` values. Beyond 12 months, use the values already forecast as the previous year. The series has at least 24 months.'],
      inicio: `função previsao(serie, meses):
    # escreva aqui
    devolva []

mostre(previsao(temperaturas, 12))`,
      solucao: `função previsao(serie, meses):
    n ← tamanho(serie)
    aumento ← 0
    para i de n - 11 até n:
        aumento ← aumento + (serie[i] - serie[i - 12]) / 12
    completa ← serie + []
    para k de 1 até meses:
        acrescente(completa, completa[n + k - 12] + aumento)
    devolva fatia(completa, n + 1, n + meses)

mostre(previsao(temperaturas, 12))`,
      outras: [`função previsao(serie, meses):
    n ← tamanho(serie)
    aumento ← (soma(fatia(serie, n - 11, n)) - soma(fatia(serie, n - 23, n - 12))) / 12
    saida ← []
    para k de 1 até meses:
        se k <= 12:
            acrescente(saida, serie[n - 12 + k] + aumento)
        senão:
            acrescente(saida, saida[k - 12] + aumento)
    devolva saida`],
      desenho: (v, [s]) => (Array.isArray(v) ? { tipo: 'linhas', series: [{ nome: ['medido', 'measured'], ys: s }, { nome: ['previsto', 'forecast'], ys: v, x0: s.length }] } : null),
      casos: [[['O ano que vem na baía', 'Next year in the bay'], [TEMP, 12]], [['Um mês só', 'A single month'], [TEMP, 1]], [['Dois anos à frente', 'Two years ahead'], [TEMP, 24]]],
      gerar: r => [serie(r, r.int(24, 40)), r.int(1, 20)], tol: 1e-5,
      tipicos: [
        { troca: [['completa[n + k - 12] + aumento', 'completa[n + k - 12]']], diz: ['Você repetiu o ano anterior, sem a tendência. Some o `aumento` anual a cada mês.', 'You repeated the previous year, without the trend. Add the yearly `increase` to each month.'] },
        { troca: [['completa[n + k - 12] + aumento', 'completa[n + k - 1] + aumento']], diz: ['Você partiu do **mês** anterior, e a estação do ano sumiu da previsão. Parta do mesmo mês do ano anterior: 12 posições atrás.', 'You started from the previous **month**, and the season vanished from the forecast. Start from the same month of the previous year: 12 positions back.'] },
        { troca: [['(serie[i] - serie[i - 12]) / 12', '(serie[i] - serie[i - 12])']], diz: ['Você somou as 12 mudanças e não tirou a média: o aumento saiu 12 vezes maior.', 'You added the 12 changes and did not take the mean: the increase came out 12 times too large.'] },
      ],
      dicas: [['Que número representa a tendência, e que valor do passado já traz a estação embutida?', 'Which number represents the trend, and which past value already has the season built in?'], ['Copie a série para `completa` e vá acrescentando `completa[n + k - 12] + aumento`. Assim, depois do 12º mês, a posição já aponta para um valor previsto.', 'Copy the series into `completa` and keep appending `completa[n + k - 12] + aumento`. That way, after the 12th month, the position already points to a forecast value.']] },
  ],
  fim: {
    limites: ['O desenho da estação carrega um pouco da tendência: numa série que sobe, dezembro ganha uns meses de subida sobre janeiro. Quem precisa de mais cuidado tira a tendência antes. A previsão supõe que a estação e a tendência continuam como estão. Uma mudança brusca só aparece depois de meses. E três anos são pouco para falar de clima: aqui dá para falar da série, e não do oceano.', 'The shape of the season carries a little of the trend: in a rising series, December gets a few months of rise over January. When more care is needed, the trend is removed first. The forecast assumes that season and trend carry on as they are. A sudden change only shows up months later. And three years is very little to talk about climate: here you can speak about the series, not about the ocean.'],
    trabalho: ['Chama-se previsão sazonal ingênua com tendência, e é uma linha de base comum em equipes de previsão. Se um modelo caro não ganha dela, é difícil justificar o preço.', 'It is called a seasonal naive forecast with drift, and it is a common baseline in forecasting teams. If an expensive model does not beat it, its price is hard to justify.'],
    ponte: ['Owl.bi leva a leitura e a construção de gráficos honestos aos painéis de uma empresa.', 'Owl.bi takes reading and building honest charts to a company’s dashboards.'], curso: ['Owl.bi', 'owl-bi'],
  },
};
