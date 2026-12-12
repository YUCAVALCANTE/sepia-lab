// Sepia.lab: revisão espaçada (GDD, cap. 11). Lembrar depois de um tempo é o que fixa.
// As perguntas saem do próprio conteúdo das missões já concluídas:
//  - a pergunta do caderno de campo de cada missão;
//  - "que conceito é este?" para cada conceito da missão, a partir da biblioteca
//    (também dos mundos marcados como "já sei" no diagnóstico).
// Cada acerto empurra a pergunta para mais longe (caixas de Leitner: 1, 3, 7, 16 e 35 dias); um erro a traz de volta.

import { t, tx, L } from './i18n.js';
import { h, ic, escolha, retorno, anunciar, som, fala, limpar } from './ui.js';
import * as E from './estado.js';
import { ev } from './metricas.js';

const INTERV = [1, 1, 3, 7, 16, 35];
const POR_SESSAO = 5;

// Embaralha de forma estável (a mesma pergunta tem sempre as mesmas alternativas na mesma ordem)
function semente(str) { let x = 0; for (const c of str) x = (x * 31 + c.charCodeAt(0)) >>> 0; return () => ((x = (x * 1103515245 + 12345) >>> 0) / 2 ** 32); }
function embaralhar(lista, chave) { const r = semente(chave); return lista.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]); }

export function itensDisponiveis(C) {
  const st = E.estado();
  const porId = Object.fromEntries(C.biblioteca.map(c => [c.id, c]));
  const itens = [];
  C.ordem.forEach(mid => {
    const m = C.missoes[mid];
    const reg = st.missoes[mid];
    const diag = st.diagnostico?.[mid];
    if (!m || (!reg?.concluida && !diag)) return;
    // quem mostrou no diagnóstico que já sabe revisa os conceitos do mundo (a pergunta do caderno é da missão)
    const desde = !reg?.concluida ? diag : reg.concluidaEm ? Math.floor((reg.concluidaEm - new Date().getTimezoneOffset() * 60000) / 86400000) : E.hoje() - 1;
    if (m.caderno && reg?.concluida) itens.push({ id: `cad:${mid}`, missao: m, desde, pergunta: m.caderno.pergunta, opcoes: m.caderno.opcoes, quem: 'sepia' });
    m.conceitos.forEach(cid => {
      const c = porId[cid];
      if (!c) return;
      // distratores: conceitos de mundos próximos, para a pergunta não ficar óbvia
      const outros = C.biblioteca.filter(o => o.id !== cid).sort((a, b) => Math.abs(a.mundo - c.mundo) - Math.abs(b.mundo - c.mundo));
      const distr = embaralhar(outros.slice(0, 6), cid).slice(0, 2);
      const opcoes = embaralhar([c, ...distr], cid + '!').map(o => ({
        texto: o.nome, ok: o.id === cid,
        fb: o.id === cid ? c.ex ? { pt: `Exemplo: ${c.ex.pt}`, en: `Example: ${c.ex.en}` } : c.def : { pt: `Não: “${o.nome.pt}” é outra ideia. Releia a definição.`, en: `No: “${o.nome.en}” is a different idea. Reread the definition.` },
      }));
      itens.push({ id: `con:${cid}`, missao: m, desde, conceito: c, quem: 'echo',
        pergunta: { pt: `Que conceito é este? “${c.def.pt}”`, en: `Which concept is this? “${c.def.en}”` }, opcoes });
    });
  });
  // um conceito pode aparecer em mais de uma missão: fica a primeira
  const vistos = new Set();
  return itens.filter(i => !vistos.has(i.id) && vistos.add(i.id));
}

export function itensDevidos(C) {
  const d = E.hoje(), rev = E.estado().revisao || {};
  return itensDisponiveis(C).filter(i => {
    const r = rev[i.id];
    return r ? d - r.t >= INTERV[r.b] : d - i.desde >= 1;
  }).sort((a, b) => ((rev[a.id]?.b ?? -1) - (rev[b.id]?.b ?? -1)) || ((rev[a.id]?.t ?? a.desde) - (rev[b.id]?.t ?? b.desde)));
}

// Daqui a quantos dias vence a próxima pergunta (para dizer "volte em X dias")
export function proximaRevisaoEm(C) {
  const d = E.hoje(), rev = E.estado().revisao || {};
  const prazos = itensDisponiveis(C).map(i => { const r = rev[i.id]; return r ? r.t + INTERV[r.b] - d : i.desde + 1 - d; });
  return prazos.length ? Math.max(0, Math.min(...prazos)) : null;
}

// Cartão do mapa: revisão do dia + meta semanal
export function cartaoRevisao(C) {
  const devidas = itensDevidos(C);
  const disp = itensDisponiveis(C);
  const st = E.estado();
  const meta = st.meta?.porSemana || 0;
  const feitos = E.diasNaSemana();
  const sel = h('select', { id: 'meta-semana', 'aria-label': t('metaRotulo') },
    [0, 1, 2, 3, 5].map(n => h('option', { value: n, selected: n === meta ? '' : null }, n ? t('metaN', { n }) : t('metaSem'))));
  const txtMeta = h('span', { class: 'meta-txt' }, meta ? t('metaProgresso', { a: Math.min(feitos, meta), b: meta }) + (feitos >= meta ? ` · ${t('metaBatida')}` : '') : t('metaExplica'));
  sel.addEventListener('change', () => {
    E.definirMeta(Number(sel.value));
    const m = Number(sel.value);
    txtMeta.textContent = m ? t('metaProgresso', { a: Math.min(feitos, m), b: m }) + (feitos >= m ? ` · ${t('metaBatida')}` : '') : t('metaExplica');
    anunciar(txtMeta.textContent);
  });
  const blocoMeta = h('div', { class: 'meta-semana' },
    h('label', { for: 'meta-semana' }, t('metaRotulo')), sel, txtMeta,
    meta ? h('span', { class: 'meta-dots', 'aria-hidden': 'true' }, Array.from({ length: meta }, (_, i) => h('i', { class: i < feitos ? 'on' : '' }))) : null);
  let corpo;
  if (devidas.length) {
    const n = Math.min(devidas.length, POR_SESSAO);
    corpo = h('div', { class: 'rev-cta' },
      h('p', {}, h('b', {}, t('revHoje', { n })), ' ', t('revHojeTx')),
      h('a', { class: 'btn', href: '#/revisao' }, ic('play'), t('revComecar')));
  } else if (disp.length) {
    const em = proximaRevisaoEm(C);
    corpo = h('div', { class: 'rev-cta' }, h('p', {}, t('revNada', { n: em })), h('a', { class: 'btn alt mini', href: '#/revisao' }, t('revTreino')));
  } else {
    corpo = h('div', { class: 'rev-cta' }, h('p', {}, t('revVazio')));
  }
  return h('section', { class: 'revisao-cartao largura', 'aria-labelledby': 'rev-t' },
    h('h2', { id: 'rev-t' }, ic('luz'), t('revTitulo')), corpo, blocoMeta);
}

// Tela de revisão: uma pergunta por vez
export function telaRevisao(main, C, { aoSair }) {
  let fila = itensDevidos(C).slice(0, POR_SESSAO);
  const treino = !fila.length;
  if (treino) fila = embaralhar(itensDisponiveis(C), String(Date.now())).slice(0, POR_SESSAO);
  const total = fila.length;
  let i = 0, deprimeira = 0;
  const cab = h('div', { class: 'etapa-cab' },
    h('p', { class: 'kicker' }, treino ? t('revTreino') : t('revTitulo')),
    h('h1', { tabindex: '-1' }, treino ? t('revTreinoTitulo') : t('revTituloTela')),
    h('p', { class: 'instrucao' }, t('revInstrucao')));
  const palco = h('div', { class: 'palco revisao-palco' });
  limpar(main).append(h('article', { class: 'largura estreita revisao' }, cab, palco));
  if (!total) { palco.append(h('p', {}, t('revVazio')), h('a', { class: 'btn', href: '#/mapa' }, t('voltarMapa'))); return; }

  function mostrar() {
    limpar(palco);
    const it = fila[i];
    let primeira = true;
    const prog = h('p', { class: 'rev-prog', 'aria-live': 'polite' }, t('revProg', { a: i + 1, b: total }), ' · ', h('span', { class: 'small' }, tx(it.missao.titulo)));
    const prox = h('div', { class: 'acoes', hidden: true }, h('button', { class: 'btn', onclick: () => { i++; i < total ? mostrar() : fim(); palco.querySelector('h2,button')?.focus(); } }, i + 1 < total ? t('proximaEtapa') : t('revVerResultado'), ic('seta')));
    const esc = escolha({
      opcoes: it.opcoes, rotulo: tx(it.pergunta), embaralhar: it.id.startsWith('cad:'),
      aoResponder: (op, _k, area) => {
        limpar(area);
        if (op.ok) {
          if (primeira) { deprimeira++; E.responderRevisao(it.id, true); }
          area.append(retorno('ok', t('certo'), tx(op.fb)));
          som('ok');
          prox.hidden = false; prox.querySelector('button').focus();
          return true;
        }
        if (primeira) E.responderRevisao(it.id, false);
        primeira = false;
        area.append(retorno('nao', t('aindaNao'), tx(op.fb)));
        som('erro');
        return false;
      },
    });
    palco.append(prog, h('h2', { tabindex: '-1', class: 'rev-pergunta' }, tx(it.pergunta)), esc.el, prox);
  }

  function fim() {
    limpar(palco);
    E.registrarAtividade();
    const xp = E.xpRevisao();
    ev('treino', { acertou: deprimeira === total, detalhe: `${deprimeira}/${total}${treino ? ':livre' : ''}` });
    som('fim');
    const em = proximaRevisaoEm(C);
    palco.append(
      fala('echo', { pt: `${deprimeira} de ${total} de primeira. Bip! Cada resposta lembrada agora volta mais tarde, cada vez mais espaçada.`, en: `${deprimeira} of ${total} right first time. Beep! Each answer you remember now comes back later, further apart each time.` }, C.personagens),
      h('p', { class: 'xp-grande' }, xp ? t('xpGanho', { n: xp }) : t('revXpHoje')),
      em != null ? h('p', {}, t('revProxima', { n: em })) : null,
      h('div', { class: 'acoes' }, h('a', { class: 'btn', href: '#/mapa' }, t('voltarMapa'))));
    anunciar(L(`Revisão concluída: ${deprimeira} de ${total} de primeira.`, `Review done: ${deprimeira} of ${total} right first time.`));
  }
  mostrar();
}
