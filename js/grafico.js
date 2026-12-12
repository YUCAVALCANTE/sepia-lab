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
