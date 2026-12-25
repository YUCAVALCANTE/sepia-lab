// Mundo 08 · do registro sujo ao resumo por região: contar, tirar repetidos, limpar, agrupar, juntar.
const R = (id, regiao, unidade, prof, qtd) => ({ id, regiao, unidade, prof, qtd });
const densidades = (regs, areas) => { const t = {}, v = new Set(); regs.forEach(x => { if (v.has(x.id)) return; v.add(x.id); const n = x.regiao.trim().toLowerCase(); if (x.qtd != null && n in areas) t[n] = (t[n] || 0) + x.qtd; }); return Object.keys(t).map(n => t[n] / areas[n]); };
export default {
  id: 'av-tabela', n: 4, mundo: 8, prof: 2150, min: 50,
  titulo: ['Uma linha por região', 'One row per region'],
  resumo: ['Limpe registros, tire repetidos, agrupe e entregue o relatório que a duplicata ia estragar.', 'Clean records, remove duplicates, group and deliver the report that the duplicate was about to ruin.'],
  dic: { registros: 'records', regiao: 'region', unidade: 'unit', prof: 'depth', qtd: 'amount', id: 'id', norte: 'north', sul: 'south', leste: 'east', Norte: 'North', ' sul': ' south', NORTE: 'NORTH', 'sul ': 'south ', Sul: 'South', Leste: 'East', m: 'm', pe: 'ft', contar_por_regiao: 'count_by_region', contagem: 'counts', sem_repetidos: 'without_duplicates', vistos: 'seen', limpos: 'clean', novo: 'new_record', limpar: 'clean_up', resumir: 'summarise', grupos: 'groups', total: 'total', quantos: 'how_many', media: 'mean', relatorio: 'report', areas: 'areas', linhas: 'rows', densidade: 'density', melhor: 'best', saida: 'result', ordem: 'order', 'escreva aqui': 'write here', r: 'r', g: 'g', nome: 'name', feitas: 'done', novos: 'fresh', texto_limpo: 'clean_text', resumo: 'summary' },
  dados: { registros: [R(1, 'Norte', 'm', 120, 14), R(2, ' sul', 'pe', 300, 6), R(3, 'norte', 'm', 95, 9), R(2, ' sul', 'pe', 300, 6), R(4, 'Sul', 'm', 80, null), R(5, 'NORTE', 'pe', 410, 21), R(6, 'leste', 'm', 60, 3), R(6, 'leste', 'm', 60, 3)] },
  vista: [{ nome: 'registros', legenda: ['Contagem de caranguejos por mergulho (dados simulados)', 'Crab count per dive (simulated data)'] }],
  caso: [
    ['Três barcos anotam cada mergulho: região, profundidade e quantos caranguejos viram. A internet do barco cai, o aplicativo reenvia, e o mesmo mergulho chega duas vezes. Um barco mede em pés. Cada pessoa escreve "Norte" de um jeito.', 'Three boats log every dive: region, depth and how many crabs they saw. The boat’s connection drops, the app sends again, and the same dive arrives twice. One boat measures in feet. Each person writes "North" their own way.'],
    ['Somar essa tabela do jeito que está dá um número. Ele só não quer dizer nada. Aqui você constrói a sequência inteira, da linha suja ao relatório, e vê o quanto a ordem das operações importa.', 'Adding up this table as it is gives a number. It just does not mean anything. Here you build the whole sequence, from dirty row to report, and see how much the order of operations matters.'],
  ],
  licao: [
    { h: ['Agrupar é ter uma gaveta por chave', 'Grouping is having one drawer per key'], p: ['Comece com um mapa vazio. Para cada linha, olhe a chave (a região). Se a gaveta ainda não existe, crie com 0. Depois some. No fim, o mapa tem uma entrada por região, sem você ter dito quais regiões existem.', 'Start with an empty map. For each row, look at the key (the region). If the drawer does not exist yet, create it with 0. Then add. At the end the map has one entry per region, without you having said which regions exist.'] },
    { codigo: `total ← {}
para cada r em registros:
    se r.qtd ≠ nada:
        se NÃO (r.regiao em total):
            total[r.regiao] ← 0
        total[r.regiao] ← total[r.regiao] + r.qtd
mostre(total)`, p: ['Repare no resultado: "Norte", "norte" e "NORTE" viraram três regiões, e o mergulho 6 contou duas vezes. O agrupamento está certo. O que está errado é o que entrou nele.', 'Look at the result: "Norte", "norte" and "NORTE" became three regions, and dive 6 counted twice. The grouping is right. What is wrong is what went into it.'] },
    { h: ['A ordem que funciona', 'The order that works'], p: ['1. **Tirar repetidos** pela chave do mergulho (`id`), e não pela linha inteira. 2. **Padronizar** texto e unidade. 3. **Decidir** o que fazer com o que falta. 4. **Agrupar**. Quem agrupa antes de limpar precisa refazer tudo depois.', '1. **Remove duplicates** by the dive’s key (`id`), not by the whole row. 2. **Standardise** text and units. 3. **Decide** what to do with missing values. 4. **Group**. Whoever groups before cleaning has to redo everything later.'] },
    { h: ['Não estrague o original', 'Do not spoil the original'], p: ['Limpar é criar uma tabela **nova**. Se você altera os registros recebidos, perde a chance de conferir o que mudou e de refazer com outra regra. Um pé tem 0,3048 metro.', 'Cleaning means creating a **new** table. If you change the records you were given, you lose the chance to check what changed and to redo it with another rule. One foot is 0.3048 metres.'] },
  ],
  etapas: [
    { id: 'contar', tipo: 'codigo', titulo: ['Quantos mergulhos por região', 'How many dives per region'], funcao: 'contar_por_regiao',
      texto: ['Escreva `contar_por_regiao(registros)`: um mapa em que cada região aponta para o número de registros dela. Nesta etapa os nomes já vêm padronizados.', 'Write `contar_por_regiao(registros)`: a map where each region points to its number of records. In this step the names already come standardised.'],
      inicio: `função contar_por_regiao(registros):
    contagem ← {}
    para cada r em registros:
        # escreva aqui
        contagem[r.regiao] ← 1
    devolva contagem

mostre(contar_por_regiao(registros))`,
      solucao: `função contar_por_regiao(registros):
    contagem ← {}
    para cada r em registros:
        se NÃO (r.regiao em contagem):
            contagem[r.regiao] ← 0
        contagem[r.regiao] ← contagem[r.regiao] + 1
    devolva contagem

mostre(contar_por_regiao(registros))`,
      outras: [`função contar_por_regiao(registros):
    contagem ← {}
    para cada r em registros:
        se r.regiao em contagem:
            contagem[r.regiao] ← contagem[r.regiao] + 1
        senão:
            contagem[r.regiao] ← 1
    devolva contagem`],
      casos: [[['Três regiões', 'Three regions'], [[R(1, 'norte', 'm', 1, 1), R(2, 'sul', 'm', 1, 1), R(3, 'norte', 'm', 1, 1), R(4, 'leste', 'm', 1, 1)]]], [['Nenhum registro', 'No records'], [[]]]],
      gerar: r => [r.lista(r.int(1, 15), i => R(i + 1, r.um(['norte', 'sul', 'leste']), 'm', r.int(10, 200), r.int(0, 30)))],
      tipicos: [
        { codigo: `função contar_por_regiao(registros):\n    contagem ← {}\n    para cada r em registros:\n        contagem[r.regiao] ← 1\n    devolva contagem`, diz: ['A cada registro você recomeça a contagem em 1. Se a região já está no mapa, some 1 ao que havia.', 'With every record you restart the count at 1. If the region is already in the map, add 1 to what was there.'] },
        { codigo: `função contar_por_regiao(registros):\n    contagem ← {}\n    para cada r em registros:\n        contagem[r.regiao] ← contagem[r.regiao] + 1\n    devolva contagem`, diz: ['Na primeira vez que uma região aparece, a gaveta dela ainda não existe e não há o que somar. Crie com 0 antes: `se NÃO (r.regiao em contagem):`.', 'The first time a region appears its drawer does not exist yet and there is nothing to add to. Create it with 0 first: `if NOT (r.region in counts):`.'] },
      ],
      dicas: [['O que muda entre a primeira vez que uma região aparece e as seguintes?', 'What differs between the first time a region appears and the following ones?'], ['`se NÃO (r.regiao em contagem):` crie com 0. Depois, em qualquer caso, some 1.', '`se NÃO (r.regiao em contagem):` create it with 0. Then, in any case, add 1.']] },
    { id: 'repetidos', tipo: 'codigo', titulo: ['O mergulho que chegou duas vezes', 'The dive that arrived twice'], funcao: 'sem_repetidos',
      texto: ['Escreva `sem_repetidos(registros)`: uma lista nova com só o **primeiro** registro de cada `id`, na ordem original. Dois mergulhos diferentes podem ter números iguais: o que identifica é o `id`.', 'Write `sem_repetidos(registros)`: a new list with only the **first** record for each `id`, in the original order. Two different dives may have the same numbers: what identifies them is the `id`.'],
      inicio: `função sem_repetidos(registros):
    vistos ← {}
    novos ← []
    para cada r em registros:
        # escreva aqui
        acrescente(novos, r)
    devolva novos

mostre(tamanho(sem_repetidos(registros)))`,
      solucao: `função sem_repetidos(registros):
    vistos ← {}
    novos ← []
    para cada r em registros:
        se NÃO (r.id em vistos):
            vistos[r.id] ← verdadeiro
            acrescente(novos, r)
    devolva novos

mostre(tamanho(sem_repetidos(registros)))`,
      outras: [`função sem_repetidos(registros):
    vistos ← []
    novos ← []
    para cada r em registros:
        se r.id em vistos:
            pule
        acrescente(vistos, r.id)
        acrescente(novos, r)
    devolva novos`],
      casos: [[['O reenvio do barco', 'The boat’s resend'], [[R(1, 'norte', 'm', 120, 14), R(2, 'sul', 'm', 80, 6), R(1, 'norte', 'm', 120, 14), R(3, 'sul', 'm', 80, 6)]]], [['Mesmo id, valor corrigido depois: fica o primeiro', 'Same id, value corrected later: keep the first'], [[R(7, 'norte', 'm', 10, 1), R(7, 'norte', 'm', 10, 5)]]], [['Sem repetidos', 'No duplicates'], [[R(1, 'norte', 'm', 1, 1)]]]],
      gerar: r => [r.lista(r.int(2, 14), () => R(r.int(1, 7), r.um(['norte', 'sul']), 'm', r.int(1, 3) * 10, r.int(1, 4)))],
      tipicos: [
        { codigo: `função sem_repetidos(registros):\n    novos ← []\n    para cada r em registros:\n        se NÃO (r em novos):\n            acrescente(novos, r)\n    devolva novos`, diz: ['Você comparou a linha inteira. Quando o mesmo mergulho volta com um valor corrigido, as linhas são diferentes e ele conta duas vezes. Compare pelo `id`.', 'You compared the whole row. When the same dive comes back with a corrected value, the rows differ and it counts twice. Compare by `id`.'] },
        { codigo: `função sem_repetidos(registros):\n    novos ← []\n    para i de 1 até tamanho(registros):\n        se i = 1 OU registros[i].id ≠ registros[máximo(1, i - 1)].id:\n            acrescente(novos, registros[i])\n    devolva novos`, diz: ['Assim você só pega o repetido que vem logo em seguida. O reenvio pode chegar horas depois: guarde todos os `id` já vistos.', 'This only catches a duplicate that comes right after. The resend can arrive hours later: keep every `id` already seen.'] },
        { troca: [['            vistos[r.id] ← verdadeiro\n', '']], diz: ['Você pergunta se o `id` já foi visto, mas nunca anota que viu. Marque `vistos[r.id] ← verdadeiro` ao aceitar o registro.', 'You ask whether the `id` was seen, but never write down that you saw it. Mark `seen[r.id] ← true` when accepting the record.'] },
      ],
      dicas: [['Que caderneta você precisa para saber se um `id` já passou?', 'What notebook do you need to know whether an `id` has already gone by?'], ['Se `r.id` não está em `vistos`, anote `vistos[r.id] ← verdadeiro` e só então acrescente `r`.', 'If `r.id` is not in `vistos`, note `vistos[r.id] ← verdadeiro` and only then append `r`.']] },
    { id: 'limpar', tipo: 'codigo', titulo: ['Tudo na mesma língua', 'Everything in the same terms'], funcao: 'limpar', preserva: true,
      texto: ['Escreva `limpar(registros)`: uma lista **nova** de fichas `{id, regiao, prof, qtd}`. `regiao` em minúsculas e sem espaços; `prof` sempre em metros (se `unidade` for `"pe"`, multiplique por 0.3048); registros com `qtd` igual a `nada` ficam de fora. Não altere as fichas recebidas.', 'Write `limpar(registros)`: a **new** list of records `{id, regiao, prof, qtd}`. `regiao` in lower case with no spaces; `prof` always in metres (if `unidade` is `"pe"`, multiply by 0.3048); records whose `qtd` is `nada` are left out. Do not change the records you received.'],
      inicio: `função limpar(registros):
    limpos ← []
    para cada r em registros:
        novo ← {id: r.id, regiao: r.regiao, prof: r.prof, qtd: r.qtd}
        # escreva aqui
        acrescente(limpos, novo)
    devolva limpos

para cada r em limpar(registros):
    mostre(r)`,
      solucao: `função limpar(registros):
    limpos ← []
    para cada r em registros:
        se r.qtd ≠ nada:
            novo ← {id: r.id, regiao: minúsculas(troque(r.regiao, " ", "")), prof: r.prof, qtd: r.qtd}
            se r.unidade = "pe":
                novo.prof ← r.prof * 0.3048
            acrescente(limpos, novo)
    devolva limpos

para cada r em limpar(registros):
    mostre(r)`,
      outras: [`função limpar(registros):
    limpos ← []
    para cada r em registros:
        se r.qtd = nada:
            pule
        prof ← r.prof
        se r.unidade = "pe":
            prof ← prof * 0.3048
        texto_limpo ← troque(minúsculas(r.regiao), " ", "")
        acrescente(limpos, {id: r.id, regiao: texto_limpo, prof: prof, qtd: r.qtd})
    devolva limpos`],
      casos: [[['Os três problemas juntos', 'All three problems together'], [[R(1, 'NORTE', 'm', 120, 14), R(2, ' sul', 'pe', 300, 6), R(4, 'Sul', 'm', 80, null)]]], [['Contagem zero é uma contagem', 'A zero count is a count'], [[R(9, 'leste', 'm', 40, 0)]]], [['Lista vazia', 'Empty list'], [[]]]],
      gerar: r => [r.lista(r.int(1, 9), i => R(i + 1, r.um(['Norte', ' sul', 'NORTE', 'sul ', 'leste']), r.um(['m', 'pe']), r.int(10, 400), r() < 0.25 ? null : r.int(0, 30)))],
      tipicos: [
        { troca: [['minúsculas(troque(r.regiao, " ", ""))', 'minúsculas(r.regiao)']], diz: ['Os espaços sobraram: `" sul"` e `"sul"` ainda são duas regiões. `troque(texto, " ", "")` apaga os espaços.', 'The spaces are still there: `" south"` and `"south"` are still two regions. `replace(text, " ", "")` removes them.'] },
        { troca: [['se r.qtd ≠ nada:', 'se r.qtd ≠ nada E r.qtd > 0:']], diz: ['Você jogou fora as contagens zero. Mergulhar e não ver nenhum caranguejo é informação; só `nada` quer dizer que ninguém contou.', 'You threw away the zero counts. Diving and seeing no crabs is information; only `none` means nobody counted.'] },
        { troca: [['r.prof * 0.3048', 'r.prof / 0.3048']], diz: ['A conversão está ao contrário: 300 pés são cerca de 91 metros. O número em metros tem de ficar menor.', 'The conversion is backwards: 300 feet is about 91 metres. The number in metres must get smaller.'] },
        { codigo: `função limpar(registros):\n    limpos ← []\n    para cada r em registros:\n        novo ← {id: r.id, regiao: minúsculas(troque(r.regiao, " ", "")), prof: r.prof, qtd: r.qtd}\n        se r.unidade = "pe":\n            novo.prof ← r.prof * 0.3048\n        acrescente(limpos, novo)\n    devolva limpos`, diz: ['Texto e unidade estão certos. Faltou deixar de fora os registros em que `qtd` é `nada`.', 'Text and units are right. You still need to leave out the records where `amount` is `none`.'] },
      ],
      dicas: [['São três decisões separadas por ficha. Qual delas impede a ficha de entrar na lista?', 'There are three separate decisions per record. Which one keeps the record off the list?'], ['`se r.qtd ≠ nada:` monte a ficha com `minúsculas(troque(r.regiao, " ", ""))` e, se `r.unidade = "pe"`, faça `novo.prof ← r.prof * 0.3048`.', '`se r.qtd ≠ nada:` build the record with `minúsculas(troque(r.regiao, " ", ""))` and, if `r.unidade = "pe"`, do `novo.prof ← r.prof * 0.3048`.']] },
    { id: 'resumir', tipo: 'codigo', titulo: ['Total e média, juntos', 'Total and mean, together'], funcao: 'resumir',
      texto: ['Escreva `resumir(registros)` para registros já limpos: um mapa em que cada região aponta para `{total, quantos, media}`, com a soma de `qtd`, o número de mergulhos e a média por mergulho.', 'Write `resumir(registros)` for records that are already clean: a map where each region points to `{total, quantos, media}`, with the sum of `qtd`, the number of dives and the mean per dive.'],
      inicio: `função resumir(registros):
    grupos ← {}
    para cada r em registros:
        se NÃO (r.regiao em grupos):
            grupos[r.regiao] ← {total: 0, quantos: 0, media: 0}
        g ← grupos[r.regiao]
        # escreva aqui
    devolva grupos

mostre(resumir([{regiao: "norte", qtd: 14}, {regiao: "sul", qtd: 6}, {regiao: "norte", qtd: 9}]))`,
      solucao: `função resumir(registros):
    grupos ← {}
    para cada r em registros:
        se NÃO (r.regiao em grupos):
            grupos[r.regiao] ← {total: 0, quantos: 0, media: 0}
        g ← grupos[r.regiao]
        g.total ← g.total + r.qtd
        g.quantos ← g.quantos + 1
        g.media ← g.total / g.quantos
    devolva grupos

mostre(resumir([{regiao: "norte", qtd: 14}, {regiao: "sul", qtd: 6}, {regiao: "norte", qtd: 9}]))`,
      outras: [`função resumir(registros):
    total ← {}
    quantos ← {}
    para cada r em registros:
        se NÃO (r.regiao em total):
            total[r.regiao] ← 0
            quantos[r.regiao] ← 0
        total[r.regiao] ← total[r.regiao] + r.qtd
        quantos[r.regiao] ← quantos[r.regiao] + 1
    saida ← {}
    para cada nome em total:
        saida[nome] ← {total: total[nome], quantos: quantos[nome], media: total[nome] / quantos[nome]}
    devolva saida`],
      desenho: v => (v && typeof v === 'object' ? { tipo: 'barras', itens: Object.entries(v).map(([k, g]) => [k, g?.media ?? g?.mean]), rotulo: ['média por mergulho', 'mean per dive'] } : null),
      casos: [[['Duas regiões', 'Two regions'], [[{ regiao: 'norte', qtd: 14 }, { regiao: 'sul', qtd: 6 }, { regiao: 'norte', qtd: 9 }]]], [['Nenhum registro', 'No records'], [[]]]],
      gerar: r => [r.lista(r.int(1, 14), () => ({ regiao: r.um(['norte', 'sul', 'leste']), qtd: r.int(0, 30) }))],
      tipicos: [
        { troca: [['g.media ← g.total / g.quantos', 'g.media ← (g.media + r.qtd) / 2']], diz: ['Média de média não é a média. Fazer `(média + valor) / 2` dá metade do peso ao último mergulho. Divida o total pelo número de mergulhos.', 'A mean of means is not the mean. Doing `(mean + value) / 2` gives half the weight to the last dive. Divide the total by the number of dives.'] },
        { troca: [['g.media ← g.total / g.quantos', 'g.media ← g.total / tamanho(registros)']], diz: ['Você dividiu pelo total de mergulhos de todas as regiões. Cada região divide pelo número dela: `g.quantos`.', 'You divided by the number of dives across all regions. Each region divides by its own: `g.how_many`.'] },
        { troca: [['        g.media ← g.total / g.quantos\n', '']], diz: ['Total e quantidade estão certos. Faltou atualizar `g.media`.', 'Total and count are right. You still need to update `g.mean`.'] },
      ],
      dicas: [['`g` é a própria gaveta: mexer em `g.total` muda o que está no mapa.', '`g` is the drawer itself: changing `g.total` changes what is in the map.'], ['Some `r.qtd` em `g.total`, some 1 em `g.quantos` e recalcule `g.media ← g.total / g.quantos`.', 'Add `r.qtd` to `g.total`, add 1 to `g.quantos` and recompute `g.media ← g.total / g.quantos`.']] },
    { id: 'juncao', tipo: 'escolha', titulo: ['O total que cresceu sozinho', 'The total that grew by itself'],
      texto: ['Para mostrar o nome do barco, alguém juntou `registros` com a tabela de tripulação, que tem **uma linha por tripulante** (3 por barco). O total de caranguejos do relatório triplicou. Qual é o conserto certo?', 'To show the boat’s name, someone joined `registros` with the crew table, which has **one row per crew member** (3 per boat). The crab total in the report tripled. What is the right fix?'],
      opcoes: [
        [['Dividir o total por 3 no relatório, já que cada barco tem três tripulantes e o fator é conhecido.', 'Divide the total by 3 in the report, since each boat has three crew members and the factor is known.'], ['Dá certo hoje. No dia em que um barco sair com 4 pessoas, o relatório erra e ninguém avisa.', 'It works today. The day a boat leaves with 4 people, the report is wrong and nobody warns you.']],
        [['Tirar as linhas iguais depois da junção, porque o mergulho repetido aparece três vezes na tabela.', 'Remove identical rows after the join, because the repeated dive shows up three times in the table.'], ['As linhas não são iguais: cada uma traz um tripulante diferente. A limpeza não acharia nada para tirar.', 'The rows are not identical: each carries a different crew member. The clean-up would find nothing to remove.']],
        [['Juntar com uma tabela que tenha uma linha por barco, e só depois somar os caranguejos por região.', 'Join with a table that has one row per boat, and only then add up the crabs by region.'], ['Isso. Antes de juntar, pergunte: a chave é única do outro lado? Se não for, cada linha da esquerda se multiplica.', 'Right. Before joining, ask: is the key unique on the other side? If it is not, each row on the left multiplies.'], true],
      ],
      dicas: [['Quantas linhas da tripulação combinam com um mergulho?', 'How many crew rows match one dive?'], ['Três. Cada mergulho virou três linhas, diferentes só no nome do tripulante. O problema está na tabela escolhida para juntar.', 'Three. Each dive became three rows, different only in the crew member’s name. The problem is the table chosen for the join.']] },
    { id: 'relatorio', tipo: 'codigo', final: true, titulo: ['O relatório de densidade', 'The density report'], funcao: 'relatorio',
      dados: { areas: { norte: 4, sul: 2.5, leste: 1 } }, vista: [{ nome: 'areas', legenda: ['Área de cada região (km²)', 'Area of each region (km²)'] }],
      texto: ['A sequência inteira. `relatorio(registros, areas)` recebe registros **sujos** e devolve uma lista de fichas `{regiao, densidade}`, da maior densidade para a menor. Densidade é o total de caranguejos dividido pela área. Vale o primeiro registro de cada `id`; nomes de região sem espaços e em minúsculas; `qtd` igual a `nada` não entra; região sem área cadastrada fica de fora.', 'The whole sequence. `relatorio(registros, areas)` receives **dirty** records and returns a list of records `{regiao, densidade}`, from highest density to lowest. Density is the crab total divided by the area. The first record of each `id` counts; region names without spaces and in lower case; `qtd` equal to `nada` does not enter; a region with no registered area is left out.'],
      inicio: `função relatorio(registros, areas):
    # escreva aqui
    devolva []

para cada r em relatorio(registros, areas):
    mostre(r)`,
      solucao: `função relatorio(registros, areas):
    vistos ← {}
    total ← {}
    para cada r em registros:
        se NÃO (r.id em vistos):
            vistos[r.id] ← verdadeiro
            nome ← minúsculas(troque(r.regiao, " ", ""))
            se r.qtd ≠ nada E nome em areas:
                se NÃO (nome em total):
                    total[nome] ← 0
                total[nome] ← total[nome] + r.qtd
    saida ← []
    feitas ← {}
    enquanto tamanho(saida) < tamanho(total):
        melhor ← nada
        para cada nome em total:
            se NÃO (nome em feitas):
                se melhor = nada:
                    melhor ← nome
                senão se total[nome] / areas[nome] > total[melhor] / areas[melhor]:
                    melhor ← nome
        feitas[melhor] ← verdadeiro
        acrescente(saida, {regiao: melhor, densidade: total[melhor] / areas[melhor]})
    devolva saida

para cada r em relatorio(registros, areas):
    mostre(r)`,
      outras: [`função relatorio(registros, areas):
    vistos ← []
    total ← {}
    para cada r em registros:
        se r.id em vistos:
            pule
        acrescente(vistos, r.id)
        nome ← troque(minúsculas(r.regiao), " ", "")
        se r.qtd = nada OU NÃO (nome em areas):
            pule
        se nome em total:
            total[nome] ← total[nome] + r.qtd / areas[nome]
        senão:
            total[nome] ← r.qtd / areas[nome]
    saida ← []
    para cada nome em total:
        novo ← [{regiao: nome, densidade: total[nome]}]
        i ← 1
        enquanto i <= tamanho(saida) E saida[mínimo(i, tamanho(saida) + (1 - mínimo(1, tamanho(saida))))].densidade >= total[nome]:
            i ← i + 1
        saida ← fatia(saida, 1, i - 1) + novo + fatia(saida, i, tamanho(saida))
    devolva saida`],
      desenho: v => (Array.isArray(v) ? { tipo: 'barras', itens: v.map(x => [x?.regiao ?? x?.region, x?.densidade ?? x?.density]), rotulo: ['caranguejos por km²', 'crabs per km²'] } : null),
      casos: [[['A tabela suja do exemplo', 'The dirty table from the example'], [[R(1, 'Norte', 'm', 120, 14), R(2, ' sul', 'pe', 300, 6), R(3, 'norte', 'm', 95, 9), R(2, ' sul', 'pe', 300, 6), R(4, 'Sul', 'm', 80, null), R(5, 'NORTE', 'pe', 410, 21), R(6, 'leste', 'm', 60, 3), R(6, 'leste', 'm', 60, 3)], { norte: 4, sul: 2.5, leste: 1 }]], [['Região sem área', 'Region with no area'], [[R(1, 'Norte', 'm', 10, 8), R(2, 'leste', 'm', 10, 5)], { norte: 2 }]], [['Nenhum registro', 'No records'], [[], { norte: 2 }]]],
      // densidades empatadas ficam de fora: o enunciado não diz qual viria primeiro
      gerar: r => { let regs, areas, ds; do { regs = r.lista(r.int(2, 14), () => R(r.int(1, 12), r.um(['Norte', ' sul', 'NORTE', 'Sul', 'leste', 'norte']), 'm', 10, r() < 0.2 ? null : r.int(1, 40))); areas = r.um([{ norte: 3.7, sul: 2.3, leste: 1.1 }, { norte: 5.3, leste: 0.7 }]); ds = densidades(regs, areas); } while (ds.some((d, i) => ds.some((x, j) => j > i && Math.abs(d - x) < 1e-6))); return [regs, areas]; }, quantos: 20,
      tipicos: [
        { troca: [['        se NÃO (r.id em vistos):\n', '        se verdadeiro:\n']], diz: ['Os reenvios contaram de novo. Repita a ideia da etapa dos repetidos: cada `id` só entra uma vez.', 'The resends counted again. Reuse the idea from the duplicates step: each `id` enters only once.'] },
        { troca: [['total[nome] / areas[nome] > total[melhor] / areas[melhor]', 'total[nome] > total[melhor]']], diz: ['As densidades estão certas, mas a ordem é pelo total de caranguejos. Uma região grande tem muitos e pode ser pouco densa: ordene pela densidade.', 'The densities are right, but the order follows the crab total. A large region has many and may not be dense: sort by density.'] },
        { troca: [['minúsculas(troque(r.regiao, " ", ""))', 'r.regiao']], diz: ['"Norte" e " sul" não existem no mapa de áreas, que usa minúsculas sem espaço, e esses mergulhos sumiram. Padronize o nome antes de procurar.', '"North" and " south" do not exist in the areas map, which uses lower case with no spaces, and those dives vanished. Standardise the name before looking it up.'] },
      ],
      dicas: [['Faça em duas partes: primeiro um mapa com o total por região limpa, depois a lista em ordem.', 'Do it in two parts: first a map with the total per clean region, then the ordered list.'], ['Para ordenar fichas, repita: procure entre as que ainda não saíram a de maior densidade, acrescente à lista e marque como feita.', 'To sort records, repeat: among those not yet out, find the one with the highest density, append it to the list and mark it as done.']] },
  ],
  fim: {
    limites: ['Ficar com o primeiro registro de cada `id` é uma decisão. Se o segundo envio traz correção, talvez o certo seja ficar com o último. Escreva a regra no relatório: quem lê precisa saber.', 'Keeping the first record of each `id` is a decision. If the second one brings a correction, maybe the last is the right one. Write the rule in the report: the reader needs to know.'],
    trabalho: ['É o dia a dia de quem analisa dados. Em bancos de dados isto é `GROUP BY`; em Python, `groupby` do pandas; na planilha, a tabela dinâmica. A pergunta que evita o vexame é sempre "uma linha desta tabela é o quê?".', 'This is the daily work of data analysts. In databases it is `GROUP BY`; in Python, pandas’ `groupby`; in a spreadsheet, the pivot table. The question that avoids embarrassment is always "what is one row of this table?".'],
    ponte: ['Mole.sql faz isto com SQL em bancos de verdade; Beaver.flow monta a carga que não duplica.', 'Mole.sql does this with SQL on real databases; Beaver.flow builds the load that never duplicates.'], curso: ['Mole.sql', 'mole-sql'],
  },
};
