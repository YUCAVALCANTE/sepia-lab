// Sepia.lab: peças visuais do Observatório Nereida, que fazem cada tela parecer um lugar e não um formulário.
// Tubos entre os módulos do mapa, mostradores de instrumentos, vitrines de amostras (selos)
// e a escotilha da Sepia, que reage aos acertos e erros. Tudo é decorativo (aria-hidden):
// a informação continua no texto ao lado de cada peça.
import { h, s, srcSepia } from './ui.js';

// ---------- tubos entre os módulos ----------
// Desenha um SVG atrás da lista de módulos ligando cada escotilha à seguinte.
// Na mesma linha: tubo reto na altura das escotilhas. Mudando de linha: desce pelo vão entre as linhas.
// O trecho que sai de um módulo concluído leva bolhas âmbar (a energia já voltou até ali).
export function tubos(lista) {
  const svg = s('svg', { class: 'tubos', 'aria-hidden': 'true', focusable: 'false' });
  lista.prepend(svg);
  const desenhar = () => {
    const base = lista.getBoundingClientRect();
    if (!base.width) return;
    const itens = [...lista.querySelectorAll(':scope > .modulo')];
    const pts = itens.map(li => {
      const r = li.getBoundingClientRect();
      const porta = li.querySelector('.mod-porta')?.getBoundingClientRect() || r;
      return { x: porta.left + porta.width / 2 - base.left, y: porta.top + porta.height / 2 - base.top,
        top: r.top - base.top, bottom: r.bottom - base.top, left: r.left - base.left, right: r.right - base.left,
        feito: li.classList.contains('concluido') };
    });
    svg.setAttribute('viewBox', `0 0 ${base.width} ${base.height}`);
    svg.setAttribute('width', base.width); svg.setAttribute('height', base.height);
    svg.replaceChildren();
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      let d;
      if (Math.abs(a.y - b.y) < 4) d = `M${a.x} ${a.y} H${b.x}`;
      else {
        const meio = (a.bottom + b.top) / 2, raio = 14;
        const dir = b.x < a.x ? -1 : 1;
        const curva = Math.min(raio, Math.abs(b.x - a.x) / 2);
        d = `M${a.x} ${a.bottom - 6} V${meio - curva} Q${a.x} ${meio} ${a.x + dir * curva} ${meio} H${b.x - dir * curva} Q${b.x} ${meio} ${b.x} ${meio + curva} V${b.top + 6}`;
      }
      svg.append(
        s('path', { d, class: 'tubo-casca' }),
        s('path', { d, class: 'tubo-vidro' }),
        s('path', { d, class: 'tubo-brilho' }),
        a.feito ? s('path', { d, class: 'tubo-fluxo' }) : null);
    }
  };
  const ro = new ResizeObserver(() => requestAnimationFrame(desenhar));
  ro.observe(lista);
  requestAnimationFrame(desenhar);
  document.fonts?.ready.then(desenhar);
  return svg;
}

// ---------- mostradores ----------
// Um medidor redondo de 240°, com marcas, arco preenchido e ponteiro. O valor vai no texto (figcaption).
export function mostrador({ valor, max, rotulo, leitura, cor = 'ambar' }) {
  const fr = max > 0 ? Math.max(0, Math.min(1, valor / max)) : 0;
  const R = 44, cx = 60, cy = 60, ini = 150, tot = 240;
  const pol = (ang, r) => { const a = (ang * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const arco = (a0, a1, r) => {
    const [x0, y0] = pol(a0, r), [x1, y1] = pol(a1, r);
    return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  };
  const svg = s('svg', { class: 'mostrador-svg', viewBox: '0 0 120 120', 'aria-hidden': 'true', focusable: 'false' },
    s('circle', { cx, cy, r: 57, class: 'm-aro' }),
    s('circle', { cx, cy, r: 51, class: 'm-face' }),
    s('path', { d: arco(ini, ini + tot, R), class: 'm-trilho' }),
    fr > 0 ? s('path', { d: arco(ini, ini + tot * Math.max(fr, 0.004), R), class: `m-valor m-${cor}` }) : null,
    ...Array.from({ length: 11 }, (_, i) => {
      const ang = ini + (tot * i) / 10, [x0, y0] = pol(ang, 35), [x1, y1] = pol(ang, i % 5 ? 31 : 28);
      return s('line', { x1: x0, y1: y0, x2: x1, y2: y1, class: 'm-marca' });
    }),
    s('g', { class: 'm-ponteiro', style: `--ang:${(ini + tot * fr + 90).toFixed(1)}deg` },
      s('path', { d: `M${cx - 2.5} ${cy} L${cx} ${cy - 38} L${cx + 2.5} ${cy} Z` })),
    s('circle', { cx, cy, r: 6, class: 'm-eixo' }),
    s('text', { x: cx, y: cy + 26, class: 'm-leitura', 'text-anchor': 'middle' }, leitura ?? String(valor)));
  return h('figure', { class: 'mostrador' }, svg,
    h('figcaption', {}, h('b', {}, leitura ?? String(valor)), h('span', {}, rotulo)));
}

// ---------- vitrine de amostra (selo) ----------
// Um frasco de vidro com o selo dentro; o líquido sobe conforme os mundos do grupo são concluídos.
export function vitrine(c, seloSVG, nome, estadoTxt) {
  const nivel = Math.round((c.feitos / c.total) * 100);
  return h('li', { class: `vitrine${c.ganha ? ' ganha' : ''}`, style: `--nivel:${nivel}%; --cor:${c.cor}` },
    h('span', { class: 'frasco', 'aria-hidden': 'true' },
      h('span', { class: 'tampa' }),
      h('span', { class: 'vidro' }, h('span', { class: 'liquido' }), h('span', { class: 'amostra' }, seloSVG(c, c.ganha)), h('span', { class: 'reflexo' }))),
    h('span', { class: 'etiqueta' }, h('b', {}, nome), h('small', {}, estadoTxt)));
}

// ---------- escotilha da Sepia ----------
// A Sepia fica numa escotilha (decorativa). reagirSepia() muda a cor dela como uma sépia de verdade
// (cromatóforos): âmbar brilhante no acerto, coral e uma nuvem de tinta no erro, um giro curioso no "quase".
export function escotilhaSepia(classe = '') {
  return h('span', { class: `escotilha ${classe}`.trim(), 'aria-hidden': 'true' },
    h('span', { class: 'escotilha-vidro' },
      h('img', { class: 'sepia-viva', src: srcSepia(true), alt: '', width: 96, height: 96, draggable: 'false' }),
      h('span', { class: 'tinta' }, h('i'), h('i'), h('i'))),
    ...[0, 1, 2, 3, 4, 5].map(i => h('i', { class: 'rebite', style: `--r:${i * 60}deg` })));
}

export { reagirSepia } from './ui.js';

// ---------- instrumentos sobre a bancada (decorativo) ----------
// Erlenmeyer com bolhas, estante de tubos de ensaio e um microscópio de latão.
export function instrumentosBancada() {
  return s('svg', { class: 'instrumentos-bancada', viewBox: '0 0 240 80', 'aria-hidden': 'true', focusable: 'false' },
    // erlenmeyer
    s('path', { d: 'M22 10h14v18l16 40a6 6 0 0 1-5.5 8h-35a6 6 0 0 1-5.5-8l16-40z', class: 'i-vidro' }),
    s('path', { d: 'M14.5 52h43l5 12a6 6 0 0 1-5.5 8h-42a6 6 0 0 1-5.5-8z', class: 'i-liquido-petroleo', transform: 'translate(0 2) scale(1 .9)', 'transform-origin': '36 76' }),
    s('circle', { cx: 30, cy: 62, r: 2.2, class: 'i-bolha' }), s('circle', { cx: 40, cy: 66, r: 1.6, class: 'i-bolha b2' }), s('circle', { cx: 35, cy: 58, r: 1.3, class: 'i-bolha b3' }),
    s('rect', { x: 20, y: 6, width: 18, height: 6, rx: 2, class: 'i-latao' }),
    // estante de tubos
    s('rect', { x: 78, y: 44, width: 62, height: 6, rx: 2, class: 'i-latao' }),
    s('rect', { x: 78, y: 70, width: 62, height: 6, rx: 2, class: 'i-latao' }),
    s('rect', { x: 81, y: 44, width: 4, height: 32, class: 'i-latao' }), s('rect', { x: 133, y: 44, width: 4, height: 32, class: 'i-latao' }),
    ...[0, 1, 2].map(i => s('g', {},
      s('path', { d: `M${91 + i * 15} 22v38a5 5 0 0 0 10 0V22z`, class: 'i-vidro' }),
      s('path', { d: `M${91 + i * 15} ${40 + i * 4}v20a5 5 0 0 0 10 0V${40 + i * 4}z`, class: ['i-liquido-ambar', 'i-liquido-coral', 'i-liquido-petroleo'][i] }))),
    // microscópio
    s('path', { d: 'M168 76h56v-6h-56z', class: 'i-metal' }),
    s('path', { d: 'M206 70V40a16 16 0 0 0-16-16', class: 'i-braco' }),
    s('rect', { x: 176, y: 8, width: 12, height: 34, rx: 3, class: 'i-latao', transform: 'rotate(-18 182 25)' }),
    s('rect', { x: 186, y: 50, width: 26, height: 4, rx: 1, class: 'i-metal' }),
    s('circle', { cx: 190, cy: 46, r: 3, class: 'i-luz' }));
}
