// Mundo 18 · projeto final: o dossiê que decide se um sistema de triagem pode ser usado.
const med = (cs, l) => { let a = 0, p = 0, f = 0; cs.forEach(c => { if (c.nota >= l) c.doente ? a++ : f++; else if (c.doente) p++; }); return { a, p, f, precisao: a + f ? a / (a + f) : null, revocacao: a + p ? a / (a + p) : null }; };
const custo = (cs, l, cp, ca) => { const m = med(cs, l); return m.p * cp + m.f * ca; };
// na versão em inglês os campos chegam traduzidos
const pt = cs => cs.map(c => ('score' in c ? { nota: c.score, doente: c.sick, regiao: c.region } : c));
const LIM = [10, 20, 30, 40, 50, 60, 70, 80, 90];
const regs = (cs, l) => { const o = {}; cs.forEach(c => { if (c.doente) (o[c.regiao] ??= []).push(c.nota >= l ? 1 : 0); }); return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.reduce((x, y) => x + y, 0) / v.length])); };
const muda = (a, b) => { const h = v => [0, 1, 2, 3].map(k => v.filter(x => Math.min(3, Math.floor(x / 25)) === k).length / v.length), p = h(a), q = h(b); return p.reduce((s, x, i) => s + Math.abs(x - q[i]), 0) / 2; };
const C = (nota, doente, regiao) => ({ nota, doente: !!doente, regiao });
const CASOS = [C(82, 1, 'norte'), C(74, 1, 'norte'), C(91, 1, 'norte'), C(66, 1, 'norte'), C(31, 0, 'norte'), C(22, 0, 'norte'), C(45, 0, 'norte'), C(58, 0, 'norte'), C(77, 1, 'sul'), C(69, 1, 'sul'), C(88, 1, 'sul'), C(35, 0, 'sul'), C(28, 0, 'sul'), C(62, 0, 'sul'), C(15, 0, 'sul'), C(41, 0, 'sul'), C(48, 1, 'ilhas'), C(39, 1, 'ilhas'), C(71, 1, 'ilhas'), C(44, 1, 'ilhas'), C(18, 0, 'ilhas'), C(26, 0, 'ilhas'), C(12, 0, 'ilhas'), C(33, 0, 'ilhas')];
const SEMANA = [21, 34, 47, 52, 55, 58, 61, 63, 66, 72, 38, 59, 64, 57, 29, 68];
const sorteia = (r, n, desvio = 0) => r.lista(n, i => { const doente = r() < 0.45, regiao = ['norte', 'sul', 'ilhas'][i % 3]; const m = (doente ? 68 : 34) - (regiao === 'ilhas' && doente ? desvio : 0); return { nota: Math.max(0, Math.min(100, Math.round(r.normal(m, 14)))), doente, regiao }; });
const MED = `função medidas(casos, limiar):
    achados ← 0
    perdidos ← 0
    alarmes ← 0
    para cada c em casos:
        se c.nota >= limiar:
            se c.doente:
                achados ← achados + 1
            senão:
                alarmes ← alarmes + 1
        senão se c.doente:
            perdidos ← perdidos + 1
    precisao ← nada
    revocacao ← nada
    se achados + alarmes > 0:
        precisao ← achados / (achados + alarmes)
    se achados + perdidos > 0:
        revocacao ← achados / (achados + perdidos)
    devolva {"precisao": precisao, "revocacao": revocacao}
`;
const REG = `
função por_regiao(casos, limiar):
    grupos ← {}
    para cada c em casos:
        se NÃO (c.regiao em grupos):
            grupos[c.regiao] ← []
        acrescente(grupos[c.regiao], c)
    saida ← {}
    para cada r em chaves(grupos):
        parte ← medidas(grupos[r], limiar).revocacao
        se parte ≠ nada:
            saida[r] ← parte
    devolva saida
`;
const LIMIAR = `
função escolher_limiar(casos, custo_perdido, custo_alarme):
    melhor ← 10
    menor ← nada
    para passo de 1 até 9:
        limiar ← passo * 10
        custo ← 0
        para cada c em casos:
            se c.doente E c.nota < limiar:
                custo ← custo + custo_perdido
            se NÃO c.doente E c.nota >= limiar:
                custo ← custo + custo_alarme
        se menor = nada OU custo < menor:
            menor ← custo
            melhor ← limiar
    devolva melhor
`;
const MUDOU = `
função mudou(antes, agora):
    a ← faixas(antes)
    b ← faixas(agora)
    total ← 0
    para i de 1 até 4:
        total ← total + absoluto(a[i] - b[i])
    devolva total / 2
`;
const FAIXAS = `função faixas(notas):
    contagem ← [0, 0, 0, 0]
    para cada v em notas:
        k ← mínimo(4, inteiro(v / 25) + 1)
        contagem[k] ← contagem[k] + 1 / tamanho(notas)
    devolva contagem
`;
const DOSSIE = `
função dossie(casos, semana, custo_perdido, custo_alarme):
    limiar ← escolher_limiar(casos, custo_perdido, custo_alarme)
    m ← medidas(casos, limiar)
    regioes ← por_regiao(casos, limiar)
    pior ← nada
    para cada r em chaves(regioes):
        se pior = nada:
            pior ← r
        senão se regioes[r] < regioes[pior]:
            pior ← r
    notas ← []
    para cada c em casos:
        acrescente(notas, c.nota)
    mudanca ← mudou(notas, semana)
    decisao ← "usar"
    se regioes[pior] < 0.6:
        decisao ← "revisar"
    se mudanca > 0.25:
        decisao ← "suspender"
    devolva {"limiar": limiar, "precisao": m.precisao, "revocacao": m.revocacao, "pior_regiao": pior, "mudanca": mudanca, "decisao": decisao}
`;
const bons = Array.from({ length: 18 }, (_, i) => C(i % 2 ? 80 + i % 7 : 20 + i % 7, i % 2, ['norte', 'sul', 'ilhas'][Math.floor(i / 2) % 3]));
const perto = (a, b) => (a == null || b == null ? a == b : typeof a === 'number' && Math.abs(a - b) < 1e-6);
export default {
  id: 'av-dossie', n: 15, mundo: 18, prof: 8000, min: 90,
  titulo: ['O dossiê da triagem', 'The triage dossier'],
  resumo: ['Projeto final: meça, separe por região, escolha o limiar, vigie a mudança e assine a decisão de usar ou não.', 'Final project: measure, split by region, choose the threshold, watch for change and sign the decision to use it or not.'],
  dic: { casos: 'cases', nota: 'score', doente: 'sick', regiao: 'region', norte: 'north', sul: 'south', ilhas: 'islands', semana: 'this_week', medidas: 'measures', limiar: 'threshold', achados: 'found', perdidos: 'missed', alarmes: 'alarms', c: 'c', precisao: 'precision', revocacao: 'recall', por_regiao: 'by_region', grupos: 'groups', saida: 'result', r: 'r', parte: 'share', escolher_limiar: 'choose_threshold', custo_perdido: 'missed_cost', custo_alarme: 'alarm_cost', melhor: 'best', menor: 'lowest', passo: 'step', custo: 'cost', faixas: 'bands', notas: 'scores', contagem: 'counts', v: 'v', k: 'k', mudou: 'changed', antes: 'before', agora: 'now', a: 'a', b: 'b', total: 'total', i: 'i', dossie: 'dossier', m: 'm', regioes: 'regions', pior: 'worst', mudanca: 'change', decisao: 'decision', pior_regiao: 'worst_region', usar: 'use', revisar: 'review', suspender: 'suspend', 'escreva aqui': 'write here', 'limiar 50': 'threshold 50', 'limiar 30': 'threshold 30', 'antes, por faixa': 'before, by band', 'nesta semana': 'this week' },
  dados: { casos: CASOS, semana: SEMANA },
  vista: [{ nome: 'casos', legenda: ['Vinte e quatro tartarugas já examinadas: a nota do sistema e o laudo (dados simulados)', 'Twenty-four turtles already examined: the system’s score and the vet report (simulated data)'] }],
  caso: [
    ['No fundo da fossa, o último pedido. Um sistema dá a cada tartaruga encalhada uma nota de 0 a 100: quanto maior, mais urgente. Ele foi treinado com animais do norte e do sul, e agora querem usá-lo também nas ilhas, onde a câmera é outra.', 'At the bottom of the trench, the last request. A system gives each stranded turtle a score from 0 to 100: the higher, the more urgent. It was trained on animals from the north and the south, and now they want to use it on the islands too, where the camera is different.'],
    ['Há um veterinário para as três regiões. Uma tartaruga doente que o sistema deixa passar pode morrer; um alarme falso gasta uma viagem. O conselho quer uma página com números e uma decisão assinada: usar, revisar ou suspender. Quem assina é você.', 'There is one vet for the three regions. A sick turtle the system misses may die; a false alarm wastes a trip. The board wants one page with numbers and a signed decision: use, review or suspend. You are the one signing.'],
  ],
  licao: [
    { h: ['Dois números, dois erros', 'Two numbers, two mistakes'], p: ['Acima do **limiar**, o sistema chama o veterinário. **Precisão**: das chamadas, quantas eram doentes. **Revocação**: das doentes, quantas foram chamadas. Baixar o limiar acha mais doentes e gasta mais viagens. Nenhum limiar melhora os dois de graça.', 'Above the **threshold**, the system calls the vet. **Precision**: of the calls, how many were sick. **Recall**: of the sick, how many were called. Lowering the threshold finds more sick animals and spends more trips. No threshold improves both for free.'] },
    { codigo: `para cada limiar em [30, 50, 70]:
    achados ← 0
    perdidos ← 0
    alarmes ← 0
    para cada c em casos:
        se c.nota >= limiar E c.doente:
            achados ← achados + 1
        se c.nota < limiar E c.doente:
            perdidos ← perdidos + 1
        se c.nota >= limiar E NÃO c.doente:
            alarmes ← alarmes + 1
    mostre(limiar, achados, perdidos, alarmes)`, p: ['Leia cada linha: limiar, doentes achadas, doentes perdidas, alarmes falsos. Agora diga qual você escolheria. A resposta depende de quanto custa cada erro, e isso não está nos dados: vem de uma conversa.', 'Read each line: threshold, sick found, sick missed, false alarms. Now say which you would choose. The answer depends on how much each mistake costs, and that is not in the data: it comes from a conversation.'] },
    { h: ['A média esconde alguém', 'The average hides someone'], p: ['Uma revocação de 80% pode ser 100% em dois lugares e 25% no terceiro. Quem mora no terceiro não vive na média. Por isso o dossiê traz o número da **pior região**.', 'A recall of 80% may be 100% in two places and 25% in the third. Those who live in the third do not live in the average. That is why the dossier gives the number for the **worst region**.'] },
    { h: ['O mundo muda depois da prova', 'The world changes after the test'], p: ['Os laudos levam semanas. Enquanto isso, dá para vigiar as **notas**: se a distribuição desta semana está longe da que foi testada, os números do teste já não valem. Dividimos as notas em quatro faixas (0 a 24, 25 a 49, 50 a 74, 75 a 100) e somamos o quanto cada faixa mudou, dividido por 2: vai de 0 (igual) a 1 (nada em comum).', 'Vet reports take weeks. Meanwhile, you can watch the **scores**: if this week’s distribution is far from the one tested, the test numbers no longer hold. We divide the scores into four bands (0 to 24, 25 to 49, 50 to 74, 75 to 100) and add up how much each band changed, divided by 2: it goes from 0 (same) to 1 (nothing in common).'] },
  ],
  etapas: [
    { id: 'medidas', tipo: 'codigo', titulo: ['Precisão e revocação', 'Precision and recall'], funcao: 'medidas',
      texto: ['Escreva `medidas(casos, limiar)`, que devolve `{"precisao": …, "revocacao": …}`. O sistema chama quando `nota >= limiar`. Se ninguém foi chamado, a precisão não existe: use `nada`. Se não há doentes, a revocação é `nada`.', 'Write `medidas(casos, limiar)`, which returns `{"precisao": …, "revocacao": …}`. The system calls when `nota >= limiar`. If nobody was called, precision does not exist: use `nada`. If there are no sick animals, recall is `nada`.'],
      inicio: `função medidas(casos, limiar):
    # escreva aqui
    devolva {"precisao": nada, "revocacao": nada}

mostre(medidas(casos, 50))
mostre(medidas(casos, 30))`,
      solucao: MED + `
mostre(medidas(casos, 50))
mostre(medidas(casos, 30))`,
      casos: [[['Limiar 50', 'Threshold 50'], [CASOS, 50]], [['Limiar 100: ninguém é chamado', 'Threshold 100: nobody is called'], [CASOS, 100]], [['Nenhuma doente', 'None sick'], [[C(40, 0, 'sul'), C(70, 0, 'sul')], 50]], [['Nota igual ao limiar', 'Score equal to the threshold'], [[C(50, 1, 'sul'), C(49, 1, 'sul')], 50]]],
      gerar: r => [sorteia(r, r.int(4, 24)), r.int(1, 9) * 10],
      tipicos: [
        { troca: [['precisao ← achados / (achados + alarmes)', 'precisao ← achados / (achados + perdidos)'], ['revocacao ← achados / (achados + perdidos)', 'revocacao ← achados / (achados + alarmes)'], ['se achados + alarmes > 0:', 'se achados + perdidos > 0:'], ['    se achados + perdidos > 0:\n        revocacao', '    se achados + alarmes > 0:\n        revocacao']], diz: ['As duas saíram trocadas. Precisão divide pelas **chamadas**; revocação divide pelas **doentes**.', 'The two came out swapped. Precision divides by the **calls**; recall divides by the **sick**.'] },
        { troca: [['c.nota >= limiar', 'c.nota > limiar']], diz: ['A nota igual ao limiar também chama: use `>=`.', 'A score equal to the threshold also calls: use `>=`.'] },
        { troca: [['    precisao ← nada\n    revocacao ← nada', '    precisao ← 0\n    revocacao ← 0']], diz: ['Zero diria "todas as chamadas erraram". Quando não houve chamada nenhuma, a precisão não existe: devolva `nada`.', 'Zero would say "every call was wrong". When there were no calls at all, precision does not exist: return `none`.'] },
      ],
      dicas: [['Três contadores bastam: achadas, perdidas e alarmes falsos.', 'Three counters are enough: found, missed and false alarms.'], ['Precisão é `achados / (achados + alarmes)`; revocação é `achados / (achados + perdidos)`. Só divida se a soma for maior que 0.', 'Precision is `achados / (achados + alarmes)`; recall is `achados / (achados + perdidos)`. Divide only if the sum is greater than 0.']] },
    { id: 'regioes', tipo: 'codigo', titulo: ['Ninguém escondido na média', 'Nobody hidden in the average'], funcao: 'por_regiao',
      texto: ['Escreva `por_regiao(casos, limiar)`: um mapa com a revocação de cada região. Região sem nenhuma doente fica de fora do mapa. `medidas` já vem pronta.', 'Write `por_regiao(casos, limiar)`: a map with the recall of each region. A region with no sick animals stays out of the map. `medidas` is already written.'],
      inicio: MED + `
função por_regiao(casos, limiar):
    saida ← {}
    # escreva aqui
    devolva saida

mostre(medidas(casos, 50).revocacao)
mostre(por_regiao(casos, 50))`,
      solucao: MED + REG + `
mostre(medidas(casos, 50).revocacao)
mostre(por_regiao(casos, 50))`,
      casos: [[['As três regiões, limiar 50', 'The three regions, threshold 50'], [CASOS, 50]], [['Região sem doentes', 'Region with no sick animals'], [[C(80, 1, 'norte'), C(20, 1, 'norte'), C(90, 0, 'sul')], 50]]],
      gerar: r => [sorteia(r, r.int(6, 24), 20), r.int(3, 8) * 10],
      desenho: v => (v && typeof v === 'object' ? { tipo: 'barras', itens: Object.entries(v), rotulo: ['Doentes achadas, por região', 'Sick animals found, by region'] } : null),
      tipicos: [
        { codigo: MED + REG.replace('.revocacao', '.precisao'), diz: ['Esta é a precisão de cada região. Aqui a pergunta é quantas **doentes** foram achadas: a revocação.', 'This is the precision of each region. Here the question is how many of the **sick** were found: recall.'] },
        { codigo: MED + REG.replace('        se parte ≠ nada:\n            saida[r] ← parte', '        saida[r] ← parte'), diz: ['Entrou no mapa uma região sem doentes, com `nada`. Deixe essa região de fora.', 'A region with no sick animals entered the map, with `none`. Leave that region out.'] },
        { codigo: MED + `\nfunção por_regiao(casos, limiar):\n    saida ← {}\n    para cada c em casos:\n        se c.doente:\n            saida[c.regiao] ← medidas(casos, limiar).revocacao\n    devolva saida`, diz: ['Todas as regiões saíram com o mesmo número, o da média geral. Separe os casos de cada uma **antes** de medir.', 'Every region came out with the same number, the overall average. Separate each one’s cases **before** measuring.'] },
      ],
      dicas: [['Primeiro junte os casos de cada região num mapa de listas.', 'First gather each region’s cases in a map of lists.'], ['Depois, para cada região, `medidas(grupos[r], limiar).revocacao`; só guarde se for diferente de `nada`.', 'Then, for each region, `medidas(grupos[r], limiar).revocacao`; store it only if it is different from `nada`.']] },
    { id: 'limiar', tipo: 'codigo', titulo: ['O limiar tem preço', 'The threshold has a price'], funcao: 'escolher_limiar',
      texto: ['O conselho pôs os custos no papel. Escreva `escolher_limiar(casos, custo_perdido, custo_alarme)`: entre 10, 20, … 90, o limiar com menor custo total (doentes perdidas vezes um custo, mais alarmes falsos vezes o outro). Se houver empate, qualquer um dos empatados serve.', 'The board put the costs in writing. Write `escolher_limiar(casos, custo_perdido, custo_alarme)`: among 10, 20, … 90, the threshold with the lowest total cost (sick missed times one cost, plus false alarms times the other). If there is a tie, any of the tied ones will do.'],
      inicio: `função escolher_limiar(casos, custo_perdido, custo_alarme):
    # escreva aqui
    devolva 50

mostre(escolher_limiar(casos, 10, 1))
mostre(escolher_limiar(casos, 1, 1))
mostre(escolher_limiar(casos, 1, 10))`,
      solucao: LIMIAR.slice(1) + `
mostre(escolher_limiar(casos, 10, 1))
mostre(escolher_limiar(casos, 1, 1))
mostre(escolher_limiar(casos, 1, 10))`,
      casos: [[['Perder uma doente custa 10 viagens', 'Missing a sick one costs 10 trips'], [CASOS, 10, 1]], [['Viagem caríssima', 'Very expensive trip'], [CASOS, 1, 10]], [['Notas todas baixas', 'All scores low'], [[C(24, 1, 'sul'), C(28, 1, 'sul'), C(12, 0, 'sul'), C(15, 0, 'sul')], 2, 1]], [['Notas todas altas', 'All scores high'], [[C(84, 1, 'sul'), C(88, 1, 'sul'), C(72, 0, 'sul'), C(75, 0, 'sul')], 2, 1]]],
      gerar: r => [sorteia(r, r.int(10, 30), 15), r.um([1, 5, 20]), r.um([1, 1, 8])],
      confere: (v, [cs, cp, ca]) => {
        if (!LIM.includes(v)) return ['Devolva um destes limiares: 10, 20, 30… 90.', 'Return one of these thresholds: 10, 20, 30… 90.'];
        cs = pt(cs);
        const cu = LIM.map(l => custo(cs, l, cp, ca)), min = Math.min(...cu), meu = custo(cs, v, cp, ca); if (meu <= min + 1e-9) return true;
        return [`O limiar ${v} custa ${meu} nestes casos, e existe um que custa ${min}. Confira se os dois tipos de erro entram, cada um com o seu custo.`, `Threshold ${v} costs ${meu} in these cases, and there is one that costs ${min}. Check that both kinds of mistake are included, each with its own cost.`];
      },
      desenho: (v, [cs, cp, ca]) => ({ tipo: 'barras', itens: LIM.map(l => [String(l), custo(pt(cs), l, cp, ca)]), destaque: String(v), rotulo: ['Custo total de cada limiar', 'Total cost of each threshold'] }),
      tipicos: [
        { troca: [['custo ← custo + custo_perdido', 'custo ← custo + 1'], ['custo ← custo + custo_alarme', 'custo ← custo + 1']], mesma: (v, w, [cs, cp, ca]) => v === w && cp !== ca, diz: ['Você contou erros sem peso. Perder uma doente e viajar à toa têm custos diferentes: some `custo_perdido` ou `custo_alarme`.', 'You counted mistakes with no weight. Missing a sick animal and travelling for nothing have different costs: add `missed_cost` or `alarm_cost`.'] },
      ],
      dicas: [['Para um limiar só, como calcular o custo? Depois repita para os nove.', 'For a single threshold, how do you compute the cost? Then repeat for all nine.'], ['Doente com nota abaixo do limiar soma `custo_perdido`; saudável com nota no limiar ou acima soma `custo_alarme`. Guarde o limiar de menor total.', 'A sick animal with a score below the threshold adds `custo_perdido`; a healthy one at or above it adds `custo_alarme`. Keep the threshold with the lowest total.']] },
    { id: 'ilhas', tipo: 'escolha', titulo: ['As ilhas', 'The islands'],
      texto: ['Com o limiar 50, a revocação é 100% no norte, 100% no sul e 25% nas ilhas. São só 4 doentes examinadas lá. O que entra no dossiê?', 'With threshold 50, recall is 100% in the north, 100% in the south and 25% on the islands. Only 4 sick animals were examined there. What goes in the dossier?'],
      opcoes: [
        [['A média geral, 73%, com uma nota de rodapé dizendo que as ilhas ainda têm poucos dados.', 'The overall average, 73%, with a footnote saying the islands still have little data.'], ['A nota de rodapé esconde o pior resultado justo de quem mais depende da decisão. O número das ilhas vai no corpo do texto.', 'The footnote hides the worst result from precisely those who depend most on the decision. The islands’ number goes in the main text.']],
        [['Nada sobre as ilhas: com 4 casos não dá para concluir, então é melhor não assustar o conselho.', 'Nothing about the islands: with 4 cases you cannot conclude, so it is better not to alarm the board.'], ['Poucos casos são motivo para dizer que são poucos, e não para calar. O conselho decide pior sem saber.', 'Few cases are a reason to say they are few, not to stay silent. The board decides worse without knowing.']],
        [['O 25%, o aviso de que são só 4 casos, e a proposta de examinar todas as das ilhas até haver mais laudos.', 'The 25%, the warning that it is only 4 cases, and the proposal to examine every island animal until there are more reports.'], ['Isso: o número, a incerteza dele e uma saída segura enquanto os dados não chegam.', 'Right: the number, its uncertainty, and a safe way forward while the data do not arrive.'], true],
      ],
      dicas: [['Se você morasse nas ilhas, o que gostaria que estivesse escrito?', 'If you lived on the islands, what would you want to be written there?'], ['Procure a opção que mostra o número, diz quanto confiar nele e propõe o que fazer amanhã.', 'Look for the option that shows the number, says how far to trust it and proposes what to do tomorrow.']] },
    { id: 'mudou', tipo: 'codigo', titulo: ['Isto ainda é o mundo testado?', 'Is this still the world we tested?'], funcao: 'mudou',
      texto: ['Escreva `mudou(antes, agora)`: calcule a parte das notas em cada uma das quatro faixas (0 a 24, 25 a 49, 50 a 74, 75 a 100), some as diferenças sem sinal e divida por 2. As duas listas podem ter tamanhos diferentes. A nota 100 fica na última faixa.', 'Write `mudou(antes, agora)`: compute the share of scores in each of the four bands (0 to 24, 25 to 49, 50 to 74, 75 to 100), add up the unsigned differences and divide by 2. The two lists may have different sizes. A score of 100 goes in the last band.'],
      inicio: `função faixas(notas):
    contagem ← [0, 0, 0, 0]
    # escreva aqui
    devolva contagem

função mudou(antes, agora):
    # escreva aqui
    devolva 0

mostre("nesta semana", faixas(semana))
mostre(mudou([10, 30, 60, 90], semana))`,
      solucao: FAIXAS + MUDOU + `
mostre("nesta semana", faixas(semana))
mostre(mudou([10, 30, 60, 90], semana))`,
      casos: [[['Nada mudou, só o tamanho', 'Nothing changed, only the size'], [[10, 30, 60, 90], [12, 11, 33, 31, 66, 65, 91, 100]]], [['Tudo mudou', 'Everything changed'], [[1, 2, 3], [80, 99]]], [['A semana contra o teste', 'This week against the test'], [CASOS.map(c => c.nota), SEMANA]]],
      gerar: r => [r.lista(r.int(4, 16), () => r.int(0, 100)), r.lista(r.int(4, 16), () => Math.min(100, r.int(10, 130)))],
      tipicos: [
        { codigo: FAIXAS.replace(' + 1 / tamanho(notas)', ' + 1') + MUDOU, diz: ['Você comparou contagens. Com listas de tamanhos diferentes, isso acusa mudança onde não há. Use a **parte** de cada faixa: divida pelo tamanho.', 'You compared counts. With lists of different sizes, that reports change where there is none. Use the **share** in each band: divide by the size.'] },
        { codigo: FAIXAS + MUDOU.replace('absoluto(a[i] - b[i])', '(a[i] - b[i])'), diz: ['Sem `absoluto`, o que uma faixa ganha cancela o que outra perde, e o total dá sempre 0.', 'Without `abs`, what one band gains cancels what another loses, and the total is always 0.'] },
        { codigo: FAIXAS + `\nfunção mudou(antes, agora):\n    devolva absoluto(soma(antes) / tamanho(antes) - soma(agora) / tamanho(agora)) / 100`, diz: ['Você comparou as médias. Duas semanas com a mesma média podem ter notas muito diferentes: compare faixa por faixa.', 'You compared the averages. Two weeks with the same average can have very different scores: compare band by band.'] },
      ],
      dicas: [['A faixa de uma nota é `inteiro(v / 25) + 1`. Em qual nota isso dá 5?', 'The band of a score is `inteiro(v / 25) + 1`. For which score does this give 5?'], ['Use `mínimo(4, inteiro(v / 25) + 1)` e some `1 / tamanho(notas)` na faixa. Em `mudou`, some `absoluto(a[i] - b[i])` e divida por 2.', 'Use `mínimo(4, inteiro(v / 25) + 1)` and add `1 / tamanho(notas)` to the band. In `mudou`, add up `absoluto(a[i] - b[i])` and divide by 2.']] },
    { id: 'dossie', tipo: 'codigo', final: true, aberta: true, titulo: ['O dossiê, com a sua assinatura', 'The dossier, with your signature'], funcao: 'dossie', passos: 6e6,
      texto: ['Escreva `dossie(casos, semana, custo_perdido, custo_alarme)`, que devolve um mapa com `limiar` (o de menor custo, de 10 a 90), `precisao` e `revocacao` **nesse** limiar, `pior_regiao` (o nome da região de menor revocação), `mudanca` (entre as notas dos casos e as da semana) e `decisao`: `"usar"`, `"revisar"` ou `"suspender"`. A regra da decisão é **sua**. A estação só exige três coisas: nunca `"usar"` se alguma região acha menos da metade das doentes; nunca `"usar"` se a mudança passa de 0.5; e `"usar"` quando tudo está perfeito e nada mudou.', 'Write `dossie(casos, semana, custo_perdido, custo_alarme)`, which returns a map with `limiar` (the lowest-cost one, from 10 to 90), `precisao` and `revocacao` **at that** threshold, `pior_regiao` (the name of the region with the lowest recall), `mudanca` (between the scores of the cases and those of the week) and `decisao`: `"usar"`, `"revisar"` or `"suspender"`. The decision rule is **yours**. The station only demands three things: never `"usar"` if some region finds less than half of its sick; never `"usar"` if the change goes above 0.5; and `"usar"` when everything is perfect and nothing changed.'],
      inicio: `função dossie(casos, semana, custo_perdido, custo_alarme):
    # escreva aqui
    devolva {}

mostre(dossie(casos, semana, 10, 1))
mostre(dossie(casos, semana, 1, 1))`,
      solucao: MED + REG + LIMIAR + '\n' + FAIXAS + MUDOU + DOSSIE + `
mostre(dossie(casos, semana, 10, 1))
mostre(dossie(casos, semana, 1, 1))`,
      casos: [[['Os 24 casos, doente perdida custa 10', 'The 24 cases, a missed one costs 10'], [CASOS, SEMANA, 10, 1]], [['Tudo perfeito, nada mudou', 'All perfect, nothing changed'], [bons, bons.map(c => c.nota), 5, 1]], [['As ilhas ficam para trás', 'The islands are left behind'], [[...bons.map(c => (c.regiao === 'ilhas' && c.doente ? { ...c, nota: 15 } : c)), C(60, 0, 'sul'), C(20, 0, 'sul')], bons.map(c => c.nota), 1, 8]], [['Outra semana, outro mundo', 'Another week, another world'], [bons, [55, 60, 52, 66, 70, 58, 63], 5, 1]]],
      gerar: r => { const cs = sorteia(r, r.int(18, 30), 20); cs.push(C(70, 1, 'norte'), C(68, 1, 'sul'), C(45, 1, 'ilhas')); return [cs, r.lista(r.int(8, 16), () => r.int(5, 95)), r.um([1, 4, 10]), r.um([1, 3])]; }, quantos: 10,
      confere: (v, [cs, sem, cp, ca], certo, lang) => {
        const en = lang === 'en', K = en ? ['threshold', 'precision', 'recall', 'worst_region', 'change', 'decision'] : ['limiar', 'precisao', 'revocacao', 'pior_regiao', 'mudanca', 'decisao'];
        cs = pt(cs);
        if (!v || typeof v !== 'object' || Array.isArray(v)) return ['Devolva um mapa com os seis campos do dossiê.', 'Return a map with the six fields of the dossier.'];
        const falta = K.filter(k => !(k in v)); if (falta.length) return [`No dossiê falta: ${falta.map(k => `\`${k}\``).join(', ')}.`, `The dossier is missing: ${falta.map(k => `\`${k}\``).join(', ')}.`];
        const [l, p, rv, pr, mu, de] = K.map(k => v[k]);
        if (!LIM.includes(l) || custo(cs, l, cp, ca) > Math.min(...LIM.map(x => custo(cs, x, cp, ca))) + 1e-9) return ['O `limiar` não é o de menor custo entre 10, 20, … 90.', 'The `threshold` is not the lowest-cost one among 10, 20, … 90.'];
        const m = med(cs, l); if (!perto(p, m.precisao) || !perto(rv, m.revocacao)) return ['`precisao` ou `revocacao` não corresponde ao limiar que o próprio dossiê escolheu. Meça de novo com ele.', '`precision` or `recall` does not match the threshold the dossier itself chose. Measure again with it.'];
        const rg = regs(cs, l), menor = Math.min(...Object.values(rg)); if (rg[pr] !== menor) return [`A \`pior_regiao\` precisa ser a de menor revocação no limiar escolhido (${l}).`, `The \`worst_region\` must be the one with the lowest recall at the chosen threshold (${l}).`];
        const mm = muda(cs.map(c => c.nota), sem); if (!perto(mu, mm)) return ['A `mudanca` não bate. Compare as notas de `casos` com as de `semana`, por faixa.', 'The `change` does not match. Compare the scores in `cases` with those in `this_week`, by band.'];
        const D = en ? ['use', 'review', 'suspend'] : ['usar', 'revisar', 'suspender']; if (!D.includes(de)) return [`A \`decisao\` precisa ser "usar", "revisar" ou "suspender".`, `The \`decision\` must be "use", "review" or "suspend".`];
        if (de === D[0] && menor < 0.5 - 1e-9) return [`O dossiê mandou usar, e a pior região acha só ${Math.round(menor * 100)}% das doentes. Com menos da metade, a decisão não pode ser "usar".`, `The dossier said to use it, and the worst region finds only ${Math.round(menor * 100)}% of the sick. Below half, the decision cannot be "use".`];
        if (de === D[0] && mm > 0.5 + 1e-9) return ['O dossiê mandou usar numa semana muito diferente da testada. Com mudança acima de 0,5, os números do teste já não valem.', 'The dossier said to use it in a week very different from the one tested. With change above 0.5, the test numbers no longer hold.'];
        if (de !== D[0] && menor === 1 && m.precisao === 1 && mm < 0.05) return ['Tudo perfeito e nada mudou, e mesmo assim o dossiê não liberou. Uma regra que nunca diz "usar" também deixa animais sem atendimento.', 'Everything is perfect and nothing changed, and the dossier still did not clear it. A rule that never says "use" also leaves animals without care.'];
        return true;
      },
      tipicos: [
        { troca: [['    se regioes[pior] < 0.6:\n        decisao ← "revisar"\n    se mudanca > 0.25:\n        decisao ← "suspender"\n', '']], mesma: () => false, diz: ['O dossiê mandou usar, e a pior região acha só 0% das doentes. Com menos da metade, a decisão não pode ser "usar".', 'The dossier said to use it, and the worst region finds only 0% of the sick. Below half, the decision cannot be "use".'] },
        { troca: [['m ← medidas(casos, limiar)', 'm ← medidas(casos, 50)']], mesma: () => false, diz: ['`precisao` ou `revocacao` não corresponde ao limiar que o próprio dossiê escolheu. Meça de novo com ele.', '`precision` or `recall` does not match the threshold the dossier itself chose. Measure again with it.'] },
      ],
      dicas: [['O dossiê quase não calcula: ele chama as quatro funções que você já escreveu e junta os resultados.', 'The dossier hardly computes anything: it calls the four functions you already wrote and puts the results together.'], ['Na ordem: `escolher_limiar`, depois `medidas` e `por_regiao` com esse limiar, depois `mudou` com a lista de notas. Por último a sua regra, com `se`.', 'In order: `escolher_limiar`, then `medidas` and `por_regiao` with that threshold, then `mudou` with the list of scores. Last, your rule, with `se`.']] },
  ],
  fim: {
    limites: ['Os custos vieram de uma conversa, e outra equipe poria outros. Vinte e quatro casos são poucos, e o limiar foi escolhido e medido neles mesmos: espere números um pouco piores em animais novos, e guarde outros casos para a nota final. E o dossiê não diz se era certo automatizar essa escolha: essa pergunta vem antes de todas.', 'The costs came from a conversation, and another team would set others. Twenty-four cases are few, and the threshold was chosen and measured on those same ones: expect slightly worse numbers on new animals, and keep other cases aside for the final score. And the dossier does not say whether it was right to automate this choice: that question comes before all the others.'],
    trabalho: ['Este documento existe: chama-se cartão de modelo (model card) e acompanha sistemas em empresas e órgãos públicos. Baixe o seu, com os seus números, e leve para o portfólio.', 'This document exists: it is called a model card and goes with systems in companies and public bodies. Download yours, with your numbers, and take it to your portfolio.'],
    ponte: ['Elephant.gov trata de responsabilidade e governança de dados: quem decide, quem confere e o que fica registrado.', 'Elephant.gov covers data responsibility and governance: who decides, who checks and what is kept on record.'], curso: ['Elephant.gov', 'elephant-gov'],
    ficha: {
      titulo: ['Ficha do modelo', 'Model card'],
      texto: ['A estação roda o seu dossiê nos 24 casos e preenche os números. As três respostas abaixo são suas: ninguém corrige, e é nelas que um leitor de verdade vai reparar.', 'The station runs your dossier on the 24 cases and fills in the numbers. The three answers below are yours: nobody marks them, and they are what a real reader will notice.'],
      campos: [['Para que serve, e para que não serve?', 'What is it for, and what is it not for?'], ['Quem revisa um caso quando o sistema erra?', 'Who reviews a case when the system gets it wrong?'], ['O que faria você suspender o uso amanhã?', 'What would make you suspend its use tomorrow?']],
      rotulos: { limiar: ['Limiar', 'Threshold'], precisao: ['Precisão', 'Precision'], revocacao: ['Revocação', 'Recall'], pior_regiao: ['Pior região', 'Worst region'], mudanca: ['Mudança nas notas', 'Change in the scores'], decisao: ['Decisão', 'Decision'] },
      nota: ['Precisão e revocação foram medidas nos mesmos 24 casos que escolheram o limiar. Em casos novos, espere um pouco menos. Se as regiões empatam, a "pior" é só a primeira que o seu programa encontrou.', 'Precision and recall were measured on the same 24 cases that chose the threshold. On new cases, expect a little less. If the regions tie, the "worst" one is just the first your program found.'],
      args: [CASOS, SEMANA, 10, 1],
    },
  },
};
