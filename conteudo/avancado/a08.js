// Mundo 12 · permutação e reamostragem: o acaso faria isso sozinho?
const media = v => v.reduce((a, b) => a + b, 0) / v.length;
const combina = (a, b) => { // valor-p exato por enumeração (grupos pequenos)
  const t = [...a, ...b], n = t.length, k = a.length, tot = t.reduce((x, y) => x + y, 0), obs = Math.abs(media(b) - media(a)); let c = 0, m = 0;
  const vai = (i, f, s) => { if (f === k) { m++; if (Math.abs((tot - s) / (n - k) - s / k) >= obs - 1e-9) c++; return; } if (n - i < k - f) return; vai(i + 1, f + 1, s + t[i]); vai(i + 1, f, s); };
  vai(0, 0, 0); return c / m;
};
const SEM_UM = ['A contagem está no caminho. Falta incluir o resultado observado, que também é um dos arranjos possíveis: devolva `(tao_grandes + 1) / (vezes + 1)`. Sem isso, o valor-p pode sair zero, e zero diria "impossível".', 'The count is on track. You still need to include the observed result, which is also one of the possible arrangements: return `(as_large + 1) / (times + 1)`. Without it the p-value may come out as zero, and zero would say "impossible".'];
const dentro = (r, n, m) => r.lista(n, () => Math.max(0, Math.round(r.normal(m, 6))));
export default {
  id: 'av-permutacao', n: 8, mundo: 12, prof: 2600, min: 50,
  titulo: ['Embaralhe e veja', 'Shuffle and see'],
  resumo: ['Teste uma diferença embaralhando os rótulos, meça a incerteza e decida com um critério escrito antes.', 'Test a difference by shuffling the labels, measure the uncertainty and decide by a rule written in advance.'],
  dic: { antigo: 'old', novo: 'new', diferenca: 'difference', a: 'a', b: 'b', embaralhar_grupos: 'shuffle_groups', juntos: 'together', valor_p: 'p_value', vezes: 'times', observada: 'observed', tao_grandes: 'as_large', grupos: 'groups', intervalo: 'interval', reamostra: 'resample', medias: 'means', n: 'n', decidir: 'decide', efeito_minimo: 'min_effect', implantar: 'deploy', 'efeito pequeno': 'small effect', inconclusivo: 'inconclusive', p: 'p', media: 'mean', lista: 'list', nova: 'fresh', 'escreva aqui': 'write here', efeito: 'effect', valores: 'values', 'diferença observada': 'observed difference', 'diferença num embaralhamento': 'difference in one shuffle', saida: 'result' },
  dados: { antigo: [42, 38, 51, 45, 40, 47, 44, 39], novo: [48, 52, 46, 55, 43, 50, 57, 49] },
  vista: [{ nome: 'antigo', legenda: ['Larvas capturadas por noite com o filtro antigo (dados simulados)', 'Larvae caught per night with the old filter (simulated data)'] }, { nome: 'novo', legenda: ['Larvas capturadas por noite com o filtro novo, em noites sorteadas', 'Larvae caught per night with the new filter, on randomly assigned nights'] }],
  caso: [
    ['O filtro novo pegou, em média, 6,75 larvas a mais por noite. Foram 8 noites com cada um, sorteadas. O fornecedor já quer assinar a compra de 40 unidades.', 'The new filter caught, on average, 6.75 more larvae per night. There were 8 nights with each, randomly assigned. The supplier already wants a signature for 40 units.'],
    ['Marea faz a pergunta de sempre: noites variam. Se os dois filtros fossem **iguais**, com que frequência o sorteio das noites, sozinho, daria uma diferença desse tamanho? Dá para responder sem fórmula nenhuma. Basta embaralhar.', 'Marea asks the usual question: nights vary. If the two filters were **the same**, how often would the random assignment of nights, on its own, give a difference this large? You can answer it with no formula at all. Just shuffle.'],
  ],
  licao: [
    { h: ['Se o rótulo não importa, trocar não muda nada', 'If the label does not matter, swapping changes nothing'], p: ['Suponha que os filtros são iguais. Então as 16 contagens sairiam as mesmas, e o que decidiu quem é "antigo" e quem é "novo" foi só o sorteio. Junte as 16, embaralhe, chame as 8 primeiras de "antigo" e as outras de "novo", e calcule a diferença. Repita mil vezes: você acaba de ver **o que o acaso costuma fazer**.', 'Suppose the filters are the same. Then the 16 counts would have come out the same, and what decided which is "old" and which is "new" was only the draw. Put the 16 together, shuffle, call the first 8 "old" and the rest "new", and compute the difference. Repeat a thousand times: you have just seen **what chance usually does**.'] },
    { codigo: `função media(valores):
    devolva soma(valores) / tamanho(valores)

mostre("diferença observada", media(novo) - media(antigo))
juntos ← embaralhe(antigo + novo)
para i de 1 até 5:
    juntos ← embaralhe(juntos)
    mostre("diferença num embaralhamento", media(fatia(juntos, 9, 16)) - media(fatia(juntos, 1, 8)))`, p: ['Rode algumas vezes. As diferenças embaralhadas dançam em volta de zero. A pergunta é quantas chegam tão longe quanto 6,75, para qualquer lado.', 'Run it a few times. The shuffled differences dance around zero. The question is how many get as far as 6.75, in either direction.'] },
    { h: ['O valor-p, sem mistério', 'The p-value, with no mystery'], p: ['O **valor-p** é a parte dos embaralhamentos com diferença **tão grande quanto a observada, ou maior**, em qualquer direção. Pequeno quer dizer: "se os filtros fossem iguais, isto seria raro". Ele não é a chance de os filtros serem iguais, nem diz se a diferença é grande o bastante para valer a compra. Um detalhe: o resultado observado também é um dos arranjos possíveis, então ele entra na conta. Some 1 em cima e 1 embaixo: `(tao_grandes + 1) / (vezes + 1)`. Assim o valor-p nunca sai zero.', 'The **p-value** is the share of shuffles with a difference **as large as the observed one, or larger**, in either direction. Small means: "if the filters were the same, this would be rare". It is not the chance that the filters are the same, nor does it say whether the difference is large enough to be worth buying. One detail: the observed result is itself one of the possible arrangements, so it goes into the count. Add 1 to the top and 1 to the bottom: `(tao_grandes + 1) / (vezes + 1)`. That way the p-value never comes out as zero.'] },
    { h: ['Quanto, e com que margem?', 'How much, and give or take what?'], p: ['Para a margem, outra simulação: sorteie, **com repetição**, 8 noites do grupo novo e 8 do antigo, e veja a diferença. Repetindo, você obtém uma faixa de diferenças plausíveis (o intervalo por reamostragem, ou bootstrap). Se a faixa inteira fica acima de zero, os dados apontam para um lado só. Aqui usamos de 5% a 95%: a faixa guarda os 90% do meio.', 'For the margin, another simulation: draw, **with repetition**, 8 nights from the new group and 8 from the old one, and look at the difference. Repeating it gives you a range of plausible differences (the resampling interval, or bootstrap). If the whole range is above zero, the data point one way only. Here we use 5% to 95%: the range holds the middle 90%.'] },
  ],
  etapas: [
    { id: 'embaralhar', tipo: 'codigo', titulo: ['Um embaralhamento', 'One shuffle'], funcao: 'embaralhar_grupos',
      texto: ['Escreva `embaralhar_grupos(a, b)`: junte os dois grupos, embaralhe e devolva uma lista com dois grupos novos, `[primeiro, segundo]`, com os **mesmos tamanhos** de `a` e de `b`. Os grupos podem ter tamanhos diferentes.', 'Write `embaralhar_grupos(a, b)`: put both groups together, shuffle and return a list with two new groups, `[first, second]`, with the **same sizes** as `a` and `b`. The groups may have different sizes.'],
      inicio: `função embaralhar_grupos(a, b):
    juntos ← embaralhe(a + b)
    # escreva aqui
    devolva [a, b]

mostre(embaralhar_grupos(antigo, novo))`,
      solucao: `função embaralhar_grupos(a, b):
    juntos ← embaralhe(a + b)
    n ← tamanho(a)
    devolva [fatia(juntos, 1, n), fatia(juntos, n + 1, tamanho(juntos))]

mostre(embaralhar_grupos(antigo, novo))`,
      outras: [`função embaralhar_grupos(a, b):
    juntos ← embaralhe(a + b)
    saida ← [[], []]
    para i de 1 até tamanho(juntos):
        se i <= tamanho(a):
            acrescente(saida[1], juntos[i])
        senão:
            acrescente(saida[2], juntos[i])
    devolva saida`],
      casos: [[['Os dois filtros', 'The two filters'], [[42, 38, 51, 45, 40, 47, 44, 39], [48, 52, 46, 55, 43, 50, 57, 49]]], [['Tamanhos diferentes', 'Different sizes'], [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], [15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26]]]],
      gerar: r => { const l = r.mistura(r.lista(26, i => i + 1)); const n = r.int(11, 13); return [l.slice(0, n), l.slice(n, n + r.int(11, 13))]; }, quantos: 6,
      confere: (v, [a, b]) => {
        if (!Array.isArray(v) || v.length !== 2 || !v.every(Array.isArray)) return ['Devolva uma lista com duas listas dentro: `[primeiro, segundo]`.', 'Return a list with two lists inside: `[first, second]`.'];
        if (v[0].length !== a.length || v[1].length !== b.length) return [`Os tamanhos vieram ${v[0].length} e ${v[1].length}, e precisam ser ${a.length} e ${b.length}.`, `The sizes came out as ${v[0].length} and ${v[1].length}, and they must be ${a.length} and ${b.length}.`];
        const o = l => [...l].sort((x, y) => x - y).join(); if (o([...v[0], ...v[1]]) !== o([...a, ...b])) return ['Algum valor sumiu ou apareceu duas vezes. Juntos, os grupos novos precisam ter exatamente os valores originais.', 'Some value vanished or appeared twice. Together, the new groups must hold exactly the original values.'];
        if (v[0].join() === a.join() && v[1].join() === b.join()) return ['Os grupos voltaram iguais: o embaralhamento não foi usado.', 'The groups came back the same: the shuffle was not used.'];
        // com 8 e 8 o acaso devolve os mesmos grupos 1 vez em 12.870; com 11 ou mais, menos de 1 em 700 mil
        if (a.length > 10 && o(v[0]) === o(a)) return ['Você embaralhou cada grupo por dentro: ninguém trocou de lado, e a diferença das médias nunca muda. Junte antes de embaralhar.', 'You shuffled each group internally: nobody switched sides, and the difference in means never changes. Put them together before shuffling.'];
        return true;
      },
      tipicos: [
        { codigo: `função embaralhar_grupos(a, b):\n    devolva [embaralhe(a), embaralhe(b)]`, mesma: (v, _, [a]) => Array.isArray(v) && [...(v[0] || [])].sort().join() === [...a].sort().join(), diz: ['Você embaralhou cada grupo por dentro: ninguém trocou de lado, e a diferença das médias nunca muda. Junte antes de embaralhar.', 'You shuffled each group internally: nobody switched sides, and the difference in means never changes. Put them together before shuffling.'] },
        { troca: [['fatia(juntos, n + 1, tamanho(juntos))', 'fatia(juntos, n, tamanho(juntos))']], mesma: (v, _, [a, b]) => Array.isArray(v) && v[1]?.length === b.length + 1, diz: ['O valor da posição `n` entrou nos dois grupos. O segundo começa em `n + 1`.', 'The value at position `n` went into both groups. The second one starts at `n + 1`.'] },
      ],
      dicas: [['Depois de embaralhar tudo junto, quantos valores vão para o primeiro grupo?', 'After shuffling everything together, how many values go to the first group?'], ['`fatia(juntos, 1, n)` e `fatia(juntos, n + 1, tamanho(juntos))`, com `n ← tamanho(a)`.', '`fatia(juntos, 1, n)` and `fatia(juntos, n + 1, tamanho(juntos))`, with `n ← tamanho(a)`.']] },
    { id: 'valor-p', tipo: 'codigo', titulo: ['Quantos chegam tão longe', 'How many get that far'], funcao: 'valor_p', passos: 6e6,
      texto: ['Escreva `valor_p(a, b, vezes)`: conte em quantos dos `vezes` embaralhamentos a diferença entre as médias, **sem sinal**, é maior ou igual à observada, e devolva `(tao_grandes + 1) / (vezes + 1)`. O 1 a mais é o próprio resultado observado. Uma dica de precisão: compare com `observada - 0.000001`, porque contas com decimais podem dar 6.7499999 no lugar de 6.75.', 'Write `valor_p(a, b, vezes)`: count in how many of the `vezes` shuffles the difference between the means, **with no sign**, is greater than or equal to the observed one, and return `(tao_grandes + 1) / (vezes + 1)`. The extra 1 is the observed result itself. A precision tip: compare with `observada - 0.000001`, because decimal arithmetic may give 6.7499999 instead of 6.75.'],
      inicio: `função media(valores):
    devolva soma(valores) / tamanho(valores)

função valor_p(a, b, vezes):
    observada ← absoluto(media(b) - media(a))
    tao_grandes ← 0
    # escreva aqui
    devolva (tao_grandes + 1) / (vezes + 1)

mostre(valor_p(antigo, novo, 1000))`,
      solucao: `função media(valores):
    devolva soma(valores) / tamanho(valores)

função valor_p(a, b, vezes):
    observada ← absoluto(media(b) - media(a))
    tao_grandes ← 0
    para i de 1 até vezes:
        juntos ← embaralhe(a + b)
        diferenca ← media(fatia(juntos, tamanho(a) + 1, tamanho(juntos))) - media(fatia(juntos, 1, tamanho(a)))
        se absoluto(diferenca) >= observada - 0.000001:
            tao_grandes ← tao_grandes + 1
    devolva (tao_grandes + 1) / (vezes + 1)

mostre(valor_p(antigo, novo, 1000))`,
      outras: [`função diferenca(a, b):
    devolva absoluto(soma(b) / tamanho(b) - soma(a) / tamanho(a))

função valor_p(a, b, vezes):
    tao_grandes ← 0
    n ← tamanho(a)
    para i de 1 até vezes:
        lista ← embaralhe(a + b)
        se diferenca(fatia(lista, 1, n), fatia(lista, n + 1, 999)) + 0.000001 >= diferenca(a, b):
            tao_grandes ← tao_grandes + 1
    devolva (tao_grandes + 1) / (vezes + 1)`],
      casos: [[['Os dois filtros', 'The two filters'], [[42, 38, 51, 45, 40, 47, 44, 39], [48, 52, 46, 55, 43, 50, 57, 49], 1000]], [['Grupos parecidos', 'Similar groups'], [[10, 12, 14, 16, 18], [11, 13, 13, 17, 17], 1000]], [['Diferença para baixo', 'Difference downwards'], [[30, 31, 33, 35, 32, 36], [20, 22, 19, 24, 23, 21], 1000]], [['Grupos que nem se encostam: zero não vale', 'Groups that do not even touch: zero is not allowed'], [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [41, 42, 43, 44, 45, 46, 47, 48, 49, 50], 1000]]],
      gerar: r => { const m = r.int(20, 40); return [dentro(r, r.int(5, 7), m), dentro(r, r.int(5, 7), m + r.um([0, 4, 8, -6])), 1000]; }, quantos: 4,
      confere: (v, [a, b, n]) => {
        if (typeof v !== 'number') return ['Devolva um número entre 0 e 1: a parte dos embaralhamentos.', 'Return a number between 0 and 1: the share of shuffles.'];
        const p = combina(a, b), tol = 5 * Math.sqrt(p * (1 - p) / n) + 0.006;
        const inteiro = x => Math.abs(x - Math.round(x)) < 1e-6;
        if (Math.abs(v - p) <= tol && v < 1 && inteiro(v * n) && !inteiro(v * (n + 1))) return SEM_UM;
        if (v <= 0) return SEM_UM;
        if (Math.abs(v - p) <= tol) return true;
        if (Math.abs(v - p / 2) <= tol && p > 0.02) return ['Você está contando só um lado. Uma diferença de -7 é tão surpreendente quanto uma de 7: use `absoluto( )` nas duas.', 'You are counting only one side. A difference of -7 is as surprising as one of 7: use `abs( )` on both.'];
        return [`Para estes grupos o valor-p fica perto de ${p.toFixed(3)}, e o seu deu ${v.toFixed(3)}. Confira se a cada volta você embaralha os dois grupos **juntos** e compara com a diferença original.`, `For these groups the p-value is close to ${p.toFixed(3)}, and yours was ${v.toFixed(3)}. Check that on each turn you shuffle both groups **together** and compare with the original difference.`];
      },
      tipicos: [
        { troca: [['se absoluto(diferenca) >= observada - 0.000001:', 'se absoluto(diferenca) < observada - 0.000001:']], mesma: (v, w, [a, b]) => typeof v === 'number' && Math.abs(v - (1 - combina(a, b))) < 0.07 && Math.abs(v - combina(a, b)) > 0.12, diz: ['Você contou os embaralhamentos **menores** que a diferença observada. O valor-p é a parte que chega tão longe ou mais.', 'You counted the shuffles **smaller** than the observed difference. The p-value is the share that gets as far or further.'] },
      ],
      dicas: [['O que se repete `vezes` vezes? Você já escreveu essa parte na etapa anterior.', 'What is repeated `vezes` times? You already wrote that part in the previous step.'], ['Em cada volta: embaralhe `a + b`, corte em dois, calcule a diferença das médias e, se `absoluto(diferenca) >= observada - 0.000001`, some 1. No fim, o 1 a mais em cima e embaixo.', 'On each turn: shuffle `a + b`, cut it in two, compute the difference in means and, if `absoluto(diferenca) >= observada - 0.000001`, add 1. At the end, the extra 1 on top and bottom.']] },
    { id: 'ler-p', tipo: 'escolha', titulo: ['O que 0,03 quer dizer', 'What 0.03 means'],
      texto: ['Em outro teste, o valor-p deu 0,03. Qual frase pode ir para o relatório?', 'In another test, the p-value was 0.03. Which sentence can go in the report?'],
      opcoes: [
        [['Se os filtros fossem iguais, uma diferença assim ou maior apareceria em cerca de 3% dos sorteios.', 'If the filters were the same, a difference like this or larger would appear in about 3% of the draws.'], ['Isso. O "se" do começo é a parte mais importante da frase: a conta inteira foi feita supondo filtros iguais.', 'Right. The "if" at the start is the most important part of the sentence: the whole calculation assumed identical filters.'], true],
        [['Há 97% de chance de o filtro novo ser melhor que o antigo, e só 3% de chance de ser tudo acaso.', 'There is a 97% chance that the new filter is better than the old one, and only a 3% chance that it is all luck.'], ['É uma das leituras erradas mais comuns. O valor-p supõe filtros iguais; ele não calcula a chance disso.', 'It is one of the most common misreadings. The p-value assumes identical filters; it does not compute the chance of that.']],
        [['O filtro novo captura 3% a mais que o antigo, uma melhora pequena, mas confirmada pelo experimento.', 'The new filter catches 3% more than the old one, a small improvement, but confirmed by the experiment.'], ['O valor-p não mede tamanho de efeito. Uma diferença enorme e uma minúscula podem ter o mesmo valor-p.', 'The p-value does not measure effect size. A huge difference and a tiny one can have the same p-value.']],
      ],
      dicas: [['Qual suposição você fez para poder embaralhar?', 'What assumption did you make to be allowed to shuffle?'], ['Que os rótulos não importam, ou seja, que os filtros são iguais. A frase precisa começar por aí.', 'That labels do not matter, that is, the filters are the same. The sentence must start from there.']] },
    { id: 'intervalo', tipo: 'codigo', titulo: ['A margem da diferença', 'The margin of the difference'], funcao: 'intervalo', passos: 9e6,
      texto: ['Escreva `intervalo(a, b, vezes)`: em cada uma das `vezes` rodadas, reamostre cada grupo **com repetição** (mesmo tamanho dele) e guarde a média de `b` menos a de `a`. Ordene as diferenças e devolva `[baixo, alto]`: as que ficam a 5% e a 95% do caminho. `reamostra` já vem pronta.', 'Write `intervalo(a, b, vezes)`: in each of the `vezes` rounds, resample each group **with repetition** (same size as the group) and store the mean of `b` minus that of `a`. Sort the differences and return `[low, high]`: the ones 5% and 95% of the way along. `reamostra` is already written.'],
      inicio: `função media(valores):
    devolva soma(valores) / tamanho(valores)

função reamostra(lista):
    nova ← []
    para i de 1 até tamanho(lista):
        acrescente(nova, lista[inteiro(sorteie() * tamanho(lista)) + 1])
    devolva nova

função intervalo(a, b, vezes):
    medias ← []
    # escreva aqui
    devolva [0, 0]

mostre(intervalo(antigo, novo, 1000))`,
      solucao: `função media(valores):
    devolva soma(valores) / tamanho(valores)

função reamostra(lista):
    nova ← []
    para i de 1 até tamanho(lista):
        acrescente(nova, lista[inteiro(sorteie() * tamanho(lista)) + 1])
    devolva nova

função intervalo(a, b, vezes):
    medias ← []
    para k de 1 até vezes:
        acrescente(medias, media(reamostra(b)) - media(reamostra(a)))
    medias ← ordene(medias)
    devolva [medias[máximo(1, arredonde(vezes * 0.05))], medias[arredonde(vezes * 0.95)]]

mostre(intervalo(antigo, novo, 1000))`,
      casos: [[['Os dois filtros', 'The two filters'], [[42, 38, 51, 45, 40, 47, 44, 39], [48, 52, 46, 55, 43, 50, 57, 49], 1000]], [['Sem variação nenhuma', 'No variation at all'], [[5, 5, 5], [8, 8, 8], 200]]],
      gerar: r => { const m = r.int(20, 40); return [dentro(r, r.int(7, 10), m), dentro(r, r.int(7, 10), m + r.um([0, 6, 10])), 1000]; }, quantos: 3,
      confere: (v, [a, b]) => {
        if (!Array.isArray(v) || v.length !== 2 || v.some(x => typeof x !== 'number')) return ['Devolva uma lista com dois números: `[baixo, alto]`.', 'Return a list with two numbers: `[low, high]`.'];
        const vr = l => { const m = media(l); return l.reduce((s, x) => s + (x - m) ** 2, 0) / l.length / l.length; }, ep = Math.sqrt(vr(a) + vr(b)), d = media(b) - media(a), lo = d - 1.645 * ep, hi = d + 1.645 * ep, tol = 0.32 * ep + 1e-9;
        if (Math.abs(v[0] - lo) <= tol && Math.abs(v[1] - hi) <= tol) return true;
        if (v[0] > v[1] || Math.abs(v[0] + hi) <= tol) return ['O intervalo está ao contrário. A diferença é a média de `b` menos a de `a`, e o menor vem primeiro.', 'The interval is reversed. The difference is the mean of `b` minus the mean of `a`, and the smaller one comes first.'];
        const larg = (v[1] - v[0]) / (hi - lo);
        return [`O intervalo de 90% fica perto de [${lo.toFixed(1)}, ${hi.toFixed(1)}], e veio [${v[0].toFixed(1)}, ${v[1].toFixed(1)}]. ${larg > 1.25 ? 'Largo demais: pegou as pontas, e não 5% e 95%?' : larg < 0.7 ? 'Estreito demais: as duas listas foram reamostradas?' : 'Confira a posição de cada ponta depois de ordenar.'}`, `The 90% interval is close to [${lo.toFixed(1)}, ${hi.toFixed(1)}], and it came as [${v[0].toFixed(1)}, ${v[1].toFixed(1)}]. ${larg > 1.25 ? 'Too wide: did you take the extremes instead of 5% and 95%?' : larg < 0.7 ? 'Too narrow: were both lists resampled?' : 'Check the position of each end after sorting.'}`];
      },
      tipicos: [
        { troca: [['media(reamostra(b)) - media(reamostra(a))', 'media(embaralhe(b)) - media(embaralhe(a))']], mesma: (v, w, [a]) => Array.isArray(v) && Math.abs(v[0] - v[1]) < 1e-6 && new Set(a).size > 1, diz: ['Embaralhar um grupo por dentro não muda a média dele, e por isso as duas pontas saíram iguais. Use `reamostra`, que sorteia **com repetição**.', 'Shuffling a group internally does not change its mean, which is why both ends came out equal. Use `resample`, which draws **with repetition**.'] },
      ],
      dicas: [['Uma rodada produz um número só. Qual?', 'One round produces a single number. Which one?'], ['`acrescente(medias, media(reamostra(b)) - media(reamostra(a)))`. Depois `ordene` e pegue as posições `vezes * 0.05` e `vezes * 0.95`, arredondadas.', '`acrescente(medias, media(reamostra(b)) - media(reamostra(a)))`. Then `ordene` and take positions `vezes * 0.05` and `vezes * 0.95`, rounded.']] },
    { id: 'decidir', tipo: 'codigo', final: true, titulo: ['A regra escrita antes', 'The rule written in advance'], funcao: 'decidir', passos: 9e6,
      texto: ['Antes de ver os dados, a equipe combinou: `decidir(a, b, efeito_minimo, vezes)` devolve `"inconclusivo"` se o valor-p for 0.05 ou mais; `"implantar"` se for menor que 0.05 **e** a média de `b` superar a de `a` em pelo menos `efeito_minimo`; e `"efeito pequeno"` nos outros casos com valor-p menor que 0.05 (melhora pequena demais, ou piora). Escreva a função inteira, com o apoio que quiser.', 'Before seeing the data, the team agreed: `decidir(a, b, efeito_minimo, vezes)` returns `"inconclusivo"` if the p-value is 0.05 or more; `"implantar"` if it is below 0.05 **and** the mean of `b` exceeds that of `a` by at least `efeito_minimo`; and `"efeito pequeno"` in the other cases with a p-value below 0.05 (improvement too small, or worsening). Write the whole function, with whatever helpers you want.'],
      inicio: `função decidir(a, b, efeito_minimo, vezes):
    # escreva aqui
    devolva "inconclusivo"

mostre(decidir(antigo, novo, 5, 1000))
mostre(decidir(antigo, novo, 10, 1000))`,
      solucao: `função media(valores):
    devolva soma(valores) / tamanho(valores)

função valor_p(a, b, vezes):
    observada ← absoluto(media(b) - media(a))
    tao_grandes ← 0
    para i de 1 até vezes:
        juntos ← embaralhe(a + b)
        diferenca ← media(fatia(juntos, tamanho(a) + 1, tamanho(juntos))) - media(fatia(juntos, 1, tamanho(a)))
        se absoluto(diferenca) >= observada - 0.000001:
            tao_grandes ← tao_grandes + 1
    devolva (tao_grandes + 1) / (vezes + 1)

função decidir(a, b, efeito_minimo, vezes):
    se valor_p(a, b, vezes) >= 0.05:
        devolva "inconclusivo"
    se media(b) - media(a) >= efeito_minimo:
        devolva "implantar"
    devolva "efeito pequeno"

mostre(decidir(antigo, novo, 5, 1000))
mostre(decidir(antigo, novo, 10, 1000))`,
      casos: [[['Diferença clara e grande', 'Clear and large difference'], [[42, 38, 41, 45, 40, 43, 44, 39], [58, 52, 56, 55, 53, 60, 57, 59], 5, 600]], [['Clara, mas pequena para a compra', 'Clear, but too small to buy'], [[42, 38, 41, 45, 40, 43, 44, 39], [58, 52, 56, 55, 53, 60, 57, 59], 30, 600]], [['Pode ser só acaso', 'It may be just chance'], [[30, 45, 38, 52, 41, 36], [33, 48, 40, 50, 39, 44], 1, 600]], [['Piorou, e com clareza', 'It got worse, clearly'], [[58, 52, 56, 55, 53, 60, 57], [42, 38, 41, 45, 40, 43, 44], 5, 600]]],
      gerar: r => { let a, b, p; do { const m = r.int(20, 40); a = dentro(r, 7, m); b = dentro(r, 7, m + r.um([0, 1, 14, 18, -15])); p = combina(a, b); } while ((p > 0.015 && p < 0.12) || Math.abs(media(b) - media(a) - 8) < 0.2); return [a, b, 8, 600]; }, quantos: 8,
      tipicos: [
        { codigo: `função media(valores):\n    devolva soma(valores) / tamanho(valores)\n\nfunção decidir(a, b, efeito_minimo, vezes):\n    se media(b) - media(a) >= efeito_minimo:\n        devolva "implantar"\n    devolva "inconclusivo"`, diz: ['Você olhou só o tamanho da diferença. Falta perguntar se o acaso, sozinho, faria isso: calcule o valor-p primeiro.', 'You only looked at the size of the difference. You still need to ask whether chance alone would do this: compute the p-value first.'] },
        { troca: [['se media(b) - media(a) >= efeito_minimo', 'se absoluto(media(b) - media(a)) >= efeito_minimo']], diz: ['Sem o sinal, uma **piora** grande virou "implantar". Aqui a direção importa: a média de `b` precisa ser maior.', 'With no sign, a large **worsening** became "deploy". Here direction matters: the mean of `b` must be larger.'] },
        { troca: [['    se media(b) - media(a) >= efeito_minimo:\n        devolva "implantar"\n    devolva "efeito pequeno"', '    devolva "implantar"']], diz: ['Valor-p pequeno diz que a diferença existe, e não que ela compensa. Compare o ganho com `efeito_minimo` antes de mandar implantar.', 'A small p-value says the difference exists, not that it is worth it. Compare the gain with `min_effect` before deciding to deploy.'] },
      ],
      dicas: [['São duas perguntas, nesta ordem: é mais que acaso? É grande o bastante, para o lado certo?', 'Two questions, in this order: is it more than chance? Is it large enough, in the right direction?'], ['Traga `media` e `valor_p`. Se `valor_p(…) >= 0.05`, inconclusivo; senão, compare `media(b) - media(a)` com `efeito_minimo`.', 'Bring `media` and `valor_p`. If `valor_p(…) >= 0.05`, inconclusive; otherwise compare `media(b) - media(a)` with `efeito_minimo`.']] },
  ],
  fim: {
    limites: ['Embaralhar só vale se as noites foram mesmo sorteadas. Se o filtro novo ficou com as noites de lua cheia, o teste compara luas. E "inconclusivo" não prova que os filtros são iguais: com 8 noites, muita diferença real passa despercebida. Com tão poucas noites, a faixa da reamostragem também sai um pouco estreita.', 'Shuffling is only valid if the nights were really assigned at random. If the new filter got the full-moon nights, the test compares moons. And "inconclusive" does not prove the filters are the same: with 8 nights, many real differences go unnoticed. With so few nights, the resampling range also comes out slightly too narrow.'],
    trabalho: ['Testes A/B em sites e ensaios clínicos seguem este roteiro: sorteio, critério escrito antes, efeito mínimo que interessa, e a decisão. O valor 0,05 é um costume, e não uma lei da natureza. A SciPy, em Python, tem este teste pronto e soma o mesmo 1 em cima e embaixo quando sorteia os embaralhamentos.', 'A/B tests on websites and clinical trials follow this script: random assignment, a rule written in advance, a minimum effect of interest, and the decision. The value 0.05 is a habit, not a law of nature. SciPy, in Python, has this test ready-made and adds the same 1 to the top and bottom when it draws the shuffles at random.'],
    ponte: ['Finch.stat continua com testes clássicos, poder do teste e tamanho de amostra.', 'Finch.stat continues with classical tests, statistical power and sample size.'], curso: ['Finch.stat', 'finch-stat'],
  },
};
