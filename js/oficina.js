// Sepia.lab: tela da oficina livre de cada mundo (#/oficina/<n>). Não há certo nem errado:
// a pessoa mexe nos controles e vê o resultado na hora. As ideias para testar acendem sozinhas
// quando o experimento acontece, e a anotação fica guardada com o progresso.
import { t, tx } from './i18n.js';
import { h, ic, fala, limpar, anunciar, som, tabela, reagirSepia } from './ui.js';
import * as E from './estado.js';
import { escotilhaSepia, instrumentosBancada } from './observatorio.js';
import { OFICINAS } from './oficinas.js';

const T = v => (v && typeof v === 'object' ? tx(v) : v ?? '');

export const oficinaDoMundo = n => OFICINAS.find(o => o.mundo === Number(n));

export function estadoOficina(n) {
  const st = E.estado();
  st.oficinas = st.oficinas || {};
  return st.oficinas[n] || { ideias: [], nota: '' };
}

function guardar(n, mudar) {
  const st = E.estado();
  st.oficinas = st.oficinas || {};
  const o = { ideias: [], nota: '', ...(st.oficinas[n] || {}) };
  mudar(o);
  o.em = Date.now();
  st.oficinas[n] = o;
  E.salvar();
}

export function telaOficina(main, C, n) {
  const def = oficinaDoMundo(n);
  const w = C.mundos.find(x => x.n === Number(n));
  if (!def || !w) { location.hash = '#/mapa'; return; }
  const missao = C.missoes[w.missoes[0]];
  const v = {}; const mem = {};
  def.controles.forEach(c => { if (c.tipo !== 'botao') v[c.id] = c.valor; });
  let interagiu = false;

  // ---------- controles ----------
  const sincronizar = {};
  const controles = h('div', { class: 'of-controles' }, def.controles.map(c => {
    const id = `of-${c.id}`;
    if (c.tipo === 'faixa') {
      const saida = h('output', { for: id, class: 'of-saida' });
      const unidade = T(c.unidade);
      const inp = h('input', { type: 'range', id, min: c.min, max: c.max, step: c.passo, value: c.valor });
      const mostra = () => { saida.textContent = `${inp.value}${unidade ? ` ${unidade}` : ''}`; inp.setAttribute('aria-valuetext', saida.textContent); };
      inp.addEventListener('input', () => { v[c.id] = Number(inp.value); mostra(); mudou(); });
      sincronizar[c.id] = x => { inp.value = x; v[c.id] = Number(x); mostra(); };
      mostra();
      return h('div', { class: 'of-controle' }, h('label', { for: id }, T(c.rotulo)), inp, saida);
    }
    if (c.tipo === 'opcoes') {
      const botoes = c.opcoes.map(o => h('button', { type: 'button', 'aria-pressed': String(o.v === c.valor), onclick: () => {
        v[c.id] = o.v; botoes.forEach((b, k) => b.setAttribute('aria-pressed', String(c.opcoes[k].v === o.v))); mudou();
      } }, T(o.rotulo)));
      return h('div', { class: 'of-controle' }, h('span', { class: 'of-rotulo-grupo', id: `${id}-r` }, T(c.rotulo)), h('div', { class: 'seg', role: 'group', 'aria-labelledby': `${id}-r` }, botoes));
    }
    if (c.tipo === 'alternar') {
      const inp = h('input', { type: 'checkbox', id, checked: c.valor ? '' : null });
      inp.addEventListener('change', () => { v[c.id] = inp.checked; mudou(); });
      return h('div', { class: 'of-controle of-caixa' }, inp, h('label', { for: id }, T(c.rotulo)));
    }
    if (c.tipo === 'botao') {
      return h('div', { class: 'of-controle of-acao' }, h('button', { type: 'button', class: 'btn', onclick: () => {
        def.acao?.(v, mem);
        if (mem.definir) { Object.entries(mem.definir).forEach(([k, x]) => sincronizar[k]?.(x)); mem.definir = null; }
        som('bolhas'); mudou();
      } }, ic('play'), T(c.rotulo)));
    }
    return null;
  }));

  // ---------- resultado ----------
  const leitura = h('p', { class: 'of-leitura', 'aria-live': 'polite' });
  const visuais = h('div', { class: 'of-visuais' });
  const caixaTabela = h('div', { class: 'of-tabela' });

  // ---------- ideias para testar ----------
  const feitas = new Set(estadoOficina(n).ideias || []);
  const itens = def.ideias.map((idea, i) => h('li', { class: feitas.has(i) ? 'feita' : '' },
    h('span', { class: 'of-ideia-marca', 'aria-hidden': 'true' }, feitas.has(i) ? ic('ok') : String(i + 1)),
    h('span', {}, T(idea.texto), h('span', { class: 'sr' }, feitas.has(i) ? ` (${t('ofTestada')})` : ''))));
  const contagem = h('p', { class: 'small of-contagem' });
  const pintarContagem = () => { contagem.textContent = t('ofIdeiasFeitas', { a: feitas.size, b: def.ideias.length }); };
  pintarContagem();

  let ultimaLeitura = '';
  function mudou() {
    interagiu = true;
    desenhar();
  }
  function desenhar() {
    const r = def.calcular(v, mem);
    if (r.leitura !== ultimaLeitura) { leitura.textContent = r.leitura; ultimaLeitura = r.leitura; }
    limpar(visuais).append(...(r.visual || []).filter(Boolean));
    limpar(caixaTabela);
    if (r.tabela) caixaTabela.append(h('div', { class: 'tabela-dados', tabindex: '0', role: 'region', 'aria-label': t('ofNumeros') }, tabela(r.tabela.colunas, r.tabela.linhas, t('simulado'))));
    if (!interagiu) return;
    def.ideias.forEach((idea, i) => {
      if (feitas.has(i)) return;
      let ok = false; try { ok = !!idea.feita(v, r, mem); } catch { ok = false; }
      if (!ok) return;
      feitas.add(i);
      guardar(n, o => { o.ideias = [...new Set([...(o.ideias || []), i])].sort(); });
      const li = itens[i];
      li.classList.add('feita');
      li.querySelector('.of-ideia-marca').replaceChildren(ic('ok'));
      li.querySelector('.sr').textContent = ` (${t('ofTestada')})`;
      pintarContagem();
      reagirSepia('ok'); som('ok');
      anunciar(`${t('ofIdeiaAnuncio')} ${T(idea.texto)}`);
    });
  }

  // ---------- anotação ----------
  const nota = h('textarea', { id: 'of-nota', rows: 4 }, estadoOficina(n).nota || '');
  let espera;
  nota.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(() => guardar(n, o => { o.nota = nota.value.slice(0, 2000); }), 400); });

  // ---------- montagem ----------
  const kicker = `${t('mundo')} ${String(w.n).padStart(2, '0')} · ${w.nome} · ${t('ofLivre')}`;
  const topo = h('header', { class: 'missao-topo' },
    h('a', { class: 'btn fantasma mini', href: '#/mapa' }, ic('voltar'), t('voltarMapa')),
    h('div', { class: 'missao-titulo' }, h('p', { class: 'kicker' }, kicker), h('h1', { tabindex: '-1' }, T(def.titulo))));
  const painel = h('div', { class: 'bancada-painel', 'aria-hidden': 'true' },
    h('span', { class: 'lampadas' }, h('i'), h('i'), h('i')),
    h('span', { class: 'bancada-rotulo' }, `${t('ofLivre')} · ${T(def.mecanica)}`),
    h('span', { class: 'lcd' }, t('ofLcd')),
    escotilhaSepia('bancada-sepia'));
  const bancada = h('section', { class: 'bancada oficina', 'aria-labelledby': 'of-instrumento' },
    h('p', { class: 'instrucao' }, T(def.intro)),
    fala('sepia', def.sepia, C.personagens),
    h('h2', { id: 'of-instrumento', class: 'sub' }, T(def.mecanica)),
    controles,
    h('div', { class: 'of-resultado' }, h('h2', { class: 'sub' }, t('ofResultado')), leitura, visuais, caixaTabela),
    h('p', { class: 'small of-simulado' }, ic('info'), ' ', t('ofSimulados')));
  const lateral = h('aside', { class: 'lateral', 'aria-label': t('ofIdeias') },
    h('section', { class: 'cartao-lateral of-ideias' }, h('h2', {}, ic('luz'), t('ofIdeias')), h('p', { class: 'small' }, t('ofIdeiasTx')), h('ol', { class: 'of-lista-ideias' }, itens), contagem),
    h('section', { class: 'cartao-lateral' }, h('h2', {}, h('label', { for: 'of-nota' }, t('ofNota'))), h('p', { class: 'small' }, t('ofNotaTx')), nota),
    h('section', { class: 'cartao-lateral' }, h('h2', {}, t('ofDepois')),
      missao ? h('a', { class: 'btn mini', href: `#/missao/${missao.id}` }, t('ofIrMissao', { m: tx(missao.titulo) }), ic('seta')) : null));
  limpar(main).append(h('div', { class: 'missao oficina-tela' }, topo,
    h('div', { class: 'missao-corpo' }, h('div', { class: 'estacao' }, painel, bancada, h('div', { class: 'bancada-borda', 'aria-hidden': 'true' }, instrumentosBancada())), lateral)));
  guardar(n, o => { o.visitas = (o.visitas || 0) + 1; });
  desenhar();
}

// Resumo para o mapa: "Oficina livre · 2 de 3 ideias"
export function resumoOficina(n) {
  const def = oficinaDoMundo(n);
  if (!def) return null;
  const o = estadoOficina(n);
  return { feitas: (o.ideias || []).length, total: def.ideias.length, visitada: !!o.visitas };
}
