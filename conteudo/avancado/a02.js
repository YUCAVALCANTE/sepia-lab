// Mundo 06 · casos que pegam defeito, invariantes e noção de eficiência.
const nivel = (t, v) => (v === 0 ? (t < 2 ? 0 : t <= 8 ? 1 : 2) : v === 1 ? (t <= 2 ? 0 : t <= 8 ? 1 : 2) : v === 2 ? (t < 2 ? 0 : t < 8 ? 1 : 2) : v === 3 ? (Math.abs(t) < 2 ? 0 : t <= 8 && t >= -8 ? 1 : 2) : t < 2 ? 0 : t <= 8 || t >= 30 ? 1 : 2);
const VERSOES = [['a versão B trata o 2 como frio', 'version B treats 2 as cold'], ['a versão C trata o 8 como quente', 'version C treats 8 as hot'], ['a versão D ignora o sinal de menos', 'version D ignores the minus sign'], ['a versão E volta a dizer "normal" a partir de 30', 'version E goes back to saying "normal" from 30 up']];
export default {
  id: 'av-testes', n: 2, mundo: 6, prof: 1800, min: 40,
  titulo: ['O protocolo que passou no teste', 'The protocol that passed the test'],
  resumo: ['Escolha casos que pegam defeito, escreva uma regra que vale sempre e ache a versão ruim em poucos passos.', 'Choose cases that catch bugs, write a rule that always holds and find the bad version in a few steps.'],
  dic: { nivel: 'level', temperatura: 'temperature', frio: 'cold', normal: 'normal', quente: 'hot', casos: 'cases', paradas: 'stops', profundidade: 'depth', passo: 'step', proxima: 'next_depth', visitadas: 'visited', respeita: 'is_safe', inicio: 'start', anterior: 'previous', atual: 'current', primeira_ruim: 'first_bad', versoes: 'versions', boa: 'good', ruim: 'bad', esquerda: 'left', direita: 'right', meio: 'middle', 'troque estes valores pelos seus': 'replace these values with yours', 'escreva aqui': 'write here', passou: 'passed' },
  dados: {},
  vista: [],
  caso: [
    ['O protocolo de subida da Echo tinha um teste: começar a 20 m, subir de 5 em 5, parar a 5 m. Passou. Semanas depois, alguém trocou o passo para 7. A sonda foi de 13 para 6 e de 6 direto para a superfície. A parada de segurança nunca aconteceu, e o teste continuava verde.', 'Echo’s ascent protocol had one test: start at 20 m, climb in steps of 5, stop at 5 m. It passed. Weeks later someone changed the step to 7. The probe went from 13 to 6 and from 6 straight to the surface. The safety stop never happened, and the test was still green.'],
    ['Um teste só protege contra o defeito que ele consegue enxergar. Nesta estação você escolhe os casos, conserta o protocolo e escreve a regra que teria pegado o erro com qualquer passo.', 'A test only protects against the bug it is able to see. In this station you choose the cases, fix the protocol and write the rule that would have caught the mistake with any step.'],
  ],
  licao: [
    { h: ['Os defeitos moram nas bordas', 'Bugs live at the edges'], p: ['Uma função que separa temperaturas em `frio`, `normal` e `quente` tem dois pontos de virada: 2 e 8. Testar com 5 quase nunca acha erro, porque até a versão errada acerta o 5. O que separa uma versão certa de uma errada são os valores **no** limite, logo **antes** e logo **depois**, e os valores esquisitos: negativos, zero, muito grandes.', 'A function that sorts temperatures into `frio`, `normal` and `quente` has two turning points: 2 and 8. Testing with 5 almost never finds a bug, because even the wrong version gets 5 right. What tells a correct version from a wrong one are the values **at** the limit, just **before** and just **after** it, and the odd ones: negative, zero, very large.'] },
    { codigo: `função nivel(temperatura):
    se temperatura < 2:
        devolva "frio"
    senão se temperatura <= 8:
        devolva "normal"
    senão:
        devolva "quente"

para cada t em [1.9, 2, 8, 8.1]:
    mostre(t, nivel(t))`, p: ['Estes quatro casos cercam os dois limites. Se alguém trocar `<` por `<=`, um deles muda de resposta.', 'These four cases surround both limits. If someone swaps `<` for `<=`, one of them changes its answer.'] },
    { h: ['Invariante: a regra que vale sempre', 'Invariant: the rule that always holds'], p: ['Escrever o resultado esperado de cada caso cansa e cobre pouco. Outra saída é escrever **o que tem de ser verdade em qualquer caso**: a profundidade só diminui, nenhum salto passa do combinado, a parada de 5 m está na lista. Aí dá para testar com mil valores sorteados, porque a regra confere sozinha. O nome disso é teste de propriedade.', 'Writing the expected result of every case is tiring and covers little. Another way is to write **what must be true in any case**: the depth only decreases, no jump exceeds the agreed one, the 5 m stop is on the list. Then you can test with a thousand random values, because the rule checks itself. This is called property testing.'] },
    { h: ['Procurar cortando ao meio', 'Searching by halving'], p: ['Se 1.000 versões foram lançadas e a partir de alguma tudo quebrou, não teste uma por uma. Teste a do meio: se ela é boa, o defeito entrou depois; se é ruim, entrou ali ou antes. Cada teste joga fora metade. Com 10 testes você resolve 1.000 versões.', 'If 1,000 versions were released and from some point everything broke, do not test them one by one. Test the middle one: if it is good, the bug came in later; if it is bad, it came in there or earlier. Each test throws away half. With 10 tests you solve 1,000 versions.'] },
  ],
  etapas: [
    { id: 'casos', tipo: 'codigo', titulo: ['Casos que pegam defeito', 'Cases that catch bugs'], funcao: 'casos',
      texto: ['Existem quatro versões com defeito da função `nivel` (frio abaixo de 2, normal de 2 a 8, quente acima de 8). Você não vê o código delas. Devolva uma lista com **no máximo 6 temperaturas** que faça cada versão defeituosa errar pelo menos uma vez.', 'There are four faulty versions of the `nivel` function (cold below 2, normal from 2 to 8, hot above 8). You cannot see their code. Return a list with **at most 6 temperatures** that makes every faulty version fail at least once.'],
      inicio: `função casos():
    # troque estes valores pelos seus
    devolva [0, 5, 10]

mostre(casos())`,
      solucao: `função casos():
    devolva [1.9, 2, 8, 8.1, -5, 50]

mostre(casos())`,
      outras: [`função casos():\n    devolva [2, 8, -20, 100]`, `função casos():\n    devolva [0, 2, 8, 9, -3, 31]`],
      casos: [[['Os quatro defeitos aparecem', 'All four bugs show up'], []]],
      confere: (v, args, certo) => {
        if (!Array.isArray(v) || v.some(x => typeof x !== 'number')) return ['`casos` precisa devolver uma lista só com números, como `[1, 2]`.', '`cases` must return a list with numbers only, like `[1, 2]`.'];
        if (v.length > 6) return [`São ${v.length} casos. Com 6 bem escolhidos já dá: cada um precisa ter um motivo.`, `That is ${v.length} cases. Six well-chosen ones are enough: each needs a reason.`];
        const vivos = VERSOES.filter((_, k) => !v.some(t => nivel(t, k + 1) !== nivel(t, 0)));
        if (!vivos.length) return true;
        const n = vivos.length, d = [['perto do 2', 'near 2'], ['perto do 8', 'near 8'], ['entre os números negativos', 'among negative numbers'], ['nos valores muito altos, de sensor quebrado', 'at very high values, from a broken sensor']][VERSOES.indexOf(vivos[0])];
        return [`${n} de 4 versões com defeito passaram nos seus casos sem ninguém notar. Uma delas erra ${d[0]}.`, `${n} of 4 faulty versions went through your cases unnoticed. One of them fails ${d[1]}.`];
      },
      tipicos: [{ codigo: `função casos():\n    devolva [0, 5, 10]`, diz: ['Estes três valores ficam no meio de cada faixa. As quatro versões defeituosas acertam todos eles. Procure os pontos em que a resposta vira.', 'These three values sit in the middle of each range. All four faulty versions get them right. Look for the points where the answer flips.'] }, { codigo: `função casos():\n    devolva [1.9, 2, 8, 8.1]`, diz: ['Os limites estão bem cercados. Faltam os valores esquisitos: temperatura negativa e leitura absurda de sensor quebrado.', 'The limits are well surrounded. What is missing are the odd values: a negative temperature and an absurd reading from a broken sensor.'] }],
      dicas: [['Em quais temperaturas a resposta muda de uma palavra para outra?', 'At which temperatures does the answer change from one word to another?'], ['Inclua exatamente 2 e exatamente 8. Depois acrescente um valor bem negativo e um bem alto.', 'Include exactly 2 and exactly 8. Then add a very negative value and a very high one.']] },
    { id: 'conserto', tipo: 'codigo', titulo: ['O conserto', 'The repair'], funcao: 'paradas',
      texto: ['Este é o protocolo com defeito. `paradas(profundidade, passo)` devolve a lista de profundidades por onde a sonda passa depois de cada subida, até o 0. Conserte: quem começa abaixo dos 5 m **sempre** para nos 5 m, com qualquer passo, e ninguém passa da superfície.', 'This is the faulty protocol. `paradas(profundidade, passo)` returns the list of depths the probe goes through after each climb, down to 0. Fix it: anyone starting deeper than 5 m **always** stops at 5 m, whatever the step, and nobody goes past the surface.'],
      inicio: `função paradas(profundidade, passo):
    visitadas ← []
    enquanto profundidade > 0:
        profundidade ← profundidade - passo
        acrescente(visitadas, profundidade)
    devolva visitadas

mostre(paradas(20, 5))
mostre(paradas(20, 7))`,
      solucao: `função paradas(profundidade, passo):
    visitadas ← []
    enquanto profundidade > 0:
        proxima ← máximo(0, profundidade - passo)
        se profundidade > 5 E proxima < 5:
            proxima ← 5
        profundidade ← proxima
        acrescente(visitadas, profundidade)
    devolva visitadas

mostre(paradas(20, 5))
mostre(paradas(20, 7))`,
      outras: [`função paradas(profundidade, passo):
    visitadas ← []
    enquanto profundidade > 5:
        profundidade ← máximo(5, profundidade - passo)
        acrescente(visitadas, profundidade)
    enquanto profundidade > 0:
        profundidade ← máximo(0, profundidade - passo)
        acrescente(visitadas, profundidade)
    devolva visitadas`],
      casos: [[['Passo 5, o teste antigo', 'Step 5, the old test'], [20, 5]], [['Passo 7, o que falhou no mar', 'Step 7, the one that failed at sea'], [20, 7]], [['Passo maior que a profundidade', 'Step larger than the depth'], [12, 30]], [['Começa acima dos 5 m', 'Starts above 5 m'], [4, 3]], [['Já está na superfície', 'Already at the surface'], [0, 5]]],
      gerar: r => [r.int(0, 60), r.int(1, 15)],
      tipicos: [
        { troca: [['        se profundidade > 5 E proxima < 5:\n            proxima ← 5\n', '']], diz: ['A sonda não passa mais da superfície, mas ainda pula os 5 m quando o passo não cai certinho neles. Antes de subir, pergunte se este passo atravessa os 5 m.', 'The probe no longer goes past the surface, but it still skips the 5 m when the step does not land exactly there. Before climbing, ask whether this step crosses the 5 m mark.'] },
        { codigo: `função paradas(profundidade, passo):\n    visitadas ← []\n    enquanto profundidade > 0:\n        profundidade ← profundidade - passo\n        acrescente(visitadas, profundidade)\n    devolva visitadas`, diz: ['Este ainda é o protocolo antigo. Olhe a segunda saída, com passo 7: ela termina em número negativo e não tem o 5.', 'This is still the old protocol. Look at the second output, with step 7: it ends in a negative number and has no 5.'] },
        { troca: [['se profundidade > 5 E proxima < 5:', 'se proxima < 5:'], ['            proxima ← 5\n        profundidade ← proxima', '            proxima ← 5\n        profundidade ← proxima\n        se profundidade = 5:\n            acrescente(visitadas, 5)\n            devolva visitadas + [0]']], diz: ['Quem começa acima dos 5 m está sendo mandado para baixo, até os 5 m. A parada só vale para quem **atravessa** os 5 m subindo.', 'A probe that starts above 5 m is being sent down to 5 m. The stop only applies to those who **cross** 5 m on the way up.'] },
      ],
      dicas: [['Calcule primeiro para onde a sonda iria. Em que situação esse destino passa por cima dos 5 m?', 'First compute where the probe would go. In what situation does that destination skip over 5 m?'], ['Atravessa quando `profundidade > 5 E proxima < 5`. Nesse caso, `proxima ← 5`. E use `máximo(0, …)` para não passar da superfície.', 'It crosses when `profundidade > 5 E proxima < 5`. In that case, `proxima ← 5`. And use `máximo(0, …)` to avoid going past the surface.']] },
    { id: 'invariante', tipo: 'codigo', titulo: ['A regra que vale sempre', 'The rule that always holds'], funcao: 'respeita',
      texto: ['Agora escreva o fiscal. `respeita(visitadas, inicio, passo)` recebe a lista de um protocolo **qualquer** e devolve `verdadeiro` só se tudo isto valer: cada parada é mais rasa que a anterior; nenhum trecho é maior que `passo`; a lista termina em 0; e, se `inicio` passa de 5, o 5 está na lista. A primeira parada se compara com `inicio`.', 'Now write the inspector. `respeita(visitadas, inicio, passo)` receives the list from **any** protocol and returns `verdadeiro` only if all of this holds: each stop is shallower than the previous one; no stretch is longer than `passo`; the list ends in 0; and, if `inicio` is over 5, the 5 is on the list. The first stop is compared with `inicio`.'],
      inicio: `função respeita(visitadas, inicio, passo):
    anterior ← inicio
    para cada atual em visitadas:
        # escreva aqui
        anterior ← atual
    devolva verdadeiro

mostre(respeita([13, 6, 5, 0], 20, 7))
mostre(respeita([13, 6, 0], 20, 7))`,
      solucao: `função respeita(visitadas, inicio, passo):
    anterior ← inicio
    para cada atual em visitadas:
        se atual >= anterior OU anterior - atual > passo:
            devolva falso
        anterior ← atual
    se anterior ≠ 0:
        devolva falso
    se inicio > 5 E NÃO (5 em visitadas):
        devolva falso
    devolva verdadeiro

mostre(respeita([13, 6, 5, 0], 20, 7))
mostre(respeita([13, 6, 0], 20, 7))`,
      outras: [`função respeita(visitadas, inicio, passo):
    anterior ← inicio
    passou ← inicio <= 5
    para cada atual em visitadas:
        se atual = 5:
            passou ← verdadeiro
        se anterior - atual <= 0 OU anterior - atual > passo:
            devolva falso
        anterior ← atual
    devolva passou E anterior = 0`],
      casos: [[['Protocolo correto', 'Correct protocol'], [[13, 6, 5, 0], 20, 7]], [['Pulou os 5 m', 'Skipped 5 m'], [[13, 6, 0], 20, 7]], [['Desceu no meio do caminho', 'Went down halfway'], [[13, 15, 8, 5, 0], 20, 7]], [['Um trecho longo demais', 'One stretch too long'], [[11, 5, 0], 20, 7]], [['Não chegou à superfície', 'Did not reach the surface'], [[13, 6, 5], 20, 7]], [['Começou a 4 m: não precisa do 5', 'Started at 4 m: no 5 needed'], [[1, 0], 4, 3]]],
      gerar: r => { const ini = r.int(6, 40), p = r.int(2, 9); const v = []; let d = ini; while (d > 0) { let q = Math.max(0, d - p); if (d > 5 && q < 5) q = 5; d = q; v.push(d); } const k = r.int(0, 4); if (k === 1) return [v.filter(x => x !== 5), ini, p + 9]; if (k === 2 && v.length > 2) { [v[0], v[1]] = [v[1], v[0]]; return [v, ini, p * 3]; } if (k === 3) return [v.slice(0, -1), ini, p]; if (k === 4) return [v, ini, p - 1]; return [v, ini, p]; }, quantos: 20,
      tipicos: [
        { troca: [['atual >= anterior OU ', '']], diz: ['Falta conferir que a sonda só sobe. Numa lista em que ela volta a descer, a sua regra diz que está tudo bem.', 'You still need to check that the probe only climbs. On a list where it goes down again, your rule says all is well.'] },
        { troca: [['    se anterior ≠ 0:\n        devolva falso\n', '']], diz: ['Faltou conferir o fim: a lista precisa terminar em 0. Depois do laço, `anterior` guarda a última parada.', 'The ending was not checked: the list must finish at 0. After the loop, `previous` holds the last stop.'] },
        { troca: [['inicio > 5 E ', '']], diz: ['Quem começa acima dos 5 m não passa por eles, e a sua regra reprova esse caso. A exigência só vale se `inicio > 5`.', 'A probe that starts above 5 m never goes through it, and your rule fails that case. The requirement only applies if `start > 5`.'] },
        { codigo: `função respeita(visitadas, inicio, passo):\n    devolva verdadeiro`, diz: ['Este fiscal aprova tudo. Um teste que não consegue reprovar ninguém não protege de nada.', 'This inspector approves everything. A test that cannot fail anyone protects against nothing.'] },
      ],
      dicas: [['Escreva uma condição de reprovação para cada frase do enunciado. Quais ficam dentro do laço e quais ficam depois?', 'Write one rejection condition for each sentence in the task. Which go inside the loop and which come after it?'], ['Dentro: `se atual >= anterior OU anterior - atual > passo:` devolva `falso`. Depois do laço, confira `anterior ≠ 0` e se falta o 5 quando `inicio > 5`.', 'Inside: `se atual >= anterior OU anterior - atual > passo:` return `falso`. After the loop, check `anterior ≠ 0` and whether the 5 is missing when `inicio > 5`.']] },
    { id: 'verde', tipo: 'escolha', titulo: ['Tudo verde', 'All green'],
      texto: ['Um relatório diz: "os testes executaram 100% das linhas do protocolo e todos passaram". Marea ainda não assina. Qual é o melhor motivo?', 'A report says: "the tests executed 100% of the protocol’s lines and all passed". Marea still will not sign. What is the best reason?'],
      opcoes: [
        [['Porque 100% das linhas é uma meta exagerada, e o tempo renderia mais em outra parte do sistema.', 'Because 100% of lines is an excessive goal, and the time would be better spent on another part of the system.'], ['O custo até pode ser um assunto, mas não explica por que o protocolo ainda pode falhar no mar.', 'Cost may be a topic, but it does not explain why the protocol can still fail at sea.']],
        [['Porque os testes precisam ser refeitos por outra pessoa, já que quem escreve não enxerga o próprio erro.', 'Because the tests must be redone by someone else, since whoever writes them cannot see their own mistake.'], ['Um segundo olhar ajuda. Só que ele pode escolher os mesmos casos fáceis: o problema está nos casos.', 'A second pair of eyes helps. But that person may pick the same easy cases: the problem lies in the cases.']],
        [['Porque rodar uma linha com um valor fácil não mostra o que ela faz nos limites e nos valores estranhos.', 'Because running a line with an easy value does not show what it does at the limits and with odd values.'], ['Isso. O protocolo antigo também tinha 100% das linhas executadas com passo 5. Cobertura diz por onde o teste passou, e não o que ele conferiu.', 'Right. The old protocol also had 100% of its lines executed with step 5. Coverage tells where the test went, not what it checked.'], true],
      ],
      dicas: [['O teste antigo, com passo 5, deixava alguma linha sem rodar?', 'Did the old test, with step 5, leave any line unexecuted?'], ['Não deixava: ele passava por todas as linhas e mesmo assim não via o defeito do passo 7.', 'It did not: it went through every line and still missed the step 7 bug.']] },
    { id: 'versao', tipo: 'codigo', final: true, titulo: ['Quando foi que quebrou?', 'When did it break?'], funcao: 'primeira_ruim', passos: 1500,
      dados: { versoes: ['boa', 'boa', 'boa', 'ruim', 'ruim', 'ruim', 'ruim'] },
      vista: [{ nome: 'versoes', legenda: ['Resultado do fiscal em cada versão, da mais antiga à mais nova', 'The inspector’s result for each version, oldest to newest'] }],
      texto: ['`versoes` é uma lista em ordem: primeiro só `"boa"`, e a partir de certo ponto só `"ruim"`. Escreva `primeira_ruim(versoes)`: a posição da primeira ruim, ou 0 se todas forem boas. Há um caso com 100 mil versões e o orçamento é curto: olhar uma por uma estoura o limite de passos. Corte ao meio.', '`versoes` is an ordered list: first only `"boa"`, and from some point on only `"ruim"`. Write `primeira_ruim(versoes)`: the position of the first bad one, or 0 if all are good. One case has 100 thousand versions and the budget is tight: looking one by one goes over the step limit. Cut in half.'],
      inicio: `função primeira_ruim(versoes):
    # escreva aqui
    devolva 0

mostre(primeira_ruim(versoes))`,
      solucao: `função primeira_ruim(versoes):
    esquerda ← 1
    direita ← tamanho(versoes) + 1
    enquanto esquerda < direita:
        meio ← inteiro((esquerda + direita) / 2)
        se versoes[meio] = "ruim":
            direita ← meio
        senão:
            esquerda ← meio + 1
    se esquerda > tamanho(versoes):
        devolva 0
    devolva esquerda

mostre(primeira_ruim(versoes))`,
      outras: [`função primeira_ruim(versoes):
    esquerda ← 0
    direita ← tamanho(versoes) + 1
    enquanto direita - esquerda > 1:
        meio ← inteiro((esquerda + direita) / 2)
        se versoes[meio] = "boa":
            esquerda ← meio
        senão:
            direita ← meio
    devolva direita resto (tamanho(versoes) + 1)`],
      casos: [[['As sete versões do exemplo', 'The seven example versions'], [['boa', 'boa', 'boa', 'ruim', 'ruim', 'ruim', 'ruim']]], [['Todas boas', 'All good'], [['boa', 'boa', 'boa']]], [['Já nasceu ruim', 'Bad from the start'], [['ruim', 'ruim']]], [['Lista vazia', 'Empty list'], [[]]], [['100 mil versões', '100 thousand versions'], [Array.from({ length: 100000 }, (_, i) => (i < 73210 ? 'boa' : 'ruim'))]]],
      gerar: r => { const n = r.int(1, 30), k = r.int(0, n); return [r.lista(n, i => (i < k ? 'boa' : 'ruim'))]; }, quantos: 20,
      tipicos: [
        { codigo: `função primeira_ruim(versoes):\n    para i de 1 até tamanho(versoes):\n        se versoes[i] = "ruim":\n            devolva i\n    devolva 0`, diz: ['A resposta está certa nas listas pequenas, mas esta busca olha uma por uma e estoura o limite com 100 mil versões. Teste a do meio e jogue metade fora.', 'The answer is right on small lists, but this search looks one by one and goes over the limit with 100 thousand versions. Test the middle one and throw half away.'] },
        { troca: [['    se esquerda > tamanho(versoes):\n        devolva 0\n', '']], diz: ['Falta o caso em que todas são boas: o ponteiro passa do fim da lista. Nessa hora a resposta combinada é 0.', 'The case where all versions are good is missing: the pointer goes past the end of the list. Then the agreed answer is 0.'] },
        { troca: [['esquerda ← meio + 1', 'esquerda ← meio']], diz: ['O laço não termina. Quando a do meio é boa, a resposta está depois dela: `esquerda ← meio + 1`. Sem o `+ 1`, os dois ponteiros param de se aproximar.', 'The loop never ends. When the middle one is good, the answer comes after it: `left ← middle + 1`. Without the `+ 1`, the two pointers stop getting closer.'] },
      ],
      dicas: [['Guarde um trecho: "a primeira ruim está entre `esquerda` e `direita`". O que a versão do meio permite descartar?', 'Keep a stretch: "the first bad one is between `esquerda` and `direita`". What does the middle version let you discard?'], ['Se `versoes[meio]` é ruim, `direita ← meio`; se é boa, `esquerda ← meio + 1`. Quando os dois se encontram, essa é a posição. Comece com `direita ← tamanho(versoes) + 1` para enxergar o caso sem nenhuma ruim.', 'If `versoes[meio]` is bad, `direita ← meio`; if it is good, `esquerda ← meio + 1`. When they meet, that is the position. Start with `direita ← tamanho(versoes) + 1` to be able to see the case with no bad version.']] },
  ],
  fim: {
    limites: ['O corte ao meio só funciona se, depois de quebrar, tudo continua quebrado. Um defeito que vai e volta engana a busca. E nenhum conjunto de testes prova que não há defeito: ele só mostra que aqueles não apareceram.', 'Halving only works if, once broken, everything stays broken. A bug that comes and goes fools the search. And no set of tests proves there is no bug: it only shows that those ones did not appear.'],
    trabalho: ['O comando `git bisect` faz exatamente esta busca entre versões de um programa. Ferramentas de teste de propriedade, como a Hypothesis em Python, sorteiam os valores e procuram o menor exemplo que quebra a sua regra.', 'The `git bisect` command does exactly this search across versions of a program. Property-testing tools, such as Hypothesis in Python, draw the values and look for the smallest example that breaks your rule.'],
    ponte: ['Octopus.alg aprofunda busca, ordenação e custo dos algoritmos.', 'Octopus.alg goes deeper into search, sorting and algorithm cost.'], curso: ['Octopus.alg', 'octopus-alg'],
  },
};
