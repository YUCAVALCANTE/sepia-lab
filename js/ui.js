// Sepia.lab: peças de interface reutilizadas por todas as telas e missões.
import { t, tx } from './i18n.js';
import { estado } from './estado.js';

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

// Sons curtos sintetizados (nada de arquivos). Desligados por padrão; nada essencial depende deles.
let ctxAudio;
export function som(tipo) {
  if (!estado().ajustes.som) return;
  try {
    ctxAudio = ctxAudio || new (window.AudioContext || window.webkitAudioContext)();
    const notas = { ok: [660, 880], erro: [330, 262], clique: [520], fim: [523, 659, 784] }[tipo] || [440];
    notas.forEach((f, i) => {
      const o = ctxAudio.createOscillator();
      const g = ctxAudio.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      const t0 = ctxAudio.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.08, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      o.connect(g).connect(ctxAudio.destination);
      o.start(t0);
      o.stop(t0 + 0.25);
    });
  } catch { /* sem áudio, sem problema */ }
}

// Ícones simples em linha
const IC = {
  mapa: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
  caderno: 'M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z M5 17a2 2 0 0 1 2-2h12 M9 7h6 M9 10h4',
  biblioteca: 'M4 4h4v16H4z M10 4h4v16h-4z M16 5l3.5-1 3 15.5-3.5 1z',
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
};
export function ic(nome, cls = 'ic') {
  return s('svg', { class: cls, viewBox: '0 0 24 24', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s('path', { d: IC[nome] || '' }));
}

// Retratos dos personagens
export function retrato(quem) {
  if (quem === 'sepia') return h('img', { class: 'retrato', src: 'img/sepia-rosto.svg', alt: '', width: 72, height: 72 });
  const svg = s('svg', { class: 'retrato', viewBox: '0 0 72 72', 'aria-hidden': 'true' });
  svg.append(s('circle', { cx: 36, cy: 36, r: 34, fill: '#183A43', stroke: '#9CC3C0', 'stroke-width': 2 }));
  if (quem === 'echo') {
    svg.append(
      s('path', { d: 'M36 14v-6', stroke: '#9CC3C0', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
      s('circle', { cx: 36, cy: 7, r: 3, fill: '#D9AA60' }),
      s('ellipse', { cx: 36, cy: 38, rx: 26, ry: 6, fill: 'none', stroke: '#9CC3C0', 'stroke-width': 2.5 }),
      s('circle', { cx: 36, cy: 38, r: 18, fill: '#9CC3C0', stroke: '#E4F0EC', 'stroke-width': 1.5 }),
      s('path', { d: 'M18 38a18 18 0 0 0 36 0z', fill: '#4B7F82' }),
      s('circle', { cx: 41, cy: 41, r: 7, fill: '#0F2930', stroke: '#E4F0EC', 'stroke-width': 1.5 }),
      s('circle', { cx: 41, cy: 41, r: 3.6, fill: '#F2C879' }));
  } else if (quem === 'ada') {
    svg.append(
      s('rect', { x: 18, y: 18, width: 36, height: 38, rx: 4, fill: '#2B5A5E', stroke: '#9CC3C0', 'stroke-width': 2 }),
      s('rect', { x: 22, y: 23, width: 28, height: 12, rx: 2, fill: '#F6F0DF' }),
      s('rect', { x: 22, y: 39, width: 28, height: 12, rx: 2, fill: '#F6F0DF' }),
      s('path', { d: 'M32 29h8 M32 45h8', stroke: '#B9654D', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
      s('path', { d: 'M40 12l10 4-4 9', fill: '#D9AA60' }));
  } else if (quem === 'marea') {
    svg.append(
      s('circle', { cx: 36, cy: 34, r: 19, fill: '#D9AA60', stroke: '#F6E3B4', 'stroke-width': 2 }),
      s('circle', { cx: 36, cy: 34, r: 11, fill: '#183A43', stroke: '#6B4521', 'stroke-width': 2 }),
      s('path', { d: 'M30 30q6-5 12 0', stroke: '#9CC3C0', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }),
      s('circle', { cx: 20, cy: 34, r: 3.5, fill: '#B07A40' }), s('circle', { cx: 52, cy: 34, r: 3.5, fill: '#B07A40' }),
      s('rect', { x: 24, y: 52, width: 24, height: 7, rx: 3, fill: '#B07A40' }));
  } else if (quem === 'lumen') {
    svg.append(
      s('path', { d: 'M36 12l20 12v24L36 60 16 48V24z', fill: '#207C79', stroke: '#BFE6DF', 'stroke-width': 2 }),
      s('circle', { cx: 36, cy: 36, r: 11, fill: '#F6F0DF' }),
      s('circle', { cx: 36, cy: 36, r: 6, fill: '#D9AA60' }),
      s('path', { d: 'M36 18v4 M36 50v4 M21 27l3.5 2 M47.5 43l3.5 2 M21 45l3.5-2 M47.5 29l3.5-2', stroke: '#BFE6DF', 'stroke-width': 2, 'stroke-linecap': 'round' }));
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

// Caixa de retorno (feedback) com estado: ok, quase, nao, info
export function retorno(tipo, titulo, texto) {
  const cls = { ok: 'ret-ok', quase: 'ret-quase', nao: 'ret-nao', info: 'ret-info' }[tipo] || 'ret-info';
  const box = h('div', { class: `retorno ${cls}`, role: tipo === 'info' ? 'status' : 'alert' },
    titulo ? h('strong', {}, titulo) : null,
    texto ? h('p', {}, texto) : null);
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
