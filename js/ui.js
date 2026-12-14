// Sepia.lab: peças de interface reutilizadas por todas as telas e missões.
import { t, tx } from './i18n.js';
import { estado } from './estado.js';
import { tocar } from './audio.js';

// Cria elementos: h('button', {class:'btn', onclick}, 'Texto', filho...)
export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) {
    if (f == null || f === false) continue;
    el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
  return el;
}

const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...filhos) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) el.setAttribute(k, v);
  for (const f of filhos.flat(Infinity)) {
    if (f == null || f === false) continue;
    el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
  return el;
}

// Região viva para leitores de tela
let viva;
export function anunciar(msg) {
  if (!viva) viva = document.getElementById('anuncio');
  if (!viva) return;
  viva.textContent = '';
  setTimeout(() => { viva.textContent = msg; }, 30);
}

export function calmo() {
  return estado().ajustes.movimento || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Sons: tudo sintetizado em js/audio.js (fundo do mar). Nada essencial depende deles.
export function som(tipo) { tocar(tipo, estado().ajustes); }

// Ícones simples em linha
const IC = {
  mapa: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
  caderno: 'M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z M5 17a2 2 0 0 1 2-2h12 M9 7h6 M9 10h4',
  biblioteca: 'M4 4h4v16H4z M10 4h4v16h-4z M16 5l3.5-1 3 15.5-3.5 1z',
  pessoa: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  ajustes: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  voltar: 'M15 18l-6-6 6-6',
  seta: 'M9 18l6-6-6-6',
  cima: 'M18 15l-6-6-6 6',
  baixo: 'M6 9l6 6 6-6',
  x: 'M18 6L6 18 M6 6l12 12',
  ok: 'M20 6L9 17l-5-5',
  luz: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z',
  play: 'M7 4l13 8-13 8z',
  baixar: 'M12 3v12 M7 10l5 5 5-5 M5 21h14',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 16v-4 M12 8h.01',
  mais: 'M12 5v14 M5 12h14',
  lupa: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3',
  onda: 'M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0',
  somLig: 'M11 5L6 9H2v6h4l5 4z M15.5 8.5a5 5 0 0 1 0 7 M19 5a10 10 0 0 1 0 14',
  somDes: 'M11 5L6 9H2v6h4l5 4z M22 9l-6 6 M16 9l6 6',
};
export function ic(nome, cls = 'ic') {
  return s('svg', { class: cls, viewBox: '0 0 24 24', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s('path', { d: IC[nome] || '' }));
}

// Retratos dos personagens. Sepia: SVG animado (braços, barbatana, olhos); com movimento reduzido, a versão parada.
export function srcSepia(rosto = false) {
  return `img/sepia${calmo() ? '-parada' : ''}.svg${rosto ? '#rosto' : ''}`;
}

// Lumen: robozinho flutuante com tela-rosto. Humores: neutro, feliz, pensando, erro (classe no svg).
function lumenSVG() {
  const svg = s('svg', { class: 'retrato lumen-viva', viewBox: '0 0 72 72', 'aria-hidden': 'true' });
  svg.append(
    s('circle', { cx: 36, cy: 36, r: 34, fill: '#183A43', stroke: '#9CC3C0', 'stroke-width': 2 }),
    s('ellipse', { class: 'l-sombra', cx: 36, cy: 61, rx: 11, ry: 2.4, fill: '#0B1F25', opacity: '.7' }),
    s('g', { class: 'l-corpo' },
      // jato de propulsão
      s('path', { class: 'l-jato', d: 'M32 52 L36 60 L40 52 Z', fill: '#D9AA60' }),
      // antena
      s('path', { d: 'M36 18 V11', stroke: '#BFE6DF', 'stroke-width': 2, 'stroke-linecap': 'round' }),
      s('circle', { class: 'l-luz', cx: 36, cy: 9.5, r: 3.2, fill: '#F2C879' }),
      // aletas laterais
      s('path', { class: 'l-aleta l-aleta-e', d: 'M16 32 L9 27 L10 40 L16 38 Z', fill: '#16605E', stroke: '#BFE6DF', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }),
      s('path', { class: 'l-aleta l-aleta-d', d: 'M56 32 L63 27 L62 40 L56 38 Z', fill: '#16605E', stroke: '#BFE6DF', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }),
      // corpo e tela
      s('rect', { x: 15, y: 18, width: 42, height: 34, rx: 13, fill: '#207C79', stroke: '#BFE6DF', 'stroke-width': 2 }),
      s('rect', { x: 20, y: 23, width: 32, height: 21, rx: 8, fill: '#0F2930' }),
      s('path', { d: 'M23 26 q4-2 9-2', stroke: '#2E6F73', 'stroke-width': 1.6, 'stroke-linecap': 'round', fill: 'none' }),
      // olhos (neutro)
      s('g', { class: 'l-olhos' },
        s('rect', { class: 'l-olho', x: 26, y: 29, width: 6, height: 8, rx: 3, fill: '#BFF3EA' }),
        s('rect', { class: 'l-olho', x: 40, y: 29, width: 6, height: 8, rx: 3, fill: '#BFF3EA' })),
      // olhos felizes ^ ^
      s('path', { class: 'l-feliz', d: 'M26 35 l3-4 3 4 M40 35 l3-4 3 4', stroke: '#BFF3EA', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      // erro: X X
      s('path', { class: 'l-x', d: 'M26 30 l6 6 M32 30 l-6 6 M40 30 l6 6 M46 30 l-6 6', stroke: '#F29A80', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
      // pensando: três pontinhos
      s('g', { class: 'l-pontos', fill: '#BFF3EA' },
        s('circle', { cx: 28, cy: 33.5, r: 2.2 }), s('circle', { cx: 36, cy: 33.5, r: 2.2 }), s('circle', { cx: 44, cy: 33.5, r: 2.2 })),
      // boca de LED
      s('rect', { class: 'l-boca', x: 31, y: 39.5, width: 10, height: 2, rx: 1, fill: '#D9AA60' }),
      // varredura da tela
      s('rect', { class: 'l-scan', x: 20, y: 23, width: 32, height: 3, fill: '#BFF3EA', opacity: '.12' })));
  return svg;
}

export function humorLumen(humor, ms = 1800) {
  document.querySelectorAll('.lumen-viva').forEach(el => {
    el.classList.remove('feliz', 'erro', 'pensando');
    if (humor && humor !== 'neutro') el.classList.add(humor);
    clearTimeout(el._t);
    if (ms) el._t = setTimeout(() => el.classList.remove(humor), ms);
  });
}

// Echo: sonda com lente que procura, luz da antena piscando e anéis de sonar saindo
function echoSVG() {
  const svg = s('svg', { class: 'retrato echo-viva', viewBox: '0 0 72 72', 'aria-hidden': 'true' });
  svg.append(
    s('circle', { cx: 36, cy: 36, r: 34, fill: '#183A43', stroke: '#9CC3C0', 'stroke-width': 2 }),
    s('circle', { class: 'e-anel', cx: 36, cy: 38, r: 18, fill: 'none', stroke: '#9CC3C0', 'stroke-width': 1.5 }),
    s('circle', { class: 'e-anel e-anel2', cx: 36, cy: 38, r: 18, fill: 'none', stroke: '#9CC3C0', 'stroke-width': 1.5 }),
    s('g', { class: 'e-corpo' },
      s('path', { d: 'M36 14v-6', stroke: '#9CC3C0', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
      s('circle', { class: 'e-luz', cx: 36, cy: 7, r: 3, fill: '#D9AA60' }),
      s('ellipse', { class: 'e-orbita', cx: 36, cy: 38, rx: 26, ry: 6, fill: 'none', stroke: '#9CC3C0', 'stroke-width': 2.5 }),
      s('circle', { cx: 36, cy: 38, r: 18, fill: '#9CC3C0', stroke: '#E4F0EC', 'stroke-width': 1.5 }),
      s('path', { d: 'M18 38a18 18 0 0 0 36 0z', fill: '#4B7F82' }),
      s('g', { class: 'e-lente' },
        s('circle', { cx: 39, cy: 40, r: 7, fill: '#0F2930', stroke: '#E4F0EC', 'stroke-width': 1.5 }),
        s('circle', { class: 'e-pupila', cx: 39, cy: 40, r: 3.6, fill: '#F2C879' }),
        s('circle', { cx: 37, cy: 38, r: 1.2, fill: '#FFF8E6' }))));
  return svg;
}

export function retrato(quem) {
  if (quem === 'sepia') return h('img', { class: 'retrato sepia-viva', src: srcSepia(true), alt: '', width: 72, height: 72 });
  if (quem === 'lumen') return lumenSVG();
  if (quem === 'echo') return echoSVG();
  const svg = s('svg', { class: `retrato ${quem}-viva`, viewBox: '0 0 72 72', 'aria-hidden': 'true' });
  svg.append(s('circle', { cx: 36, cy: 36, r: 34, fill: '#183A43', stroke: '#9CC3C0', 'stroke-width': 2 }));
  if (quem === 'ada') {
    svg.append(
      s('rect', { x: 18, y: 18, width: 36, height: 38, rx: 4, fill: '#2B5A5E', stroke: '#9CC3C0', 'stroke-width': 2 }),
      s('rect', { class: 'a-gaveta', x: 22, y: 23, width: 28, height: 12, rx: 2, fill: '#F6F0DF' }),
      s('rect', { x: 22, y: 39, width: 28, height: 12, rx: 2, fill: '#F6F0DF' }),
      s('path', { class: 'a-gaveta', d: 'M32 29h8', stroke: '#B9654D', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
      s('path', { d: 'M32 45h8', stroke: '#B9654D', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
      s('path', { class: 'a-marca', d: 'M40 12l10 4-4 9', fill: '#D9AA60' }));
  } else if (quem === 'marea') {
    svg.append(s('g', { class: 'm-corpo' },
      s('circle', { cx: 36, cy: 34, r: 19, fill: '#D9AA60', stroke: '#F6E3B4', 'stroke-width': 2 }),
      s('circle', { cx: 36, cy: 34, r: 11, fill: '#183A43', stroke: '#6B4521', 'stroke-width': 2 }),
      s('path', { class: 'm-reflexo', d: 'M30 30q6-5 12 0', stroke: '#9CC3C0', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }),
      s('circle', { cx: 20, cy: 34, r: 3.5, fill: '#B07A40' }), s('circle', { cx: 52, cy: 34, r: 3.5, fill: '#B07A40' }),
      s('rect', { x: 24, y: 52, width: 24, height: 7, rx: 3, fill: '#B07A40' })));
  }
  return svg;
}

export function fala(quem, texto, personagens) {
  const p = personagens?.[quem];
  return h('div', { class: `fala fala-${quem}` },
    retrato(quem),
    h('div', { class: 'balao' },
      h('p', { class: 'quem' }, p ? `${p.nome} · ${tx(p.papel)}` : quem),
      h('p', {}, tx(texto))));
}

// A Sepia, na escotilha, reage ao retorno: muda de cor como uma sépia de verdade (decorativo).
let temporizadorSepia;
export function reagirSepia(tipo) {
  const humor = { ok: 'feliz', nao: 'tinta', quase: 'curiosa' }[tipo];
  if (!humor) return;
  const todas = document.querySelectorAll('.escotilha');
  todas.forEach(e => { e.dataset.humor = ''; void e.offsetWidth; e.dataset.humor = humor; });
  clearTimeout(temporizadorSepia);
  temporizadorSepia = setTimeout(() => todas.forEach(e => { e.dataset.humor = ''; }), 1800);
}

// Caixa de retorno (feedback) com estado: ok, quase, nao, info
export function retorno(tipo, titulo, texto) {
  const cls = { ok: 'ret-ok', quase: 'ret-quase', nao: 'ret-nao', info: 'ret-info' }[tipo] || 'ret-info';
  const box = h('div', { class: `retorno ${cls}`, role: tipo === 'info' ? 'status' : 'alert' },
    titulo ? h('strong', {}, titulo) : null,
    texto ? h('p', {}, texto) : null);
  setTimeout(() => reagirSepia(tipo), 0);
  return box;
}

// Componente de múltipla escolha acessível: grupo de botões com aria-pressed + Verificar.
// aoResponder(opcao, indice) devolve true para encerrar (resposta aceita).
export function escolha({ opcoes, rotulo, aoResponder, embaralhar = false }) {
  let sel = -1;
  const ordem = opcoes.map((_, i) => i);
  if (embaralhar) ordem.sort(() => Math.random() - 0.5);
  const lista = h('div', { class: 'opcoes', role: 'group', 'aria-label': rotulo || t('escolhaUma') });
  const botoes = [];
  const area = h('div', { class: 'area-retorno' });
  const verificar = h('button', { class: 'btn', disabled: true, onclick: () => {
    if (sel < 0) return;
    const fim = aoResponder(opcoes[sel], sel, area);
    if (fim) { botoes.forEach(b => { b.disabled = true; }); verificar.disabled = true; }
  } }, t('verificar'));
  ordem.forEach(i => {
    const b = h('button', { class: 'opcao', 'aria-pressed': 'false', onclick: () => {
      sel = i;
      botoes.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      verificar.disabled = false;
      som('clique');
    } }, h('span', { class: 'marca', 'aria-hidden': 'true' }), h('span', {}, tx(opcoes[i].texto)));
    botoes.push(b);
    lista.append(b);
  });
  return { el: h('div', { class: 'escolha' }, lista, h('div', { class: 'acoes' }, verificar), area), area };
}

// Figura com alternativa em tabela (o gráfico nunca é o único jeito de ler os dados)
export function figura({ grafico, tabela, legenda }) {
  const id = 'tab-' + Math.random().toString(36).slice(2, 8);
  const caixaTab = h('div', { class: 'tabela-alt', id, hidden: true }, tabela);
  const btn = h('button', { class: 'link mini', 'aria-expanded': 'false', 'aria-controls': id, onclick: () => {
    const aberto = caixaTab.hidden;
    caixaTab.hidden = !aberto;
    btn.setAttribute('aria-expanded', String(aberto));
    btn.textContent = aberto ? t('verGrafico') : t('verTabela');
  } }, t('verTabela'));
  return h('figure', { class: 'figura' }, h('div', { class: 'grafico' }, grafico), caixaTab,
    h('figcaption', {}, legenda ? h('span', {}, legenda) : null, btn));
}

export function tabela(cabecalho, linhas, legenda) {
  return h('table', {},
    legenda ? h('caption', {}, legenda) : null,
    h('thead', {}, h('tr', {}, cabecalho.map(c => h('th', { scope: 'col' }, c)))),
    h('tbody', {}, linhas.map(l => h('tr', {}, l.map((c, i) => i === 0 ? h('th', { scope: 'row' }, c) : h('td', {}, c))))));
}

export function limpar(el) { while (el.firstChild) el.firstChild.remove(); return el; }
