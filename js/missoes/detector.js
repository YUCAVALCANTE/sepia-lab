// Mundo 16 · Validation: matriz de confusão, acurácia x recall x precisão e escolha de limiar.
import { t, tx, L, num, pct } from '../i18n.js';
import { h, figura, escolha, limpar } from '../ui.js';
import { grade } from '../grafico.js';
import { matrizConfusao, metricas } from '../logica.js';

function tabelaMatriz(nome, m) {
  const mt = metricas(m);
  return h('div', { class: 'matriz-bloco' },
    h('table', { class: 'matriz' },
      h('caption', {}, nome),
      h('thead', {}, h('tr', {}, h('td', {}), h('th', { scope: 'col' }, L('Detector: anomalia', 'Detector: anomaly')), h('th', { scope: 'col' }, L('Detector: normal', 'Detector: normal')))),
      h('tbody', {},
        h('tr', {}, h('th', { scope: 'row' }, L('Real: anomalia', 'Actual: anomaly')), h('td', { class: 'vp' }, h('b', {}, m.vp), h('small', {}, L('encontradas', 'found'))), h('td', { class: 'fn' }, h('b', {}, m.fn), h('small', {}, L('perdidas', 'missed')))),
        h('tr', {}, h('th', { scope: 'row' }, L('Real: normal', 'Actual: normal')), h('td', { class: 'fp' }, h('b', {}, m.fp), h('small', {}, L('alarmes falsos', 'false alarms'))), h('td', { class: 'vn' }, h('b', {}, m.vn), h('small', {}, L('normais certos', 'correct normals')))))),
    h('dl', { class: 'metricas' },
      h('div', {}, h('dt', {}, L('Acurácia', 'Accuracy')), h('dd', {}, pct(mt.acuracia))),
      h('div', {}, h('dt', {}, 'Recall'), h('dd', {}, pct(mt.recall))),
      h('div', {}, h('dt', {}, L('Precisão', 'Precision')), h('dd', {}, mt.precisao == null ? L('sem alarmes', 'no alarms') : pct(mt.precisao)))));
}

function legendaGrade() {
  return h('ul', { class: 'legenda-grade' },
    h('li', {}, h('span', { class: 'lg lg-normal', 'aria-hidden': 'true' }), L('normal (real)', 'normal (actual)')),
    h('li', {}, h('span', { class: 'lg lg-anomalia', 'aria-hidden': 'true' }), L('anomalia (real)', 'anomaly (actual)')),
    h('li', {}, h('span', { class: 'lg lg-alarme', 'aria-hidden': 'true' }), L('o detector soou o alarme', 'the detector raised the alarm')));
}

export function etapa(ctx, def) {
  const regs = ctx.def.registros;
  if (def.resposta != null) return contar(ctx, def, regs);
  if (def.limiarBeta != null) return comparar(ctx, def, regs);
  if (ctx.transf) return transferencia(ctx, def, regs);
  return limiar(ctx, def, regs, def.meta);
}

function blocoGrade(ctx, regs, previsoes, rotulo) {
  const g = grade(regs);
  g.atualizar(previsoes, rotulo);
  const tab = h('div');
  return { g, tab, el: figura({ grafico: h('div', {}, g.svg, legendaGrade()), tabela: tab, legenda: `${t('simulado')} · ${L('100 registros', '100 records')}` }) };
}

function contar(ctx, def, regs) {
  const zero = regs.map(() => 0);
  const m = matrizConfusao(regs.map(r => ({ ...r, score: 0 })), 1);
  const b = blocoGrade(ctx, regs, zero, L('100 registros; o detector Alfa não soou nenhum alarme. 10 são anomalias reais.', '100 records; the Alpha detector raised no alarms. 10 are real anomalies.'));
  b.tab.append(tabelaMatriz(L('Detector Alfa', 'Alpha detector'), m));
  const inp = h('input', { id: 'conta', type: 'number', min: 0, max: 100, inputmode: 'numeric' });
  const btn = h('button', { class: 'btn', onclick: () => {
    if (inp.value === '') return;
    const v = Number(inp.value);
    ctx.previsao(`${L('Anomalias encontradas pelo Alfa', 'Anomalies found by Alpha')}: ${v}`);
    ctx.log(`${L('Resposta', 'Answer')}: ${v}`);
    if (v === def.resposta) {
      btn.disabled = true; inp.disabled = true;
      ctx.palco.append(tabelaMatriz(L('Detector Alfa', 'Alpha detector'), m));
      return ctx.concluir(L('Nenhuma. O Alfa acerta os 90 normais e perde as 10 anomalias: acurácia de 90%, recall de 0%.', 'None. Alpha gets the 90 normals right and misses all 10 anomalies: 90% accuracy, 0% recall.'));
    }
    ctx.erro(L(`Respondeu ${v} anomalias encontradas pelo Alfa`, `Answered ${v} anomalies found by Alpha`));
    ctx.retorno('nao', t('aindaNao'), v === 10
      ? L('Existem 10 anomalias reais, mas quantas o Alfa marcou? Procure células com o anel de alarme.', 'There are 10 real anomalies, but how many did Alpha flag? Look for cells with the alarm ring.')
      : L('Procure as células com o anel de alarme. O Alfa marcou alguma?', 'Look for cells with the alarm ring. Did Alpha flag any?'));
  } }, t('verificar'));
  ctx.palco.append(b.el, h('div', { class: 'linha-form' }, h('label', { for: 'conta' }, L('Anomalias encontradas pelo Alfa:', 'Anomalies found by Alpha:')), inp, btn));
}

function comparar(ctx, def, regs) {
  const mA = matrizConfusao(regs.map(r => ({ ...r, score: 0 })), 1);
  const mB = matrizConfusao(regs, def.limiarBeta);
  const prevB = regs.map(r => (r.score >= def.limiarBeta ? 1 : 0));
  const b = blocoGrade(ctx, regs, prevB, L(`Detector Beta com limiar ${num(def.limiarBeta, 2)}: ${mB.vp + mB.fp} alarmes, ${mB.vp} em anomalias reais.`, `Beta detector at threshold ${num(def.limiarBeta, 2)}: ${mB.vp + mB.fp} alarms, ${mB.vp} on real anomalies.`));
  b.tab.append(tabelaMatriz('Beta', mB));
  const esc = escolha({ opcoes: def.opcoes, rotulo: tx(def.instrucao), aoResponder: op => {
    ctx.log(tx(op.texto));
    if (op.ok) { ctx.concluir(tx(op.fb)); return true; }
    ctx.erro(tx(op.texto));
    ctx.retorno('nao', t('aindaNao'), tx(op.fb));
    return false;
  } });
  ctx.palco.append(h('div', { class: 'duas-matrizes' }, tabelaMatriz(L('Detector Alfa', 'Alpha detector'), mA), tabelaMatriz(`Beta · ${L('limiar', 'threshold')} ${num(def.limiarBeta, 2)}`, mB)), b.el, esc.el);
}

function limiar(ctx, def, regs, meta, aoConcluir) {
  let v = ctx.memoria.limiar ?? 0.5;
  const b = blocoGrade(ctx, regs, [], '');
  const painel = h('div', { class: 'painel-matriz', 'aria-live': 'polite' });
  const slider = h('input', { type: 'range', id: 'limiar', min: 0.05, max: 0.95, step: 0.01, value: v });
  const valor = h('output', { for: 'limiar', class: 'valor-limiar' });
  function atualizar() {
    v = Number(slider.value);
    ctx.memoria.limiar = v;
    const m = matrizConfusao(regs, v);
    b.g.atualizar(regs.map(r => (r.score >= v - 1e-9 ? 1 : 0)), L(`Limiar ${num(v, 2)}: ${m.vp} anomalias encontradas, ${m.fp} alarmes falsos.`, `Threshold ${num(v, 2)}: ${m.vp} anomalies found, ${m.fp} false alarms.`));
    valor.textContent = num(v, 2);
    limpar(painel).append(tabelaMatriz(`Beta · ${L('limiar', 'threshold')} ${num(v, 2)}`, m));
    limpar(b.tab).append(tabelaMatriz(`Beta · ${L('limiar', 'threshold')} ${num(v, 2)}`, m));
  }
  slider.addEventListener('input', atualizar);
  slider.addEventListener('change', () => ctx.log(`${L('Limiar', 'Threshold')}: ${num(v, 2)}`));
  ctx.pistas(def.pistas, () => { if (def.demonstracao != null) { slider.value = def.demonstracao; atualizar(); } });
  const btn = h('button', { class: 'btn', onclick: () => {
    const m = matrizConfusao(regs, v);
    const mt = metricas(m);
    const falhas = [];
    if (meta.recallMin != null && (mt.recall ?? 0) < meta.recallMin - 1e-9) falhas.push(L(`recall de ${pct(mt.recall)} (meta: pelo menos ${pct(meta.recallMin)})`, `recall of ${pct(mt.recall)} (goal: at least ${pct(meta.recallMin)})`));
    if (meta.fpMax != null && m.fp > meta.fpMax) falhas.push(L(`${m.fp} alarmes falsos (meta: no máximo ${meta.fpMax})`, `${m.fp} false alarms (goal: at most ${meta.fpMax})`));
    if (meta.precisaoMin != null && (mt.precisao ?? 0) < meta.precisaoMin - 1e-9) falhas.push(L(`precisão de ${pct(mt.precisao)} (meta: pelo menos ${pct(meta.precisaoMin)})`, `precision of ${pct(mt.precisao)} (goal: at least ${pct(meta.precisaoMin)})`));
    ctx.log(`${L('Conferência', 'Check')}: ${L('limiar', 'threshold')} ${num(v, 2)}`);
    if (falhas.length) {
      ctx.erro(`${L('Limiar', 'Threshold')} ${num(v, 2)}: ${falhas.join('; ')}`);
      return ctx.retorno('nao', t('aindaNao'), `${L('Com este limiar', 'With this threshold')}: ${falhas.join('; ')}.`);
    }
    btn.disabled = true;
    ctx.previsao(`${L('Limiar escolhido', 'Chosen threshold')}: ${num(v, 2)} (recall ${pct(mt.recall)}, ${L('precisão', 'precision')} ${pct(mt.precisao)})`);
    ctx.concluir(L(`Limiar ${num(v, 2)}: ${m.vp} de 10 anomalias encontradas, ${m.fp} alarmes falsos, precisão de ${pct(mt.precisao)}. Toda escolha de limiar troca um tipo de erro pelo outro.`, `Threshold ${num(v, 2)}: ${m.vp} of 10 anomalies found, ${m.fp} false alarms, ${pct(mt.precisao)} precision. Every threshold choice trades one kind of error for the other.`));
  } }, L('Conferir a meta', 'Check the goal'));
  atualizar();
  ctx.palco.append(
    h('div', { class: 'controle' }, h('label', { for: 'limiar' }, L('Limiar do Beta', 'Beta threshold')), slider, valor),
    h('div', { class: 'duas-colunas' }, b.el, painel),
    h('div', { class: 'acoes' }, btn));
}

function transferencia(ctx, def, regs) {
  const esc = escolha({ opcoes: def.opcoes, rotulo: tx(def.pergunta), aoResponder: op => {
    ctx.log(tx(op.texto));
    if (!op.ok) { ctx.erro(tx(op.texto)); ctx.retorno('nao', t('aindaNao'), tx(op.fb)); return false; }
    ctx.retorno('ok', t('certo'), tx(op.fb));
    const sub = h('div', { class: 'sub-etapa' }, h('p', { class: 'instrucao', tabindex: '-1' }, tx(def.instrucaoLimiar)));
    ctx.palco.append(sub);
    const palcoOriginal = ctx.palco;
    ctx.palco = sub;
    ctx.memoria.limiar = 0.5;
    limiar(ctx, def, regs, def.meta);
    ctx.palco = palcoOriginal;
    sub.querySelector('.instrucao').focus();
    return true;
  } });
  ctx.palco.append(h('p', { class: 'pergunta-item' }, tx(def.pergunta)), esc.el);
}
