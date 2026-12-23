// Sepia.lab: as 18 oficinas livres, uma por mundo (GDD, cap. 05: "lições curtas, uma oficina interativa
// e uma investigação de transferência"). Na oficina não há certo nem errado: a pessoa mexe nos controles
// e vê o resultado na hora. As "ideias para testar" são opcionais e só acendem quando o experimento acontece.
// Todos os dados são simulados (GDD, cap. 07: dados sintéticos permitidos nas oficinas, identificados).
//
// Formato de cada oficina:
//   mundo, mecanica (nome do instrumento do GDD), titulo, intro, sepia (fala de abertura),
//   controles: [{ id, tipo: 'faixa'|'opcoes'|'alternar'|'botao', rotulo, ... }],
//   calcular(v, mem) -> { leitura, visual?, tabela?: { colunas, linhas } }  (v = valores dos controles; mem = memória da visita)
//   ideias: [{ texto, feita(v, r, mem) }]
import { L, num } from './i18n.js';
import { h } from './ui.js';
import { barrasH, pontos, serie } from './oficina-graficos.js';

// gerador pseudoaleatório com semente, para os dados simulados serem sempre os mesmos
function rng(semente) {
  let a = semente >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const normal = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const media = xs => xs.reduce((s, x) => s + x, 0) / (xs.length || 1);
const mediana = xs => { const o = [...xs].sort((a, b) => a - b), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
const correl = (xs, ys) => { const mx = media(xs), my = media(ys); let a = 0, b = 0, c = 0; xs.forEach((x, i) => { a += (x - mx) * (ys[i] - my); b += (x - mx) ** 2; c += (ys[i] - my) ** 2; }); return b && c ? a / Math.sqrt(b * c) : 0; };
const sig = z => 1 / (1 + Math.exp(-z));
const n1 = x => num(x, 1), n2 = x => num(x, 2);

// ---------- dados simulados fixos ----------
const R10 = rng(10);
const POP = { // temperatura da água (°C) em três regiões
  costa: Array.from({ length: 60 }, () => 24 + normal(R10) * 1.2),
  talude: Array.from({ length: 60 }, () => 15 + normal(R10) * 1.5),
  fossa: Array.from({ length: 60 }, () => 5 + normal(R10) * 1),
};
const R11 = rng(11);
const ESTACOES = ['verao', 'inverno'];
const PLANCTON = ESTACOES.flatMap(e => Array.from({ length: 14 }, () => {
  const temp = (e === 'verao' ? 24 : 12) + normal(R11) * 1.6;
  const luz = (e === 'verao' ? 70 : 30) + normal(R11) * 8;
  return { e, temp, luz, plancton: 0.8 * luz + normal(R11) * 6 }; // o plâncton depende da luz, não da temperatura
}));
const R13 = rng(13);
const PEIXES = Array.from({ length: 24 }, (_, i) => { const grande = i % 2 === 0; return { tam: (grande ? 34 : 18) + normal(R13) * 5, rotulo: grande ? 1 : 0 }; });
const PEIXES_RUIDO = PEIXES.map((p, i) => (i % 7 === 3 ? { ...p, rotulo: 1 - p.rotulo } : p));
const R14 = rng(14);
const TURBIDEZ = Array.from({ length: 16 }, () => { const chuva = R14() * 40; return { chuva, turb: 5 + 0.6 * chuva + normal(R14) * 3 }; });
const R15 = rng(15);
const SONS = [[200, 2, 0], [210, 3, 0], [190, 2.5, 0], [205, 1.5, 0], [800, 2, 1], [820, 3, 1], [790, 2.2, 1], [810, 1.8, 1], [500, 9, 2], [520, 8.5, 2], [480, 9.5, 2], [510, 8, 2]]
  .map(([f, d, g]) => ({ f: f + normal(R15) * 10, d: d + normal(R15) * 0.3, g }));
const R16 = rng(16);
const CASOS = Array.from({ length: 40 }, (_, i) => { const anom = i % 4 === 0; return { score: anom ? 0.65 + normal(R16) * 0.15 : 0.35 + normal(R16) * 0.15, anom }; });

// k-means simples, com início fixo (os k primeiros pontos de grupos diferentes) para ser reprodutível
function kmeans(pts, k) {
  let cent = pts.filter((_, i) => i % Math.ceil(pts.length / k) === 0).slice(0, k).map(p => [...p]);
  let grupo = pts.map(() => 0);
  for (let it = 0; it < 12; it++) {
    grupo = pts.map(p => cent.reduce((best, c, j) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; return d < best.d ? { d, j } : best; }, { d: Infinity, j: 0 }).j);
    cent = cent.map((c, j) => { const m = pts.filter((_, i) => grupo[i] === j); return m.length ? [media(m.map(p => p[0])), media(m.map(p => p[1]))] : c; });
  }
  return grupo;
}

export const OFICINAS = [
  // ---------------- Ato I · Lógica ----------------
  {
    mundo: 1, mecanica: { pt: 'Circuito lógico', en: 'Logic circuit' },
    titulo: { pt: 'Quantas instruções a Echo precisa?', en: 'How many instructions does Echo need?' },
    intro: { pt: 'Escreva a rota da sonda de dois jeitos: passo a passo, ponto por ponto, ou com uma regra que se repete. Mude o número de pontos e compare o tamanho dos dois programas.', en: 'Write the probe route two ways: step by step, point by point, or with a rule that repeats. Change the number of points and compare the size of both programs.' },
    sepia: { pt: 'Aqui nada vale nota. Mexa, compare, desmonte. Uma boa regra cabe em poucas linhas para qualquer rota.', en: 'Nothing is graded here. Tinker, compare, take it apart. A good rule fits in a few lines for any route.' },
    controles: [
      { id: 'n', tipo: 'faixa', rotulo: { pt: 'Pontos de medição', en: 'Measurement points' }, min: 1, max: 15, passo: 1, valor: 4 },
      { id: 'modo', tipo: 'opcoes', rotulo: { pt: 'Jeito de escrever', en: 'How to write it' }, valor: 'lista', opcoes: [{ v: 'lista', rotulo: { pt: 'Passo a passo', en: 'Step by step' } }, { v: 'regra', rotulo: { pt: 'Regra com repetição', en: 'Rule with repetition' } }] },
    ],
    calcular(v) {
      const lista = [...Array.from({ length: v.n }, (_, i) => [L(`ir ao ponto ${i + 1}`, `go to point ${i + 1}`), L('registrar profundidade', 'record depth')]).flat(), L('voltar à base', 'return to base')];
      const regra = [L('para cada ponto da rota:', 'for each point on the route:'), L('   ir até ele', '   go to it'), L('   registrar profundidade', '   record depth'), L('voltar à base', 'return to base')];
      const prog = v.modo === 'lista' ? lista : regra;
      return {
        leitura: L(`Passo a passo: ${lista.length} instruções. Com a regra: ${regra.length} instruções, para ${v.n} ${v.n === 1 ? 'ponto' : 'pontos'}.`, `Step by step: ${lista.length} instructions. With the rule: ${regra.length} instructions, for ${v.n} ${v.n === 1 ? 'point' : 'points'}.`),
        visual: [barrasH([{ rotulo: L('Passo a passo', 'Step by step'), valor: lista.length, max: 31 }, { rotulo: L('Regra', 'Rule'), valor: regra.length, max: 31, classe: 'b-petroleo' }]), codigo(prog)],
        sinais: { lista: lista.length, regra: regra.length },
      };
    },
    ideias: [
      { texto: { pt: 'Escreva uma rota de 10 pontos passo a passo.', en: 'Write a 10-point route step by step.' }, feita: v => v.n === 10 && v.modo === 'lista' },
      { texto: { pt: 'Troque para a regra com 15 pontos: o programa cresce?', en: 'Switch to the rule with 15 points: does the program grow?' }, feita: v => v.n === 15 && v.modo === 'regra' },
      { texto: { pt: 'Ache o menor número de pontos em que a regra já fica mais curta.', en: 'Find the fewest points at which the rule is already shorter.' }, feita: (v, r) => r.sinais.lista > r.sinais.regra && v.n === 2 },
    ],
  },
  {
    mundo: 2, mecanica: { pt: 'Circuito lógico', en: 'Logic circuit' },
    titulo: { pt: 'A ordem das atribuições', en: 'The order of assignments' },
    intro: { pt: 'Uma caixinha chamada leitura recebe um valor e passa por duas operações. Troque a ordem, o valor inicial e o tipo do dado e acompanhe o estado depois de cada linha.', en: 'A box called reading gets a value and goes through two operations. Swap the order, the starting value and the data type, and follow the state after each line.' },
    sepia: { pt: 'Cada linha troca o que estava na caixinha. Observe o antes e o depois.', en: 'Each line replaces what was in the box. Watch the before and after.' },
    controles: [
      { id: 'ini', tipo: 'faixa', rotulo: { pt: 'Valor inicial', en: 'Starting value' }, min: 0, max: 20, passo: 1, valor: 4 },
      { id: 'ordem', tipo: 'opcoes', rotulo: { pt: 'Ordem das linhas', en: 'Order of the lines' }, valor: 'soma', opcoes: [{ v: 'soma', rotulo: { pt: 'Soma 2, depois vezes 3', en: 'Add 2, then times 3' } }, { v: 'vezes', rotulo: { pt: 'Vezes 3, depois soma 2', en: 'Times 3, then add 2' } }] },
      { id: 'texto', tipo: 'alternar', rotulo: { pt: 'Guardar como texto (entre aspas)', en: 'Store as text (in quotes)' }, valor: false },
    ],
    calcular(v) {
      let passos;
      if (v.texto) {
        const a = `"${v.ini}"`, b = `"${v.ini}2"`;
        passos = [[`leitura ← ${a}`, a], [`leitura ← leitura + "2"`, b], [L('leitura ← leitura × 3', 'reading ← reading × 3'), L('erro: texto não multiplica', 'error: text does not multiply')]];
      } else {
        const ops = v.ordem === 'soma' ? [['+ 2', x => x + 2], ['× 3', x => x * 3]] : [['× 3', x => x * 3], ['+ 2', x => x + 2]];
        let x = v.ini; passos = [[`leitura ← ${v.ini}`, String(x)]];
        ops.forEach(([s, f]) => { x = f(x); passos.push([`leitura ← leitura ${s}`, String(x)]); });
      }
      const final = passos[passos.length - 1][1];
      return {
        leitura: L(`Estado final da leitura: ${final}.`, `Final state of reading: ${final}.`),
        tabela: { colunas: [L('Linha', 'Line'), L('Instrução', 'Instruction'), L('leitura depois', 'reading after')], linhas: passos.map((p, i) => [String(i + 1), p[0], p[1]]) },
        sinais: { final },
      };
    },
    ideias: [
      { texto: { pt: 'Compare as duas ordens com o mesmo valor inicial.', en: 'Compare both orders with the same starting value.' }, feita: (v, r, mem) => { if (v.texto) return false; (mem.ordens = mem.ordens || new Set()).add(`${v.ini}|${v.ordem}`); return mem.ordens.has(`${v.ini}|soma`) && mem.ordens.has(`${v.ini}|vezes`); } },
      { texto: { pt: 'Guarde como texto e veja o que o + faz.', en: 'Store it as text and see what + does.' }, feita: v => v.texto },
      { texto: { pt: 'Comece do zero: as duas ordens dão o mesmo?', en: 'Start at zero: do both orders give the same?' }, feita: v => v.ini === 0 && !v.texto },
    ],
  },
  {
    mundo: 3, mecanica: { pt: 'Circuito lógico', en: 'Logic circuit' },
    titulo: { pt: 'Monte o alarme da sonda', en: 'Build the probe alarm' },
    intro: { pt: 'O alarme olha a bateria e a profundidade. Escolha o comparador, o limite e se as duas condições precisam valer (E) ou basta uma (OU). A tabela-verdade mostra todos os casos.', en: 'The alarm checks battery and depth. Choose the comparator, the limit and whether both conditions must hold (AND) or one is enough (OR). The truth table shows every case.' },
    sepia: { pt: 'Teste o valor exatamente no limite. É ali que < e ≤ se separam.', en: 'Test the value exactly at the limit. That is where < and ≤ part ways.' },
    controles: [
      { id: 'bat', tipo: 'faixa', rotulo: { pt: 'Bateria agora', en: 'Battery now' }, min: 0, max: 100, passo: 1, valor: 35, unidade: '%' },
      { id: 'prof', tipo: 'faixa', rotulo: { pt: 'Profundidade agora', en: 'Depth now' }, min: 0, max: 300, passo: 10, valor: 120, unidade: 'm' },
      { id: 'comp', tipo: 'opcoes', rotulo: { pt: 'Bateria baixa quando', en: 'Battery is low when' }, valor: 'menor', opcoes: [{ v: 'menor', rotulo: { pt: 'bateria < 20', en: 'battery < 20' } }, { v: 'menorIgual', rotulo: { pt: 'bateria ≤ 20', en: 'battery ≤ 20' } }] },
      { id: 'op', tipo: 'opcoes', rotulo: { pt: 'Ligação entre as condições', en: 'Link between conditions' }, valor: 'ou', opcoes: [{ v: 'e', rotulo: { pt: 'E (as duas)', en: 'AND (both)' } }, { v: 'ou', rotulo: { pt: 'OU (pelo menos uma)', en: 'OR (at least one)' } }] },
    ],
    calcular(v) {
      const baixa = v.comp === 'menor' ? v.bat < 20 : v.bat <= 20;
      const funda = v.prof > 200;
      const junta = (a, b) => (v.op === 'e' ? a && b : a || b);
      const dispara = junta(baixa, funda);
      const sn = b => (b ? L('sim', 'yes') : L('não', 'no'));
      return {
        leitura: L(`Bateria baixa: ${sn(baixa)}. Funda demais (> 200 m): ${sn(funda)}. Alarme: ${dispara ? 'DISPARA' : 'quieto'}.`, `Low battery: ${sn(baixa)}. Too deep (> 200 m): ${sn(funda)}. Alarm: ${dispara ? 'FIRES' : 'quiet'}.`),
        visual: [lampada(dispara, L('Alarme', 'Alarm'))],
        tabela: { colunas: [L('Bateria baixa', 'Low battery'), L('Funda demais', 'Too deep'), L('Alarme', 'Alarm')], linhas: [[true, true], [true, false], [false, true], [false, false]].map(([a, b]) => [sn(a), sn(b), (a === baixa && b === funda ? '▶ ' : '') + sn(junta(a, b))]) },
        sinais: { dispara, baixa, funda },
      };
    },
    ideias: [
      { texto: { pt: 'Deixe a bateria em exatamente 20% e troque < por ≤.', en: 'Set the battery to exactly 20% and swap < for ≤.' }, feita: (v, r, mem) => v.bat === 20 && (mem.comps = new Set([...(mem.comps || []), v.comp])).size === 2 },
      { texto: { pt: 'Faça o alarme disparar com só uma condição verdadeira.', en: 'Make the alarm fire with only one true condition.' }, feita: (v, r) => r.sinais.dispara && r.sinais.baixa !== r.sinais.funda },
      { texto: { pt: 'Ache um caso em que E fica quieto e OU dispara.', en: 'Find a case where AND stays quiet and OR fires.' }, feita: (v, r, mem) => { const k = `${v.bat}|${v.prof}|${v.comp}`; mem.res = mem.res || {}; mem.res[`${k}|${v.op}`] = r.sinais.dispara; return mem.res[`${k}|e`] === false && mem.res[`${k}|ou`] === true; } },
    ],
  },
  {
    mundo: 4, mecanica: { pt: 'Circuito lógico', en: 'Logic circuit' },
    titulo: { pt: 'Quando a repetição termina?', en: 'When does the loop end?' },
    intro: { pt: 'A bomba enche o tanque: repetir enquanto nível < meta, somando o passo a cada volta. Mude o começo, a meta e o passo e conte as voltas. Um contador de segurança para em 50.', en: 'The pump fills the tank: repeat while level < goal, adding the step each turn. Change the start, the goal and the step and count the turns. A safety counter stops at 50.' },
    sepia: { pt: 'Toda repetição precisa de algo que mude a cada volta. Sem isso, ela não acaba.', en: 'Every loop needs something that changes each turn. Without it, it never ends.' },
    controles: [
      { id: 'ini', tipo: 'faixa', rotulo: { pt: 'Nível inicial', en: 'Starting level' }, min: 0, max: 50, passo: 5, valor: 0 },
      { id: 'meta', tipo: 'faixa', rotulo: { pt: 'Meta', en: 'Goal' }, min: 0, max: 100, passo: 5, valor: 60 },
      { id: 'passo', tipo: 'faixa', rotulo: { pt: 'Passo por volta', en: 'Step per turn' }, min: -5, max: 25, passo: 5, valor: 15 },
    ],
    calcular(v) {
      let x = v.ini, voltas = 0; const vals = [x];
      while (x < v.meta && voltas < 50) { x += v.passo; voltas++; vals.push(x); }
      const infinito = x < v.meta;
      return {
        leitura: infinito ? L(`Depois de 50 voltas o nível é ${x} e a meta ${v.meta} não chegou: com esse passo, a repetição não termina.`, `After 50 turns the level is ${x} and the goal ${v.meta} was not reached: with this step, the loop never ends.`)
          : L(`A repetição rodou ${voltas} ${voltas === 1 ? 'volta' : 'voltas'} e parou com nível ${x}${x > v.meta ? `, passando da meta em ${x - v.meta}` : ''}.`, `The loop ran ${voltas} ${voltas === 1 ? 'turn' : 'turns'} and stopped at level ${x}${x > v.meta ? `, overshooting the goal by ${x - v.meta}` : ''}.`),
        visual: [serie(vals.slice(0, 26), { meta: v.meta, rotulo: L('nível a cada volta', 'level each turn') })],
        sinais: { voltas, infinito, passou: !infinito && x > v.meta },
      };
    },
    ideias: [
      { texto: { pt: 'Faça a repetição rodar exatamente 5 voltas.', en: 'Make the loop run exactly 5 turns.' }, feita: (v, r) => !r.sinais.infinito && r.sinais.voltas === 5 },
      { texto: { pt: 'Faça uma repetição que nunca termina.', en: 'Make a loop that never ends.' }, feita: (v, r) => r.sinais.infinito },
      { texto: { pt: 'Ache um caso em que ela roda zero vezes.', en: 'Find a case where it runs zero times.' }, feita: (v, r) => !r.sinais.infinito && r.sinais.voltas === 0 },
    ],
  },
  {
    mundo: 5, mecanica: { pt: 'Mesa de dados', en: 'Data table' },
    titulo: { pt: 'Procurar uma amostra no inventário', en: 'Searching for a sample in the inventory' },
    intro: { pt: 'O inventário tem amostras numeradas. A busca linear olha uma por uma; a busca binária só funciona na lista ordenada e corta a lista pela metade a cada comparação. Mude o tamanho e o alvo.', en: 'The inventory has numbered samples. Linear search checks one by one; binary search only works on a sorted list and halves it at each comparison. Change the size and the target.' },
    sepia: { pt: 'Conte as comparações. É assim que se mede o esforço de uma busca.', en: 'Count the comparisons. That is how you measure the effort of a search.' },
    controles: [
      { id: 'n', tipo: 'faixa', rotulo: { pt: 'Amostras no inventário', en: 'Samples in the inventory' }, min: 4, max: 64, passo: 4, valor: 16 },
      { id: 'alvo', tipo: 'faixa', rotulo: { pt: 'Número procurado', en: 'Number searched' }, min: 1, max: 70, passo: 1, valor: 11 },
    ],
    calcular(v) {
      const lista = Array.from({ length: v.n }, (_, i) => i + 1);
      let lin = 0, achouL = false;
      for (const x of lista) { lin++; if (x === v.alvo) { achouL = true; break; } }
      let bin = 0, lo = 0, hi = lista.length - 1;
      while (lo <= hi) { const m = (lo + hi) >> 1; bin++; if (lista[m] === v.alvo) break; if (lista[m] < v.alvo) lo = m + 1; else hi = m - 1; }
      return {
        leitura: L(`${achouL ? 'Encontrado' : 'Não está no inventário'}. Busca linear: ${lin} ${lin === 1 ? 'comparação' : 'comparações'}. Busca binária: ${bin} ${bin === 1 ? 'comparação' : 'comparações'}.`, `${achouL ? 'Found' : 'Not in the inventory'}. Linear search: ${lin} ${lin === 1 ? 'comparison' : 'comparisons'}. Binary search: ${bin} ${bin === 1 ? 'comparison' : 'comparisons'}.`),
        visual: [barrasH([{ rotulo: L('Linear', 'Linear'), valor: lin, max: 64 }, { rotulo: L('Binária', 'Binary'), valor: bin, max: 64, classe: 'b-petroleo' }])],
        sinais: { lin, bin, achou: achouL },
      };
    },
    ideias: [
      { texto: { pt: 'Ache o pior caso da busca linear com 64 amostras.', en: 'Find the worst case for linear search with 64 samples.' }, feita: (v, r) => v.n === 64 && r.sinais.lin === 64 },
      { texto: { pt: 'Procure algo que não está no inventário.', en: 'Search for something that is not in the inventory.' }, feita: (v, r) => !r.sinais.achou },
      { texto: { pt: 'Com 64 amostras, quantas comparações a binária faz no máximo?', en: 'With 64 samples, what is the most comparisons binary search makes?' }, feita: (v, r) => v.n === 64 && r.sinais.bin >= 7 },
    ],
  },
  {
    mundo: 6, mecanica: { pt: 'Circuito lógico', en: 'Logic circuit' },
    titulo: { pt: 'Caçar o defeito no limite', en: 'Hunting the bug at the edge' },
    intro: { pt: 'O protocolo diz: água a 4 °C ou menos é "fria". O código escreveu temp < 4. Escolha valores de teste e compare o que o protocolo espera com o que o código responde.', en: 'The protocol says: water at 4 °C or less is "cold". The code says temp < 4. Pick test values and compare what the protocol expects with what the code answers.' },
    sepia: { pt: 'Um bom caso de teste mora na fronteira. Longe dela, o defeito se esconde.', en: 'A good test case lives on the boundary. Far from it, the bug hides.' },
    controles: [
      { id: 'temp', tipo: 'faixa', rotulo: { pt: 'Temperatura de teste', en: 'Test temperature' }, min: 0, max: 10, passo: 0.5, valor: 7, unidade: '°C' },
      { id: 'corrigido', tipo: 'alternar', rotulo: { pt: 'Corrigir o código para temp ≤ 4', en: 'Fix the code to temp ≤ 4' }, valor: false },
    ],
    calcular(v, mem) {
      const esperado = v.temp <= 4, obtido = v.corrigido ? v.temp <= 4 : v.temp < 4;
      const nome = b => (b ? L('fria', 'cold') : L('normal', 'normal'));
      mem.testes = [...(mem.testes || []).filter(t => !(t.temp === v.temp && t.cor === v.corrigido)), { temp: v.temp, cor: v.corrigido, esperado, obtido }].slice(-8);
      return {
        leitura: L(`Com ${n1(v.temp)} °C o protocolo espera "${nome(esperado)}" e o código responde "${nome(obtido)}": ${esperado === obtido ? 'passou' : 'FALHOU'}.`, `At ${n1(v.temp)} °C the protocol expects "${nome(esperado)}" and the code answers "${nome(obtido)}": ${esperado === obtido ? 'passed' : 'FAILED'}.`),
        visual: [codigo([L(`se temp ${v.corrigido ? '≤' : '<'} 4:`, `if temp ${v.corrigido ? '≤' : '<'} 4:`), L('   classe ← "fria"', '   class ← "cold"'), L('senão:', 'else:'), L('   classe ← "normal"', '   class ← "normal"')], [0])],
        tabela: { colunas: [L('Teste', 'Test'), L('Código', 'Code'), L('Esperado', 'Expected'), L('Obtido', 'Got'), L('Resultado', 'Result')], linhas: mem.testes.map(t => [`${n1(t.temp)} °C`, t.cor ? '≤ 4' : '< 4', nome(t.esperado), nome(t.obtido), t.esperado === t.obtido ? L('passou', 'passed') : L('falhou', 'failed')]) },
        sinais: { falhou: esperado !== obtido },
      };
    },
    ideias: [
      { texto: { pt: 'Ache o valor que faz o teste falhar.', en: 'Find the value that makes the test fail.' }, feita: (v, r) => r.sinais.falhou },
      { texto: { pt: 'Corrija o código e rode o mesmo teste de novo.', en: 'Fix the code and run the same test again.' }, feita: v => v.corrigido && v.temp === 4 },
      { texto: { pt: 'Teste um valor longe do limite: ele acharia o defeito?', en: 'Test a value far from the limit: would it find the bug?' }, feita: v => !v.corrigido && Math.abs(v.temp - 4) >= 3 },
    ],
  },
  // ---------------- Ato II · Dados ----------------
  {
    mundo: 7, mecanica: { pt: 'Simulador', en: 'Simulator' },
    titulo: { pt: 'Onde coletar a amostra', en: 'Where to collect the sample' },
    intro: { pt: 'O oceano simulado tem três regiões com o mesmo tamanho: costa (quente), talude e fossa (fria). Escolha quantas medições fazer em cada uma e compare a média da amostra com a média real.', en: 'The simulated ocean has three regions of equal size: coast (warm), slope and trench (cold). Choose how many measurements to take in each and compare the sample mean with the true mean.' },
    sepia: { pt: 'Mais medições não corrigem uma amostra torta. Quem fica de fora importa.', en: 'More measurements do not fix a skewed sample. Who is left out matters.' },
    controles: ['costa', 'talude', 'fossa'].map((k, i) => ({ id: k, tipo: 'faixa', rotulo: [{ pt: 'Medições na costa', en: 'Measurements on the coast' }, { pt: 'Medições no talude', en: 'Measurements on the slope' }, { pt: 'Medições na fossa', en: 'Measurements in the trench' }][i], min: 0, max: 60, passo: 5, valor: [30, 5, 0][i] })),
    calcular(v) {
      const amostra = ['costa', 'talude', 'fossa'].flatMap(k => POP[k].slice(0, v[k]));
      const real = media([...POP.costa, ...POP.talude, ...POP.fossa]);
      const am = amostra.length ? media(amostra) : null;
      return {
        leitura: am == null ? L('Nenhuma medição ainda.', 'No measurements yet.') : L(`Média da amostra (${amostra.length} medições): ${n1(am)} °C. Média real do oceano: ${n1(real)} °C. Diferença: ${n1(Math.abs(am - real))} °C.`, `Sample mean (${amostra.length} measurements): ${n1(am)} °C. True ocean mean: ${n1(real)} °C. Difference: ${n1(Math.abs(am - real))} °C.`),
        visual: [barrasH([{ rotulo: L('Amostra', 'Sample'), valor: am ?? 0, max: 30, texto: am == null ? '—' : `${n1(am)} °C` }, { rotulo: L('Real', 'True'), valor: real, max: 30, texto: `${n1(real)} °C`, classe: 'b-petroleo' }])],
        sinais: { erro: am == null ? null : Math.abs(am - real), n: amostra.length, regioes: ['costa', 'talude', 'fossa'].filter(k => v[k] > 0).length },
      };
    },
    ideias: [
      { texto: { pt: 'Colete 60 medições só na costa.', en: 'Collect 60 measurements on the coast only.' }, feita: (v, r) => v.costa === 60 && r.sinais.regioes === 1 },
      { texto: { pt: 'Chegue a menos de 0,5 °C da média real.', en: 'Get within 0.5 °C of the true mean.' }, feita: (v, r) => r.sinais.erro != null && r.sinais.erro < 0.5 },
      { texto: { pt: 'Faça isso com 30 medições ou menos.', en: 'Do it with 30 measurements or fewer.' }, feita: (v, r) => r.sinais.erro != null && r.sinais.erro < 0.5 && r.sinais.n <= 30 },
    ],
  },
  {
    mundo: 8, mecanica: { pt: 'Mesa de dados', en: 'Data table' },
    titulo: { pt: 'Limpar sem jogar fora', en: 'Clean without throwing away' },
    intro: { pt: 'Oito registros de temperatura chegaram com problemas: uma linha repetida, um valor em °F, um escrito por extenso e um vazio. Ligue cada correção e veja a tabela e a média mudarem.', en: 'Eight temperature records arrived with problems: a repeated row, a value in °F, one written out in words and one empty. Turn on each fix and watch the table and the mean change.' },
    sepia: { pt: 'Apagar é fácil. Corrigir guarda informação. Registre cada decisão.', en: 'Deleting is easy. Fixing keeps information. Record every decision.' },
    controles: [
      { id: 'dup', tipo: 'alternar', rotulo: { pt: 'Remover a linha repetida', en: 'Remove the repeated row' }, valor: false },
      { id: 'f', tipo: 'alternar', rotulo: { pt: 'Converter °F para °C', en: 'Convert °F to °C' }, valor: false },
      { id: 'ext', tipo: 'alternar', rotulo: { pt: 'Trocar "vinte" por 20', en: 'Replace "twenty" with 20' }, valor: false },
      { id: 'vazias', tipo: 'opcoes', rotulo: { pt: 'Linhas com algum problema', en: 'Rows with any problem' }, valor: 'manter', opcoes: [{ v: 'manter', rotulo: { pt: 'Manter', en: 'Keep' } }, { v: 'apagar', rotulo: { pt: 'Apagar todas', en: 'Delete all' } }] },
    ],
    calcular(v) {
      let regs = [{ id: 101, est: 'B-2', t: '21.5', u: '°C' }, { id: 102, est: 'B-2', t: '', u: '°C' }, { id: 103, est: 'C-1', t: '78.8', u: '°F' }, { id: 101, est: 'B-2', t: '21.5', u: '°C' }, { id: 104, est: 'C-4', t: L('vinte', 'twenty'), u: '°C' }, { id: 105, est: 'D-1', t: '4.2', u: '°C' }, { id: 106, est: 'A-3', t: '22.1', u: '°C' }, { id: 107, est: 'C-2', t: '19.4', u: '°C' }];
      if (v.dup) regs = regs.filter((r, i) => regs.findIndex(x => x.id === r.id) === i);
      if (v.f) regs = regs.map(r => (r.u === '°F' ? { ...r, t: String(Math.round((Number(r.t) - 32) / 1.8 * 10) / 10), u: '°C' } : r));
      if (v.ext) regs = regs.map(r => (isNaN(Number(r.t)) && r.t ? { ...r, t: '20' } : r));
      const problema = r => r.t === '' || isNaN(Number(r.t)) || r.u !== '°C';
      const ids = regs.map(r => r.id);
      if (v.vazias === 'apagar') regs = regs.filter((r, i) => !problema(r) && ids.indexOf(r.id) === i);
      const validos = regs.filter(r => r.t !== '' && !isNaN(Number(r.t))).map(r => Number(r.t));
      const m = media(validos);
      return {
        leitura: L(`${regs.length} registros na tabela, ${validos.length} com número. Média: ${n1(m)} (ainda mistura unidades: ${regs.some(r => r.u === '°F') ? 'sim' : 'não'}).`, `${regs.length} records in the table, ${validos.length} with a number. Mean: ${n1(m)} (still mixes units: ${regs.some(r => r.u === '°F') ? 'yes' : 'no'}).`),
        tabela: { colunas: ['id', L('Estação', 'Station'), L('Temperatura', 'Temperature'), L('Unidade', 'Unit')], linhas: regs.map(r => [String(r.id), r.est, r.t === '' ? L('(vazio)', '(empty)') : r.t, r.u]) },
        sinais: { n: regs.length, validos: validos.length, mistura: regs.some(r => r.u === '°F'), media: m },
      };
    },
    ideias: [
      { texto: { pt: 'Veja quanto o valor em °F puxa a média.', en: 'See how much the °F value pulls the mean.' }, feita: (v, r, mem) => (mem.f = new Set([...(mem.f || []), v.f])).size === 2 },
      { texto: { pt: 'Apague todas as linhas com problema: quantas sobram?', en: 'Delete every row with a problem: how many are left?' }, feita: v => v.vazias === 'apagar' && !v.f && !v.ext },
      { texto: { pt: 'Chegue a 6 registros com número sem apagar nenhum válido.', en: 'Reach 6 records with a number without deleting any valid one.' }, feita: (v, r) => r.sinais.validos === 6 && !r.sinais.mistura && v.vazias === 'manter' },
    ],
  },
  {
    mundo: 9, mecanica: { pt: 'Sala de gráficos', en: 'Chart room' },
    titulo: { pt: 'Média, mediana e o valor estranho', en: 'Mean, median and the odd value' },
    intro: { pt: 'Sete atrasos de transmissão da Echo, em minutos. Arraste o último valor para longe e veja qual medida se mexe mais. Ligue o desvio-padrão para ver a dispersão.', en: 'Seven Echo transmission delays, in minutes. Drag the last value far away and see which measure moves more. Turn on the standard deviation to see the spread.' },
    sepia: { pt: 'Uma medida resume; nenhuma conta a história inteira.', en: 'A measure summarises; none tells the whole story.' },
    controles: [
      { id: 'x', tipo: 'faixa', rotulo: { pt: 'Último atraso', en: 'Last delay' }, min: 0, max: 120, passo: 1, valor: 7, unidade: 'min' },
      { id: 'dp', tipo: 'alternar', rotulo: { pt: 'Mostrar o desvio-padrão', en: 'Show the standard deviation' }, valor: false },
    ],
    calcular(v) {
      const dados = [4, 5, 5, 6, 6, 8, v.x];
      const m = media(dados), md = mediana(dados), dp = Math.sqrt(media(dados.map(x => (x - m) ** 2)));
      return {
        leitura: L(`Média: ${n1(m)} min. Mediana: ${n1(md)} min.${v.dp ? ` Desvio-padrão: ${n1(dp)} min.` : ''}`, `Mean: ${n1(m)} min. Median: ${n1(md)} min.${v.dp ? ` Standard deviation: ${n1(dp)} min.` : ''}`),
        visual: [pontos(dados.map((x, i) => ({ x, y: 0, g: i === 6 ? 1 : 0 })), { min: 0, max: 120, uma: true, marcas: [{ x: m, nome: L('média', 'mean'), classe: 'mk-coral' }, { x: md, nome: L('mediana', 'median'), classe: 'mk-ambar' }], rotuloX: L('atraso (min)', 'delay (min)') })],
        sinais: { m, md, dp },
      };
    },
    ideias: [
      { texto: { pt: 'Faça a média passar do dobro da mediana.', en: 'Make the mean more than double the median.' }, feita: (v, r) => r.sinais.m > 2 * r.sinais.md },
      { texto: { pt: 'Ache um valor em que média e mediana quase coincidem.', en: 'Find a value where mean and median nearly match.' }, feita: (v, r) => Math.abs(r.sinais.m - r.sinais.md) < 0.15 },
      { texto: { pt: 'Ligue o desvio-padrão com um valor extremo.', en: 'Turn on the standard deviation with an extreme value.' }, feita: v => v.dp && v.x >= 60 },
    ],
  },
  {
    mundo: 10, mecanica: { pt: 'Sala de gráficos', en: 'Chart room' },
    titulo: { pt: 'Temperatura, luz e plâncton', en: 'Temperature, light and plankton' },
    intro: { pt: 'Medições simuladas de verão e inverno. Escolha o que colocar no eixo horizontal e quais estações mostrar. O r mede a força da associação linear, de −1 a 1.', en: 'Simulated summer and winter measurements. Choose what goes on the horizontal axis and which seasons to show. r measures the strength of the linear association, from −1 to 1.' },
    sepia: { pt: 'Duas coisas que sobem juntas podem ter uma terceira por trás.', en: 'Two things that rise together may have a third one behind them.' },
    controles: [
      { id: 'eixo', tipo: 'opcoes', rotulo: { pt: 'Eixo horizontal', en: 'Horizontal axis' }, valor: 'temp', opcoes: [{ v: 'temp', rotulo: { pt: 'Temperatura', en: 'Temperature' } }, { v: 'luz', rotulo: { pt: 'Luz', en: 'Light' } }] },
      { id: 'est', tipo: 'opcoes', rotulo: { pt: 'Estações', en: 'Seasons' }, valor: 'todas', opcoes: [{ v: 'todas', rotulo: { pt: 'Todas', en: 'All' } }, { v: 'verao', rotulo: { pt: 'Só verão', en: 'Summer only' } }, { v: 'inverno', rotulo: { pt: 'Só inverno', en: 'Winter only' } }] },
    ],
    calcular(v) {
      const d = PLANCTON.filter(p => v.est === 'todas' || p.e === v.est);
      const xs = d.map(p => p[v.eixo]), ys = d.map(p => p.plancton);
      const r = correl(xs, ys);
      return {
        leitura: L(`${d.length} medições. r entre ${v.eixo === 'temp' ? 'temperatura' : 'luz'} e plâncton: ${n2(r)}.`, `${d.length} measurements. r between ${v.eixo === 'temp' ? 'temperature' : 'light'} and plankton: ${n2(r)}.`),
        visual: [pontos(d.map(p => ({ x: p[v.eixo], y: p.plancton, g: p.e === 'verao' ? 1 : 0 })), { rotuloX: v.eixo === 'temp' ? L('temperatura (°C)', 'temperature (°C)') : L('luz (%)', 'light (%)'), rotuloY: L('plâncton', 'plankton'), legenda: [L('inverno', 'winter'), L('verão', 'summer')] })],
        sinais: { r },
      };
    },
    ideias: [
      { texto: { pt: 'Veja a associação forte entre temperatura e plâncton.', en: 'See the strong association between temperature and plankton.' }, feita: (v, r) => v.eixo === 'temp' && v.est === 'todas' },
      { texto: { pt: 'Olhe só uma estação: a temperatura ainda explica?', en: 'Look at one season only: does temperature still explain it?' }, feita: v => v.eixo === 'temp' && v.est !== 'todas' },
      { texto: { pt: 'Ache o eixo que continua associado dentro de uma estação.', en: 'Find the axis that stays associated within a season.' }, feita: (v, r) => v.eixo === 'luz' && v.est !== 'todas' && r.sinais.r > 0.5 },
    ],
  },
  {
    mundo: 11, mecanica: { pt: 'Simulador', en: 'Simulator' },
    titulo: { pt: 'Ruído ou cardume?', en: 'Noise or a school of fish?' },
    intro: { pt: 'O sonar dá um bipe falso com certa chance, mesmo sem cardume. Ajuste a chance, escolha quantas varreduras rodar e veja como a fração de bipes varia de uma rodada para outra.', en: 'The sonar gives a false beep with some chance, even with no fish. Adjust the chance, choose how many sweeps to run and see how the share of beeps varies from run to run.' },
    sepia: { pt: 'Com poucas tentativas, o acaso faz barulho. Com muitas, ele se acalma.', en: 'With few trials, chance is noisy. With many, it settles down.' },
    controles: [
      { id: 'p', tipo: 'faixa', rotulo: { pt: 'Chance de bipe falso', en: 'Chance of a false beep' }, min: 5, max: 95, passo: 5, valor: 30, unidade: '%' },
      { id: 'n', tipo: 'opcoes', rotulo: { pt: 'Varreduras por rodada', en: 'Sweeps per run' }, valor: '10', opcoes: ['10', '100', '1000'].map(x => ({ v: x, rotulo: { pt: x, en: x } })) },
      { id: 'rodar', tipo: 'botao', rotulo: { pt: 'Rodar o sonar', en: 'Run the sonar' } },
    ],
    acao(v, mem) {
      const n = Number(v.n); let sim = 0; for (let i = 0; i < n; i++) if (Math.random() < v.p / 100) sim++;
      mem.rodadas = [...(mem.rodadas || []), { n, p: v.p, fr: sim / n }].slice(-8);
    },
    calcular(v, mem) {
      const rs = mem.rodadas || [];
      const ult = rs[rs.length - 1];
      return {
        leitura: ult ? L(`Última rodada: ${ult.n} varreduras, ${n1(ult.fr * 100)}% de bipes (a chance era ${ult.p}%).`, `Last run: ${ult.n} sweeps, ${n1(ult.fr * 100)}% beeps (the chance was ${ult.p}%).`) : L('Aperte "Rodar o sonar".', 'Press "Run the sonar".'),
        visual: rs.length ? [barrasH(rs.map((r, i) => ({ rotulo: `#${i + 1} · n=${r.n}`, valor: r.fr * 100, max: 100, texto: `${n1(r.fr * 100)}%`, alvo: r.p })))] : [],
        sinais: { rs },
      };
    },
    ideias: [
      { texto: { pt: 'Rode 3 vezes com 10 varreduras e compare.', en: 'Run 3 times with 10 sweeps and compare.' }, feita: (v, r) => r.sinais.rs.filter(x => x.n === 10).length >= 3 },
      { texto: { pt: 'Rode com 1000 e veja a fração chegar perto da chance.', en: 'Run with 1000 and watch the share get close to the chance.' }, feita: (v, r) => r.sinais.rs.some(x => x.n === 1000 && Math.abs(x.fr * 100 - x.p) < 3) },
      { texto: { pt: 'Ache uma rodada de 10 que se afastou 20 pontos ou mais.', en: 'Find a 10-sweep run that strayed 20 points or more.' }, feita: (v, r) => r.sinais.rs.some(x => x.n === 10 && Math.abs(x.fr * 100 - x.p) >= 20) },
    ],
  },
  {
    mundo: 12, mecanica: { pt: 'Simulador', en: 'Simulator' },
    titulo: { pt: 'O filtro funciona mesmo?', en: 'Does the filter really work?' },
    intro: { pt: 'Um experimento compara sensores com e sem o filtro novo. Você escolhe o efeito verdadeiro do filtro (que no mundo real ninguém sabe) e o tamanho de cada grupo, e repete o experimento.', en: 'An experiment compares sensors with and without the new filter. You choose the filter\'s true effect (which nobody knows in the real world) and the size of each group, and repeat the experiment.' },
    sepia: { pt: 'Um experimento é uma rodada. Pergunte quanto a diferença mudaria se você repetisse.', en: 'An experiment is one run. Ask how much the difference would change if you repeated it.' },
    controles: [
      { id: 'efeito', tipo: 'faixa', rotulo: { pt: 'Efeito verdadeiro do filtro', en: 'True filter effect' }, min: 0, max: 3, passo: 0.5, valor: 0, unidade: { pt: 'pontos', en: 'points' } },
      { id: 'n', tipo: 'opcoes', rotulo: { pt: 'Sensores por grupo', en: 'Sensors per group' }, valor: '5', opcoes: ['5', '20', '100'].map(x => ({ v: x, rotulo: { pt: x, en: x } })) },
      { id: 'rodar', tipo: 'botao', rotulo: { pt: 'Fazer o experimento', en: 'Run the experiment' } },
    ],
    acao(v, mem) {
      const n = Number(v.n); const g = ef => media(Array.from({ length: n }, () => 10 + ef + normal(Math.random) * 2.5));
      const dif = g(v.efeito) - g(0);
      mem.exps = [...(mem.exps || []), { n, efeito: v.efeito, dif }].slice(-8);
    },
    calcular(v, mem) {
      const es = mem.exps || [];
      const u = es[es.length - 1];
      return {
        leitura: u ? L(`Último experimento (${u.n} por grupo): o grupo com filtro ficou ${n1(Math.abs(u.dif))} ${Math.abs(u.dif) === 1 ? 'ponto' : 'pontos'} ${u.dif >= 0 ? 'acima' : 'abaixo'}. O efeito verdadeiro era ${n1(u.efeito)}.`, `Last experiment (${u.n} per group): the filter group came out ${n1(Math.abs(u.dif))} points ${u.dif >= 0 ? 'higher' : 'lower'}. The true effect was ${n1(u.efeito)}.`) : L('Aperte "Fazer o experimento".', 'Press "Run the experiment".'),
        visual: es.length ? [barrasH(es.map((e, i) => ({ rotulo: `#${i + 1} · n=${e.n}`, valor: e.dif, min: -4, max: 6, texto: n1(e.dif), alvo: e.efeito })))] : [],
        sinais: { es },
      };
    },
    ideias: [
      { texto: { pt: 'Com efeito zero e 5 sensores, ache uma diferença de 1 ponto ou mais.', en: 'With zero effect and 5 sensors, find a difference of 1 point or more.' }, feita: (v, r) => r.sinais.es.some(e => e.efeito === 0 && e.n === 5 && Math.abs(e.dif) >= 1) },
      { texto: { pt: 'Repita com 100 sensores e efeito zero.', en: 'Repeat with 100 sensors and zero effect.' }, feita: (v, r) => r.sinais.es.filter(e => e.efeito === 0 && e.n === 100).length >= 2 },
      { texto: { pt: 'Detecte um efeito de 1 ponto com 100 sensores.', en: 'Detect a 1-point effect with 100 sensors.' }, feita: (v, r) => r.sinais.es.some(e => e.efeito === 1 && e.n === 100) },
    ],
  },
  // ---------------- Ato III · IA ----------------
  {
    mundo: 13, mecanica: { pt: 'Oficina de modelos', en: 'Model workshop' },
    titulo: { pt: 'Regra escrita ou regra aprendida', en: 'Written rule or learned rule' },
    intro: { pt: 'Vinte e quatro peixes medidos, rotulados como "grande" ou "pequeno". Escreva você mesma o limite de tamanho ou deixe o modelo aprender o limite com os exemplos. Ligue os rótulos com erro para ver o que acontece.', en: 'Twenty-four measured fish, labelled "large" or "small". Write the size limit yourself or let the model learn it from the examples. Turn on mislabelled examples to see what happens.' },
    sepia: { pt: 'Aprender é escolher a regra que mais acerta nos exemplos. Exemplos ruins ensinam errado.', en: 'Learning is picking the rule that gets the most examples right. Bad examples teach wrong.' },
    controles: [
      { id: 'lim', tipo: 'faixa', rotulo: { pt: 'Seu limite: grande a partir de', en: 'Your limit: large from' }, min: 10, max: 45, passo: 1, valor: 15, unidade: 'cm' },
      { id: 'ruido', tipo: 'alternar', rotulo: { pt: 'Alguns rótulos com erro', en: 'Some labels are wrong' }, valor: false },
      { id: 'aprender', tipo: 'botao', rotulo: { pt: 'Deixar o modelo aprender', en: 'Let the model learn' } },
    ],
    acao(v, mem) {
      const d = v.ruido ? PEIXES_RUIDO : PEIXES; let best = { lim: 10, err: Infinity };
      for (let l = 10; l <= 45; l++) { const e = d.filter(p => (p.tam >= l ? 1 : 0) !== p.rotulo).length; if (e < best.err) best = { lim: l, err: e }; }
      mem.aprendido = best.lim; mem.definir = { lim: best.lim };
    },
    calcular(v, mem) {
      const d = v.ruido ? PEIXES_RUIDO : PEIXES;
      const erros = d.filter(p => (p.tam >= v.lim ? 1 : 0) !== p.rotulo).length;
      return {
        leitura: L(`Com limite em ${v.lim} cm, a regra erra ${erros} de ${d.length} peixes.${mem.aprendido ? ` O modelo aprendeu ${mem.aprendido} cm.` : ''}`, `With the limit at ${v.lim} cm, the rule gets ${erros} of ${d.length} fish wrong.${mem.aprendido ? ` The model learned ${mem.aprendido} cm.` : ''}`),
        visual: [pontos(d.map(p => ({ x: p.tam, y: 0, g: p.rotulo })), { min: 5, max: 50, uma: true, marcas: [{ x: v.lim, nome: L('limite', 'limit'), classe: 'mk-ambar' }], rotuloX: L('tamanho (cm)', 'size (cm)'), legenda: [L('rotulado pequeno', 'labelled small'), L('rotulado grande', 'labelled large')] })],
        sinais: { erros },
      };
    },
    ideias: [
      { texto: { pt: 'Ache, à mão, um limite com no máximo 2 erros.', en: 'Find, by hand, a limit with at most 2 errors.' }, feita: (v, r, mem) => r.sinais.erros <= 2 && !mem.aprendido },
      { texto: { pt: 'Deixe o modelo aprender.', en: 'Let the model learn.' }, feita: (v, r, mem) => !!mem.aprendido },
      { texto: { pt: 'Com rótulos errados, o modelo chega a zero erros?', en: 'With wrong labels, does the model reach zero errors?' }, feita: (v, r, mem) => v.ruido && !!mem.aprendido },
    ],
  },
  {
    mundo: 14, mecanica: { pt: 'Oficina de modelos', en: 'Model workshop' },
    titulo: { pt: 'Bater a referência simples', en: 'Beating the simple baseline' },
    intro: { pt: 'Prever a turbidez da água pela chuva da véspera. A referência (baseline) sempre chuta a média. Ajuste a inclinação e o ponto de partida da sua reta e compare o erro médio absoluto (MAE).', en: 'Predict water turbidity from the previous day\'s rain. The baseline always guesses the mean. Adjust the slope and starting point of your line and compare the mean absolute error (MAE).' },
    sepia: { pt: 'Um modelo só vale a pena se errar menos que o chute mais simples.', en: 'A model is only worth it if it errs less than the simplest guess.' },
    controles: [
      { id: 'a', tipo: 'faixa', rotulo: { pt: 'Inclinação (turbidez por mm de chuva)', en: 'Slope (turbidity per mm of rain)' }, min: -0.5, max: 1.5, passo: 0.1, valor: 0 },
      { id: 'b', tipo: 'faixa', rotulo: { pt: 'Ponto de partida (sem chuva)', en: 'Starting point (no rain)' }, min: 0, max: 30, passo: 1, valor: 10 },
    ],
    calcular(v) {
      const ys = TURBIDEZ.map(p => p.turb), my = media(ys);
      const mae = media(TURBIDEZ.map(p => Math.abs(p.turb - (v.a * p.chuva + v.b))));
      const base = media(ys.map(y => Math.abs(y - my)));
      return {
        leitura: L(`MAE da sua reta: ${n1(mae)}. MAE da referência (sempre ${n1(my)}): ${n1(base)}. ${mae < base ? 'Sua reta é melhor.' : 'A referência ainda ganha.'}`, `Your line's MAE: ${n1(mae)}. Baseline MAE (always ${n1(my)}): ${n1(base)}. ${mae < base ? 'Your line is better.' : 'The baseline still wins.'}`),
        visual: [pontos(TURBIDEZ.map(p => ({ x: p.chuva, y: p.turb, g: 0 })), { rotuloX: L('chuva (mm)', 'rain (mm)'), rotuloY: L('turbidez', 'turbidity'), reta: { a: v.a, b: v.b }, horizontal: my }), barrasH([{ rotulo: L('Sua reta', 'Your line'), valor: mae, max: 20, texto: n1(mae) }, { rotulo: L('Referência', 'Baseline'), valor: base, max: 20, texto: n1(base), classe: 'b-petroleo' }])],
        sinais: { mae, base },
      };
    },
    ideias: [
      { texto: { pt: 'Faça sua reta errar menos que a referência.', en: 'Make your line err less than the baseline.' }, feita: (v, r) => r.sinais.mae < r.sinais.base },
      { texto: { pt: 'Chegue a um MAE abaixo de 4.', en: 'Get an MAE below 4.' }, feita: (v, r) => r.sinais.mae < 4 },
      { texto: { pt: 'Monte uma reta pior que a referência.', en: 'Build a line that is worse than the baseline.' }, feita: (v, r) => r.sinais.mae > r.sinais.base * 1.5 },
    ],
  },
  {
    mundo: 15, mecanica: { pt: 'Oficina de modelos', en: 'Model workshop' },
    titulo: { pt: 'Agrupar sons sem rótulo', en: 'Grouping sounds without labels' },
    intro: { pt: 'Doze sons do fundo do mar, com frequência (Hz) e duração (s). O k-means junta os mais próximos em k grupos. Mude k e ligue a padronização da escala: sem ela, a frequência domina a distância.', en: 'Twelve seabed sounds, with frequency (Hz) and duration (s). k-means joins the closest ones into k groups. Change k and turn on scaling: without it, frequency dominates the distance.' },
    sepia: { pt: 'O algoritmo sempre acha grupos. Quem decide se eles fazem sentido é você.', en: 'The algorithm always finds groups. You decide whether they make sense.' },
    controles: [
      { id: 'k', tipo: 'faixa', rotulo: { pt: 'Número de grupos (k)', en: 'Number of groups (k)' }, min: 1, max: 4, passo: 1, valor: 2 },
      { id: 'escala', tipo: 'alternar', rotulo: { pt: 'Padronizar a escala', en: 'Standardise the scale' }, valor: false },
    ],
    calcular(v) {
      const fs = SONS.map(s => s.f), ds = SONS.map(s => s.d);
      const z = (xs, x) => (x - media(xs)) / Math.sqrt(media(xs.map(y => (y - media(xs)) ** 2)));
      const pts = SONS.map(s => (v.escala ? [z(fs, s.f), z(ds, s.d)] : [s.f, s.d]));
      const g = kmeans(pts, v.k);
      // pureza: quantos sons caem num grupo com a maioria da sua origem real
      let certos = 0; for (let j = 0; j < v.k; j++) { const m = SONS.filter((_, i) => g[i] === j); const cont = [0, 1, 2].map(o => m.filter(s => s.g === o).length); certos += Math.max(...cont, 0); }
      return {
        leitura: L(`${v.k} ${v.k === 1 ? 'grupo' : 'grupos'}. ${certos} de 12 sons ficaram junto com os da mesma origem (baleia, navio, vulcão).`, `${v.k} ${v.k === 1 ? 'group' : 'groups'}. ${certos} of 12 sounds ended up with others of the same source (whale, ship, volcano).`),
        visual: [pontos(SONS.map((s, i) => ({ x: s.f, y: s.d, g: g[i] })), { rotuloX: L('frequência (Hz)', 'frequency (Hz)'), rotuloY: L('duração (s)', 'duration (s)') })],
        sinais: { certos },
      };
    },
    ideias: [
      { texto: { pt: 'Com k = 3 e sem padronizar, quantos sons ficam certos?', en: 'With k = 3 and no scaling, how many sounds end up right?' }, feita: v => v.k === 3 && !v.escala },
      { texto: { pt: 'Padronize e ache os três grupos de origem.', en: 'Scale and find the three source groups.' }, feita: (v, r) => v.k === 3 && v.escala && r.sinais.certos === 12 },
      { texto: { pt: 'Peça 4 grupos: o algoritmo recusa?', en: 'Ask for 4 groups: does the algorithm refuse?' }, feita: v => v.k === 4 },
    ],
  },
  {
    mundo: 16, mecanica: { pt: 'Oficina de modelos', en: 'Model workshop' },
    titulo: { pt: 'O limiar do detector', en: 'The detector threshold' },
    intro: { pt: 'Um detector dá uma nota de 0 a 1 para cada leitura; acima do limiar, ele avisa "anomalia". Mova o limiar e veja a matriz de confusão, a precisão e o recall. Compare com a avaliação nos próprios dados de treino.', en: 'A detector gives each reading a score from 0 to 1; above the threshold, it flags "anomaly". Move the threshold and watch the confusion matrix, precision and recall. Compare with evaluating on the training data itself.' },
    sepia: { pt: 'Nenhum limiar é perfeito. Escolher é decidir qual erro custa mais.', en: 'No threshold is perfect. Choosing means deciding which error costs more.' },
    controles: [
      { id: 'lim', tipo: 'faixa', rotulo: { pt: 'Limiar', en: 'Threshold' }, min: 0.1, max: 0.9, passo: 0.05, valor: 0.5 },
      { id: 'dados', tipo: 'opcoes', rotulo: { pt: 'Avaliar em', en: 'Evaluate on' }, valor: 'teste', opcoes: [{ v: 'teste', rotulo: { pt: 'Dados de teste', en: 'Test data' } }, { v: 'treino', rotulo: { pt: 'Dados de treino (já vistos)', en: 'Training data (already seen)' } }] },
    ],
    calcular(v) {
      const casos = v.dados === 'treino' ? CASOS.map(c => ({ ...c, score: c.anom ? Math.min(0.99, c.score + 0.2) : Math.max(0.01, c.score - 0.2) })) : CASOS;
      let vp = 0, fp = 0, fn = 0, vn = 0;
      casos.forEach(c => { const alarme = c.score >= v.lim; if (alarme && c.anom) vp++; else if (alarme) fp++; else if (c.anom) fn++; else vn++; });
      const prec = vp + fp ? vp / (vp + fp) : 0, rec = vp + fn ? vp / (vp + fn) : 0;
      const pc = x => `${Math.round(x * 100)}%`;
      return {
        leitura: L(`Precisão ${pc(prec)}, recall ${pc(rec)}. Anomalias perdidas: ${fn}. Alarmes falsos: ${fp}.`, `Precision ${pc(prec)}, recall ${pc(rec)}. Missed anomalies: ${fn}. False alarms: ${fp}.`),
        tabela: { colunas: [L('Detector', 'Detector'), L('Era anomalia', 'Was an anomaly'), L('Era normal', 'Was normal')], linhas: [[L('Avisou', 'Flagged'), String(vp), String(fp)], [L('Não avisou', 'Not flagged'), String(fn), String(vn)]] },
        visual: [barrasH([{ rotulo: L('Precisão', 'Precision'), valor: prec * 100, max: 100, texto: pc(prec) }, { rotulo: 'Recall', valor: rec * 100, max: 100, texto: pc(rec), classe: 'b-petroleo' }])],
        sinais: { prec, rec, fn, fp },
      };
    },
    ideias: [
      { texto: { pt: 'Não perca nenhuma anomalia nos dados de teste.', en: 'Miss no anomaly on the test data.' }, feita: (v, r) => v.dados === 'teste' && r.sinais.fn === 0 },
      { texto: { pt: 'Zere os alarmes falsos nos dados de teste.', en: 'Get zero false alarms on the test data.' }, feita: (v, r) => v.dados === 'teste' && r.sinais.fp === 0 },
      { texto: { pt: 'Avalie no treino: o detector parece melhor do que é?', en: 'Evaluate on training data: does the detector look better than it is?' }, feita: v => v.dados === 'treino' },
    ],
  },
  {
    mundo: 17, mecanica: { pt: 'Oficina de modelos', en: 'Model workshop' },
    titulo: { pt: 'Dentro de um neurônio', en: 'Inside a neuron' },
    intro: { pt: 'Um neurônio artificial soma as entradas multiplicadas pelos pesos, mais um viés, e passa por uma curva que dá um número entre 0 e 1. Mexa nos pesos e veja a saída.', en: 'An artificial neuron adds up the inputs times the weights, plus a bias, and passes it through a curve that gives a number between 0 and 1. Move the weights and watch the output.' },
    sepia: { pt: 'Não há mágica: é uma conta. A rede inteira é muitas contas assim.', en: 'No magic: it is arithmetic. A whole network is many sums like this.' },
    controles: [
      { id: 'x1', tipo: 'faixa', rotulo: { pt: 'Entrada 1: brilho do som', en: 'Input 1: sound brightness' }, min: 0, max: 1, passo: 0.1, valor: 0.6 },
      { id: 'x2', tipo: 'faixa', rotulo: { pt: 'Entrada 2: duração', en: 'Input 2: duration' }, min: 0, max: 1, passo: 0.1, valor: 0.3 },
      { id: 'w1', tipo: 'faixa', rotulo: { pt: 'Peso 1', en: 'Weight 1' }, min: -4, max: 4, passo: 0.5, valor: 2 },
      { id: 'w2', tipo: 'faixa', rotulo: { pt: 'Peso 2', en: 'Weight 2' }, min: -4, max: 4, passo: 0.5, valor: -1 },
      { id: 'b', tipo: 'faixa', rotulo: { pt: 'Viés', en: 'Bias' }, min: -4, max: 4, passo: 0.5, valor: 0 },
    ],
    calcular(v) {
      const zv = v.w1 * v.x1 + v.w2 * v.x2 + v.b, y = sig(zv);
      return {
        leitura: L(`Soma: ${n2(v.w1)} × ${n1(v.x1)} + ${n2(v.w2)} × ${n1(v.x2)} + ${n2(v.b)} = ${n2(zv)}. Saída: ${n2(y)} (${y >= 0.5 ? '"é baleia"' : '"não é baleia"'}).`, `Sum: ${n2(v.w1)} × ${n1(v.x1)} + ${n2(v.w2)} × ${n1(v.x2)} + ${n2(v.b)} = ${n2(zv)}. Output: ${n2(y)} (${y >= 0.5 ? '"is a whale"' : '"not a whale"'}).`),
        visual: [barrasH([{ rotulo: L('Saída', 'Output'), valor: y * 100, max: 100, texto: n2(y), alvo: 50 }])],
        sinais: { y },
      };
    },
    ideias: [
      { texto: { pt: 'Faça a saída passar de 0,9.', en: 'Get the output above 0.9.' }, feita: (v, r) => r.sinais.y > 0.9 },
      { texto: { pt: 'Faça o neurônio ignorar a duração.', en: 'Make the neuron ignore duration.' }, feita: v => v.w2 === 0 },
      { texto: { pt: 'Com as duas entradas em 0, só o viés decide: mude o viés.', en: 'With both inputs at 0, only the bias decides: change the bias.' }, feita: (v, r, mem) => v.x1 === 0 && v.x2 === 0 && (mem.bs = new Set([...(mem.bs || []), v.b])).size >= 2 },
    ],
  },
  {
    mundo: 18, mecanica: { pt: 'Oficina de modelos', en: 'Model workshop' },
    titulo: { pt: 'Monitorar um modelo em uso', en: 'Monitoring a model in use' },
    intro: { pt: 'O detector foi treinado em janeiro. Com os meses, o oceano muda (drift) e a acurácia cai. Avance os meses, escolha o limite que dispara o alerta e decida quando retreinar.', en: 'The detector was trained in January. Over the months the ocean changes (drift) and accuracy drops. Move through the months, choose the limit that triggers the alert and decide when to retrain.' },
    sepia: { pt: 'Colocar um modelo no ar é o começo. Alguém precisa olhar para ele todo mês.', en: 'Putting a model live is the start. Someone has to look at it every month.' },
    controles: [
      { id: 'mes', tipo: 'faixa', rotulo: { pt: 'Meses desde o treino', en: 'Months since training' }, min: 0, max: 12, passo: 1, valor: 0 },
      { id: 'alerta', tipo: 'faixa', rotulo: { pt: 'Alertar se a acurácia cair abaixo de', en: 'Alert if accuracy falls below' }, min: 50, max: 95, passo: 5, valor: 80, unidade: '%' },
      { id: 'retreinar', tipo: 'botao', rotulo: { pt: 'Retreinar agora', en: 'Retrain now' } },
    ],
    acao(v, mem) { mem.treino = v.mes; },
    calcular(v, mem) {
      const t0 = Math.min(mem.treino ?? 0, v.mes);
      const acc = m => Math.max(50, 94 - 3.2 * (m - t0) - (m - t0 > 6 ? 4 : 0) + Math.sin(m * 1.7) * 1.5);
      const hist = Array.from({ length: v.mes + 1 }, (_, m) => (m < t0 ? null : acc(m))).filter(x => x != null);
      const atual = acc(v.mes), dispara = atual < v.alerta;
      return {
        leitura: L(`Mês ${v.mes}: acurácia ${Math.round(atual)}%. Alerta: ${dispara ? 'DISPARADO' : 'quieto'}. Último treino no mês ${t0}.`, `Month ${v.mes}: accuracy ${Math.round(atual)}%. Alert: ${dispara ? 'TRIGGERED' : 'quiet'}. Last training in month ${t0}.`),
        visual: [lampada(dispara, L('Alerta', 'Alert')), serie(hist.map(Math.round), { meta: v.alerta, rotulo: L('acurácia por mês desde o treino', 'accuracy by month since training'), abaixo: true })],
        sinais: { dispara, atual, t0 },
      };
    },
    ideias: [
      { texto: { pt: 'Ache o mês em que o alerta dispara.', en: 'Find the month in which the alert fires.' }, feita: (v, r) => r.sinais.dispara },
      { texto: { pt: 'Retreine e veja a acurácia voltar.', en: 'Retrain and see accuracy come back.' }, feita: (v, r) => r.sinais.t0 > 0 && r.sinais.atual > 90 },
      { texto: { pt: 'Ponha o alerta tão baixo que ele nunca toca em 12 meses.', en: 'Set the alert so low it never rings in 12 months.' }, feita: (v, r) => v.mes === 12 && r.sinais.t0 === 0 && !r.sinais.dispara },
    ],
  },
];

// ---------- peças visuais pequenas ----------
function codigo(linhas, destaques = []) {
  return h('ol', { class: 'codigo oficina-codigo', 'aria-hidden': 'true' }, linhas.map((l, i) => h('li', { class: destaques.includes(i) ? 'destaque' : null }, h('code', {}, l))));
}
function lampada(acesa, rotulo) {
  return h('p', { class: `lampada-oficina${acesa ? ' acesa' : ''}`, 'aria-hidden': 'true' }, h('i'), rotulo);
}
