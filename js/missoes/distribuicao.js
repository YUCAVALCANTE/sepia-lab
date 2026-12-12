// Mundo 09 · Distribution: média, mediana e valores extremos, com experimento ao vivo.
import { t, tx, L, num } from '../i18n.js';
import { h, figura, tabela, escolha, limpar } from '../ui.js';
import { pontos1D } from '../grafico.js';
import { media, mediana } from '../logica.js';

export function etapa(ctx, def) {
  if (ctx.transf) return transferencia(ctx, def);
  const dados = [...ctx.def.dados]; // cada etapa começa dos dados originais
  const un = tx(ctx.def.unidade);
  const max = def.controle ? def.controle.max + 4 : 32;
  const g = pontos1D({ dados, min: 0, max, unidade: un, rotulo: L('Atraso', 'Delay') });
  const marc = vals => [{ valor: media(vals), rotulo: t('media'), classe: 'm-media' }, { valor: mediana(vals), rotulo: t('mediana'), classe: 'm-mediana' }];
  const mostrarMarcadores = def.id !== 'prever';
  const tab = h('div');
  function renderTabela(vals) {
    limpar(tab).append(tabela([L('Transmissão', 'Transmission'), `${L('Atraso', 'Delay')} (${un})`],
      vals.map((v, i) => [String(i + 1), num(v)]).concat(mostrarMarcadores ? [[t('media'), num(media(vals))], [t('mediana'), num(mediana(vals))]] : []), t('simulado')));
  }
  if (mostrarMarcadores) g.atualizar(dados, marc(dados));
  renderTabela(dados);
  ctx.palco.append(figura({ grafico: g.svg, tabela: tab, legenda: `${t('simulado')} · ${L('Atrasos de transmissão', 'Transmission delays')}` }));

  if (def.tipo === 'controle') {
    const c = def.controle;
    let visto = { min: dados[c.indice], max: dados[c.indice] };
    const leitura = h('p', { class: 'leitura-viva', 'aria-live': 'polite' });
    const slider = h('input', { type: 'range', id: 'ctrl-extremo', min: c.min, max: c.max, step: c.passo, value: dados[c.indice] });
    const atualizar = () => {
      dados[c.indice] = Number(slider.value);
      visto.min = Math.min(visto.min, dados[c.indice]);
      visto.max = Math.max(visto.max, dados[c.indice]);
      g.atualizar(dados, marc(dados), c.indice);
      renderTabela(dados);
      leitura.textContent = `${L('Maior atraso', 'Largest delay')}: ${num(dados[c.indice])} ${un} · ${t('media')}: ${num(media(dados))} · ${t('mediana')}: ${num(mediana(dados))}`;
    };
    slider.addEventListener('input', atualizar);
    slider.addEventListener('change', () => ctx.log(leitura.textContent));
    atualizar();
    ctx.palco.append(h('div', { class: 'controle' }, h('label', { for: 'ctrl-extremo' }, L('Maior atraso', 'Largest delay')), slider, leitura));
    const esc = escolha({ opcoes: def.opcoes, rotulo: tx(def.instrucao), aoResponder: (op) => {
      if (def.exigeExplorar && visto.max - visto.min < 20) {
        ctx.retorno('info', L('Experimente primeiro', 'Experiment first'), L('Leve o controle até perto das duas pontas e observe os marcadores antes de responder.', 'Move the control close to both ends and watch the markers before answering.'));
        return false;
      }
      return responder(ctx, op);
    } });
    ctx.palco.append(esc.el);
    return;
  }

  // etapas de escolha (prever e decidir)
  const esc = escolha({ opcoes: def.opcoes, rotulo: tx(def.instrucao), aoResponder: (op) => {
    if (def.id === 'prever') ctx.previsao(`${L('Média x mediana', 'Mean vs median')}: ${tx(op.texto)}`);
    const fim = responder(ctx, op);
    if (fim && def.id === 'prever') { g.atualizar(dados, marc(dados)); }
    return fim;
  } });
  ctx.palco.append(esc.el);
}

function responder(ctx, op) {
  ctx.log(tx(op.texto));
  if (op.ok) { ctx.concluir(tx(op.fb)); return true; }
  ctx.erro(tx(op.texto));
  ctx.retorno(op.parcial ? 'quase' : 'nao', op.parcial ? t('quase') : t('aindaNao'), tx(op.fb));
  return false;
}

function transferencia(ctx, def) {
  let i = 0;
  const caixa = h('div', { class: 'itens-transf' });
  ctx.palco.append(caixa);
  function item() {
    const it = def.itens[i];
    const un = tx(it.unidade);
    const lo = Math.floor(Math.min(...it.dados)), hi = Math.ceil(Math.max(...it.dados));
    const folga = Math.max(1, (hi - lo) * 0.15);
    const g = pontos1D({ dados: it.dados, min: Math.max(0, lo - folga), max: hi + folga, unidade: un, rotulo: tx(it.rotulo) });
    const tab = tabela([L('Leitura', 'Reading'), `${t('valor')} (${un})`], it.dados.map((v, k) => [String(k + 1), num(v)]), t('simulado'));
    const valores = h('p', { class: 'leitura-viva', 'aria-live': 'polite' });
    const calc = h('button', { class: 'btn alt mini', onclick: () => {
      g.atualizar(it.dados, [{ valor: media(it.dados), rotulo: t('media'), classe: 'm-media' }, { valor: mediana(it.dados), rotulo: t('mediana'), classe: 'm-mediana' }]);
      valores.textContent = `${t('media')}: ${num(media(it.dados))} ${un} · ${t('mediana')}: ${num(mediana(it.dados))} ${un}`;
      ctx.log(valores.textContent);
      calc.disabled = true;
    } }, L('Calcular média e mediana', 'Calculate mean and median'));
    const esc = escolha({ opcoes: it.opcoes, rotulo: tx(it.pergunta), aoResponder: (op, _, area) => {
      ctx.log(tx(op.texto));
      if (!op.ok) { ctx.erro(tx(op.texto)); ctx.retorno('nao', t('aindaNao'), tx(op.fb)); return false; }
      i++;
      if (i < def.itens.length) {
        ctx.retorno('ok', t('certo'), tx(op.fb));
        const prox = h('button', { class: 'btn', onclick: () => { limpar(caixa); limpar(ctx.area); item(); caixa.querySelector('h3')?.focus(); } }, L('Próximo conjunto', 'Next dataset'));
        ctx.area.append(h('div', { class: 'acoes' }, prox));
        prox.focus();
      } else ctx.concluir(tx(op.fb));
      return true;
    } });
    caixa.append(
      h('h3', { class: 'sub', tabindex: '-1' }, `${i + 1}/${def.itens.length} · ${tx(it.rotulo)}`),
      figura({ grafico: g.svg, tabela: tab, legenda: t('simulado') }),
      h('div', { class: 'acoes esq' }, calc), valores,
      h('p', { class: 'pergunta-item' }, tx(it.pergunta)), esc.el);
  }
  item();
}
