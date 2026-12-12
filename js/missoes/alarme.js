// Mundo 03 · Gates: prever o que uma regra faz, corrigi-la e testar casos-limite.
import { t, tx, L, num } from '../i18n.js';
import { h, limpar } from '../ui.js';
import { avaliarRegra, contraExemplo, OPERADORES } from '../logica.js';

const SIMB = { '<': '<', '<=': '≤', '=': '=', '>=': '≥', '>': '>' };

export function etapa(ctx, def) {
  if (def.regraAtual) return etapaPrever(ctx, def);
  return etapaConstruir(ctx, def);
}

function nomeVar(ctx, v) { return tx(ctx.def.variaveis[v].nome); }
function unid(ctx, v) { return ctx.def.variaveis[v].unidade; }
function textoRegra(ctx, regra) {
  const juntas = { e: L('E', 'AND'), ou: L('OU', 'OR') };
  return regra.conds.map(c => `${nomeVar(ctx, c.v)} ${SIMB[c.op]} ${num(c.n)}`).join(` ${juntas[regra.junta]} `);
}
function textoLeitura(ctx, l, vars) {
  return vars.map(v => `${nomeVar(ctx, v)} ${num(l[v])} ${unid(ctx, v)}`).join(', ');
}
function protocoloPede(ctx, def, leitura) {
  const ref = def.referencia || ctx.def.etapas.find(e => e.referencia).referencia;
  return avaliarRegra(ref, leitura);
}

// ---------- etapa 1: prever ----------
function etapaPrever(ctx, def) {
  const vars = ['bateria', 'profundidade'];
  const prev = def.casos.map(() => null);
  const linhas = [];
  const corpo = h('tbody');
  def.casos.forEach((c, i) => {
    const grupo = h('div', { class: 'seg', role: 'group', 'aria-label': `${L('Previsão para', 'Prediction for')} ${textoLeitura(ctx, c, vars)}` });
    const bVolta = h('button', { 'aria-pressed': 'false', onclick: () => marcar(i, true) }, L('Volta', 'Returns'));
    const bFica = h('button', { 'aria-pressed': 'false', onclick: () => marcar(i, false) }, L('Fica', 'Stays'));
    grupo.append(bVolta, bFica);
    const celRegra = h('td', { class: 'res' }, '—');
    const celProt = h('td', { class: 'res' }, '—');
    const tr = h('tr', {}, h('th', { scope: 'row' }, `${num(c.bateria)}%`), h('td', {}, `${num(c.profundidade)} m`), h('td', {}, grupo), celRegra, celProt);
    linhas.push({ bVolta, bFica, celRegra, celProt, tr });
    corpo.append(tr);
  });
  function marcar(i, v) {
    prev[i] = v;
    linhas[i].bVolta.setAttribute('aria-pressed', String(v === true));
    linhas[i].bFica.setAttribute('aria-pressed', String(v === false));
    btn.disabled = prev.some(p => p === null);
    ctx.som('clique');
  }
  const btn = h('button', { class: 'btn', disabled: true, onclick: testar }, t('testar'));
  function testar() {
    let erros = 0;
    def.casos.forEach((c, i) => {
      const r = avaliarRegra(def.regraAtual, c);
      const p = protocoloPede(ctx, def, c);
      const l = linhas[i];
      l.celRegra.textContent = `${r ? L('Volta', 'Returns') : L('Fica', 'Stays')} ${prev[i] === r ? '✓' : '✗'}`;
      l.celRegra.className = 'res ' + (prev[i] === r ? 'bate' : 'erra');
      l.celProt.textContent = p ? L('Volta', 'Returns') : L('Fica', 'Stays');
      l.tr.classList.toggle('conflito', r !== p);
      if (prev[i] !== r) erros++;
    });
    ctx.previsao(`${L('Com “bateria < 20”, previ', 'With “battery < 20”, I predicted')}: ${def.casos.map((c, i) => `${num(c.bateria)}% → ${prev[i] ? L('volta', 'returns') : L('fica', 'stays')}`).join('; ')}`);
    ctx.log(L(`Teste da regra atual: ${def.casos.length - erros} de ${def.casos.length} previsões certas.`, `Current rule tested: ${def.casos.length - erros} of ${def.casos.length} predictions right.`));
    if (erros) {
      ctx.erro(L('Previsão diferente do que a regra faz', 'Prediction differed from what the rule does'));
      return ctx.retorno('nao', t('aindaNao'), L(`${erros} previsão(ões) não bate(m) com o que a regra faz. Leia a regra como a Echo: compare cada bateria com 20 usando exatamente o sinal escrito. Ajuste e teste de novo.`, `${erros} prediction(s) don't match what the rule does. Read the rule like Echo: compare each battery value with 20 using exactly the sign written. Adjust and test again.`));
    }
    btn.disabled = true;
    linhas.forEach(l => { l.bVolta.disabled = true; l.bFica.disabled = true; });
    ctx.concluir(L('Você previu o comportamento da regra. Repare na linha destacada: com exatamente 20%, a regra manda ficar, mas o protocolo pede para voltar. Esse é o alarme que não dispara.', 'You predicted the rule\'s behaviour. Look at the highlighted row: at exactly 20%, the rule says stay, but the protocol asks to return. That\'s the alarm that won\'t fire.'));
  }
  ctx.palco.append(
    h('div', { class: 'regra-painel' }, h('p', { class: 'kicker' }, L('Regra atual da Echo', 'Echo\'s current rule')),
      h('p', { class: 'regra' }, h('span', { class: 'se' }, L('SE', 'IF')), ` ${textoRegra(ctx, def.regraAtual)} `, h('span', { class: 'se' }, L('ENTÃO voltar', 'THEN return')))),
    h('div', { class: 'tabela-rolagem' }, h('table', { class: 'rastreador' },
      h('caption', {}, L('Leituras de teste', 'Test readings')),
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, nomeVar(ctx, 'bateria')), h('th', { scope: 'col' }, nomeVar(ctx, 'profundidade')), h('th', { scope: 'col' }, L('Sua previsão', 'Your prediction')), h('th', { scope: 'col' }, L('A regra faz', 'The rule does')), h('th', { scope: 'col' }, L('Protocolo pede', 'Protocol asks')))),
      corpo)),
    h('div', { class: 'acoes' }, btn));
}

// ---------- etapas 2 e transferência: montar a regra ----------
function etapaConstruir(ctx, def) {
  const nConds = def.referencia.conds.length;
  const varsUsadas = ['bateria', 'profundidade', 'temperatura'];
  const regra = { conds: [], junta: 'ou' };
  for (let i = 0; i < nConds; i++) regra.conds.push({ v: i === 0 ? 'bateria' : 'temperatura', op: '<', n: i === 0 ? 20 : 30 });
  const casos = def.casos.map(c => ({ ...c }));
  const linhasVars = Object.keys(def.faixas).concat(Object.keys(def.faixas).includes('profundidade') ? [] : []);
  const colVars = [...new Set(['bateria', ...Object.keys(def.faixas)])];

  ctx.pistas(def.pistas, () => {
    def.demonstracao.conds.forEach((c, i) => Object.assign(regra.conds[i], c));
    regra.junta = def.demonstracao.junta;
    montarConstrutor();
    atualizar();
  });

  const construtor = h('div', { class: 'construtor-regra' });
  function montarConstrutor() {
    limpar(construtor);
    construtor.append(h('span', { class: 'se' }, L('SE', 'IF')));
    regra.conds.forEach((c, i) => {
      if (i > 0) {
        const j = h('select', { 'aria-label': L('Como juntar as condições', 'How to join the conditions'), onchange: e => { regra.junta = e.target.value; atualizar(); } },
          h('option', { value: 'e', selected: regra.junta === 'e' }, L('E', 'AND')), h('option', { value: 'ou', selected: regra.junta === 'ou' }, L('OU', 'OR')));
        construtor.append(j);
      }
      const sv = h('select', { 'aria-label': L(`Variável da condição ${i + 1}`, `Variable of condition ${i + 1}`), onchange: e => { c.v = e.target.value; atualizar(); } },
        varsUsadas.map(v => h('option', { value: v, selected: c.v === v }, nomeVar(ctx, v))));
      const so = h('select', { 'aria-label': L(`Comparação da condição ${i + 1}`, `Comparison of condition ${i + 1}`), class: 'op', onchange: e => { c.op = e.target.value; atualizar(); } },
        OPERADORES.map(o => h('option', { value: o, selected: c.op === o }, SIMB[o])));
      const sn = h('input', { type: 'number', step: '0.5', value: c.n, 'aria-label': L(`Valor da condição ${i + 1}`, `Value of condition ${i + 1}`), oninput: e => { c.n = e.target.value === '' ? 0 : Number(e.target.value); atualizar(); } });
      construtor.append(h('span', { class: 'cond' }, sv, so, sn));
    });
    construtor.append(h('span', { class: 'se' }, L('ENTÃO voltar', 'THEN return')));
  }

  const corpo = h('tbody');
  function atualizar() {
    limpar(corpo);
    casos.forEach(c => {
      const r = avaliarRegra(regra, c);
      const p = protocoloPede(ctx, def, c);
      corpo.append(h('tr', { class: (r === p ? 'ok' : 'falha') + (c.novo ? ' novo' : '') },
        colVars.map((v, k) => k === 0 ? h('th', { scope: 'row' }, `${num(c[v])} ${unid(ctx, v)}`) : h('td', {}, `${num(c[v])} ${unid(ctx, v)}`)),
        h('td', {}, r ? L('Volta', 'Returns') : L('Fica', 'Stays')),
        h('td', {}, p ? L('Volta', 'Returns') : L('Fica', 'Stays')),
        h('td', { class: 'res' }, r === p ? '✓' : '✗')));
    });
    resumo.textContent = `${L('Regra', 'Rule')}: ${textoRegra(ctx, regra)}`;
  }
  const resumo = h('p', { class: 'resumo-regra', 'aria-live': 'polite' });

  // adicionar caso de teste
  const entradas = {};
  const form = h('form', { class: 'novo-caso', onsubmit: e => {
    e.preventDefault();
    const c = { bateria: 50, profundidade: 50, temperatura: 15, novo: true };
    for (const [v, inp] of Object.entries(entradas)) { if (inp.value !== '') c[v] = Number(inp.value); }
    casos.push(c);
    ctx.log(`${L('Caso novo', 'New case')}: ${textoLeitura(ctx, c, colVars)}`);
    atualizar();
  } }, h('span', { class: 'sub' }, L('Adicionar caso de teste:', 'Add a test case:')),
  colVars.map(v => {
    const id = `caso-${v}`;
    entradas[v] = h('input', { id, type: 'number', step: '0.5', required: true, value: v === 'bateria' ? 20.5 : v === 'temperatura' ? 30.5 : 100 });
    return h('label', { for: id }, `${nomeVar(ctx, v)} (${unid(ctx, v)})`, entradas[v]);
  }),
  h('button', { class: 'btn alt mini', type: 'submit' }, L('Adicionar', 'Add')));

  const btn = h('button', { class: 'btn', onclick: () => {
    const falhaTabela = casos.find(c => avaliarRegra(regra, c) !== protocoloPede(ctx, def, c));
    const ce = falhaTabela || contraExemplo(regra, def.referencia, def.faixas);
    ctx.log(`${L('Verificação', 'Check')}: ${textoRegra(ctx, regra)}`);
    if (!ce) {
      ctx.previsao(`${L('Regra final', 'Final rule')}: ${textoRegra(ctx, regra)}`);
      btn.disabled = true;
      return ctx.concluir(L(`“${textoRegra(ctx, regra)}” concorda com o protocolo em todas as leituras testadas, inclusive nos limites.`, `“${textoRegra(ctx, regra)}” agrees with the protocol on every reading tested, including the boundaries.`));
    }
    const leitura = { bateria: 50, profundidade: 50, temperatura: 15, ...ce };
    if (!falhaTabela) { casos.push({ ...leitura, novo: true }); atualizar(); }
    const diz = avaliarRegra(regra, leitura);
    ctx.erro(`${textoRegra(ctx, regra)} ${L('discorda do protocolo em', 'disagrees with the protocol at')} ${textoLeitura(ctx, leitura, colVars)}`);
    ctx.retorno('nao', t('aindaNao'), L(
      `Com ${textoLeitura(ctx, leitura, colVars)}, sua regra manda ${diz ? 'voltar' : 'ficar'}, mas o protocolo pede para ${diz ? 'ficar' : 'voltar'}. O caso entrou no rastreador.`,
      `At ${textoLeitura(ctx, leitura, colVars)}, your rule says ${diz ? 'return' : 'stay'}, but the protocol asks to ${diz ? 'stay' : 'return'}. The case was added to the tracker.`));
  } }, t('verificar'));

  montarConstrutor();
  atualizar();
  ctx.palco.append(
    h('div', { class: 'regra-painel' }, h('p', { class: 'kicker' }, L('Sua regra', 'Your rule')), construtor, resumo),
    h('div', { class: 'tabela-rolagem' }, h('table', { class: 'rastreador' },
      h('caption', {}, L('Rastreador de condições', 'Condition tracker')),
      h('thead', {}, h('tr', {}, colVars.map(v => h('th', { scope: 'col' }, nomeVar(ctx, v))), h('th', { scope: 'col' }, L('Sua regra', 'Your rule')), h('th', { scope: 'col' }, L('Protocolo', 'Protocol')), h('th', { scope: 'col' }, L('Bate?', 'Match?')))),
      corpo)),
    form,
    h('div', { class: 'acoes' }, btn));
}
