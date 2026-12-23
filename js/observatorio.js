// Sepia.lab: peças visuais do Observatório Nereida, que fazem cada tela parecer um lugar e não um formulário.
// Pranchas de zoologia no mapa (um espécime por mundo, em pontilhado: ferramentas/arte/pontilhado.js), rota da sonda entre elas, mostradores de instrumentos, vitrines de amostras (selos)
// e a escotilha da Sepia, que reage aos acertos e erros. Tudo é decorativo (aria-hidden):
// a informação continua no texto ao lado de cada peça.
import { h, s, srcSepia } from './ui.js';
import { L } from './i18n.js';

// ---------- espécimes ----------
// Cada mundo tem um bicho real que faz lembrar o assunto (a vieira abre e fecha como uma porta lógica,
// o isópode é o "bug" do Debug, o ouriço tem um espinho fora da curva em Distribution).
const ESPECIES = [
  ['peixe-lanterna', 'lanternfish', 'Myctophum punctatum'],
  ['água-viva-coroa', 'crown jellyfish', 'Atolla wyvillei'],
  ['vieira', 'great scallop', 'Pecten maximus'],
  ['cavalo-marinho', 'longsnout seahorse', 'Hippocampus reidi'],
  ['cesto-de-vênus', 'Venus’ flower basket', 'Euplectella aspergillum'],
  ['isópode-gigante', 'giant isopod', 'Bathynomus giganteus'],
  ['radiolário', 'radiolarian', 'Hexacontium sp.'],
  ['camarão-limpador', 'cleaner shrimp', 'Lysmata amboinensis'],
  ['ouriço-de-espinhos-longos', 'long-spined urchin', 'Diadema antillarum'],
  ['cone-têxtil', 'textile cone', 'Conus textile'],
  ['bolacha-do-mar', 'keyhole sand dollar', 'Mellita quinquiesperforata'],
  ['estrela-do-mar', 'common starfish', 'Asterias rubens'],
  ['golfinho-nariz-de-garrafa', 'bottlenose dolphin', 'Tursiops truncatus'],
  ['tamboril-de-profundidade', 'black seadevil', 'Melanocetus johnsonii'],
  ['dragão-azul', 'blue dragon', 'Glaucus atlanticus'],
  ['límulo', 'horseshoe crab', 'Limulus polyphemus'],
  ['estrela-cesto', 'basket star', 'Gorgonocephalus caputmedusae'],
  ['baleia-jubarte', 'humpback whale', 'Megaptera novaeangliae'],
];
const dois = n => String(n).padStart(2, '0');
export const atoDoMundo = n => Math.ceil(n / 6);
export function especime(n, classe = '') {
  return h('img', { class: `especime ${classe}`.trim(), src: `img/pranchas/mundo-${dois(n)}.webp`, alt: '', width: 500, height: 500, decoding: 'async', draggable: 'false' });
}
export function legendaEspecime(n) {
  const [pt, en, latim] = ESPECIES[n - 1];
  return h('span', { class: 'mod-especie' }, L(pt, en), ' · ', h('i', { lang: 'la' }, latim));
}

// ---------- rota da sonda ----------
// Linha tracejada de sondagem que passa de um espécime ao vizinho, atrás deles.
// O trecho que sai de um mundo concluído fica âmbar.
export function rota(lista) {
  const svg = s('svg', { class: 'rota', 'aria-hidden': 'true', focusable: 'false' });
  lista.prepend(svg);
  const desenhar = () => {
    const base = lista.getBoundingClientRect();
    if (!base.width) return;
    const pts = [...lista.querySelectorAll(':scope > .modulo')].map(li => {
      const r = li.querySelector('.mod-porta').getBoundingClientRect();
      return { e: r.left - base.left, d: r.right - base.left, y: r.top + r.height / 2 - base.top, feito: li.classList.contains('concluido') };
    });
    svg.setAttribute('viewBox', `0 0 ${base.width} ${base.height}`);
    svg.setAttribute('width', base.width); svg.setAttribute('height', base.height);
    svg.replaceChildren();
    pts.slice(1).forEach((b, i) => {
      const a = pts[i];
      if (b.e < a.d + 20) return; // outra linha da prancha
      const x0 = a.d + 8, x1 = b.e - 8, m = (x0 + x1) / 2;
      svg.append(s('path', { d: `M${x0} ${a.y} C${m} ${a.y} ${m} ${b.y} ${x1} ${b.y}`, class: a.feito ? 'feita' : '' }), s('circle', { cx: x1, cy: b.y, r: 4, class: a.feito ? 'feita' : '' }));
    });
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
      h('img', { class: 'sepia-viva', src: srcSepia(), alt: '', width: 860, height: 475, draggable: 'false' }),
      h('span', { class: 'tinta' }, h('i'), h('i'), h('i'))),
    ...[0, 1, 2, 3, 4, 5].map(i => h('i', { class: 'rebite', style: `--r:${i * 60}deg` })));
}

export { reagirSepia } from './ui.js';

// ---------- pé da bancada (decorativo) ----------
// O fundo do mar do ato, em pontilhado, com o espécime do mundo.
export function peDaBancada(n) {
  return h('div', { class: `bancada-borda fundo-${atoDoMundo(n)}`, 'aria-hidden': 'true' }, especime(n), legendaEspecime(n));
}
