// Mundo 10 · Patterns: associação, causalidade e a verificação de uma IA generativa falível.
import { t, tx, L, num } from '../i18n.js';
import { h, figura, tabela, escolha, fala, limpar } from '../ui.js';
import { dispersao } from '../grafico.js';

export function etapa(ctx, def) {
  if (ctx.transf) return transferencia(ctx, def);
  if (def.fragmentos) return fragmentos(ctx, def);
  if (def.arquivo) return evidencias(ctx, def);
  return reescrever(ctx, def);
}

function graficoSerie(ctx) {
  const se = ctx.def.serie;
  const g = dispersao({ x: se.temperatura, y: se.oxigenio, rotuloX: tx(se.rotuloX), rotuloY: tx(se.rotuloY) });
  const tab = tabela([t('semana'), tx(se.rotuloX), tx(se.rotuloY)], se.semanas.map((w, i) => [String(w), num(se.temperatura[i]), num(se.oxigenio[i])]), `${t('simulado')} · N-03`);
  return figura({ grafico: g.svg, tabela: tab, legenda: `${t('simulado')} · ${L('Estação N-03, 12 semanas', 'Station N-03, 12 weeks')}` });
}

function fragmentos(ctx, def) {
  const escolhas = def.fragmentos.map(() => null);
  const linhas = def.fragmentos.map((f, i) => {
    const sim = h('button', { 'aria-pressed': 'false', onclick: () => marcar(i, true) }, L('Os dados mostram', 'Data shows it'));
    const nao = h('button', { 'aria-pressed': 'false', onclick: () => marcar(i, false) }, L('Sem evidência', 'No evidence'));
    const fb = h('p', { class: 'fb-frag' });
    const li = h('li', { class: 'fragmento' }, h('span', { class: 'frag-txt' }, `“${tx(f.texto)}”`),
      h('div', { class: 'seg', role: 'group', 'aria-label': tx(f.texto) }, sim, nao), fb);
    return { sim, nao, fb, li };
  });
  function marcar(i, v) {
    escolhas[i] = v;
    linhas[i].sim.setAttribute('aria-pressed', String(v === true));
    linhas[i].nao.setAttribute('aria-pressed', String(v === false));
    btn.disabled = escolhas.some(e => e === null);
    ctx.som('clique');
  }
  const btn = h('button', { class: 'btn', disabled: true, onclick: () => {
    let erros = 0;
    def.fragmentos.forEach((f, i) => {
      const certo = escolhas[i] === f.sustentado;
      linhas[i].li.className = 'fragmento ' + (certo ? 'ok' : 'falha');
      linhas[i].fb.textContent = certo ? tx(f.fb) : L('Confira de novo: onde, no gráfico ou na tabela, isso aparece?', 'Check again: where, in the chart or table, does this appear?');
      if (!certo) erros++;
    });
    ctx.log(L(`Fragmentos classificados: ${def.fragmentos.length - erros} de ${def.fragmentos.length} certos.`, `Fragments classified: ${def.fragmentos.length - erros} of ${def.fragmentos.length} right.`));
    if (erros) {
      ctx.erro(L('Classificou como sustentada uma afirmação sem evidência (ou o contrário)', 'Classified an unsupported claim as supported (or vice versa)'));
      return ctx.retorno('nao', t('aindaNao'), L(`${erros} parte(s) precisa(m) de outra olhada.`, `${erros} part(s) need another look.`));
    }
    btn.disabled = true;
    linhas.forEach(l => { l.sim.disabled = true; l.nao.disabled = true; });
    ctx.concluir(L('Duas partes têm evidência; três foram acrescentadas por Lumen.', 'Two parts have evidence; three were added by Lumen.'));
  } }, t('verificar'));
  ctx.palco.append(graficoSerie(ctx), h('ol', { class: 'fragmentos' }, linhas.map(l => l.li)), h('div', { class: 'acoes' }, btn));
}

function evidencias(ctx, def) {
  const se = ctx.def.serie;
  const abertos = new Set();
  const cartoes = def.arquivo.map(a => {
    const corpo = h('div', { class: 'arq-corpo', hidden: true }, h('p', {}, tx(a.texto)),
      a.serie ? tabela([t('semana'), L('Índice de algas', 'Algae index'), tx(se.rotuloY)], se.semanas.map((w, i) => [String(w), String(se.algas[i]), num(se.oxigenio[i])]), t('simulado')) : null);
    const id = `arq-${a.id}`;
    corpo.id = id;
    const b = h('button', { class: 'arq-btn', 'aria-expanded': 'false', 'aria-controls': id, onclick: () => {
      corpo.hidden = !corpo.hidden;
      b.setAttribute('aria-expanded', String(!corpo.hidden));
      if (!abertos.has(a.id)) { abertos.add(a.id); ctx.log(`${L('Arquivo consultado', 'Archive checked')}: ${tx(a.titulo)}`); }
    } }, tx(a.titulo));
    return h('li', { class: 'arquivo' }, b, corpo);
  });
  const esc = escolha({ opcoes: def.opcoes, rotulo: L('Outra explicação possível', 'Another possible explanation'), aoResponder: op => {
    ctx.log(tx(op.texto));
    ctx.previsao(`${L('Explicação alternativa', 'Alternative explanation')}: ${tx(op.texto)}`);
    if (op.ok) { ctx.concluir(tx(op.fb)); return true; }
    ctx.erro(tx(op.texto));
    ctx.retorno('nao', t('aindaNao'), tx(op.fb));
    return false;
  } });
  ctx.palco.append(
    h('div', { class: 'arquivo-ada' }, fala('ada', { pt: 'O que você quer consultar no arquivo?', en: 'What would you like to check in the archive?' }, ctx.personagens), h('ul', { class: 'arquivos' }, cartoes)),
    h('p', { class: 'pergunta-item' }, L('Que outra explicação poderia produzir o mesmo padrão?', 'What other explanation could produce the same pattern?')),
    esc.el);
}

function reescrever(ctx, def) {
  const sel = {};
  const previa = h('blockquote', { class: 'previa-frase', 'aria-live': 'polite' });
  function render() {
    const partes = def.partes.map(p => sel[p.id] != null ? tx(p.opcoes[sel[p.id]].texto) : '…');
    previa.textContent = `${partes[0]} ${partes[1]}${partes[2].startsWith(';') ? '' : ' '}${partes[2]}`;
    btn.disabled = def.partes.some(p => sel[p.id] == null);
  }
  const grupos = def.partes.map(p => {
    const bs = p.opcoes.map((o, i) => h('button', { class: 'opcao compacta', 'aria-pressed': 'false', onclick: () => {
      sel[p.id] = i;
      bs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      ctx.som('clique');
      render();
    } }, h('span', { class: 'marca', 'aria-hidden': 'true' }), h('span', {}, tx(o.texto).replace(/^; /, ''))));
    return h('fieldset', { class: 'parte' }, h('legend', {}, tx(p.rotulo)), h('div', { class: 'opcoes' }, bs));
  });
  ctx.pistas(def.pistas, () => {
    def.partes.forEach((p, k) => {
      sel[p.id] = p.opcoes.findIndex(o => o.ok);
      grupos[k].querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === sel[p.id])));
    });
    render();
  });
  const btn = h('button', { class: 'btn', disabled: true, onclick: () => {
    const erradas = def.partes.filter(p => !p.opcoes[sel[p.id]].ok);
    ctx.log(`${L('Conclusão', 'Conclusion')}: ${previa.textContent}`);
    if (erradas.length) {
      ctx.erro(previa.textContent);
      const dicas = { relacao: L('A relação ainda afirma mais (ou menos) do que o gráfico mostra.', 'The relationship still claims more (or less) than the chart shows.'), escopo: L('O alcance vai além de onde os dados foram coletados.', 'The scope goes beyond where the data was collected.'), incerteza: L('A frase não reconhece o que ainda não se sabe.', 'The sentence doesn\'t acknowledge what is still unknown.') };
      return ctx.retorno('nao', t('aindaNao'), erradas.map(p => dicas[p.id] || tx(p.rotulo)).join(' '));
    }
    ctx.previsao(`${L('Conclusão reescrita', 'Rewritten conclusion')}: ${previa.textContent}`);
    btn.disabled = true;
    ctx.concluir(L('Agora a conclusão diz o que foi observado, onde, e o que ainda falta testar.', 'Now the conclusion says what was observed, where, and what still needs testing.'));
  } }, t('verificar'));
  ctx.palco.append(
    h('div', { class: 'lumen-original' }, fala('lumen', ctx.def.abertura[0].texto, ctx.personagens)),
    h('div', { class: 'partes' }, grupos),
    h('p', { class: 'sub' }, L('Sua conclusão', 'Your conclusion')), previa,
    h('div', { class: 'acoes' }, btn));
  render();
}

function transferencia(ctx, def) {
  const se = def.serie;
  const g = dispersao({ x: se.x, y: se.y, rotuloX: tx(se.rotuloX), rotuloY: tx(se.rotuloY), nomes: se.nomes });
  const tab = tabela([L('Sonda', 'Probe'), tx(se.rotuloX), tx(se.rotuloY)], se.nomes.map((n, i) => [n, String(se.x[i]), String(se.y[i])]), t('simulado'));
  ctx.palco.append(figura({ grafico: g.svg, tabela: tab, legenda: `${t('simulado')} · ${L('10 sondas', '10 probes')}` }));
  let i = 0;
  const caixa = h('div');
  ctx.palco.append(caixa);
  function item() {
    const it = def.itens[i];
    const esc = escolha({ opcoes: it.opcoes, rotulo: tx(it.pergunta), aoResponder: op => {
      ctx.log(tx(op.texto));
      if (!op.ok) { ctx.erro(tx(op.texto)); ctx.retorno('nao', t('aindaNao'), tx(op.fb)); return false; }
      i++;
      if (i < def.itens.length) {
        ctx.retorno('ok', t('certo'), tx(op.fb));
        const prox = h('button', { class: 'btn', onclick: () => { limpar(caixa); limpar(ctx.area); item(); caixa.querySelector('.pergunta-item')?.focus(); } }, L('Próxima pergunta', 'Next question'));
        ctx.area.append(h('div', { class: 'acoes' }, prox));
        prox.focus();
      } else ctx.concluir(tx(op.fb));
      return true;
    } });
    caixa.append(h('p', { class: 'pergunta-item', tabindex: '-1' }, `${i + 1}/${def.itens.length} · ${tx(it.pergunta)}`), esc.el);
  }
  item();
}
