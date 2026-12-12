// Sepia.lab: gráficos em SVG desenhados à mão, sempre com rótulos explícitos.
// Cada função devolve {svg, atualizar?} e quem chama monta a tabela equivalente.
import { s } from './ui.js';
import { num } from './i18n.js';

function escala(d0, d1, r0, r1) {
  return v => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);
}
function marcas(min, max, n = 6) {
  const passo = niceStep((max - min) / n);
  const out = [];
  for (let v = Math.ceil(min / passo) * passo; v <= max + 1e-9; v += passo) out.push(Math.round(v * 1000) / 1000);
  return out;
}
function niceStep(x) {
  const p = 10 ** Math.floor(Math.log10(x || 1));
  const f = x / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

// Diagrama de pontos (strip plot) com marcadores de média e mediana
export function pontos1D({ dados, min, max, unidade = '', rotulo = '', marcadores = [] }) {
  const W = 640, H = 170, ml = 30, mr = 30;
  const x = escala(min, max, ml, W - mr);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'svg-grafico', role: 'img' });
  const gEixo = s('g', { class: 'eixo' });
  gEixo.append(s('line', { x1: ml, x2: W - mr, y1: 120, y2: 120 }));
  for (const m of marcas(min, max, 8)) {
    gEixo.append(s('line', { x1: x(m), x2: x(m), y1: 120, y2: 126 }));
    gEixo.append(s('text', { x: x(m), y: 142, 'text-anchor': 'middle' }, num(m)));
  }
  gEixo.append(s('text', { x: W / 2, y: 164, 'text-anchor': 'middle', class: 'rotulo-eixo' }, `${rotulo}${unidade ? ` (${unidade})` : ''}`));
  svg.append(gEixo);
  const gPts = s('g', { class: 'pontos' });
  const gMarc = s('g', { class: 'marcadores' });
  svg.append(gMarc, gPts);

  function desenhar(valores, marc) {
    while (gPts.firstChild) gPts.firstChild.remove();
    while (gMarc.firstChild) gMarc.firstChild.remove();
    const pilha = {};
    valores.forEach((v, i) => {
      const k = Math.round(x(v) / 14);
      pilha[k] = (pilha[k] || 0) + 1;
      const cy = 120 - 12 - (pilha[k] - 1) * 18;
      gPts.append(s('circle', { cx: x(v), cy, r: 8, class: i === marc.destaque ? 'ponto destaque' : 'ponto' }));
    });
    marc.lista.forEach((m, j) => {
      const xm = x(Math.max(min, Math.min(max, m.valor)));
      const y = j % 2 ? 26 : 12;
      gMarc.append(s('line', { x1: xm, x2: xm, y1: y + 8, y2: 120, class: `marcador ${m.classe}` }));
      gMarc.append(s('text', { x: xm, y: y + 4, 'text-anchor': xm > W - 120 ? 'end' : xm < 120 ? 'start' : 'middle', class: `marcador-txt ${m.classe}` }, `${m.rotulo}: ${num(m.valor)}`));
    });
    svg.setAttribute('aria-label', `${rotulo}: ${valores.map(v => num(v)).join(', ')}${marc.lista.length ? '. ' + marc.lista.map(m => `${m.rotulo} ${num(m.valor)}`).join(', ') : ''}`);
  }
  desenhar(dados, { lista: marcadores });
  return { svg, atualizar: (valores, lista, destaque) => desenhar(valores, { lista, destaque }) };
}

// Gráfico de dispersão
export function dispersao({ x: xs, y: ys, rotuloX, rotuloY, nomes, destaques = [] }) {
  const W = 560, H = 360, ml = 64, mr = 20, mt = 18, mb = 56;
  const pad = (a, b) => { const d = (b - a) * 0.08 || 1; return [a - d, b + d]; };
  const [x0, x1] = pad(Math.min(...xs), Math.max(...xs));
  const [y0, y1] = pad(Math.min(...ys), Math.max(...ys));
  const X = escala(x0, x1, ml, W - mr), Y = escala(y0, y1, H - mb, mt);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'svg-grafico', role: 'img', 'aria-label': `${rotuloY} × ${rotuloX}` });
  const g = s('g', { class: 'eixo' });
  g.append(s('line', { x1: ml, x2: W - mr, y1: H - mb, y2: H - mb }), s('line', { x1: ml, x2: ml, y1: mt, y2: H - mb }));
  for (const m of marcas(x0, x1, 6)) {
    g.append(s('line', { x1: X(m), x2: X(m), y1: H - mb, y2: H - mb + 6 }));
    g.append(s('text', { x: X(m), y: H - mb + 22, 'text-anchor': 'middle' }, num(m)));
  }
  for (const m of marcas(y0, y1, 5)) {
    g.append(s('line', { x1: ml - 6, x2: W - mr, y1: Y(m), y2: Y(m), class: 'grade-linha' }));
    g.append(s('text', { x: ml - 10, y: Y(m) + 5, 'text-anchor': 'end' }, num(m)));
  }
  g.append(s('text', { x: (ml + W - mr) / 2, y: H - 10, 'text-anchor': 'middle', class: 'rotulo-eixo' }, rotuloX));
  g.append(s('text', { x: 16, y: (mt + H - mb) / 2, 'text-anchor': 'middle', class: 'rotulo-eixo', transform: `rotate(-90 16 ${(mt + H - mb) / 2})` }, rotuloY));
  svg.append(g);
  const gp = s('g', { class: 'pontos' });
  xs.forEach((v, i) => {
    const c = s('circle', { cx: X(v), cy: Y(ys[i]), r: 7, class: destaques.includes(i) ? 'ponto destaque' : 'ponto' });
    if (nomes) c.append(s('title', {}, `${nomes[i]}: ${num(v)}, ${num(ys[i])}`));
    gp.append(c);
  });
  svg.append(gp);
  return { svg };
}

// Grade 10 × 10 de registros: forma = classe real, anel = alarme do detector
export function grade(registros) {
  const svg = s('svg', { viewBox: '0 0 400 400', class: 'svg-grade', role: 'img' });
  const celulas = registros.map((r, i) => {
    const cx = 20 + (i % 10) * 40, cy = 20 + Math.floor(i / 10) * 40;
    const g = s('g', { class: r.real ? 'cel anomalia' : 'cel normal' });
    g.append(s('rect', { x: cx - 17, y: cy - 17, width: 34, height: 34, rx: 7, class: 'anel' }));
    if (r.real) {
      g.append(s('path', { d: `M${cx} ${cy - 11} L${cx + 11} ${cy + 9} L${cx - 11} ${cy + 9} Z`, class: 'forma' }));
      g.append(s('text', { x: cx, y: cy + 6, 'text-anchor': 'middle', class: 'excl' }, '!'));
    } else {
      g.append(s('circle', { cx, cy, r: 7, class: 'forma' }));
    }
    svg.append(g);
    return g;
  });
  function atualizar(previsoes, rotulo) {
    celulas.forEach((g, i) => g.classList.toggle('alarme', !!previsoes[i]));
    svg.setAttribute('aria-label', rotulo);
  }
  return { svg, atualizar };
}

// Barras verticais com rótulo de valor em cada barra. series: [{nome, valores, classe}] (1 ou 2 séries lado a lado)
export function barras({ categorias, series, rotuloY = '', max }) {
  const W = 600, H = 300, ml = 56, mr = 16, mt = 26, mb = 58;
  const topo = max ?? Math.max(...series.flatMap(se => se.valores)) * 1.15;
  const Y = escala(0, topo || 1, H - mb, mt);
  const banda = (W - ml - mr) / categorias.length;
  const larg = Math.min(56, (banda * 0.7) / series.length);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'svg-grafico', role: 'img' });
  const g = s('g', { class: 'eixo' });
  g.append(s('line', { x1: ml, x2: W - mr, y1: H - mb, y2: H - mb }));
  for (const m of marcas(0, topo || 1, 5)) {
    g.append(s('line', { x1: ml - 6, x2: W - mr, y1: Y(m), y2: Y(m), class: 'grade-linha' }));
    g.append(s('text', { x: ml - 10, y: Y(m) + 5, 'text-anchor': 'end' }, num(m)));
  }
  g.append(s('text', { x: 16, y: (mt + H - mb) / 2, 'text-anchor': 'middle', class: 'rotulo-eixo', transform: `rotate(-90 16 ${(mt + H - mb) / 2})` }, rotuloY));
  svg.append(g);
  const desc = [];
  categorias.forEach((c, i) => {
    const cx = ml + banda * (i + 0.5);
    series.forEach((se, j) => {
      const v = se.valores[i];
      const x = cx - (larg * series.length) / 2 + j * larg;
      svg.append(s('rect', { x: x + 2, y: Y(v), width: larg - 4, height: Math.max(0, H - mb - Y(v)), rx: 4, class: `barra ${se.classe || `s${j}`}` }));
      svg.append(s('text', { x: x + larg / 2, y: Y(v) - 6, 'text-anchor': 'middle', class: 'valor-barra' }, num(v)));
      desc.push(`${c}${se.nome ? ` (${se.nome})` : ''}: ${num(v)}`);
    });
    svg.append(s('text', { x: cx, y: H - mb + 22, 'text-anchor': 'middle' }, c));
  });
  if (series.length > 1) {
    series.forEach((se, j) => {
      svg.append(s('rect', { x: ml + j * 150, y: H - 20, width: 14, height: 14, rx: 3, class: `barra ${se.classe || `s${j}`}` }));
      svg.append(s('text', { x: ml + j * 150 + 20, y: H - 8 }, se.nome));
    });
  }
  svg.setAttribute('aria-label', `${rotuloY}: ${desc.join('; ')}`);
  return { svg };
}

// Linha (série no tempo). series: [{nome, valores, classe}], rotulos: eixo x
export function linha({ rotulos, series, rotuloX = '', rotuloY = '' }) {
  const W = 600, H = 300, ml = 56, mr = 16, mt = 20, mb = 58;
  const todos = series.flatMap(se => se.valores);
  let y0 = Math.min(...todos), y1 = Math.max(...todos);
  const d = (y1 - y0) * 0.12 || 1; y0 -= d; y1 += d;
  const X = escala(0, rotulos.length - 1, ml + 10, W - mr - 10), Y = escala(y0, y1, H - mb, mt);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'svg-grafico', role: 'img' });
  const g = s('g', { class: 'eixo' });
  g.append(s('line', { x1: ml, x2: W - mr, y1: H - mb, y2: H - mb }));
  for (const m of marcas(y0, y1, 5)) {
    g.append(s('line', { x1: ml - 6, x2: W - mr, y1: Y(m), y2: Y(m), class: 'grade-linha' }));
    g.append(s('text', { x: ml - 10, y: Y(m) + 5, 'text-anchor': 'end' }, num(m)));
  }
  const passo = Math.ceil(rotulos.length / 10);
  rotulos.forEach((r, i) => { if (i % passo === 0) g.append(s('text', { x: X(i), y: H - mb + 22, 'text-anchor': 'middle' }, r)); });
  g.append(s('text', { x: (ml + W - mr) / 2, y: H - 22, 'text-anchor': 'middle', class: 'rotulo-eixo' }, rotuloX));
  g.append(s('text', { x: 16, y: (mt + H - mb) / 2, 'text-anchor': 'middle', class: 'rotulo-eixo', transform: `rotate(-90 16 ${(mt + H - mb) / 2})` }, rotuloY));
  svg.append(g);
  series.forEach((se, j) => {
    svg.append(s('polyline', { points: se.valores.map((v, i) => `${X(i)},${Y(v)}`).join(' '), class: `serie ${se.classe || `s${j}`}`, fill: 'none' }));
    se.valores.forEach((v, i) => svg.append(s('circle', { cx: X(i), cy: Y(v), r: 4, class: `ponto-serie ${se.classe || `s${j}`}` })));
  });
  if (series.length > 1) series.forEach((se, j) => {
    svg.append(s('rect', { x: ml + j * 170, y: H - 16, width: 14, height: 4, class: `barra ${se.classe || `s${j}`}` }));
    svg.append(s('text', { x: ml + j * 170 + 20, y: H - 10 }, se.nome));
  });
  svg.setAttribute('aria-label', `${rotuloY} × ${rotuloX}: ` + series.map(se => `${se.nome || ''} ${se.valores.map(v => num(v)).join(', ')}`).join('; '));
  return { svg };
}
