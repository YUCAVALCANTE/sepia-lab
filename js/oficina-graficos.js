// Sepia.lab: gráficos pequenos das oficinas livres. São decorativos (aria-hidden):
// a leitura em texto, ao lado, diz o mesmo para quem usa leitor de tela.
import { h, s } from './ui.js';
import { num } from './i18n.js';

// Barras horizontais em HTML. itens: [{ rotulo, valor, max, min = 0, texto, classe, alvo }]
export function barrasH(itens) {
  return h('div', { class: 'of-barras', 'aria-hidden': 'true' }, itens.map(it => {
    const min = it.min ?? 0, max = it.max ?? 100, faixa = max - min || 1;
    const pos = x => Math.max(0, Math.min(100, ((x - min) / faixa) * 100));
    const zero = pos(0), fim = pos(it.valor);
    const esq = Math.min(zero, fim), larg = Math.abs(fim - zero);
    return h('div', { class: 'of-barra' },
      h('span', { class: 'of-rot' }, it.rotulo),
      h('span', { class: 'of-trilho' },
        h('span', { class: `of-valor ${it.classe || ''}`, style: `left:${esq}%;width:${Math.max(larg, 0.6)}%` }),
        min < 0 ? h('span', { class: 'of-zero', style: `left:${zero}%` }) : null,
        it.alvo != null ? h('span', { class: 'of-alvo', style: `left:${pos(it.alvo)}%` }) : null),
      h('span', { class: 'of-num' }, it.texto ?? num(it.valor, Number.isInteger(it.valor) ? 0 : 1)));
  }));
}

// Pontos (dispersão ou uma linha só). lista: [{ x, y, g }] com g = grupo 0..3 (cor).
// opts: min, max (eixo x), uma (uma linha só), marcas [{ x, nome, classe }], reta { a, b }, horizontal (y), rotuloX, rotuloY, legenda [nomes dos grupos]
export function pontos(lista, opts = {}) {
  const W = 480, H = opts.uma ? 110 : 260, m = { e: opts.uma ? 16 : 48, d: 16, t: opts.uma ? 26 : 16, b: 40 };
  const xs = lista.map(p => p.x), ys = lista.map(p => p.y);
  const x0 = opts.min ?? Math.min(...xs), x1 = opts.max ?? Math.max(...xs);
  const pad = (a, b) => { const d = (b - a) * 0.08 || 1; return [a - d, b + d]; };
  const [ax0, ax1] = opts.min != null ? [x0, x1] : pad(x0, x1);
  const [ay0, ay1] = pad(Math.min(...ys, opts.horizontal ?? Infinity), Math.max(...ys, opts.horizontal ?? -Infinity));
  const X = x => m.e + ((x - ax0) / (ax1 - ax0 || 1)) * (W - m.e - m.d);
  const Y = y => (opts.uma ? H - m.b - 14 : m.t + (1 - (y - ay0) / (ay1 - ay0 || 1)) * (H - m.t - m.b));
  const svg = s('svg', { class: 'of-pontos', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false' });
  svg.append(s('line', { x1: m.e, y1: H - m.b, x2: W - m.d, y2: H - m.b, class: 'of-eixo' }));
  if (!opts.uma) svg.append(s('line', { x1: m.e, y1: m.t, x2: m.e, y2: H - m.b, class: 'of-eixo' }));
  if (opts.horizontal != null && !opts.uma) svg.append(s('line', { x1: m.e, x2: W - m.d, y1: Y(opts.horizontal), y2: Y(opts.horizontal), class: 'of-ref' }));
  if (opts.reta) {
    const { a, b } = opts.reta; const ya = a * ax0 + b, yb = a * ax1 + b;
    svg.append(s('line', { x1: X(ax0), y1: Y(ya), x2: X(ax1), y2: Y(yb), class: 'of-reta' }));
  }
  (opts.marcas || []).forEach((mc, i) => {
    svg.append(s('line', { x1: X(mc.x), x2: X(mc.x), y1: m.t - 8, y2: H - m.b, class: `of-marca ${mc.classe || ''}` }),
      s('text', { x: X(mc.x), y: m.t - 12 + i * 0, 'text-anchor': 'middle', class: `of-marca-txt ${mc.classe || ''}`, dy: i % 2 ? 12 : 0 }, mc.nome));
  });
  // na linha única, pontos iguais se empilham
  const pilha = {};
  lista.forEach(p => {
    const k = Math.round(X(p.x)); const n = (pilha[k] = (pilha[k] || 0) + 1) - 1;
    svg.append(s('circle', { cx: X(p.x), cy: opts.uma ? Y(0) - n * 11 : Y(p.y), r: 6, class: `of-pt g${p.g || 0}` }));
  });
  [ax0, (ax0 + ax1) / 2, ax1].forEach(v => svg.append(s('text', { x: X(v), y: H - m.b + 16, 'text-anchor': 'middle', class: 'of-txt' }, num(v, Math.abs(ax1 - ax0) < 10 ? 1 : 0))));
  if (opts.rotuloX) svg.append(s('text', { x: (W + m.e) / 2, y: H - 6, 'text-anchor': 'middle', class: 'of-rotulo' }, opts.rotuloX));
  if (opts.rotuloY && !opts.uma) svg.append(s('text', { x: 12, y: (H - m.b + m.t) / 2, transform: `rotate(-90 12 ${(H - m.b + m.t) / 2})`, 'text-anchor': 'middle', class: 'of-rotulo' }, opts.rotuloY));
  const fig = h('div', { class: 'of-fig', 'aria-hidden': 'true' }, svg);
  if (opts.legenda) fig.append(h('p', { class: 'of-legenda' }, opts.legenda.map((n, i) => h('span', {}, h('i', { class: `g${i}` }), n))));
  return fig;
}

// Série em colunas (um valor por passo), com uma linha de meta.
export function serie(valores, { meta, rotulo, abaixo = false } = {}) {
  const W = 480, H = 170, m = { e: 36, d: 10, t: 12, b: 30 };
  const max = Math.max(...valores, meta ?? 0, 1), min = Math.min(0, ...valores);
  const Y = v => m.t + (1 - (v - min) / (max - min || 1)) * (H - m.t - m.b);
  const larg = (W - m.e - m.d) / Math.max(valores.length, 1);
  const svg = s('svg', { class: 'of-serie', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false' });
  svg.append(s('line', { x1: m.e, y1: Y(0), x2: W - m.d, y2: Y(0), class: 'of-eixo' }));
  valores.forEach((v, i) => {
    const y = Y(Math.max(v, 0)), y0 = Y(Math.min(v, 0));
    const fora = meta != null && (abaixo ? v < meta : v >= meta);
    svg.append(s('rect', { x: m.e + i * larg + larg * 0.15, y, width: larg * 0.7, height: Math.max(1, y0 - y), rx: 2, class: `of-col${fora ? ' fora' : ''}` }));
  });
  if (meta != null) svg.append(s('line', { x1: m.e, x2: W - m.d, y1: Y(meta), y2: Y(meta), class: 'of-ref' }), s('text', { x: m.e - 4, y: Y(meta) + 4, 'text-anchor': 'end', class: 'of-txt' }, String(meta)));
  if (rotulo) svg.append(s('text', { x: (W + m.e) / 2, y: H - 8, 'text-anchor': 'middle', class: 'of-rotulo' }, rotulo));
  return h('div', { class: 'of-fig', 'aria-hidden': 'true' }, svg);
}
