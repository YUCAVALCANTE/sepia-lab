// Mundo 01 · Signal: montar o programa da sonda com cartões, prever, rodar e generalizar.
import { t, tx, getLang } from '../i18n.js';
import { h, s, ic, calmo, limpar } from '../ui.js';
import { executarRota, rotaGeral } from '../logica.js';

const BASE = { x: 60, y: 60 };

export function etapa(ctx, def) {
  const cart = ctx.def.cartoes;
  const rota = def.rota;
  if (!ctx.memoria.programa) ctx.memoria.programa = [];
  const programa = ctx.memoria.programa;
  let previsao = '';

  ctx.pistas(def.pistas, () => {
    programa.splice(0, programa.length, ...def.demonstracao.map(c => ({ ...c })));
    renderPrograma();
  });

  // ---------- mapa ----------
  const svg = s('svg', { viewBox: '0 0 600 260', class: 'svg-rota', role: 'img', 'aria-label': rotuloMapa() });
  svg.append(s('defs', {}, s('radialGradient', { id: 'gLuzRota' }, s('stop', { offset: 0, 'stop-color': '#F2C879' }), s('stop', { offset: 1, 'stop-color': '#B8823A' }))));
  for (let i = 0; i < 6; i++) svg.append(s('path', { d: `M0 ${150 + i * 20} Q150 ${135 + i * 22} 300 ${150 + i * 18} T600 ${148 + i * 20}`, class: 'batimetria' }));
  const caminho = s('polyline', { class: 'trajeto', points: '' });
  svg.append(caminho);
  svg.append(s('g', { class: 'base' },
    s('path', { d: `M${BASE.x - 26} ${BASE.y + 10} A26 22 0 0 1 ${BASE.x + 26} ${BASE.y + 10} Z`, class: 'domo' }),
    s('rect', { x: BASE.x - 30, y: BASE.y + 8, width: 60, height: 9, rx: 4, class: 'anel' }),
    s('text', { x: BASE.x, y: BASE.y + 36, 'text-anchor': 'middle', class: 'rot' }, 'BASE')));
  const marcasPontos = {};
  rota.forEach(p => {
    const g = s('g', { class: 'ponto-rota' },
      s('circle', { cx: p.x, cy: p.y, r: 16, class: 'alvo' }),
      s('text', { x: p.x, y: p.y + 5, 'text-anchor': 'middle', class: 'num' }, p.id),
      s('text', { x: p.x, y: p.y + 34, 'text-anchor': 'middle', class: 'rot' }, `${p.prof} m`));
    marcasPontos[p.id] = g;
    svg.append(g);
  });
  const echo = s('g', { class: 'echo', transform: `translate(${BASE.x} ${BASE.y - 30})` },
    s('ellipse', { rx: 15, ry: 4, class: 'echo-anel' }),
    s('circle', { r: 10, class: 'echo-corpo' }),
    s('circle', { cx: 3, cy: 2, r: 4, fill: 'url(#gLuzRota)' }));
  svg.append(echo);

  function rotuloMapa() {
    const pts = rota.map(p => `${p.id} (${p.prof} m)`).join(', ');
    return getLang() === 'en' ? `Map: base and ${rota.length} points: ${pts}` : `Mapa: base e ${rota.length} pontos: ${pts}`;
  }

  // ---------- paleta de cartões ----------
  const paleta = h('div', { class: 'paleta', role: 'group', 'aria-label': getLang() === 'en' ? 'Cards' : 'Cartões' });
  for (const op of def.paleta) {
    if (op === 'ir') {
      rota.forEach(p => paleta.append(botaoCartao({ op: 'ir', ponto: p.id })));
    } else paleta.append(botaoCartao({ op }));
  }
  function nomeCartao(c) { return tx(cart[c.op]).replace('{n}', c.ponto ?? ''); }
  function botaoCartao(c) {
    return h('button', { class: `cartao c-${c.op}`, onclick: () => {
      if (programa.length >= 20) return;
      programa.push({ ...c });
      renderPrograma();
      ctx.som('clique');
      ctx.anunciar(`${nomeCartao(c)} +`);
    } }, ic('mais'), nomeCartao(c));
  }

  // ---------- programa ----------
  const lista = h('ol', { class: 'programa', 'aria-label': getLang() === 'en' ? 'Programme' : 'Programa' });
  function renderPrograma() {
    limpar(lista);
    let nivel = 0;
    if (!programa.length) lista.append(h('li', { class: 'vazio' }, getLang() === 'en' ? 'Empty programme: add cards above.' : 'Programa vazio: adicione cartões acima.'));
    programa.forEach((c, i) => {
      if (c.op === 'fim') nivel = Math.max(0, nivel - 1);
      const nome = nomeCartao(c);
      lista.append(h('li', { class: `linha c-${c.op}`, style: { '--nivel': nivel } },
        h('span', { class: 'n', 'aria-hidden': 'true' }, i + 1),
        h('span', { class: 'txt' }, nome),
        h('span', { class: 'ctrl' },
          h('button', { class: 'icbtn', 'aria-label': `${nome}: ${getLang() === 'en' ? 'move up' : 'subir'}`, disabled: i === 0, onclick: () => mover(i, -1) }, ic('cima')),
          h('button', { class: 'icbtn', 'aria-label': `${nome}: ${getLang() === 'en' ? 'move down' : 'descer'}`, disabled: i === programa.length - 1, onclick: () => mover(i, 1) }, ic('baixo')),
          h('button', { class: 'icbtn', 'aria-label': `${nome}: ${getLang() === 'en' ? 'remove' : 'remover'}`, onclick: () => { programa.splice(i, 1); renderPrograma(); focoLinha(i); } }, ic('x')))));
      if (c.op === 'para_cada') nivel++;
    });
  }
  function mover(i, d) {
    const j = i + d;
    [programa[i], programa[j]] = [programa[j], programa[i]];
    renderPrograma();
    lista.children[j]?.querySelectorAll('button')[d < 0 ? 0 : 1]?.focus();
  }
  function focoLinha(i) {
    const li = lista.children[Math.min(i, lista.children.length - 1)];
    li?.querySelector('button:not([disabled])')?.focus();
  }

  // ---------- previsão e execução ----------
  const opcoesPrev = [{ v: 'base', r: 'Base' }, ...rota.map(p => ({ v: String(p.id), r: `${getLang() === 'en' ? 'Point' : 'Ponto'} ${p.id}` }))];
  const sel = h('select', { id: 'prev-final', onchange: () => { previsao = sel.value; btnRodar.disabled = !previsao; } },
    h('option', { value: '' }, '—'),
    opcoesPrev.map(o => h('option', { value: o.v }, o.r)));
  const btnRodar = h('button', { class: 'btn', disabled: true, onclick: rodar }, ic('play'), t('rodar'));
  const btnLimpar = h('button', { class: 'btn alt mini', onclick: () => { programa.splice(0); renderPrograma(); } }, getLang() === 'en' ? 'Clear' : 'Limpar');

  let rodando = false;
  async function rodar() {
    if (rodando) return;
    rodando = true;
    btnRodar.disabled = true;
    const r = executarRota(programa, rota);
    const nomeFinal = p => p === 'base' ? 'Base' : `${getLang() === 'en' ? 'point' : 'ponto'} ${p}`;
    ctx.previsao(`${tx(def.titulo)}: ${getLang() === 'en' ? 'Echo ends at' : 'a Echo termina em'} ${nomeFinal(previsao)}`);
    Object.values(marcasPontos).forEach(g => g.classList.remove('registrado'));
    await animar(r.passos);
    rodando = false;
    btnRodar.disabled = !previsao;
    const acertouPrev = previsao === String(r.final);
    const linhaPrev = (getLang() === 'en'
      ? `You predicted: ${nomeFinal(previsao)}. Echo ended at: ${nomeFinal(r.final)}.`
      : `Você previu: ${nomeFinal(previsao)}. A Echo terminou em: ${nomeFinal(r.final)}.`) + (acertouPrev ? ' ✓' : '');
    ctx.log(linhaPrev);

    if (r.erros.length) {
      const e = r.erros[0];
      const msgs = {
        ponto_inexistente: getLang() === 'en' ? `There is no point ${e.ponto} on this route.` : `Não existe ponto ${e.ponto} nesta rota.`,
        atual_fora: getLang() === 'en' ? '"Go to the current point" only works inside a "For each point" block.' : '"Ir ao ponto da vez" só funciona dentro de um bloco "Para cada ponto".',
        registro_na_base: getLang() === 'en' ? 'Echo tried to record at base. Send it to a point first.' : 'A Echo tentou registrar na base. Mande-a para um ponto antes.',
        bloco_aberto: getLang() === 'en' ? 'A "For each point" block was never closed with "End repeat".' : 'Um bloco "Para cada ponto" ficou sem "Fim do repetir".',
        fim_sobrando: getLang() === 'en' ? 'There is an "End repeat" with no block to close.' : 'Há um "Fim do repetir" sem bloco para fechar.',
        aninhado: getLang() === 'en' ? 'In this mission, one repeat block is enough.' : 'Nesta missão, um bloco de repetição basta.',
        limite: getLang() === 'en' ? 'The programme is too long.' : 'O programa ficou longo demais.',
      };
      ctx.erro(msgs[e.tipo]);
      return ctx.retorno('nao', t('aindaNao'), `${linhaPrev} ${msgs[e.tipo]}`);
    }
    if (!r.ok) {
      const partes = [];
      if (r.faltando.length) partes.push(getLang() === 'en' ? `No record at point(s) ${r.faltando.join(', ')}.` : `Faltou registrar no(s) ponto(s) ${r.faltando.join(', ')}.`);
      if (r.final !== 'base') partes.push(getLang() === 'en' ? 'Echo did not return to base.' : 'A Echo não voltou à base.');
      ctx.erro(partes.join(' '));
      return ctx.retorno('nao', t('aindaNao'), `${linhaPrev} ${partes.join(' ')}`);
    }
    if (ctx.transf && def.rotasOcultas && !rotaGeral(programa, def.rotasOcultas)) {
      const falhou = def.rotasOcultas.find(rt => !executarRota(programa, rt).ok);
      const msg = getLang() === 'en'
        ? `It works on this route, but Echo also tested a route with ${falhou.length} points and it failed. A list of fixed points only fits one route. Can you write a rule that works for any number of points?`
        : `Funciona nesta rota, mas a Echo testou também uma rota de ${falhou.length} pontos e falhou. Uma lista de pontos fixos só serve para uma rota. Consegue escrever uma regra que funcione para qualquer quantidade de pontos?`;
      ctx.erro(getLang() === 'en' ? 'Programme only worked for the route shown' : 'Programa só funcionava para a rota exibida');
      return ctx.retorno('quase', t('quase'), msg);
    }
    const okTxt = ctx.transf
      ? (getLang() === 'en' ? `${linhaPrev} The rule worked on this route and on ${def.rotasOcultas.length} routes Echo had never seen.` : `${linhaPrev} A regra funcionou nesta rota e em ${def.rotasOcultas.length} rotas que a Echo nunca tinha visto.`)
      : `${linhaPrev} ${getLang() === 'en' ? 'All 4 depths recorded and Echo is back at base.' : 'As 4 profundidades foram registradas e a Echo está na base.'}`;
    btnRodar.disabled = true;
    ctx.concluir(okTxt);
  }

  function posDe(p) { return p === 'base' ? { x: BASE.x, y: BASE.y - 30 } : rota.find(q => q.id === p); }
  async function animar(passos) {
    const pts = [posDe('base')];
    const espera = calmo() ? 0 : 380;
    echo.setAttribute('transform', `translate(${BASE.x} ${BASE.y - 30})`);
    caminho.setAttribute('points', '');
    for (const p of passos) {
      const alvo = posDe(p.pos);
      if (p.op === 'ir' || p.op === 'voltar') {
        pts.push(alvo);
        echo.setAttribute('transform', `translate(${alvo.x} ${alvo.y - (p.pos === 'base' ? 0 : 24)})`);
        caminho.setAttribute('points', pts.map(q => `${q.x},${q.y}`).join(' '));
        ctx.som('motor');
        ctx.log(p.op === 'voltar' ? tx(cart.voltar) : tx(cart.ir).replace('{n}', p.pos));
      } else if (p.op === 'registrar') {
        marcasPontos[p.pos]?.classList.add('registrado');
        ctx.som('sonar');
        ctx.log(`${tx(cart.registrar)}: ${rota.find(q => q.id === p.pos).prof} m`);
      }
      if (espera) await new Promise(r => setTimeout(r, espera));
    }
  }

  renderPrograma();
  ctx.palco.append(
    h('div', { class: 'mapa-rota' }, svg),
    h('div', { class: 'construtor' },
      h('div', {}, h('h3', { class: 'sub' }, getLang() === 'en' ? 'Cards' : 'Cartões'), paleta),
      h('div', {}, h('h3', { class: 'sub' }, getLang() === 'en' ? 'Echo\'s programme' : 'Programa da Echo'), lista, h('div', { class: 'acoes esq' }, btnLimpar))),
    h('div', { class: 'prever' },
      h('label', { for: 'prev-final' }, getLang() === 'en' ? 'Before running: where will Echo end up?' : 'Antes de rodar: onde a Echo vai terminar?'), sel, btnRodar));
}
