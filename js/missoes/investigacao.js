// Tipo genérico de missão: cada etapa é uma sequência de "partes", e cada parte tem
// visuais (tabela, código, gráficos, simulação, cartões) e uma atividade (escolha, valores,
// ordenar, selecionar, controle). Tudo vem do JSON; ver docs/modelo-de-missao.md.
import { t, tx, L, num } from '../i18n.js';
import { h, figura, tabela, escolha, limpar, ic, som } from '../ui.js';
import { pontos1D, dispersao, barras, linha } from '../grafico.js';
import { media, mediana } from '../logica.js';

// texto bilíngue {pt,en} ou valor simples
const T = v => (v && typeof v === 'object' && ('pt' in v || 'en' in v)) ? tx(v) : (v == null ? '' : /^-?\d+\.\d+$/.test(String(v)) ? num(Number(v), String(v).split('.')[1].length) : String(v));

export function etapa(ctx, def) {
  const partes = def.partes || [def];
  let i = 0;
  const caixa = h('div', { class: 'partes' });
  ctx.palco.append(caixa);

  function proxima(fb) {
    i++;
    if (i < partes.length) {
      ctx.retorno('ok', t('certo'), fb);
      som('ok');
      const btn = h('button', { class: 'btn', onclick: () => { limpar(ctx.area); montar(); caixa.querySelector('.parte:last-child h3, .parte:last-child')?.focus?.(); } }, L('Continuar', 'Continue'), ic('seta'));
      ctx.area.append(h('div', { class: 'acoes' }, btn));
      btn.focus({ preventScroll: true });
    } else ctx.concluir(fb);
  }

  function montar() {
    const p = partes[i];
    const el = h('div', { class: 'parte', tabindex: '-1' });
    if (partes.length > 1) el.append(h('h3', { class: 'sub' }, `${i + 1}/${partes.length}${p.tituloParte ? ' · ' + T(p.tituloParte) : ''}`));
    if (p.texto) el.append(h('p', { class: 'texto-parte' }, T(p.texto)));
    const visuais = p.visuais || (p.visual ? [p.visual] : []);
    const vivos = visuais.map(v => visual(v, ctx));
    vivos.forEach(v => el.append(v.el));
    if (i > 0) limpar(caixa);
    caixa.append(el);
    atividade(p.atividade, ctx, el, vivos, proxima);
  }
  montar();
}

// ---------- visuais ----------
function visual(v, ctx) {
  const leg = v.legenda ? T(v.legenda) : (ctx.def.simulado ? t('simulado') : '');
  if (v.tipo === 'tabela') {
    const tab = tabela(v.colunas.map(T), v.linhas.map(l => l.map(T)), leg);
    if (v.destaques) [...tab.querySelectorAll('tbody tr')].forEach((tr, k) => { if (v.destaques.includes(k)) tr.classList.add('destaque'); });
    return { el: h('div', { class: 'tabela-dados', tabindex: '0', role: 'region', 'aria-label': leg || L('Tabela de dados', 'Data table') }, tab) };
  }
  if (v.tipo === 'codigo') {
    const pre = h('ol', { class: 'codigo', tabindex: '0', 'aria-label': leg || L('Pseudocódigo', 'Pseudocode') }, v.linhas.map((l, k) => h('li', { class: v.destaques?.includes(k) ? 'destaque' : null }, h('code', {}, T(l)))));
    return { el: h('figure', { class: 'figura fig-codigo' }, pre, leg ? h('figcaption', {}, h('span', {}, leg)) : null) };
  }
  if (v.tipo === 'cartoes') {
    return { el: h('ul', { class: 'cartoes-dados' }, v.itens.map(c => h('li', { class: `cartao-dado ${c.classe || ''}` }, h('strong', {}, T(c.titulo)), c.linhas ? h('ul', {}, c.linhas.map(x => h('li', {}, T(x)))) : null))) };
  }
  if (v.tipo === 'simulacao') return simulacao(v, ctx);
  // gráficos com tabela alternativa
  let g, cab, linhas;
  if (v.tipo === 'pontos') {
    const lo = v.min ?? Math.floor(Math.min(...v.dados)), hi = v.max ?? Math.ceil(Math.max(...v.dados));
    const marc = (v.marcadores || []).map(m => m === 'media' ? { valor: media(v.dados), rotulo: t('media'), classe: 'm-media' } : { valor: mediana(v.dados), rotulo: t('mediana'), classe: 'm-mediana' });
    g = pontos1D({ dados: v.dados, min: lo, max: hi, unidade: T(v.unidade), rotulo: T(v.rotulo), marcadores: marc });
    cab = ['#', `${T(v.rotulo)}${v.unidade ? ` (${T(v.unidade)})` : ''}`];
    linhas = v.dados.map((d, k) => [String(k + 1), num(d)]);
  } else if (v.tipo === 'dispersao') {
    const nomes = v.nomes?.map(T);
    g = dispersao({ x: v.x, y: v.y, rotuloX: T(v.rotuloX), rotuloY: T(v.rotuloY), nomes, destaques: v.destaques || [] });
    cab = ['#', T(v.rotuloX), T(v.rotuloY)];
    linhas = v.x.map((x, k) => [nomes ? nomes[k] : String(k + 1), num(x), num(v.y[k])]);
  } else if (v.tipo === 'barras') {
    const cats = v.categorias.map(T);
    const series = v.series.map(se => ({ ...se, nome: T(se.nome) }));
    g = barras({ categorias: cats, series, rotuloY: T(v.rotuloY), max: v.max });
    cab = [T(v.rotuloX) || L('Categoria', 'Category'), ...series.map(se => se.nome || T(v.rotuloY))];
    linhas = cats.map((c, k) => [c, ...series.map(se => num(se.valores[k]))]);
  } else if (v.tipo === 'linha') {
    const rot = v.rotulos.map(T);
    const series = v.series.map(se => ({ ...se, nome: T(se.nome) }));
    g = linha({ rotulos: rot, series, rotuloX: T(v.rotuloX), rotuloY: T(v.rotuloY) });
    cab = [T(v.rotuloX), ...series.map(se => se.nome || T(v.rotuloY))];
    linhas = rot.map((r, k) => [r, ...series.map(se => num(se.valores[k]))]);
  } else {
    return { el: h('p', {}, `[${v.tipo}]`) };
  }
  return { el: figura({ grafico: g.svg, tabela: tabela(cab, linhas, leg), legenda: leg }) };
}

// Simulação de eventos com probabilidade p (sem semente: cada rodada é nova, e o ponto é justamente esse)
function simulacao(v, ctx) {
  const p = v.p;
  const rotulos = (v.rotulos || [{ pt: 'Sim', en: 'Yes' }, { pt: 'Não', en: 'No' }]).map(T);
  const historico = [];
  const saida = h('div', { class: 'sim-saida', 'aria-live': 'polite' });
  const tab = h('div');
  const desenhar = () => {
    limpar(saida);
    if (!historico.length) { saida.append(h('p', { class: 'small' }, L('Ainda não houve rodadas.', 'No runs yet.'))); return; }
    const ult = historico[historico.length - 1];
    const fr = ult.sim / ult.n;
    saida.append(h('p', { class: 'leitura-viva' }, `${L('Última rodada', 'Last run')}: ${ult.n} ${T(v.unidade || { pt: 'tentativas', en: 'trials' })} · ${rotulos[0]}: ${ult.sim} (${num(fr * 100)}%)`));
    const max = Math.max(...historico.map(r => r.sim / r.n), p) * 1.25;
    const g = barras({ categorias: historico.map((r, k) => `#${k + 1} (n=${r.n})`), series: [{ nome: rotulos[0], valores: historico.map(r => Math.round(r.sim / r.n * 1000) / 10) }], rotuloY: `% ${rotulos[0]}`, max: Math.min(100, max * 100) });
    saida.append(g.svg);
    limpar(tab).append(tabela([L('Rodada', 'Run'), 'n', rotulos[0], '%'], historico.map((r, k) => [String(k + 1), String(r.n), String(r.sim), num(r.sim / r.n * 100)])));
  };
  const rodar = n => {
    let sim = 0;
    for (let k = 0; k < n; k++) if (Math.random() < p) sim++;
    historico.push({ n, sim });
    if (historico.length > 8) historico.shift();
    ctx.log(`${L('Simulação', 'Simulation')}: n=${n}, ${rotulos[0]}=${sim}`);
    som('bolhas');
    desenhar();
    estado.rodadas++;
    estado.maiorN = Math.max(estado.maiorN, n);
  };
  const estado = { rodadas: 0, maiorN: 0 };
  const botoes = h('div', { class: 'acoes esq' }, (v.tamanhos || [10, 100, 1000]).map(n => h('button', { class: 'btn alt mini', onclick: () => rodar(n) }, `${L('Simular', 'Simulate')} ${n}`)));
  desenhar();
  const el = h('figure', { class: 'figura fig-sim' }, v.descricao ? h('p', {}, T(v.descricao)) : null, botoes, saida, h('details', {}, h('summary', {}, t('verTabela')), tab));
  return { el, estado };
}

// ---------- atividades ----------
function atividade(a, ctx, el, vivos, proxima) {
  if (!a) return proxima('');
  const exigir = () => {
    const sim = vivos.find(v => v.estado);
    if (a.exigeSimular && sim && (sim.estado.rodadas < (a.exigeSimular.rodadas || 1) || sim.estado.maiorN < (a.exigeSimular.n || 0))) {
      ctx.retorno('info', L('Experimente primeiro', 'Experiment first'), T(a.exigeSimular.msg) || L('Rode a simulação algumas vezes antes de responder.', 'Run the simulation a few times before answering.'));
      return false;
    }
    return true;
  };
  if (a.pergunta && a.modo !== 'escolha') el.append(h('p', { class: 'pergunta-item' }, T(a.pergunta)));

  if (a.modo === 'escolha') {
    if (a.pergunta) el.append(h('p', { class: 'pergunta-item' }, T(a.pergunta)));
    const esc = escolha({ opcoes: a.opcoes, rotulo: T(a.pergunta) || tx(ctx.def.pergunta), aoResponder: (op) => {
      if (!exigir()) return false;
      ctx.log(T(op.texto));
      if (a.previsao) ctx.previsao(`${T(a.pergunta)} → ${T(op.texto)}`);
      if (op.ok || a.previsao) { proxima(T(op.fb)); return true; }
      ctx.erro(T(op.texto));
      ctx.retorno(op.parcial ? 'quase' : 'nao', op.parcial ? t('quase') : t('aindaNao'), T(op.fb));
      return false;
    } });
    el.append(esc.el);
    return;
  }

  if (a.modo === 'valores') {
    const form = h('div', { class: 'campos' });
    const entradas = a.campos.map((c, k) => {
      const id = `cv-${ctx.def.id}-${k}-${Math.random().toString(36).slice(2, 6)}`;
      let inp;
      if (c.opcoes) inp = h('select', { id }, h('option', { value: '' }, '—'), c.opcoes.map((o, j) => h('option', { value: String(j) }, T(o))));
      else inp = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', size: 8 });
      const linhaC = h('div', { class: 'campo' }, h('label', { for: id }, T(c.rotulo)), h('span', { class: 'campo-in' }, inp, c.unidade ? h('span', { class: 'un' }, T(c.unidade)) : null), h('span', { class: 'marca-campo', 'aria-hidden': 'true' }));
      form.append(linhaC);
      return { c, inp, linhaC };
    });
    const btn = h('button', { class: 'btn', onclick: () => {
      if (!exigir()) return;
      const erradas = [];
      entradas.forEach(({ c, inp, linhaC }) => {
        let ok;
        if (c.opcoes) ok = inp.value !== '' && Number(inp.value) === c.resposta;
        else {
          const v = Number(String(inp.value).replace(',', '.').trim());
          ok = inp.value.trim() !== '' && Number.isFinite(v) && Math.abs(v - c.resposta) <= (c.tolerancia ?? 0);
        }
        linhaC.classList.toggle('certo', ok);
        linhaC.classList.toggle('errado', !ok);
        linhaC.querySelector('.marca-campo').textContent = ok ? '✓' : '✗';
        if (!ok) erradas.push(c);
      });
      const resumo = entradas.map(({ c, inp }) => `${T(c.rotulo)}: ${c.opcoes ? (inp.value === '' ? '—' : T(c.opcoes[Number(inp.value)])) : inp.value || '—'}`).join(' · ');
      ctx.log(resumo);
      if (a.previsao) ctx.previsao(resumo);
      if (!erradas.length) { btn.disabled = true; entradas.forEach(e => { e.inp.disabled = true; }); proxima(T(a.fb)); return; }
      ctx.erro(resumo);
      const dicas = erradas.map(c => T(c.fb)).filter(Boolean);
      ctx.retorno('nao', t('aindaNao'), `${L(`${erradas.length} de ${entradas.length} ainda não ${erradas.length > 1 ? 'conferem' : 'confere'}.`, `${erradas.length} of ${entradas.length} don't match yet.`)} ${dicas.join(' ') || T(a.fbErro)}`);
    } }, t('verificar'));
    el.append(form, h('div', { class: 'acoes' }, btn));
    return;
  }

  if (a.modo === 'ordenar') {
    const porId = Object.fromEntries(a.itens.map(it => [it.id, it]));
    const ordem = a.embaralhado ? [...a.embaralhado] : [...a.itens.map(it => it.id)].reverse();
    const lista = h('ol', { class: 'ordenar', 'aria-label': T(a.pergunta) || L('Itens para ordenar', 'Items to order') });
    const render = foco => {
      limpar(lista);
      ordem.forEach((id, k) => {
        const sobe = h('button', { class: 'icbtn mini', 'aria-label': `${L('Subir', 'Move up')}: ${T(porId[id].texto)}`, disabled: k === 0, onclick: () => { [ordem[k - 1], ordem[k]] = [ordem[k], ordem[k - 1]]; som('clique'); render({ id, dir: 'sobe' }); } }, ic('cima'));
        const desce = h('button', { class: 'icbtn mini', 'aria-label': `${L('Descer', 'Move down')}: ${T(porId[id].texto)}`, disabled: k === ordem.length - 1, onclick: () => { [ordem[k + 1], ordem[k]] = [ordem[k], ordem[k + 1]]; som('clique'); render({ id, dir: 'desce' }); } }, ic('baixo'));
        lista.append(h('li', { class: 'item-ordem', 'data-id': id }, h('span', { class: 'n' }, String(k + 1)), h('span', { class: 'txt' }, T(porId[id].texto)), sobe, desce));
      });
      if (foco) {
        const li = lista.querySelector(`[data-id="${foco.id}"]`);
        const b = li?.querySelectorAll('button')[foco.dir === 'sobe' ? 0 : 1];
        (b && !b.disabled ? b : li?.querySelector('button:not([disabled])'))?.focus();
      }
    };
    render();
    const btn = h('button', { class: 'btn', onclick: () => {
      const certo = a.itens.map(it => it.id);
      const ok = (a.aceitas || [certo]).some(seq => seq.every((id, k) => ordem[k] === id));
      const resumo = ordem.map(id => T(porId[id].texto)).join(' → ');
      ctx.log(resumo);
      if (ok) { btn.disabled = true; lista.querySelectorAll('button').forEach(b => { b.disabled = true; }); proxima(T(a.fb)); return; }
      ctx.erro(resumo);
      const primeiro = ordem.findIndex((id, k) => id !== certo[k]);
      ctx.retorno('nao', t('aindaNao'), `${L(`A posição ${primeiro + 1} ainda não está certa.`, `Position ${primeiro + 1} is not right yet.`)} ${T(porId[ordem[primeiro]].fb) || T(a.fbErro)}`);
    } }, t('verificar'));
    el.append(lista, h('div', { class: 'acoes' }, btn));
    return;
  }

  if (a.modo === 'selecionar') {
    const marcados = new Set();
    const grupo = h('div', { class: 'opcoes selecionar', role: 'group', 'aria-label': T(a.pergunta) });
    const botoes = a.itens.map((it, k) => {
      const b = h('button', { class: 'opcao caixa', 'aria-pressed': 'false', onclick: () => {
        marcados.has(k) ? marcados.delete(k) : marcados.add(k);
        b.setAttribute('aria-pressed', String(marcados.has(k)));
        som('clique');
      } }, h('span', { class: 'marca', 'aria-hidden': 'true' }), h('span', {}, T(it.texto)));
      grupo.append(b);
      return b;
    });
    const btn = h('button', { class: 'btn', onclick: () => {
      const faltam = a.itens.map((it, k) => k).filter(k => a.itens[k].certo && !marcados.has(k));
      const sobram = [...marcados].filter(k => !a.itens[k].certo);
      const resumo = [...marcados].map(k => T(a.itens[k].texto)).join('; ') || '—';
      ctx.log(`${L('Marcados', 'Selected')}: ${resumo}`);
      if (!faltam.length && !sobram.length) { btn.disabled = true; botoes.forEach(b => { b.disabled = true; }); proxima(T(a.fb)); return; }
      ctx.erro(resumo);
      const partes = [];
      if (sobram.length) partes.push(T(a.itens[sobram[0]].fb) || L('Há item marcado que não deveria estar.', 'Something is selected that shouldn\'t be.'));
      if (faltam.length) partes.push(L(`Falta${faltam.length > 1 ? 'm' : ''} ${faltam.length} item(ns).`, `${faltam.length} item(s) missing.`) + (sobram.length ? '' : ' ' + (T(a.itens[faltam[0]].fb) || '')));
      ctx.retorno('nao', t('aindaNao'), partes.join(' '));
    } }, t('verificar'));
    el.append(grupo, h('div', { class: 'acoes' }, btn));
    return;
  }

  if (a.modo === 'controle') {
    const id = `ctl-${ctx.def.id}-${Math.random().toString(36).slice(2, 6)}`;
    const est = a.estados;
    let k = a.inicial ?? 0;
    const visitados = new Set([k]);
    const leitura = h('p', { class: 'leitura-viva', 'aria-live': 'polite' });
    const palcoV = h('div', { class: 'controle-visual' });
    const slider = h('input', { type: 'range', id, min: 0, max: est.length - 1, step: 1, value: k, 'aria-valuetext': T(est[k].valor) });
    const valor = h('output', { for: id, class: 'valor-controle' });
    const atualizar = () => {
      k = Number(slider.value);
      visitados.add(k);
      const e = est[k];
      valor.textContent = T(e.valor);
      slider.setAttribute('aria-valuetext', T(e.valor));
      leitura.textContent = T(e.leitura);
      limpar(palcoV);
      if (e.visual) palcoV.append(visual(e.visual, ctx).el);
    };
    slider.addEventListener('input', atualizar);
    slider.addEventListener('change', () => ctx.log(T(est[k].leitura)));
    atualizar();
    el.append(h('div', { class: 'controle' }, h('label', { for: id }, T(a.rotulo)), slider, valor, leitura), palcoV);
    const btn = h('button', { class: 'btn', onclick: () => {
      if (a.minVisitas && visitados.size < a.minVisitas) {
        ctx.retorno('info', L('Experimente primeiro', 'Experiment first'), L('Mova o controle por vários valores e compare antes de escolher.', 'Move the control across several values and compare before choosing.'));
        return;
      }
      const e = est[k];
      ctx.log(`${L('Escolhido', 'Chosen')}: ${T(a.rotulo)} = ${T(e.valor)}`);
      if (e.alvo) { btn.disabled = true; slider.disabled = true; proxima(T(e.fb) || T(a.fb)); return; }
      ctx.erro(`${T(a.rotulo)} = ${T(e.valor)}`);
      ctx.retorno('nao', t('aindaNao'), T(e.fb) || T(a.fbErro));
    } }, T(a.botao) || L('Usar este valor', 'Use this value'));
    el.append(h('div', { class: 'acoes' }, btn));
    return;
  }

  el.append(h('p', {}, `[${a.modo}]`));
}
