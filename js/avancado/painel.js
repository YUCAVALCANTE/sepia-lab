// Sepia.lab · nível avançado: o que sai da impressora ao lado do editor. Tabelas de dados, saída do programa,
// gráficos do resultado e o passo a passo que mostra as variáveis linha a linha.
import { h, s, ic } from '../ui.js';
import { L, getLang, num } from '../i18n.js';
import { escreve } from './lingua.js';

const D = a => (Array.isArray(a) && typeof a[0] === 'string' ? L(a[0], a[1] ?? a[0]) : a);

// `código` e **negrito** nos textos; `pt` troca o código para o idioma da tela.
export function marcado(texto, traduz = x => x) {
  return String(texto).split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean).map(p => (
    p[0] === '`' && p.length > 1 ? trecho(traduz(p.slice(1, -1))) : p.startsWith('**') ? h('strong', {}, ...marcado(p.slice(2, -2), traduz)) : p));
}

// um trecho curto de código não quebra no meio da linha
const trecho = c => h('code', c.length <= 24 ? { class: 'curto' } : {}, c);
const ehMapa = v => v && typeof v === 'object' && !Array.isArray(v);
const curto = v => { const x = escreve(v, getLang(), 4); return typeof v === 'string' ? v : x; };

// Uma tabela que se vira com qualquer dado das missões: lista de números, lista de listas, lista de fichas, mapa.
export function tabelaDados(v, legenda) {
  const cap = legenda ? h('caption', {}, legenda) : null;
  const corpo = (cab, linhas) => h('table', {}, cap, h('thead', {}, h('tr', {}, cab.map(c => h('th', { scope: 'col' }, c)))), h('tbody', {}, linhas.map(l => h('tr', {}, l.map((c, i) => h(i ? 'td' : 'th', i ? {} : { scope: 'row' }, c))))));
  const pos = L('posição', 'position'), val = L('valor', 'value');
  if (Array.isArray(v) && v.length && v.every(ehMapa)) {
    const ks = [...new Set(v.flatMap(x => Object.keys(x)))];
    return corpo([pos, ...ks], v.map((x, i) => [String(i + 1), ...ks.map(k => (k in x ? curto(x[k]) : '—'))]));
  }
  if (Array.isArray(v) && v.length && v.every(x => Array.isArray(x) && x.length === v[0].length)) return corpo([pos, ...v[0].map((_, i) => `[${i + 1}]`)], v.map((x, i) => [String(i + 1), ...x.map(curto)]));
  if (Array.isArray(v) && v.length > 5 && v.every(x => typeof x === 'number')) { // fita: posição em cima, valor embaixo
    return h('div', { class: 'fita', role: 'list', 'aria-label': legenda || val }, v.map((x, i) => h('span', { role: 'listitem' }, h('small', { 'aria-label': `${pos} ${i + 1}:` }, String(i + 1)), curto(x))));
  }
  if (Array.isArray(v)) return corpo([pos, val], v.map((x, i) => [String(i + 1), curto(x)]));
  if (ehMapa(v)) return corpo([L('chave', 'key'), val], Object.entries(v).map(([k, x]) => [k, curto(x)]));
  return h('p', {}, curto(v));
}

export function dadosDaVista(vista, dados, aberto = true) {
  const caixas = (vista || []).filter(v => v.nomeTela in dados).map(v => {
    const valor = dados[v.nomeTela], fita = Array.isArray(valor) && valor.length > 5 && valor.every(x => typeof x === 'number');
    return h('details', { class: 'amostra-dados', open: aberto && !(fita && valor.length > 60) ? '' : null },
      h('summary', {}, h('code', {}, v.nomeTela), h('span', {}, D(v.legenda))),
      v.tipo === 'linha' ? grafico({ tipo: 'linhas', series: [{ nome: D(v.legenda), ys: valor }] }) : null,
      h('div', { class: 'rola', tabindex: '0', role: 'region', 'aria-label': D(v.legenda) }, tabelaDados(valor, fita ? D(v.legenda) : null)));
  });
  return caixas.length ? h('div', { class: 'amostras' }, caixas) : null;
}

export function saidaImpressa(saida) {
  if (!saida?.length) return null;
  return h('ol', { class: 'fita-saida' }, saida.map(l => h('li', {}, l === null ? L('(parei de imprimir em 200 linhas)', '(I stopped printing at 200 lines)') : l.map(curto).join('  '))));
}

// ---------- gráficos ----------
// Sempre com a tabela dos mesmos números ao lado (abre no botão): o desenho nunca é o único jeito de ler.
const W = 560, H = 260, M = { e: 52, d: 14, t: 16, b: 34 };
function faixa(vs, zero) { let a = Math.min(...vs), b = Math.max(...vs); if (zero) { a = Math.min(a, 0); b = Math.max(b, 0); } if (a === b) { a -= 1; b += 1; } return [a, b]; }
const marcas = (a, b, n = 4) => { const p = 10 ** Math.floor(Math.log10((b - a) / n)), f = (b - a) / n / p, st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p, o = []; for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + st * 1e-6; v += st) o.push(Number(v.toFixed(8))); return o; };
export function grafico(d) {
  if (!d) return null;
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'gr', 'aria-hidden': 'true', focusable: 'false' });
  const Yde = (a, b) => v => M.t + (1 - (v - a) / (b - a)) * (H - M.t - M.b);
  const eixoY = (a, b, Y) => marcas(a, b).forEach(v => svg.append(s('line', { x1: M.e, x2: W - M.d, y1: Y(v), y2: Y(v), class: 'gr-grade' }), s('text', { x: M.e - 8, y: Y(v) + 4, 'text-anchor': 'end' }, num(v, 3))));
  let cab, linhas, legenda = [];
  if (d.tipo === 'barras') {
    const it = d.itens.filter(x => Number.isFinite(x[1])).map(([n, v]) => [String(D(n)), v]); if (!it.length) return null;
    const [a, b] = d.base != null ? [d.base, d.topo] : faixa(it.map(x => x[1]), true), Y = Yde(a, b), lg = (W - M.e - M.d) / it.length; eixoY(a, b, Y);
    it.forEach(([n, v], i) => {
      const y0 = Y(Math.max(a, 0)), y = Y(v), x = M.e + i * lg + lg * 0.14;
      svg.append(s('rect', { x, y: Math.min(y, y0), width: lg * 0.72, height: Math.max(1.5, Math.abs(y0 - y)), rx: 3, class: `gr-barra${d.destaque === n ? ' g1' : ''}` }));
      if (it.length <= 16) svg.append(s('text', { x: x + lg * 0.36, y: H - M.b + 18, 'text-anchor': 'middle' }, n));
      if (it.length <= 10) svg.append(s('text', { x: x + lg * 0.36, y: v < 0 ? y + 14 : y - 5, 'text-anchor': 'middle', class: 'gr-valor' }, num(v, 2)));
    });
    cab = ['', D(d.rotulo) || L('valor', 'value')]; linhas = it.map(([n, v]) => [n, num(v, 3)]);
  } else if (d.tipo === 'linhas') {
    const se = d.series.map(x => ({ nome: D(x.nome), ys: x.ys.filter(Number.isFinite), x0: x.x0 || 0 })).filter(x => x.ys.length); if (!se.length) return null;
    const n = Math.max(...se.map(x => x.x0 + x.ys.length)), [a, b] = faixa(se.flatMap(x => x.ys), d.zero), Y = Yde(a, b), X = i => M.e + (n > 1 ? i / (n - 1) : 0.5) * (W - M.e - M.d); eixoY(a, b, Y);
    if (d.zero) svg.append(s('line', { x1: M.e, x2: W - M.d, y1: Y(0), y2: Y(0), class: 'gr-zero' }));
    marcas(1, n, 6).filter(Number.isInteger).forEach(v => svg.append(s('text', { x: X(v - 1), y: H - M.b + 18, 'text-anchor': 'middle' }, String(v))));
    se.forEach((x, k) => { svg.append(s('path', { d: x.ys.map((y, i) => `${i ? 'L' : 'M'}${X(x.x0 + i).toFixed(1)} ${Y(y).toFixed(1)}`).join(''), class: `gr-linha g${k}` })); if (x.ys.length < 40) x.ys.forEach((y, i) => svg.append(s('circle', { cx: X(x.x0 + i), cy: Y(y), r: 2.6, class: `gr-pt g${k}` }))); });
    legenda = se.length > 1 ? se.map(x => x.nome) : [];
    cab = [L('posição', 'position'), ...se.map(x => x.nome)]; linhas = Array.from({ length: n }, (_, i) => [String(i + 1), ...se.map(x => (x.ys[i - x.x0] == null ? '—' : num(x.ys[i - x.x0], 3)))]);
  } else {
    const se = d.series.map(x => ({ ...x, nome: D(x.nome) })), ts = [...se.flatMap(x => x.pontos), ...(d.reta || [])]; if (!ts.length) return null;
    const folga = ([a, b]) => [a - (b - a) * 0.07, b + (b - a) * 0.07], [xa, xb] = folga(faixa(ts.map(p => p[0]))), [a, b] = folga(faixa(ts.map(p => p[1]))), Y = Yde(a, b), X = v => M.e + (v - xa) / (xb - xa) * (W - M.e - M.d); eixoY(a, b, Y);
    marcas(xa, xb, 6).forEach(v => svg.append(s('text', { x: X(v), y: H - M.b + 18, 'text-anchor': 'middle' }, num(v, 2))));
    if (d.reta) svg.append(s('line', { x1: X(d.reta[0][0]), y1: Y(d.reta[0][1]), x2: X(d.reta[1][0]), y2: Y(d.reta[1][1]), class: 'gr-reta' }));
    se.forEach((x, k) => x.pontos.forEach(p => svg.append(x.marca === 'x' ? s('path', { d: `M${X(p[0]) - 6} ${Y(p[1]) - 6}l12 12m0 -12l-12 12`, class: 'gr-x' }) : s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5.5, class: `gr-ponto g${k}` }))));
    legenda = se.length > 1 ? se.map(x => [x.nome, x.marca]) : [];
    cab = [L('grupo', 'group'), 'x', 'y']; linhas = se.flatMap(x => x.pontos.map(p => [x.nome, num(p[0], 2), num(p[1], 2)]));
  }
  const tab = h('div', { class: 'rola', hidden: true, tabindex: '0', role: 'region', 'aria-label': L('Tabela do gráfico', 'Chart table') }, h('table', {}, h('thead', {}, h('tr', {}, cab.map(c => h('th', { scope: 'col' }, c)))), h('tbody', {}, linhas.map(l => h('tr', {}, l.map((c, i) => h(i ? 'td' : 'th', i ? {} : { scope: 'row' }, c)))))));
  const btn = h('button', { type: 'button', class: 'link mini', 'aria-expanded': 'false', onclick: () => { tab.hidden = !tab.hidden; btn.setAttribute('aria-expanded', String(!tab.hidden)); btn.textContent = tab.hidden ? L('Ver como tabela', 'Show as table') : L('Esconder a tabela', 'Hide the table'); } }, L('Ver como tabela', 'Show as table'));
  return h('figure', { class: 'gr-fig' }, svg,
    legenda.length ? h('p', { class: 'gr-legenda' }, legenda.map((n, k) => { const [nm, mk] = Array.isArray(n) ? n : [n]; return h('span', {}, h('i', { class: mk === 'x' ? 'mx' : `g${k}` }), nm); })) : null,
    h('figcaption', {}, h('span', {}, D(d.rotulo) || ''), btn), tab);
}

// ---------- passo a passo ----------
// quadros: [{linha, vars, saida}]. Uma régua anda no tempo do programa; a linha da vez acende no editor.
export function passoAPasso({ quadros, saida, cheio, aoIr }) {
  if (!quadros.length) return null;
  const vars = h('div', { class: 'rola vars' }), fala = h('p', { class: 'pp-fala', role: 'status' }), feita = h('div', {});
  const max = quadros.length - 1;
  const regua = h('input', { type: 'range', min: 0, max, value: 0, step: 1, 'aria-label': L('Momento da execução', 'Moment of the run') });
  const ir = k => {
    k = Math.max(0, Math.min(max, k)); regua.value = k;
    const q = quadros[k], ant = quadros[k - 1]?.vars || {};
    regua.setAttribute('aria-valuetext', L(`passo ${k + 1}, linha ${q.linha}`, `step ${k + 1}, line ${q.linha}`));
    fala.textContent = L(`Passo ${k + 1} de ${quadros.length}: vai rodar a linha ${q.linha}.`, `Step ${k + 1} of ${quadros.length}: about to run line ${q.linha}.`);
    // as listas grandes ficam no fim da tabela, para o que muda a cada passo aparecer primeiro
    const tam = ([, v]) => (JSON.stringify(v)?.length > 90 ? 1 : 0), ns = Object.entries(q.vars).sort((a, b) => tam(a) - tam(b));
    vars.replaceChildren(ns.length ? h('table', {}, h('caption', { class: 'sr' }, L('Variáveis neste momento', 'Variables at this moment')), h('tbody', {}, ns.map(([n, v]) => h('tr', { class: JSON.stringify(v) !== JSON.stringify(ant[n]) ? 'mudou' : '' }, h('th', { scope: 'row' }, n), h('td', {}, curto(v)))))) : h('p', { class: 'small' }, L('Nenhuma variável ainda.', 'No variables yet.')));
    feita.replaceChildren(...[saidaImpressa(saida.slice(0, q.saida))].filter(Boolean));
    aoIr?.(q.linha);
  };
  regua.addEventListener('input', () => ir(Number(regua.value)));
  const bt = (d, nome, icone) => h('button', { type: 'button', class: 'btn alt mini', onclick: () => ir(Number(regua.value) + d) }, ic(icone), nome);
  ir(0);
  return h('div', { class: 'pp' }, h('div', { class: 'pp-regua' }, bt(-1, L('Voltar', 'Back'), 'voltar'), regua, bt(1, L('Avançar', 'Next'), 'seta')), fala, vars, feita,
    cheio ? h('p', { class: 'small' }, L(`Mostrei os primeiros ${quadros.length} passos.`, `I showed the first ${quadros.length} steps.`)) : null);
}
