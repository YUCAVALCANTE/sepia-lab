// Sepia.lab: diagnóstico opcional (GDD, cap. 5 e 8). Uma pergunta por mundo, a mesma da lição curta.
// Acertar marca o mundo como "já sei": o mapa sugere seguir adiante, a missão continua aberta
// e os conceitos dele entram na revisão espaçada. Dá para parar quando quiser.

import { t, tx } from './i18n.js';
import { h, ic, escolha, retorno, anunciar, som, limpar } from './ui.js';
import * as E from './estado.js';
import { ev } from './metricas.js';

export function telaDiagnostico(main, C, { aoSair }) {
  const ids = C.ordem.filter(id => C.licoes[id] && C.missoes[id] && !C.missoes[id].integradora);
  const resultado = {}; // id -> true/false
  let i = 0;
  const palco = h('div', { class: 'palco diagnostico-palco' });
  const cab = h('div', { class: 'etapa-cab' },
    h('p', { class: 'kicker' }, t('diagKicker')),
    h('h1', { tabindex: '-1' }, t('diagTitulo')),
    h('p', { class: 'instrucao' }, t('diagIntro', { n: ids.length })));
  limpar(main).append(h('article', { class: 'largura estreita diagnostico' }, cab, palco));

  function inicio() {
    limpar(palco).append(
      h('ul', { class: 'diag-regras' }, ['diagR1', 'diagR2', 'diagR3'].map(k => h('li', {}, t(k)))),
      h('div', { class: 'acoes esq' },
        h('button', { class: 'btn', onclick: () => { mostrar(); palco.querySelector('h2')?.focus(); } }, t('diagComecar'), ic('seta')),
        h('button', { class: 'btn fantasma', onclick: aoSair }, t('voltarMapa'))));
  }

  function mostrar() {
    limpar(palco);
    const id = ids[i], m = C.missoes[id], L = C.licoes[id];
    const w = C.mundos.find(x => x.missoes.includes(id));
    const seguir = (sabe) => {
      resultado[id] = sabe;
      E.marcarDiagnostico(id, sabe);
      i++;
      if (i < ids.length) { mostrar(); palco.querySelector('h2')?.focus(); } else fim();
    };
    const prox = h('div', { class: 'acoes', hidden: true });
    const esc = escolha({
      opcoes: L.teste.opcoes, rotulo: tx(L.teste.pergunta),
      aoResponder: (op, _k, area) => {
        limpar(area);
        area.append(retorno(op.ok ? 'ok' : 'nao', op.ok ? t('certo') : t('aindaNao'), tx(op.fb)));
        som(op.ok ? 'ok' : 'erro');
        ev('resposta', { licao: 'diagnostico', exercicio: `${m.mundo}.diag`, acertou: !!op.ok });
        limpar(prox).append(h('button', { class: 'btn', onclick: () => seguir(!!op.ok) }, i + 1 < ids.length ? t('diagProxima') : t('revVerResultado'), ic('seta')));
        prox.hidden = false; prox.querySelector('button').focus();
        return true; // uma tentativa só: é um diagnóstico, não um exercício
      },
    });
    palco.append(
      h('p', { class: 'rev-prog', 'aria-live': 'polite' }, t('revProg', { a: i + 1, b: ids.length }), ' · ', h('span', { class: 'small' }, `${t('mundo')} ${String(w?.n ?? m.mundo).padStart(2, '0')} · ${tx(w?.competencia) || tx(m.titulo)}`)),
      h('h2', { tabindex: '-1', class: 'rev-pergunta' }, tx(L.teste.pergunta)),
      esc.el, prox,
      h('div', { class: 'acoes esq diag-atalhos' },
        h('button', { class: 'btn alt mini', onclick: () => seguir(false) }, t('diagNaoSei')),
        h('button', { class: 'btn fantasma mini', onclick: fim }, t('diagParar'))));
  }

  function fim() {
    const sabidos = Object.keys(resultado).filter(id => resultado[id]);
    const comeco = C.ordem.map(id => C.missoes[id]).find(m => m && !E.estado().missoes[m.id]?.concluida && !E.sabePeloDiagnostico(m.id));
    ev('treino', { licao: 'diagnostico', acertou: sabidos.length > 0, detalhe: `diag:${sabidos.length}/${Object.keys(resultado).length}` });
    limpar(palco).append(
      h('h2', { tabindex: '-1' }, t('diagFim', { a: sabidos.length, b: Object.keys(resultado).length })),
      h('p', {}, sabidos.length ? t('diagFimTx') : t('diagFimNada')),
      sabidos.length ? h('ul', { class: 'diag-sabidos' }, sabidos.map(id => h('li', {}, ic('ok'), tx(C.missoes[id].titulo)))) : null,
      h('div', { class: 'acoes esq' },
        comeco ? h('a', { class: 'btn', href: `#/missao/${comeco.id}` }, t('diagComecarPor', { m: tx(comeco.titulo) }), ic('seta')) : null,
        h('a', { class: 'btn alt', href: '#/mapa' }, t('voltarMapa'))));
    palco.querySelector('h2')?.focus();
    anunciar(t('diagFim', { a: sabidos.length, b: Object.keys(resultado).length }));
  }

  inicio();
}
