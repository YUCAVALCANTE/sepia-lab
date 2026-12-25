// Sepia.lab · nível avançado: a Fossa (#/fossa). Um corte da fossa abaixo do observatório: o cabo desce, a Echo desce com ele,
// e cada estação mostra um bicho real do mar profundo.
import { h, ic, fala } from '../ui.js';
import { L, num, tx } from '../i18n.js';
import * as E from '../estado.js';
import { cursoCompleto } from '../certificado.js';
import { MISSOES } from '../../conteudo/avancado/indice.js';
import { pranchaFossa, legendaFossa } from './especies.js';
import { telaMergulho, zona } from './missao.js';

const D = a => L(a[0], a[1]);
const metros = n => `${num(n, 0)} m`;
const ZONAS = [
  ['talude', ['Talude', 'The slope'], ['A luz do sol já ficou para trás. Aqui os programas ganham funções e provas.', 'Sunlight is already behind us. Here programs gain functions and tests.']],
  ['fontes', ['Fontes hidrotermais', 'Hydrothermal vents'], ['Água acima de 300 °C e vida que não precisa do sol. Aqui os dados viram evidência.', 'Water above 300 °C and life that needs no sun. Here data become evidence.']],
  ['planicie', ['Planície abissal', 'Abyssal plain'], ['Lama fina, silêncio e modelos construídos do zero.', 'Fine mud, silence and models built from scratch.']],
  ['fundo', ['Fundo da fossa', 'Bottom of the trench'], ['Quase nada desce até aqui. É onde se assina a decisão.', 'Almost nothing comes down here. This is where the decision is signed.']],
];

// Uma estação abre quando a missão principal do mundo dela foi concluída (ou a pessoa mostrou no diagnóstico que já sabe),
// quando o curso está completo ou quando já há trabalho nela. Fechada, ela diz qual mundo falta.
export function aberta(m, C) {
  const w = C.mundos.find(x => x.n === m.mundo), id = w?.missoes[0], a = E.estado().avancado?.[m.id];
  return !!(E.estado().missoes[id]?.concluida || E.sabePeloDiagnostico(id) || a?.concluida || Object.keys(a?.etapas || {}).length || cursoCompleto(C));
}

export function abrirMergulho(main, C, id) {
  const i = MISSOES.findIndex(m => m.id === id);
  if (i < 0 || !aberta(MISSOES[i], C)) { location.hash = '#/fossa'; return null; }
  telaMergulho(main, MISSOES[i], { proxima: MISSOES.slice(i + 1).find(m => aberta(m, C) && !E.avancada(m.id).concluida), personagens: C.personagens });
  return D(MISSOES[i].titulo);
}

export function telaFossa(main, C) {
  const st = m => E.avancada(m.id), feitas = MISSOES.filter(m => st(m).concluida), fundo = Math.max(0, ...feitas.map(m => m.prof));
  const abertas = MISSOES.filter(m => aberta(m, C));
  const vez = abertas.find(m => !st(m).concluida && (st(m).passo > 0 || Object.keys(st(m).etapas || {}).length)) || abertas.find(m => !st(m).concluida);
  const estacao = m => {
    const a = st(m), ab = aberta(m, C), n = m.etapas.filter(e => a.etapas?.[e.id]?.ok).length, w = C.mundos.find(x => x.n === m.mundo), missao = C.missoes[w.missoes[0]];
    const estado = a.concluida ? L('Conquistada', 'Conquered') : n ? L(`${n} de ${m.etapas.length} etapas`, `${n} of ${m.etapas.length} steps`) : ab ? `${m.min} min` : L('Fechada', 'Closed');
    const miolo = [h('span', { class: 'est-bicho', 'aria-hidden': 'true' }, pranchaFossa(m.n)), h('span', { class: 'est-texto' },
      h('span', { class: 'est-n' }, L(`Estação ${m.n}`, `Station ${m.n}`), h('span', { class: 'est-estado' }, a.concluida ? ic('ok') : null, estado)),
      h('span', { class: 'est-nome' }, D(m.titulo)), h('span', { class: 'est-resumo' }, D(m.resumo)))];
    return h('li', { class: `est ${a.concluida ? 'feita' : ''} ${ab ? '' : 'fechada'} ${m === vez ? 'vez' : ''}` },
      h('span', { class: 'est-prof' }, h('span', { class: 'sr' }, L('Profundidade: ', 'Depth: ')), metros(m.prof)),
      m === vez ? h('img', { class: 'echo-desce', src: 'img/pranchas/echo.webp', alt: '', width: 120, height: 120 }) : null,
      ab ? h('a', { class: 'est-corpo', href: `#/fossa/${m.id}` }, miolo) : h('div', { class: 'est-corpo' }, miolo),
      h('div', { class: 'est-pe' }, legendaFossa(m.n), ab ? null : h('p', { class: 'est-falta' }, L('Abre com o ', 'Opens with '), h('a', { href: `#/missao/${missao.id}` }, `${L('Mundo', 'World')} ${m.mundo}: ${tx(missao.titulo)}`), '.')));
  };
  const convite = feitas.length === MISSOES.length ? L('Você chegou ao fundo. As 15 estações estão conquistadas; volte a qualquer uma para tentar um caminho diferente.', 'You reached the bottom. All 15 stations are conquered; go back to any of them to try a different path.')
    : vez ? L(`O cabo está pronto. Próxima parada: ${metros(vez.prof)}, estação “${vez.titulo[0]}”.`, `The cable is ready. Next stop: ${metros(vez.prof)}, station “${vez.titulo[1]}”.`)
      : L('O cabo só desce até onde o observatório já entende. Conclua um dos mundos e a estação dele acende aqui.', 'The cable only goes down as far as the observatory already understands. Complete one of the worlds and its station lights up here.');
  main.replaceChildren(h('div', { class: 'fossa' },
    h('header', { class: 'fossa-cab largura' },
      h('div', {}, h('p', { class: 'kicker' }, L('Nível avançado', 'Advanced level')), h('h1', { tabindex: '-1' }, L('A Fossa', 'The Trench')),
        h('p', { class: 'corrido' }, L('Abaixo do Nereida o chão termina. No curso você leu programas; aqui você escreve. O pseudocódigo dos mundos agora roda, e cada estação confere a sua função em casos que você não vê.', 'Below Nereida the ground ends. In the course you read programs; here you write them. The pseudocode from the worlds now runs, and each station checks your function on cases you cannot see.')),
        h('p', {}, L('Toda estação leva de 35 a 90 minutos e termina com um problema quase sem apoio. Não vale XP nem muda o certificado: a recompensa é a profundidade.', 'Every station takes 35 to 90 minutes and ends with a problem with almost no support. It gives no XP and does not change the certificate: the reward is depth.')),
        vez ? h('a', { class: 'btn grande', href: `#/fossa/${vez.id}` }, L(`Descer a ${metros(vez.prof)}`, `Go down to ${metros(vez.prof)}`), ic('baixo')) : h('a', { class: 'btn grande', href: '#/mapa' }, L('Voltar ao mapa', 'Back to the map'))),
      h('div', { class: 'fossa-leitura' }, h('p', { class: 'batimetro' }, h('span', {}, L('Profundidade alcançada', 'Depth reached')), h('b', {}, metros(fundo)), h('span', {}, L(`${feitas.length} de ${MISSOES.length} estações`, `${feitas.length} of ${MISSOES.length} stations`))), fala('marea', { pt: convite, en: convite }, C.personagens))),
    ZONAS.map(([z, nome, texto]) => { const ms = MISSOES.filter(m => zona(m.prof) === z); return h('section', { class: `zona zona-${z}`, 'aria-labelledby': `z-${z}` },
      h('div', { class: 'zona-cab' }, h('h2', { id: `z-${z}` }, D(nome)), h('p', {}, D(texto))),
      h('ol', { class: `estacoes ${ms.every(m => st(m).concluida) ? 'aceso' : ''}` }, ms.map(estacao))); }),
    feitas.length === MISSOES.length ? h('p', { class: 'fossa-selo' }, ic('ok'), L('Nível avançado completo: 20 missões + 15 avançadas', 'Advanced level complete: 20 missions + 15 advanced')) : null));
}
