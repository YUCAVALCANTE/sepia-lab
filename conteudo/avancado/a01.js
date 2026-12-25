// Mundo 05 · funções de verdade: laço, condição e retorno, conferidos em listas escondidas.
const contar = `função contar_acima(leituras, limite):
    quantas ← 0
    para cada x em leituras:
        se x > limite:
            quantas ← quantas + 1
    devolva quantas

mostre(contar_acima(leituras, 12))`;
export default {
  id: 'av-funcao', n: 1, mundo: 5, prof: 1000, min: 35,
  titulo: ['A função que a frota repete', 'The function the whole fleet repeats'],
  resumo: ['Escreva funções com laço, condição e retorno que acertem em listas que você nunca viu.', 'Write functions with a loop, a condition and a return that work on lists you have never seen.'],
  dic: { leituras: 'readings', limite: 'limit', quantas: 'count', contar_acima: 'count_above', contar_fora: 'count_outside', menor: 'low', maior: 'high', maior_salto: 'largest_jump', salto: 'jump', inicio_do_alerta: 'alert_start', seguidas: 'in_a_row', sondas_em_alerta: 'probes_on_alert', sondas: 'probes', sonda: 'probe', nome: 'name', lista: 'list', anterior: 'previous', diferenca: 'difference', 'tem alerta?': 'any alert?', 'escreva aqui': 'write here', Norte: 'North', Sul: 'South', Fenda: 'Rift', Arco: 'Arch', Delta: 'Delta', achadas: 'found', 'três seguidas acima de 12': 'three in a row above 12', inicio: 'start' },
  dados: { leituras: [4.1, 12.6, 9.8, 15.2, 13.3, 12.0, 18.4, 12.7, 14.9, 6.2] },
  vista: [{ nome: 'leituras', legenda: ['Turbidez medida pela sonda Norte, uma leitura por minuto (NTU, dados simulados)', 'Turbidity measured by the North probe, one reading per minute (NTU, simulated data)'] }],
  caso: [
    ['A frota tem 40 sondas, e cada uma manda uma lista de leituras de turbidez por hora. Ada abria lista por lista e contava no olho quantas passavam do limite. Na semana passada ela contou errado duas vezes, e uma coleta foi feita em água turva demais.', 'The fleet has 40 probes, and each one sends an hourly list of turbidity readings. Ada used to open list after list and count by eye how many went over the limit. Last week she miscounted twice, and a sample was taken in water that was far too murky.'],
    ['No curso você leu programas e previu o resultado. Aqui embaixo você escreve. A linguagem é a mesma dos programas da Echo, só que agora ela roda. E a estação testa a sua função em listas que você não viu: vazias, com um item só, com valores bem no limite.', 'In the course you read programs and predicted the result. Down here you write them. The language is the same as in Echo’s programs, except that now it runs. And the station tests your function on lists you have not seen: empty, with a single item, with values right at the limit.'],
  ],
  licao: [
    { h: ['Uma função é um combinado', 'A function is an agreement'], p: ['Quem chama entrega os valores e recebe **uma resposta**. Em `contar_acima(leituras, 12)`, a lista e o 12 entram pelos parênteses e ganham os nomes `leituras` e `limite` lá dentro. O `devolva` encerra a função e entrega o resultado a quem chamou. `mostre` só escreve na tela: quem mostra em vez de devolver não deixa ninguém usar o número depois.', 'Whoever calls it hands over the values and gets **one answer** back. In `contar_acima(leituras, 12)`, the list and the 12 come in through the parentheses and get the names `leituras` and `limite` inside. `devolva` ends the function and hands the result to the caller. `mostre` only writes on the screen: a function that shows instead of returning lets nobody use the number afterwards.'] },
    { codigo: contar, p: ['Rode o exemplo e depois veja passo a passo. Repare em três lugares: `quantas` começa em 0 **antes** do laço; a soma acontece **dentro** do `se`; e o `devolva` fica alinhado com o `para cada`, porque só responde depois de olhar a lista inteira.', 'Run the example and then watch it step by step. Notice three places: `quantas` starts at 0 **before** the loop; the addition happens **inside** the `se`; and `devolva` is lined up with `para cada`, because it only answers after looking at the whole list.'] },
    { h: ['O recuo muda o sentido', 'Indentation changes the meaning'], p: ['Os quatro espaços dizem o que pertence a quê. Com o `devolva` um nível mais para dentro, a função responderia na primeira volta, e o resto da lista nem seria lido. É o defeito mais comum de quem começa, e o programa roda sem reclamar.', 'The four spaces say what belongs to what. With `devolva` one level further in, the function would answer on the first turn and the rest of the list would never be read. It is the most common beginner’s bug, and the program runs without complaining.'] },
    { h: ['Antes de escrever, pense nas bordas', 'Before writing, think about the edges'], p: ['Pergunte sempre: e se a lista vier vazia? E se o valor for igual ao limite? E se só houver um item? Uma função boa tem resposta para os três. No exemplo, a lista vazia devolve 0 sem nenhuma linha a mais, porque o laço não dá nenhuma volta.', 'Always ask: what if the list is empty? What if the value equals the limit? What if there is a single item? A good function has an answer for all three. In the example, the empty list returns 0 with no extra line, because the loop makes no turns.'] },
  ],
  etapas: [
    { id: 'fora', tipo: 'codigo', titulo: ['Fora da faixa segura', 'Outside the safe range'], funcao: 'contar_fora',
      texto: ['A temperatura do laboratório precisa ficar entre dois valores. Escreva `contar_fora(leituras, menor, maior)`: quantas leituras estão **abaixo** de `menor` ou **acima** de `maior`. Quem está exatamente no limite ainda está dentro.', 'The lab temperature must stay between two values. Write `contar_fora(leituras, menor, maior)`: how many readings are **below** `menor` or **above** `maior`. A reading exactly at a limit is still inside.'],
      inicio: `função contar_fora(leituras, menor, maior):
    quantas ← 0
    para cada x em leituras:
        # escreva aqui
        quantas ← quantas + 1
    devolva quantas

mostre(contar_fora(leituras, 6.2, 15))`,
      solucao: `função contar_fora(leituras, menor, maior):
    quantas ← 0
    para cada x em leituras:
        se x < menor OU x > maior:
            quantas ← quantas + 1
    devolva quantas

mostre(contar_fora(leituras, 6.2, 15))`,
      outras: [`função contar_fora(leituras, menor, maior):
    quantas ← tamanho(leituras)
    para cada x em leituras:
        se x >= menor E x <= maior:
            quantas ← quantas - 1
    devolva quantas`],
      casos: [[['O exemplo da sonda Norte', 'The North probe example'], [[4.1, 12.6, 9.8, 15.2, 13.3, 12.0, 18.4, 12.7, 14.9, 6.2], 6.2, 15]], [['Valores bem no limite', 'Values right at the limits'], [[2, 8, 5], 2, 8]], [['Lista vazia', 'Empty list'], [[], 1, 5]]],
      gerar: r => { const a = r.int(2, 9); return [r.lista(r.int(1, 14), () => r.int(0, 20)), a, a + r.int(1, 8)]; },
      tipicos: [
        { troca: [['OU', 'E']], diz: ['Com `E`, a leitura teria de estar abaixo do menor e acima do maior ao mesmo tempo. Nenhum número consegue isso, então a conta fica em 0.', 'With `AND`, the reading would have to be below the low value and above the high one at the same time. No number can do that, so the count stays at 0.'] },
        { troca: [['x < menor', 'x <= menor'], ['x > maior', 'x >= maior']], diz: ['Você contou também quem está exatamente no limite. O combinado é que o limite ainda é seguro: use `<` e `>`, sem o igual.', 'You also counted readings exactly at the limit. The agreement is that the limit is still safe: use `<` and `>`, without the equals.'] },
        { codigo: `função contar_fora(leituras, menor, maior):\n    quantas ← 0\n    para cada x em leituras:\n        quantas ← quantas + 1\n    devolva quantas`, diz: ['A função está contando todas as leituras. Falta um `se` antes da soma, para só contar quem está fora.', 'The function is counting every reading. An `if` is missing before the addition, so that only the ones outside count.'] },
        { codigo: `função contar_fora(leituras, menor, maior):\n    quantas ← 0\n    para cada x em leituras:\n        se x < menor OU x > maior:\n            quantas ← quantas + 1\n        devolva quantas`, diz: ['O `devolva` está dentro do laço: a função responde depois da primeira leitura. Traga-o para o mesmo recuo do `para cada`.', 'The `return` is inside the loop: the function answers after the first reading. Bring it back to the same indentation as `for each`.'] },
      ],
      dicas: [['Uma leitura está fora por dois motivos possíveis. Basta um deles. Qual palavra junta duas condições assim?', 'A reading can be outside for two possible reasons. One is enough. Which word joins two conditions like that?'], ['A linha é `se x < menor OU x > maior:` e a soma vai na linha de baixo, um recuo mais para dentro.', 'The line is `se x < menor OU x > maior:` and the addition goes on the line below, one level further in.']] },
    { id: 'salto', tipo: 'codigo', titulo: ['O maior salto', 'The largest jump'], funcao: 'maior_salto',
      texto: ['Um sensor solto dá saltos bruscos entre uma leitura e a seguinte. Escreva `maior_salto(leituras)`: a maior diferença entre duas leituras **vizinhas**, sem sinal (subir 5 ou descer 5 vale 5). Com menos de duas leituras não há salto: devolva 0.', 'A loose sensor jumps sharply from one reading to the next. Write `maior_salto(leituras)`: the largest difference between two **neighbouring** readings, with no sign (going up 5 or down 5 is worth 5). With fewer than two readings there is no jump: return 0.'],
      inicio: `função maior_salto(leituras):
    maior ← 0
    para i de 2 até tamanho(leituras):
        # escreva aqui
        salto ← 0
    devolva maior

mostre(maior_salto(leituras))`,
      solucao: `função maior_salto(leituras):
    maior ← 0
    para i de 2 até tamanho(leituras):
        salto ← absoluto(leituras[i] - leituras[i - 1])
        se salto > maior:
            maior ← salto
    devolva maior

mostre(maior_salto(leituras))`,
      outras: [`função maior_salto(leituras):
    lista ← [0]
    para i de 1 até tamanho(leituras) - 1:
        acrescente(lista, absoluto(leituras[i] - leituras[i + 1]))
    devolva máximo(lista)`],
      casos: [[['O exemplo da sonda Norte', 'The North probe example'], [[4.1, 12.6, 9.8, 15.2, 13.3, 12.0, 18.4, 12.7, 14.9, 6.2]]], [['O maior salto é uma queda', 'The largest jump is a drop'], [[9, 10, 2, 4]]], [['Uma leitura só', 'A single reading'], [[7]]], [['Lista vazia', 'Empty list'], [[]]]],
      gerar: r => [r.lista(r.int(2, 12), () => r.int(0, 40))],
      tipicos: [
        { troca: [['absoluto(leituras[i] - leituras[i - 1])', 'leituras[i] - leituras[i - 1]']], diz: ['Só as subidas estão contando. Uma queda dá diferença negativa e nunca passa do maior. Use `absoluto( )` para tirar o sinal.', 'Only the rises are counting. A drop gives a negative difference and never beats the largest. Use `abs( )` to remove the sign.'] },
        { codigo: `função maior_salto(leituras):\n    se tamanho(leituras) < 2:\n        devolva 0\n    devolva máximo(leituras) - mínimo(leituras)`, diz: ['Isto é a distância entre a maior e a menor leitura da lista toda. O salto é só entre vizinhas: a posição `i` e a `i - 1`.', 'This is the distance between the largest and smallest reading in the whole list. The jump is only between neighbours: position `i` and `i - 1`.'] },
        { codigo: `função maior_salto(leituras):\n    salto ← 0\n    para i de 2 até tamanho(leituras):\n        salto ← absoluto(leituras[i] - leituras[i - 1])\n    devolva salto`, diz: ['Você devolveu o último salto, e não o maior. Guarde o recorde em outro nome e só troque quando aparecer um salto maior.', 'You returned the last jump, not the largest one. Keep the record under another name and replace it only when a larger jump appears.'] },
        { codigo: `função maior_salto(leituras):\n    maior ← 0\n    para i de 1 até tamanho(leituras):\n        salto ← absoluto(leituras[i] - leituras[i + 1])\n        se salto > maior:\n            maior ← salto\n    devolva maior`, diz: ['Na última volta, `i + 1` aponta para depois do fim da lista. Comece em 2 e olhe para trás, ou pare uma posição antes.', 'On the last turn, `i + 1` points past the end of the list. Start at 2 and look back, or stop one position earlier.'] },
      ],
      dicas: [['Em cada volta você precisa de duas leituras: a da vez e a anterior. Como se escreve a posição anterior a `i`?', 'On each turn you need two readings: the current one and the previous one. How do you write the position before `i`?'], ['Calcule `absoluto(leituras[i] - leituras[i - 1])`, compare com `maior` e troque só se for maior.', 'Compute `absoluto(leituras[i] - leituras[i - 1])`, compare it with `maior` and replace only if it is larger.']] },
    { id: 'seguidas', tipo: 'codigo', titulo: ['Onde o alerta começou', 'Where the alert started'], funcao: 'inicio_do_alerta',
      texto: ['Uma leitura alta sozinha pode ser um peixe passando. O alerta só vale com várias **seguidas**. Escreva `inicio_do_alerta(leituras, limite, seguidas)`: a posição em que **começa** a primeira sequência com `seguidas` leituras acima do limite. Se não houver, devolva 0.', 'A single high reading may be a passing fish. The alert only counts with several **in a row**. Write `inicio_do_alerta(leituras, limite, seguidas)`: the position where the first run of `seguidas` readings above the limit **starts**. If there is none, return 0.'],
      inicio: `função inicio_do_alerta(leituras, limite, seguidas):
    quantas ← 0
    para i de 1 até tamanho(leituras):
        se leituras[i] > limite:
            quantas ← quantas + 1
        # escreva aqui
    devolva 0

mostre(inicio_do_alerta(leituras, 12, 3))`,
      solucao: `função inicio_do_alerta(leituras, limite, seguidas):
    quantas ← 0
    para i de 1 até tamanho(leituras):
        se leituras[i] > limite:
            quantas ← quantas + 1
            se quantas = seguidas:
                devolva i - seguidas + 1
        senão:
            quantas ← 0
    devolva 0

mostre(inicio_do_alerta(leituras, 12, 3))`,
      outras: [`função inicio_do_alerta(leituras, limite, seguidas):
    para i de 1 até tamanho(leituras) - seguidas + 1:
        se mínimo(fatia(leituras, i, i + seguidas - 1)) > limite:
            devolva i
    devolva 0`],
      casos: [[['O exemplo da sonda Norte', 'The North probe example'], [[4.1, 12.6, 9.8, 15.2, 13.3, 12.0, 18.4, 12.7, 14.9, 6.2], 12, 3]], [['Altas espalhadas, nunca seguidas', 'Scattered highs, never in a row'], [[15, 3, 15, 3, 15, 3], 10, 2]], [['A sequência é o fim da lista', 'The run is the end of the list'], [[1, 1, 20, 21], 10, 2]], [['Lista vazia', 'Empty list'], [[], 10, 2]]],
      gerar: r => [r.lista(r.int(3, 16), () => (r() < 0.6 ? r.int(11, 20) : r.int(1, 10))), 10, r.int(2, 4)],
      tipicos: [
        { codigo: `função inicio_do_alerta(leituras, limite, seguidas):\n    quantas ← 0\n    para i de 1 até tamanho(leituras):\n        se leituras[i] > limite:\n            quantas ← quantas + 1\n            se quantas = seguidas:\n                devolva i - seguidas + 1\n    devolva 0`, diz: ['O contador nunca volta a zero, então soma leituras altas que não estão juntas. Quando a leitura for normal, a sequência acabou: `quantas ← 0` no `senão`.', 'The counter never goes back to zero, so it adds up high readings that are not together. When a reading is normal, the run is over: `count ← 0` in the `else`.'] },
        { troca: [['devolva i - seguidas + 1', 'devolva i']], diz: ['Você devolveu onde a sequência **termina**. Ela começou algumas posições antes: `i - seguidas + 1`.', 'You returned where the run **ends**. It started a few positions earlier: `i - in_a_row + 1`.'] },
        { troca: [['devolva i - seguidas + 1', 'devolva i - seguidas']], diz: ['Ficou uma posição para trás. Teste no papel: se a sequência de 3 termina na posição 6, ela ocupa 4, 5 e 6. Começou na 4, que é 6 - 3 + 1.', 'It landed one position too early. Try it on paper: if a run of 3 ends at position 6, it occupies 4, 5 and 6. It started at 4, which is 6 - 3 + 1.'] },
        { codigo: `função inicio_do_alerta(leituras, limite, seguidas):\n    para i de 1 até tamanho(leituras):\n        se leituras[i] > limite:\n            devolva i\n    devolva 0`, diz: ['Esta é a primeira leitura alta, mesmo sozinha. Falta contar quantas vêm seguidas antes de responder.', 'This is the first high reading, even if it is alone. You still need to count how many come in a row before answering.'] },
      ],
      dicas: [['O que acontece com a contagem quando aparece uma leitura normal no meio?', 'What happens to the count when a normal reading appears in the middle?'], ['Use um `senão` que volta `quantas` para 0. Quando `quantas` chegar a `seguidas`, a sequência começou em `i - seguidas + 1`.', 'Use an `else` that sets `quantas` back to 0. When `quantas` reaches `seguidas`, the run started at `i - seguidas + 1`.']] },
    { id: 'nao-achou', tipo: 'escolha', titulo: ['O que devolver quando não achou?', 'What to return when nothing was found?'],
      texto: ['`inicio_do_alerta` devolve 0 quando não há alerta. Outra equipe vai usar a sua função para recortar o trecho com problema: `fatia(leituras, inicio, inicio + 2)`. Na linguagem da Echo, `fatia` aceita posição fora da lista e devolve o que houver. O que vai acontecer nas listas sem alerta?', '`inicio_do_alerta` returns 0 when there is no alert. Another team will use your function to cut out the faulty stretch: `fatia(leituras, inicio, inicio + 2)`. In Echo’s language, `fatia` accepts positions outside the list and returns whatever exists. What will happen on lists with no alert?'],
      opcoes: [
        [['O programa para com um erro na hora, porque a posição 0 não existe em nenhuma lista.', 'The program stops with an error right away, because position 0 does not exist in any list.'], ['Isso valeria para `leituras[0]`. `fatia` é tolerante, e aí mora o perigo: ela segue em frente.', 'That would be true for `leituras[0]`. `fatia` is lenient, and that is the danger: it carries on.']],
        [['O recorte traz as duas primeiras leituras, e ninguém percebe que não havia alerta ali.', 'The slice brings the first two readings, and nobody notices that there was no alert there.'], ['Isso. O 0 é um aviso disfarçado de posição. Quem usa a função precisa perguntar `se inicio = 0` antes, e isso tem de estar escrito no combinado dela.', 'Right. The 0 is a warning disguised as a position. Whoever uses the function must first ask `se inicio = 0`, and that has to be written in its agreement.'], true],
        [['A fatia volta vazia em todas elas, e o relatório mostra zero trechos com problema.', 'The slice comes back empty on all of them, and the report shows zero faulty stretches.'], ['Seria o ideal, mas de 0 a 2 há duas posições válidas: a 1 e a 2. Elas vêm no recorte.', 'That would be ideal, but from 0 to 2 there are two valid positions: 1 and 2. They come in the slice.']],
      ],
      dicas: [['Quais posições existem entre 0 e 2?', 'Which positions exist between 0 and 2?'], ['`fatia(leituras, 0, 2)` ignora a posição 0 e devolve as posições 1 e 2.', '`fatia(leituras, 0, 2)` ignores position 0 and returns positions 1 and 2.']] },
    { id: 'frota', tipo: 'codigo', final: true, titulo: ['A frota inteira', 'The whole fleet'], funcao: 'sondas_em_alerta',
      dados: { sondas: [{ nome: 'Norte', leituras: [4, 13, 14, 15, 6] }, { nome: 'Sul', leituras: [13, 5, 14, 6, 15] }, { nome: 'Fenda', leituras: [8, 7, 13, 16, 19] }, { nome: 'Arco', leituras: [] }] },
      vista: [{ nome: 'sondas', legenda: ['Uma ficha por sonda, com a lista de leituras', 'One record per probe, with its list of readings'] }],
      texto: ['Agora sem andaime. `sondas` é uma lista de fichas, cada uma com `nome` e `leituras`. Escreva `sondas_em_alerta(sondas, limite, seguidas)`: a lista com os **nomes** das sondas que têm pelo menos uma sequência de `seguidas` leituras acima do limite, na ordem em que aparecem. Você pode escrever funções de apoio: as suas funções anteriores servem.', 'Now with no scaffolding. `sondas` is a list of records, each with `nome` and `leituras`. Write `sondas_em_alerta(sondas, limite, seguidas)`: the list with the **names** of the probes that have at least one run of `seguidas` readings above the limit, in the order they appear. You may write helper functions: your earlier ones will do.'],
      inicio: `função sondas_em_alerta(sondas, limite, seguidas):
    # escreva aqui
    devolva []

mostre(sondas_em_alerta(sondas, 12, 3))`,
      solucao: `função inicio_do_alerta(leituras, limite, seguidas):
    quantas ← 0
    para i de 1 até tamanho(leituras):
        se leituras[i] > limite:
            quantas ← quantas + 1
            se quantas = seguidas:
                devolva i - seguidas + 1
        senão:
            quantas ← 0
    devolva 0

função sondas_em_alerta(sondas, limite, seguidas):
    achadas ← []
    para cada sonda em sondas:
        se inicio_do_alerta(sonda.leituras, limite, seguidas) > 0:
            acrescente(achadas, sonda.nome)
    devolva achadas

mostre(sondas_em_alerta(sondas, 12, 3))`,
      outras: [`função sondas_em_alerta(sondas, limite, seguidas):
    achadas ← []
    para cada sonda em sondas:
        quantas ← 0
        para cada x em sonda.leituras:
            se x > limite:
                quantas ← quantas + 1
            senão:
                quantas ← 0
            se quantas = seguidas:
                acrescente(achadas, sonda.nome)
                pare
    devolva achadas`],
      casos: [[['As quatro sondas do exemplo', 'The four example probes'], [[{ nome: 'Norte', leituras: [4, 13, 14, 15, 6] }, { nome: 'Sul', leituras: [13, 5, 14, 6, 15] }, { nome: 'Fenda', leituras: [8, 7, 13, 16, 19] }, { nome: 'Arco', leituras: [] }], 12, 3]], [['Duas sequências na mesma sonda: um nome só', 'Two runs in the same probe: a single name'], [[{ nome: 'Delta', leituras: [20, 20, 1, 20, 20] }], 10, 2]], [['Uma termina alta e a outra começa alta: são sondas diferentes', 'One ends high and the next starts high: they are different probes'], [[{ nome: 'Norte', leituras: [1, 20] }, { nome: 'Sul', leituras: [20, 1] }], 10, 2]], [['Frota vazia', 'Empty fleet'], [[], 10, 2]]],
      gerar: r => [r.mistura(['Norte', 'Sul', 'Fenda', 'Arco', 'Delta']).slice(0, r.int(1, 5)).map(nome => ({ nome, leituras: r.lista(r.int(0, 9), () => (r() < 0.55 ? r.int(11, 20) : r.int(1, 10))) })), 10, r.int(2, 3)],
      tipicos: [
        { codigo: `função sondas_em_alerta(sondas, limite, seguidas):\n    achadas ← []\n    para cada sonda em sondas:\n        quantas ← 0\n        para cada x em sonda.leituras:\n            se x > limite:\n                quantas ← quantas + 1\n        se quantas >= seguidas:\n            acrescente(achadas, sonda.nome)\n    devolva achadas`, diz: ['Você contou as leituras altas da sonda, mesmo separadas. O alerta pede que elas venham **seguidas**: zere a contagem quando aparecer uma normal.', 'You counted the probe’s high readings even when apart. The alert requires them to come **in a row**: reset the count when a normal one appears.'] },
        { codigo: `função sondas_em_alerta(sondas, limite, seguidas):\n    achadas ← []\n    quantas ← 0\n    para cada sonda em sondas:\n        para cada x em sonda.leituras:\n            se x > limite:\n                quantas ← quantas + 1\n            senão:\n                quantas ← 0\n            se quantas = seguidas:\n                acrescente(achadas, sonda.nome)\n                pare\n    devolva achadas`, diz: ['A contagem passa de uma sonda para a outra. Ela precisa voltar a 0 **a cada sonda**, dentro do primeiro laço.', 'The count leaks from one probe to the next. It must go back to 0 **for each probe**, inside the first loop.'] },
        { codigo: `função sondas_em_alerta(sondas, limite, seguidas):\n    achadas ← []\n    para cada sonda em sondas:\n        quantas ← 0\n        para cada x em sonda.leituras:\n            se x > limite:\n                quantas ← quantas + 1\n            senão:\n                quantas ← 0\n            se quantas = seguidas:\n                acrescente(achadas, sonda.nome)\n    devolva achadas`, diz: ['Uma sonda com duas sequências entra duas vezes na lista. Depois de achar a primeira, já pode parar de olhar essa sonda.', 'A probe with two runs enters the list twice. After finding the first one, you can stop looking at that probe.'] },
      ],
      dicas: [['Que pergunta de sim ou não você faz para cada sonda? Uma função sua já responde isso.', 'What yes-or-no question do you ask of each probe? One of your functions already answers it.'], ['Percorra `sondas`; se `inicio_do_alerta(sonda.leituras, limite, seguidas) > 0`, acrescente `sonda.nome` a uma lista que começou vazia. Traga a função de apoio para o mesmo programa.', 'Go through `sondas`; if `inicio_do_alerta(sonda.leituras, limite, seguidas) > 0`, append `sonda.nome` to a list that started empty. Bring the helper function into the same program.']] },
  ],
  fim: {
    limites: ['Funções assim leem a lista inteira na memória. Com sondas que nunca param de mandar leituras, o programa guarda só a contagem e trata um valor por vez.', 'Functions like these read the whole list in memory. With probes that never stop sending readings, the program keeps only the count and handles one value at a time.'],
    trabalho: ['Regra de alerta com "N seguidas" é o que evita acordar a equipe por um pico isolado. Ferramentas de monitoramento têm essa opção pronta, com nomes como "for 5 minutes".', 'An "N in a row" alert rule is what avoids waking the team for a single spike. Monitoring tools have this option built in, with names like "for 5 minutes".'],
    ponte: ['Quer escrever isso em Python, com arquivos e pacotes de verdade? O Coral.py continua daqui.', 'Want to write this in Python, with real files and packages? Coral.py picks up from here.'], curso: ['Coral.py', 'coral-py'],
  },
};
