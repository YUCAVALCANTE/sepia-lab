// Mundo 11 · taxa de base: a mesma sonda, chances muito diferentes. Conta, simulação, alertas em sequência e escolha de sensor.
const ch = (b, s, f) => { const v = b * s, x = (1 - b) * f; return v + x ? v / (v + x) : 0; };
export default {
  id: 'av-base', n: 7, mundo: 11, prof: 2500, min: 45,
  titulo: ['Alerta raro, alarme falso', 'Rare event, false alarm'],
  resumo: ['Descubra por que um sensor de 95% erra a maioria dos alertas, e o que fazer com isso.', 'Find out why a 95% sensor gets most of its alerts wrong, and what to do about it.'],
  dic: { alertas_certos: 'correct_alerts', certos: 'hits', chance_no_alerta: 'chance_given_alert', base: 'base', sensibilidade: 'sensitivity', alarme_falso: 'false_rate', certos: 'hits', falsos: 'false_hits', simular: 'simulate', noites: 'nights', tem_cardume: 'has_shoal', tocou: 'rang', alertas: 'alerts', depois_dos_alertas: 'after_alerts', quantos: 'how_many', chance: 'chance', escolher_sensor: 'choose_sensor', sensores: 'sensors', sensor: 'sensor', nome: 'name', chance_minima: 'min_chance', melhor: 'best', maior: 'highest', Norte: 'North', Sul: 'South', Fenda: 'Rift', Arco: 'Arch', 'cardume em 1 de cada 100 noites': 'shoal on 1 in 100 nights', 'cardume em metade das noites': 'shoal on half of the nights', 'escreva aqui': 'write here', total: 'total', acertos: 'correct' },
  dados: {},
  vista: [],
  caso: [
    ['O sonar da estação toca quando "ouve" um cardume. No manual: ele pega 90% dos cardumes, e só toca à toa em 5% das noites sem cardume. Parece ótimo. Na primeira temporada o barco saiu 58 vezes por causa do alerta e achou peixe em 9.', 'The station’s sonar rings when it "hears" a shoal. From the manual: it catches 90% of shoals, and rings for nothing on only 5% of the nights with no shoal. It sounds great. In the first season the boat went out 58 times because of the alert and found fish on 9.'],
    ['Ninguém mentiu. Naquele trecho, cardume aparece em 1 noite a cada 100. O número do manual responde "se há cardume, ele toca?". A tripulação precisa da pergunta contrária: "se tocou, há cardume?".', 'Nobody lied. In that stretch, shoals show up on 1 night in 100. The number in the manual answers "if there is a shoal, does it ring?". The crew needs the opposite question: "if it rang, is there a shoal?".'],
  ],
  licao: [
    { h: ['Pense em noites, e não em porcentagens', 'Think in nights, not percentages'], p: ['Imagine 1.000 noites. Em 10 há cardume, e o sonar toca em 9 delas. Nas outras 990, ele toca à toa em 5%, que são umas 50. São 59 toques, e só 9 certos: **15%**. As noites sem cardume são tantas que 5% delas engolem os acertos.', 'Imagine 1,000 nights. On 10 there is a shoal, and the sonar rings on 9 of them. On the other 990, it rings for nothing on 5%, which is about 50. That is 59 rings, and only 9 right: **15%**. There are so many nights with no shoal that 5% of them swallow the hits.'] },
    { codigo: `função alertas_certos(noites, base, sensibilidade, alarme_falso):
    certos ← noites * base * sensibilidade
    falsos ← noites * (1 - base) * alarme_falso
    mostre("certos", certos, "falsos", falsos)
    devolva certos / (certos + falsos)

mostre("cardume em 1 de cada 100 noites", alertas_certos(1000, 0.01, 0.9, 0.05))
mostre("cardume em metade das noites", alertas_certos(1000, 0.5, 0.9, 0.05))`, p: ['Mesmo sensor nas duas linhas. O que mudou foi a frequência do cardume, a **taxa de base**. Com ela em 50%, o alerta acerta quase 95%.', 'Same sensor on both lines. What changed was how often shoals occur, the **base rate**. With it at 50%, the alert is right almost 95% of the time.'] },
    { h: ['O segundo alerta vale mais', 'The second alert is worth more'], p: ['Depois do primeiro toque, a chance subiu de 1% para 15%. Se um **segundo** sensor, que erra por motivos diferentes, também tocar, a conta recomeça com 15% no lugar de 1%. É por isso que exames sérios pedem confirmação. A condição é a independência: repetir o mesmo sensor, com o mesmo barco passando por cima, repete o mesmo engano.', 'After the first ring, the chance went from 1% to 15%. If a **second** sensor, which fails for different reasons, also rings, the calculation starts again with 15% instead of 1%. That is why serious exams ask for confirmation. The condition is independence: repeating the same sensor, with the same boat overhead, repeats the same mistake.'] },
  ],
  etapas: [
    { id: 'conta', tipo: 'numeros', titulo: ['Faça uma vez à mão', 'Do it once by hand'],
      texto: ['Outro trecho: 10.000 noites, cardume em 2% delas. O sensor pega 80% dos cardumes e toca à toa em 10% das noites sem cardume. Complete.', 'Another stretch: 10,000 nights, shoals on 2% of them. The sensor catches 80% of shoals and rings for nothing on 10% of the nights without one. Fill in.'],
      campos: [
        { rotulo: ['Alertas certos (noites com cardume em que tocou)', 'Correct alerts (nights with a shoal on which it rang)'], r: 160, erros: [[200, ['200 são as noites com cardume. O sensor pega 80% delas.', '200 is the number of nights with a shoal. The sensor catches 80% of them.']], [8000, ['Os 80% valem só para as noites com cardume, que são 200.', 'The 80% applies only to nights with a shoal, which are 200.']]] },
        { rotulo: ['Alertas falsos (noites sem cardume em que tocou)', 'False alerts (nights with no shoal on which it rang)'], r: 980, erros: [[1000, ['Os 10% valem para as noites **sem** cardume: 9.800, e não 10.000.', 'The 10% applies to nights **without** a shoal: 9,800, not 10,000.']]] },
        { rotulo: ['De cada 100 alertas, quantos têm cardume (arredonde)', 'Out of every 100 alerts, how many have a shoal (round)'], r: 14, tol: 0.5, erros: [[80, ['80% responde "havendo cardume, ele toca?". Aqui divida os certos por todos os alertas.', '80% answers "given a shoal, does it ring?". Here divide the correct ones by all the alerts.']], [16, ['Você dividiu pelos falsos. O total de alertas é certos mais falsos: 1.140.', 'You divided by the false ones. The total number of alerts is correct plus false: 1,140.']]] },
      ],
      certo: ['160 de 1.140: 14%. Seis em cada sete saídas do barco seriam à toa, com um sensor que "acerta 80%".', '160 out of 1,140: 14%. Six out of seven boat trips would be for nothing, with a sensor that is "80% right".'],
      dicas: [['Separe primeiro as 10.000 noites em dois montes: com e sem cardume.', 'First split the 10,000 nights into two piles: with and without a shoal.'], ['São 200 com e 9.800 sem. Aplique 80% no primeiro monte e 10% no segundo.', 'There are 200 with and 9,800 without. Apply 80% to the first pile and 10% to the second.']] },
    { id: 'chance', tipo: 'codigo', titulo: ['A chance depois do toque', 'The chance after the ring'], funcao: 'chance_no_alerta',
      texto: ['Escreva `chance_no_alerta(base, sensibilidade, alarme_falso)`, com os três de 0 a 1: a chance de haver cardume **dado que tocou**. Se o sensor nunca toca (nem certo nem falso), devolva 0.', 'Write `chance_no_alerta(base, sensibilidade, alarme_falso)`, all three from 0 to 1: the chance that there is a shoal **given that it rang**. If the sensor never rings (neither right nor wrong), return 0.'],
      inicio: `função chance_no_alerta(base, sensibilidade, alarme_falso):
    certos ← base * sensibilidade
    falsos ← alarme_falso
    # escreva aqui
    devolva certos

mostre(chance_no_alerta(0.01, 0.9, 0.05))
mostre(chance_no_alerta(0.5, 0.9, 0.05))`,
      solucao: `função chance_no_alerta(base, sensibilidade, alarme_falso):
    certos ← base * sensibilidade
    falsos ← (1 - base) * alarme_falso
    se certos + falsos = 0:
        devolva 0
    devolva certos / (certos + falsos)

mostre(chance_no_alerta(0.01, 0.9, 0.05))
mostre(chance_no_alerta(0.5, 0.9, 0.05))`,
      outras: [`função chance_no_alerta(base, sensibilidade, alarme_falso):
    noites ← 100000
    certos ← noites * base * sensibilidade
    total ← certos + noites * (1 - base) * alarme_falso
    se total > 0:
        devolva certos / total
    devolva 0`],
      casos: [[['Cardume raro', 'Rare shoal'], [0.01, 0.9, 0.05]], [['Cardume comum', 'Common shoal'], [0.5, 0.9, 0.05]], [['Nunca toca', 'Never rings'], [0.1, 0, 0]], [['Nunca há cardume', 'There is never a shoal'], [0, 0.9, 0.05]]],
      gerar: r => [r.dec(0.001, 0.9, 3), r.dec(0.3, 1, 2), r.dec(0.01, 0.4, 2)],
      tipicos: [
        { codigo: `função chance_no_alerta(base, sensibilidade, alarme_falso):\n    se sensibilidade + alarme_falso = 0:\n        devolva 0\n    devolva base * sensibilidade / (base * sensibilidade + alarme_falso)`, diz: ['O alarme falso só pode acontecer nas noites **sem** cardume. Multiplique `alarme_falso` por `(1 - base)`.', 'A false alarm can only happen on nights **without** a shoal. Multiply `false_rate` by `(1 - base)`.'] },
        { codigo: `função chance_no_alerta(base, sensibilidade, alarme_falso):\n    devolva sensibilidade`, diz: ['Esta é a chance de tocar quando há cardume, o número do manual. A pergunta é a contrária, e nela a taxa de base manda muito.', 'This is the chance of ringing when there is a shoal, the number in the manual. The question is the opposite one, and there the base rate matters a lot.'] },
        { troca: [['    se certos + falsos = 0:\n        devolva 0\n', '']], diz: ['Quando nada toca, certos e falsos são 0 e a divisão não existe. Combine a resposta antes: devolva 0.', 'When nothing rings, both hits and false hits are 0 and the division does not exist. Settle the answer beforehand: return 0.'] },
      ],
      dicas: [['Dos alertas que tocam, quais são os dois tipos? Qual deles vai em cima da divisão?', 'Among the alerts that ring, what are the two kinds? Which one goes on top of the division?'], ['`falsos ← (1 - base) * alarme_falso` e `devolva certos / (certos + falsos)`, tratando o caso em que a soma é 0.', '`falsos ← (1 - base) * alarme_falso` and `devolva certos / (certos + falsos)`, handling the case where the sum is 0.']] },
    { id: 'simular', tipo: 'codigo', titulo: ['Não acredite: simule', 'Do not take it on faith: simulate'], funcao: 'simular',
      texto: ['Escreva `simular(base, sensibilidade, alarme_falso, noites)`: sorteie cada noite e devolva a parte dos alertas que tinham cardume. `sorteie()` dá um número entre 0 e 1; `sorteie() < 0.3` acontece em 30% das vezes. Sorteie primeiro se há cardume, depois se o sonar toca. Sem nenhum alerta, devolva 0.', 'Write `simular(base, sensibilidade, alarme_falso, noites)`: draw each night and return the share of alerts that had a shoal. `sorteie()` gives a number between 0 and 1; `sorteie() < 0.3` happens 30% of the time. First draw whether there is a shoal, then whether the sonar rings. With no alerts, return 0.'],
      inicio: `função simular(base, sensibilidade, alarme_falso, noites):
    alertas ← 0
    certos ← 0
    para i de 1 até noites:
        tem_cardume ← sorteie() < base
        # escreva aqui
    devolva 0

mostre(simular(0.01, 0.9, 0.05, 20000))`,
      solucao: `função simular(base, sensibilidade, alarme_falso, noites):
    alertas ← 0
    certos ← 0
    para i de 1 até noites:
        tem_cardume ← sorteie() < base
        se tem_cardume:
            tocou ← sorteie() < sensibilidade
        senão:
            tocou ← sorteie() < alarme_falso
        se tocou:
            alertas ← alertas + 1
            se tem_cardume:
                certos ← certos + 1
    se alertas = 0:
        devolva 0
    devolva certos / alertas

mostre(simular(0.01, 0.9, 0.05, 20000))`,
      outras: [`função simular(base, sensibilidade, alarme_falso, noites):
    certos ← 0
    falsos ← 0
    para i de 1 até noites:
        se sorteie() < base:
            se sorteie() < sensibilidade:
                certos ← certos + 1
        senão se sorteie() < alarme_falso:
            falsos ← falsos + 1
    devolva certos / máximo(1, certos + falsos)`],
      casos: [[['Cardume em 10% das noites', 'Shoals on 10% of nights'], [0.1, 0.9, 0.05, 20000]], [['Cardume em 40% das noites', 'Shoals on 40% of nights'], [0.4, 0.7, 0.2, 20000]], [['Nenhum alerta possível', 'No alert possible'], [0.2, 0, 0, 100]]],
      gerar: r => [r.dec(0.05, 0.5, 2), r.dec(0.5, 0.95, 2), r.dec(0.05, 0.3, 2), 20000], quantos: 4,
      confere: (v, [b, s, f, n]) => {
        if (typeof v !== 'number') return ['Devolva um número entre 0 e 1: certos divididos por alertas.', 'Return a number between 0 and 1: hits divided by alerts.'];
        const c = ch(b, s, f), al = n * (b * s + (1 - b) * f), tol = al ? 5 * Math.sqrt(c * (1 - c) / al) + 0.002 : 1e-9;
        if (Math.abs(v - c) <= tol) return true;
        return [`Com esses valores a parte certa fica perto de ${c.toFixed(3)}, e a sua simulação deu ${v.toFixed(3)}. Confira o que é contado em \`alertas\` e o que é contado em \`certos\`.`, `With these values the correct share is close to ${c.toFixed(3)}, and your simulation gave ${v.toFixed(3)}. Check what is counted in \`alerts\` and what is counted in \`hits\`.`];
      },
      tipicos: [
        { troca: [['tocou ← sorteie() < alarme_falso', 'tocou ← alarme_falso']], mesma: a => a?.erro === 'execucao', diz: ['`alarme_falso` aqui é uma chance (um número), e `se` precisa de verdadeiro ou falso. Sorteie: `sorteie() < alarme_falso`.', '`false_rate` here is a chance (a number), and `if` needs true or false. Draw it: `random() < false_rate`.'] },
        { troca: [['devolva certos / alertas', 'devolva certos / noites']], mesma: (a, b, [bs, s]) => typeof a === 'number' && s > 0 && Math.abs(a - bs * s) < 0.015, diz: ['Você dividiu pelo número de noites. A pergunta é sobre os alertas: dos que tocaram, quantos tinham cardume?', 'You divided by the number of nights. The question is about alerts: of those that rang, how many had a shoal?'] },
      ],
      dicas: [['Numa noite com cardume, com que chance o sonar toca? E numa noite sem?', 'On a night with a shoal, how likely is the sonar to ring? And on a night without one?'], ['`se tem_cardume:` `tocou ← sorteie() < sensibilidade`, `senão:` `tocou ← sorteie() < alarme_falso`. Conte os alertas e, entre eles, os que têm cardume.', '`se tem_cardume:` `tocou ← sorteie() < sensibilidade`, `senão:` `tocou ← sorteie() < alarme_falso`. Count the alerts and, among them, those with a shoal.']] },
    { id: 'segundo', tipo: 'codigo', titulo: ['Alertas em sequência', 'Alerts in sequence'], funcao: 'depois_dos_alertas',
      texto: ['Vários sensores **independentes**, todos iguais, tocam na mesma noite. Escreva `depois_dos_alertas(base, sensibilidade, alarme_falso, quantos)`: a chance de haver cardume depois que `quantos` deles tocaram. A chance depois de um alerta vira a base do próximo. Com 0 alertas, a resposta é a própria base.', 'Several **independent**, identical sensors ring on the same night. Write `depois_dos_alertas(base, sensibilidade, alarme_falso, quantos)`: the chance of a shoal after `quantos` of them have rung. The chance after one alert becomes the base for the next. With 0 alerts, the answer is the base itself.'],
      inicio: `função depois_dos_alertas(base, sensibilidade, alarme_falso, quantos):
    chance ← base
    # escreva aqui
    devolva chance

mostre(depois_dos_alertas(0.01, 0.9, 0.05, 1))
mostre(depois_dos_alertas(0.01, 0.9, 0.05, 2))
mostre(depois_dos_alertas(0.01, 0.9, 0.05, 3))`,
      solucao: `função depois_dos_alertas(base, sensibilidade, alarme_falso, quantos):
    chance ← base
    para i de 1 até quantos:
        certos ← chance * sensibilidade
        falsos ← (1 - chance) * alarme_falso
        chance ← certos / (certos + falsos)
    devolva chance

mostre(depois_dos_alertas(0.01, 0.9, 0.05, 1))
mostre(depois_dos_alertas(0.01, 0.9, 0.05, 2))
mostre(depois_dos_alertas(0.01, 0.9, 0.05, 3))`,
      outras: [`função depois_dos_alertas(base, sensibilidade, alarme_falso, quantos):
    certos ← base * sensibilidade ^ quantos
    falsos ← (1 - base) * alarme_falso ^ quantos
    devolva certos / (certos + falsos)`],
      casos: [[['Um alerta', 'One alert'], [0.01, 0.9, 0.05, 1]], [['Dois alertas', 'Two alerts'], [0.01, 0.9, 0.05, 2]], [['Nenhum alerta', 'No alerts'], [0.2, 0.9, 0.05, 0]]],
      gerar: r => [r.dec(0.005, 0.5, 3), r.dec(0.4, 0.95, 2), r.dec(0.02, 0.3, 2), r.int(0, 4)],
      tipicos: [
        { troca: [['certos ← chance * sensibilidade', 'certos ← base * sensibilidade'], ['(1 - chance) * alarme_falso', '(1 - base) * alarme_falso']], diz: ['Cada volta recomeçou da base original, então dois alertas valem o mesmo que um. Use `chance`, que guarda o que já se sabe.', 'Each turn started again from the original base, so two alerts are worth the same as one. Use `chance`, which holds what is already known.'] },
        { codigo: `função depois_dos_alertas(base, sensibilidade, alarme_falso, quantos):\n    se quantos = 0:\n        devolva base\n    certos ← base * sensibilidade\n    falsos ← (1 - base) * alarme_falso\n    devolva mínimo(1, quantos * certos / (certos + falsos))`, diz: ['Chances não se somam assim: com alertas suficientes daria mais de 100%. Atualize a base e refaça a conta a cada alerta.', 'Chances do not add up like this: with enough alerts it would go over 100%. Update the base and redo the calculation for each alert.'] },
      ],
      dicas: [['Depois do primeiro alerta, qual é a sua nova "base"?', 'After the first alert, what is your new "base"?'], ['Dentro de `para i de 1 até quantos:`, faça a conta da etapa anterior usando `chance` no lugar de `base` e guarde de volta em `chance`.', 'Inside `para i de 1 até quantos:`, do the calculation from the previous step using `chance` instead of `base` and store it back in `chance`.']] },
    { id: 'confirmar', tipo: 'escolha', titulo: ['Tocou três vezes', 'It rang three times'],
      texto: ['O mesmo sonar tocou três vezes seguidas em dez minutos. Um colega usou a sua função com `quantos` igual a 3 e concluiu: 98% de chance de cardume. O que há de errado?', 'The same sonar rang three times in a row within ten minutes. A colleague used your function with `quantos` equal to 3 and concluded: 98% chance of a shoal. What is wrong?'],
      opcoes: [
        [['Nada: três toques são três evidências, e a função foi feita justamente para juntar várias delas.', 'Nothing: three rings are three pieces of evidence, and the function was made precisely to combine several.'], ['A função supõe sensores **independentes**. O enunciado dizia isso, e é a parte que mais se esquece.', 'The function assumes **independent** sensors. The task said so, and it is the part most often forgotten.']],
        [['A conta vale para sensores independentes. Se um barco enganou o sonar uma vez, engana as três.', 'The calculation holds for independent sensors. If a boat fooled the sonar once, it fools it all three times.'], ['Isso. Toques que nascem da mesma causa contam quase como um só. Uma câmera ou outra equipe valeria muito mais que o quarto toque.', 'Right. Rings that come from the same cause count almost as a single one. A camera or another team would be worth far more than a fourth ring.'], true],
        [['Faltou atualizar a sensibilidade: a cada toque, o sensor aprende e fica um pouco mais preciso que antes.', 'The sensitivity was not updated: with each ring, the sensor learns and gets a little more accurate than before.'], ['O sonar não aprende nada ao tocar. O que muda a cada alerta é o que **você** sabe, desde que a informação seja nova.', 'The sonar learns nothing by ringing. What changes with each alert is what **you** know, provided the information is new.']],
      ],
      dicas: [['O que poderia fazer o sonar tocar à toa? Essa causa some entre um toque e outro?', 'What could make the sonar ring for nothing? Does that cause go away between rings?'], ['Se a causa continua lá, os três toques trazem a mesma informação.', 'If the cause is still there, all three rings carry the same information.']] },
    { id: 'escolher', tipo: 'codigo', final: true, titulo: ['Qual sensor comprar', 'Which sensor to buy'], funcao: 'escolher_sensor',
      dados: { sensores: [{ nome: 'Norte', sensibilidade: 0.99, alarme_falso: 0.2 }, { nome: 'Sul', sensibilidade: 0.8, alarme_falso: 0.01 }, { nome: 'Fenda', sensibilidade: 0.6, alarme_falso: 0.002 }] }, vista: [{ nome: 'sensores', legenda: ['Fichas dos fabricantes', 'Manufacturers’ data sheets'] }],
      texto: ['A tripulação só aceita sair se o alerta estiver certo em pelo menos `chance_minima` das vezes. Entre os sensores que cumprem isso, vale o que **perde menos cardumes** (maior sensibilidade). Escreva `escolher_sensor(sensores, base, chance_minima)`: o nome do escolhido, ou `nada` se nenhum cumprir. O melhor sensor muda conforme a base: teste com 0.02 e com 0.4.', 'The crew only agrees to go out if the alert is right at least `chance_minima` of the time. Among the sensors that meet this, the one that **misses the fewest shoals** (highest sensitivity) wins. Write `escolher_sensor(sensores, base, chance_minima)`: the name of the chosen one, or `nada` if none qualifies. The best sensor changes with the base: try 0.02 and 0.4.'],
      inicio: `função escolher_sensor(sensores, base, chance_minima):
    # escreva aqui
    devolva nada

mostre(escolher_sensor(sensores, 0.02, 0.6))
mostre(escolher_sensor(sensores, 0.4, 0.6))`,
      solucao: `função chance_no_alerta(base, sensibilidade, alarme_falso):
    certos ← base * sensibilidade
    falsos ← (1 - base) * alarme_falso
    se certos + falsos = 0:
        devolva 0
    devolva certos / (certos + falsos)

função escolher_sensor(sensores, base, chance_minima):
    melhor ← nada
    maior ← -1
    para cada sensor em sensores:
        se chance_no_alerta(base, sensor.sensibilidade, sensor.alarme_falso) >= chance_minima:
            se sensor.sensibilidade > maior:
                maior ← sensor.sensibilidade
                melhor ← sensor.nome
    devolva melhor

mostre(escolher_sensor(sensores, 0.02, 0.6))
mostre(escolher_sensor(sensores, 0.4, 0.6))`,
      casos: [[['Cardume raro', 'Rare shoal'], [[{ nome: 'Norte', sensibilidade: 0.99, alarme_falso: 0.2 }, { nome: 'Sul', sensibilidade: 0.8, alarme_falso: 0.01 }, { nome: 'Fenda', sensibilidade: 0.6, alarme_falso: 0.002 }], 0.02, 0.6]], [['Cardume comum', 'Common shoal'], [[{ nome: 'Norte', sensibilidade: 0.99, alarme_falso: 0.2 }, { nome: 'Sul', sensibilidade: 0.8, alarme_falso: 0.01 }, { nome: 'Fenda', sensibilidade: 0.6, alarme_falso: 0.002 }], 0.4, 0.6]], [['Ninguém cumpre', 'None qualifies'], [[{ nome: 'Norte', sensibilidade: 0.99, alarme_falso: 0.2 }], 0.001, 0.9]]],
      gerar: r => { let a; do { const s = r.mistura([0.99, 0.93, 0.86, 0.78, 0.64, 0.55]).slice(0, 4); a = [['Norte', 'Sul', 'Fenda', 'Arco'].map((nome, i) => ({ nome, sensibilidade: s[i], alarme_falso: r.um([0.3, 0.12, 0.05, 0.01, 0.003]) })), r.um([0.01, 0.04, 0.15, 0.4]), r.um([0.3, 0.5, 0.7])]; } while (a[0].some(x => Math.abs(ch(a[1], x.sensibilidade, x.alarme_falso) - a[2]) < 1e-3)); return a; }, quantos: 24,
      tipicos: [
        { codigo: `função escolher_sensor(sensores, base, chance_minima):\n    melhor ← nada\n    maior ← -1\n    para cada sensor em sensores:\n        se sensor.sensibilidade > maior E sensor.sensibilidade >= chance_minima:\n            maior ← sensor.sensibilidade\n            melhor ← sensor.nome\n    devolva melhor`, diz: ['Você comparou a sensibilidade com o mínimo. O mínimo é sobre o alerta estar certo, e isso depende da base: calcule a chance no alerta.', 'You compared the sensitivity with the minimum. The minimum is about the alert being right, and that depends on the base: compute the chance given the alert.'] },
        { codigo: `função escolher_sensor(sensores, base, chance_minima):\n    melhor ← nada\n    maior ← chance_minima\n    para cada sensor em sensores:\n        certos ← base * sensor.sensibilidade\n        falsos ← (1 - base) * sensor.alarme_falso\n        se certos / (certos + falsos) >= maior:\n            maior ← certos / (certos + falsos)\n            melhor ← sensor.nome\n    devolva melhor`, diz: ['Você ficou com o alerta mais confiável, que costuma ser o que quase nunca toca e perde muitos cardumes. Entre os que cumprem o mínimo, vale a maior sensibilidade.', 'You kept the most reliable alert, which is usually the one that hardly ever rings and misses many shoals. Among those that meet the minimum, the highest sensitivity wins.'] },
      ],
      dicas: [['São dois critérios com papéis diferentes: um elimina, o outro desempata. Qual é qual?', 'There are two criteria with different roles: one eliminates, the other ranks. Which is which?'], ['Traga `chance_no_alerta`. No laço, só considere quem tem chance `>= chance_minima`; entre esses, guarde o de maior `sensibilidade`.', 'Bring `chance_no_alerta`. In the loop, only consider those with a chance `>= chance_minima`; among them, keep the one with the highest `sensibilidade`.']] },
  ],
  fim: {
    limites: ['Tudo depende de conhecer a taxa de base, e ela muda com o lugar e a época. O número do fabricante também foi medido em algum lugar, talvez bem diferente do seu.', 'Everything depends on knowing the base rate, and it changes with place and season. The manufacturer’s number was also measured somewhere, perhaps quite different from yours.'],
    trabalho: ['A mesma conta aparece em exame de rastreio, detecção de fraude e alerta de segurança. Quem trabalha com isso chama a chance no alerta de precisão, ou valor preditivo positivo, e pergunta por ela antes de ligar qualquer alarme.', 'The same calculation shows up in screening tests, fraud detection and security alerts. People in the field call the chance given an alert precision, or positive predictive value, and ask for it before switching on any alarm.'],
    ponte: ['Finch.stat aprofunda probabilidade; Mantis.sec mostra o que alarme falso faz com uma equipe de segurança.', 'Finch.stat goes deeper into probability; Mantis.sec shows what false alarms do to a security team.'], curso: ['Finch.stat', 'finch-stat'],
  },
};
