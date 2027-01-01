// Sepia.lab: entrada do jogo. Carrega o conteúdo, aplica os ajustes e troca de tela pelo endereço (#/...).
import { t, tx, setLang, getLang, langInicial, L } from './i18n.js';
import { h, ic, anunciar, limpar, fala, som, srcSepia } from './ui.js';
import { aplicarAudio } from './audio.js';
import { vozDoBicho, ligarVoz } from './voz.js';
import { andarNoMapa } from './caminho.js';
import * as E from './estado.js';
import { telaMissao } from './motor.js';
import { iniciarConta, botaoConta, usuario, telaDeConsulta } from './conta.js';
import { progressoConquistas, seloSVG } from './conquistas.js';
import { cartaoRevisao, telaRevisao, itensDevidos } from './revisao.js';
import { rota, especime, legendaEspecime, mostrador, vitrine, escotilhaSepia } from './observatorio.js';
import { telaOficina, resumoOficina, oficinaDoMundo } from './oficina.js';
import { iniciarMetricas } from './metricas.js';
import { telaDiagnostico } from './diagnostico.js';
import { telaCertificado, eixoCompleto, baixarPortfolio, cursoCompleto } from './certificado.js';

const C = { mundos: null, eixos: null, ordem: [], missoes: {}, personagens: {}, biblioteca: [], licoes: {} };
const app = document.getElementById('app');
// O nível avançado (editor, interpretador e 15 missões) só é baixado quando alguém abre a Fossa.
const fossa = () => import('./avancado/fossa.js');

async function json(caminho) {
  const r = await fetch(caminho, { cache: 'no-cache' });
  if (!r.ok) throw new Error(caminho);
  return r.json();
}

async function carregarConteudo() {
  const [m, p, b, l] = await Promise.all([json('conteudo/mundos.json'), json('conteudo/personagens.json'), json('conteudo/biblioteca.json'), json('conteudo/licoes.json')]);
  C.mundos = m.mundos; C.eixos = m.eixos; C.ordem = m.ordemSugerida;
  C.personagens = p; C.biblioteca = b.conceitos; C.licoes = l.licoes;
  const ids = [...new Set(m.mundos.flatMap(w => w.missoes))];
  const lista = await Promise.all(ids.map(id => json(`conteudo/missoes/${id}.json`)));
  lista.forEach(d => { C.missoes[d.id] = d; });
}

// ---------- ajustes visuais ----------
// clicar no bicho, em qualquer tela, faz ele falar
document.addEventListener('click', e => { if (e.target.closest?.('.ab-sepia, .escotilha-vidro, .fala-sepia .retrato')) vozDoBicho(); });
function aplicarAjustes() {
  const a = E.estado().ajustes;
  ligarVoz(a.somBicho ?? a.efeitos); // quem já jogava sem som continua sem som
  const r = document.documentElement;
  r.classList.toggle('texto-maior', a.texto === 'maior');
  r.classList.toggle('texto-grande', a.texto === 'grande');
  r.classList.toggle('contraste', !!a.contraste);
  r.classList.toggle('calmo', !!a.movimento);
  r.classList.toggle('sem-particulas', !a.particulas);
}

function particulas() {
  const camada = document.getElementById('particulas');
  if (!camada || camada.childElementCount) return;
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('span');
    p.style.left = `${Math.random() * 100}%`;
    p.style.top = `${Math.random() * 100}%`;
    p.style.setProperty('--d', `${14 + Math.random() * 18}s`);
    p.style.setProperty('--a', `${-Math.random() * 20}s`);
    p.style.setProperty('--s', `${2 + Math.random() * 3}px`);
    camada.append(p);
  }
}

// ---------- topo ----------
function topo(ativa) {
  const st = E.estado();
  const link = (rota, nome, icone) => h('a', { href: `#/${rota}`, class: 'nav-link', 'aria-current': ativa === rota ? 'page' : null }, ic(icone), h('span', {}, nome));
  return h('header', { class: 'topo' },
    h('div', { class: 'topo-in' },
      h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': t('voltarCF') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
      h('a', { class: 'marca', href: '#/mapa', 'aria-label': 'Sepia.lab' },
        h('img', { src: 'img/icone.svg', alt: '', width: 40, height: 40 }),
        h('span', {}, 'Sepia', h('b', {}, '.lab'))),
      h('nav', { 'aria-label': L('Principal', 'Main') }, link('mapa', t('mapa'), 'mapa'), link('caderno', t('caderno'), 'caderno'), link('biblioteca', t('biblioteca'), 'biblioteca')),
      h('span', { class: 'xp', title: t('xpNota') }, `${st.xp} ${t('xp')}`),
      h('div', { class: 'idioma', role: 'group', 'aria-label': t('idioma') },
        ['pt', 'en'].map(l => h('button', { 'aria-pressed': String(getLang() === l), lang: l === 'pt' ? 'pt-BR' : 'en', onclick: () => trocarLang(l) }, l.toUpperCase()))),
      botaoSom(),
      botaoConta(),
      h('button', { class: 'icbtn', 'aria-label': t('ajustes'), onclick: abrirAjustes }, ic('ajustes'))));
}

function botaoSom() {
  const a = E.estado().ajustes;
  const ligado = () => a.ambiente || a.efeitos || (a.somBicho ?? a.efeitos); // este botão cala tudo; na engrenagem cada som tem o seu
  const b = h('button', { class: 'icbtn', 'aria-pressed': String(ligado()), 'aria-label': t('somBotao'), title: t('somBotao') }, ic(ligado() ? 'somLig' : 'somDes'));
  b.addEventListener('click', () => {
    const novo = !ligado();
    a.ambiente = novo; a.efeitos = novo; a.somBicho = novo; E.salvar(); ligarVoz(novo);
    aplicarAudio(a, true);
    b.setAttribute('aria-pressed', String(novo));
    b.replaceChildren(ic(novo ? 'somLig' : 'somDes'));
    anunciar(novo ? t('somLigado') : t('somDesligado'));
    if (novo) som('bolhas');
  });
  return b;
}

function trocarLang(l) {
  E.estado().lang = l;
  E.salvar();
  setLang(l);
  rotear();
}

function rodape() {
  return h('footer', { class: 'rodape' },
    h('p', {}, h('a', { href: '#/sobre' }, t('sobre')), ' · ', h('a', { href: 'https://github.com/YUCAVALCANTE/sepia-lab' }, t('codigo')), ' · ', h('a', { href: '/code-fauna/' }, t('colecao'))),
    h('p', { class: 'small' }, h('a', { href: '/code-fauna/privacidade/' + (getLang() === 'en' ? '#en' : '') }, t('privacidade')), ' · ', h('a', { href: '/code-fauna/termos/' + (getLang() === 'en' ? '#en' : '') }, t('termos'))),
    h('p', { class: 'small' }, 'Code Fauna · Different worlds. Different languages. One journey.'));
}

function pagina(ativa, ...conteudo) {
  limpar(app).append(topo(ativa), h('main', { id: 'conteudo', tabindex: '-1' }, ...conteudo), rodape());
}

// ---------- telas ----------
// A Sepia, a sonda e o módulo N-03 sobre o fundo do mar, tudo em pontilhado.
function cenaAbertura(alt) {
  const peca = (nome, w, hh, classe) => h('img', { src: `img/pranchas/${nome}.webp`, alt: '', width: w, height: hh, class: classe, draggable: 'false' });
  return h('div', { class: 'abertura-arte', role: 'img', 'aria-label': alt },
    h('i', { class: 'sonar' }), h('i', { class: 'sonar s2' }), h('i', { class: 'sonar s3' }),
    peca('mundo-02', 500, 500, 'ab-medusa'), peca('mundo-01', 500, 500, 'ab-lanterna'), peca('mundo-01', 500, 500, 'ab-lanterna l2'),
    peca('cupula', 575, 515, 'ab-cupula'), peca('echo', 500, 500, 'ab-echo'), peca('sepia', 860, 475, 'ab-sepia'));
}

function telaAbertura() {
  limpar(app).append(h('main', { id: 'conteudo', class: 'abertura', tabindex: '-1' },
    cenaAbertura(L('O observatório submarino Nereida, com a sépia Sepia entre anéis de sonar e a sonda Echo iluminando leituras no fundo do mar.', 'The Nereida undersea observatory, with Sepia the cuttlefish among sonar rings and the Echo probe lighting up readings on the seabed.')),
    h('div', { class: 'abertura-texto' },
      h('a', { class: 'voltar-cf abertura-voltar', href: '/code-fauna/', 'aria-label': t('voltarCF') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { 'aria-hidden': 'true' }, ' Code Fauna')),
      h('div', { class: 'idioma claro', role: 'group', 'aria-label': t('idioma') },
        ['pt', 'en'].map(l => h('button', { 'aria-pressed': String(getLang() === l), onclick: () => trocarLang(l) }, l === 'pt' ? 'Português' : 'English'))),
      h('p', { class: 'kicker' }, t('welKicker')),
      h('h1', {}, 'Sepia', h('span', {}, '.lab')),
      h('p', { class: 'slogan', lang: 'en' }, t('welSlogan')),
      h('p', { class: 'lead' }, t('welTitulo')),
      h('p', {}, t('welTexto')),
      h('div', { class: 'acoes' },
        h('a', { class: 'btn grande', href: `#/missao/${C.ordem[0]}`, onclick: () => { E.estado().viuAbertura = true; E.salvar(); } }, t('welComecar'), ic('seta')),
        h('a', { class: 'btn alt grande', href: '#/mapa', onclick: () => { E.estado().viuAbertura = true; E.salvar(); } }, t('welMapa'))),
      h('p', { class: 'small' }, t('welSemConta')),
      h('p', { class: 'small aviso' }, ic('info'), t('welAviso')))));
}

function proximaMissao() {
  const st = E.estado().missoes;
  const lista = C.ordem.map(id => C.missoes[id]);
  // primeiro a missão que ficou pela metade; depois a próxima não concluída
  return lista.find(m => st[m.id]?.passo > 0 && !st[m.id]?.concluida) || lista.find(m => !st[m.id]?.concluida && !E.sabePeloDiagnostico(m.id)) || lista.find(m => !st[m.id]?.concluida);
}

// Mundos cuja missão principal foi concluída
function mundosFeitos() {
  const st = E.estado().missoes;
  return new Set(C.mundos.filter(w => w.missoes[0] && st[w.missoes[0]]?.concluida).map(w => w.n));
}
const conquistasAtuais = () => progressoConquistas(mundosFeitos()).filter(c => c.ganha);

// Quantas etapas a missão tem (abertura não conta), para "etapa 2 de 4"
const etapasDe = m => m.etapas.length + 1;

function painelConquistas() {
  const lista = progressoConquistas(mundosFeitos());
  return h('section', { class: 'conquistas largura', 'aria-labelledby': 'cq-t' },
    h('h2', { id: 'cq-t' }, t('conquistas')),
    h('p', { class: 'small vitrines-intro' }, t('vitrinesIntro')),
    h('ul', { class: 'vitrines' }, lista.map(c => vitrine(c, seloSVG, tx(c.nome), c.ganha ? tx(c.desc) : t('faltamMundos', { n: c.total - c.feitos, a: c.feitos, b: c.total })))));
}

// Painel de instrumentos do observatório: mostradores com o progresso e, ao lado, a revisão do dia.
function painelInstrumentos() {
  const st = E.estado();
  const feitos = mundosFeitos().size;
  const selos = progressoConquistas(mundosFeitos()).filter(c => c.ganha).length;
  const devidas = Math.min(itensDevidos(C).length, 5);
  const teto = Math.max(500, Math.ceil((st.xp + 1) / 500) * 500);
  return h('section', { class: 'instrumentos largura', 'aria-labelledby': 'inst-t' },
    h('h2', { id: 'inst-t', class: 'sr' }, t('instrumentos')),
    h('div', { class: 'console' },
      h('div', { class: 'mostradores' },
        mostrador({ valor: feitos, max: C.mundos.length, leitura: `${feitos}/${C.mundos.length}`, rotulo: t('instModulos') }),
        mostrador({ valor: selos, max: 5, leitura: `${selos}/5`, rotulo: t('instSelos'), cor: 'coral' }),
        mostrador({ valor: devidas, max: 5, leitura: String(devidas), rotulo: t('instRevisoes'), cor: 'petroleo' }),
        mostrador({ valor: st.xp, max: teto, leitura: String(st.xp), rotulo: t('instEnergia') })),
      cartaoRevisao(C)));
}

// O fim do mapa é a borda da Fossa: a entrada do nível avançado fica sempre à vista.
function painelFossa() {
  const n = E.avancadasFeitas();
  return h('section', { class: 'fossa-borda largura', 'aria-labelledby': 'fb-t' },
    h('div', { class: 'fossa-borda-in' },
      ['02', '11', '15'].map(k => h('img', { class: `fb-bicho fb-${k}`, src: `img/pranchas/fossa-${k}.webp`, alt: '', width: 500, height: 500, loading: 'lazy', decoding: 'async' })),
      h('div', { class: 'fb-texto' },
        h('p', { class: 'kicker' }, t('fossaKicker')), h('h2', { id: 'fb-t' }, t('fossaTitulo')), h('p', {}, t('fossaTexto')),
        n ? h('p', { class: 'fb-conta' }, t('fossaFeitas', { n, b: E.AVANCADAS })) : null,
        h('a', { class: 'btn grande', href: '#/fossa' }, t('fossaDescer'), ic('baixo')))));
}

function telaMapa() {
  const st = E.estado();
  const prox = proximaMissao();
  const passoProx = prox && st.missoes[prox.id]?.passo;
  const destaque = prox
    ? h('a', { class: 'btn grande', href: `#/missao/${prox.id}` }, passoProx ? t('continuarDeOnde', { m: tx(prox.titulo) }) : t('continuar', { m: tx(prox.titulo) }), ic('seta'))
    : h('div', {}, h('p', { class: 'tudo-feito' }, t('tudoFeito')), cursoCompleto(C) ? h('a', { class: 'btn grande', href: '#/certificado/curso' }, ic('ok'), t('certCursoVer')) : null);
  const secoes = C.eixos.map(eixo => {
    const mundos = C.mundos.filter(w => w.eixo === eixo.id);
    const feitos = mundos.filter(w => st.missoes[w.missoes[0]]?.concluida).length;
    return h('section', { class: `eixo eixo-${eixo.id}`, 'aria-labelledby': `eixo-${eixo.id}` },
      h('div', { class: `eixo-cab fundo-${C.eixos.indexOf(eixo) + 1}` },
        h('p', { class: 'kicker' }, tx(eixo.ato)),
        h('h2', { id: `eixo-${eixo.id}` }, tx(eixo.nome)),
        h('p', {}, tx(eixo.resumo)),
        h('div', { class: 'eixo-prog' },
          h('progress', { max: mundos.length, value: feitos, 'aria-label': t('progressoEixo', { a: feitos, b: mundos.length, e: tx(eixo.nome) }) }),
          h('span', {}, t('feitosDe', { a: feitos, b: mundos.length }))),
        eixoCompleto(C, eixo.id)
          ? h('a', { class: 'btn alt mini cert-link', href: `#/certificado/${eixo.id}` }, ic('ok'), t('certVer'))
          : h('p', { class: 'small cert-dica' }, t('certDica'))),
      h('ol', { class: 'modulos' }, mundos.map(w => cartaoMundo(w, st, w.missoes.includes(prox?.id)))));
  });
  pagina('mapa',
    h('div', { class: 'mapa-cab largura' },
      h('div', {}, h('h1', { tabindex: '-1' }, t('mapaTitulo')), h('p', {}, t('mapaIntro')),
        h('p', { class: 'small diag-link' }, ic('baixo'), ' ', h('a', { href: '#/fossa' }, t('fossaLink'))),
        h('p', { class: 'small diag-link' }, ic('luz'), ' ', h('a', { href: '#/diagnostico' }, st.diagnosticoFeito ? t('diagRefazer') : t('diagConvite')))),
      h('div', { class: 'mapa-sepia' }, escotilhaSepia('grande'), fala('sepia', prox ? { pt: `Próxima parada: ${prox.titulo.pt}. O que você espera encontrar lá?`, en: `Next stop: ${prox.titulo.en}. What do you expect to find there?` } : { pt: 'Você recuperou todas as capacidades do observatório. Que tal refazer uma transferência para ver o quanto ficou?', en: 'You have restored every capability of the observatory. How about redoing a transfer to see how much stuck?' }, C.personagens), destaque)),
    painelInstrumentos(),
    h('div', { class: 'largura observatorio' }, secoes),
    painelFossa(),
    painelConquistas());
  app.querySelectorAll('.modulos').forEach(rota);
  andarNoMapa(app.querySelector('.marco-anda'), [...app.querySelectorAll('.modulo[data-mundo]')].map(el => ({ id: el.dataset.mundo, el: el.querySelector('.mod-porta') })), app.querySelector('.modulo:has(.marco-anda)')?.dataset.mundo, { olha: 1 });
}

function cartaoMundo(w, st, aqui) {
  const ms = w.missoes.map(id => C.missoes[id]).filter(Boolean);
  const jogavel = ms.length > 0;
  const m = ms[0];
  const niv = m ? E.nivel(m.id, m) : 0;
  const concl = m && st.missoes[m.id]?.concluida;
  const passo = m && !concl && st.missoes[m.id]?.passo;
  const etapaAtual = passo ? Math.max(1, Math.min(etapasDe(m), passo)) : 0;
  const sabe = m && E.sabePeloDiagnostico(m.id);
  const estadoTxt = concl ? t('concluida') : passo ? t('emAndamento', { a: etapaAtual, b: etapasDe(m) }) : sabe ? t('jaSei') : jogavel ? t('jogavel') : t('planejado');
  return h('li', { class: `modulo ${jogavel ? 'jogavel' : 'planejado'} ${concl ? 'concluido' : ''} ${passo ? 'em-andamento' : ''} ${sabe ? 'sabido' : ''}`, 'data-mundo': w.n },
    h('a', { href: jogavel ? `#/missao/${m.id}` : `#/mundo/${w.id}`, class: 'modulo-link' },
      h('span', { class: 'mod-porta', 'aria-hidden': 'true' }, especime(w.n), aqui ? h('span', { class: 'marco-anda' }, h('img', { src: 'img/pranchas/sepia.webp', alt: '', width: 860, height: 475 })) : null), // a Sepia nada até o mundo da vez
      h('span', { class: 'mod-corpo' },
        h('span', { class: 'mod-num', 'aria-hidden': 'true' }, `${t('lamina')} ${String(w.n).padStart(2, '0')}`),
        h('span', { class: 'mod-nome' }, h('span', { class: 'sr' }, `${t('mundo')} ${w.n}: `), w.nome),
        legendaEspecime(w.n),
        h('span', { class: 'mod-comp' }, tx(w.competencia)),
        m ? h('span', { class: 'mod-missao' }, `${tx(m.titulo)} · ${t('minutos', { n: m.duracao })}`) : null),
      h('span', { class: 'mod-estado' }, estadoTxt,
        jogavel && niv ? h('span', { class: 'pips', 'aria-label': t('nivel', { n: niv }) }, [1, 2, 3, 4].map(k => h('i', { class: k <= niv ? 'on' : '' }))) : null)),
    // missões extras do mundo (as integradoras de cada ato)
    ms.slice(1).map(x => {
      const r = st.missoes[x.id];
      const est = r?.concluida ? t('concluida') : r?.passo ? t('emAndamento', { a: Math.max(1, Math.min(etapasDe(x), r.passo)), b: etapasDe(x) }) : t('minutos', { n: x.duracao });
      return h('a', { class: `modulo-extra${r?.concluida ? ' feito' : ''}`, href: `#/missao/${x.id}` }, ic(r?.concluida ? 'ok' : 'seta'), h('span', {}, x.integradora ? `${t('integradora')}: ${tx(x.titulo)}` : tx(x.titulo)), h('small', {}, est));
    }),
    // oficina livre do mundo: sem certo nem errado
    (() => {
      const o = resumoOficina(w.n);
      if (!o) return null;
      const tudo = o.feitas === o.total;
      return h('a', { class: `modulo-extra oficina-link${tudo ? ' feito' : ''}`, href: `#/oficina/${w.n}` }, ic(tudo ? 'ok' : 'onda'),
        h('span', {}, h('span', { class: 'sr' }, `${t('mundo')} ${w.n}: `), t('ofMapa')), h('small', {}, o.feitas ? t('ofMapaIdeias', { a: o.feitas, b: o.total }) : t('ofMapaTx')));
    })());
}

function telaMundo(id) {
  const w = C.mundos.find(x => x.id === id);
  if (!w) return navegar('mapa');
  const eixo = C.eixos.find(e => e.id === w.eixo);
  pagina('mapa', h('article', { class: 'largura estreita ficha-mundo' },
    h('a', { href: '#/mapa', class: 'link' }, ic('voltar'), t('voltarMapa')),
    h('p', { class: 'kicker' }, `${tx(eixo.nome)} · ${t('mundo')} ${String(w.n).padStart(2, '0')}`),
    h('h1', { tabindex: '-1' }, w.nome),
    h('p', { class: 'status-planejado' }, t('planejado')),
    h('p', {}, t('emConstrucaoTx')),
    h('dl', { class: 'ficha' },
      h('dt', {}, t('competencia')), h('dd', {}, tx(w.competencia)),
      h('dt', {}, t('conteudos')), h('dd', {}, tx(w.conteudos)),
      h('dt', {}, t('criterio')), h('dd', {}, tx(w.dominio)))));
}

function telaCaderno() {
  const st = E.estado();
  const feitas = C.ordem.map(id => C.missoes[id]).filter(m => st.missoes[m.id]?.concluida || st.missoes[m.id]?.previsoes?.length);
  const entradas = feitas.map(m => {
    const p = st.missoes[m.id];
    const n = E.nivel(m.id, m);
    const concl = p.caderno?.ok ? tx(m.caderno.opcoes[p.caderno.escolha].texto) : '—';
    return h('article', { class: 'entrada-caderno' },
      h('p', { class: 'kicker' }, `${t('mundo')} ${String(m.mundo).padStart(2, '0')} · ${t('niveis')[n]}`),
      h('h2', {}, tx(m.titulo)),
      h('p', { class: 'pergunta-caderno' }, tx(m.pergunta)),
      p.previsoes.length ? h('div', {}, h('h3', {}, t('suasPrevisoes')), h('ul', {}, p.previsoes.map(x => h('li', {}, x)))) : null,
      h('h3', {}, t('conclusao')), h('p', {}, concl),
      h('h3', {}, t('limites')), h('p', {}, tx(m.caderno.limites)),
      h('h3', {}, t('suasNotas')), h('p', { class: 'notas' }, st.notas[m.id] || t('semNotas')));
  });
  pagina('caderno', h('div', { class: 'largura estreita caderno-geral' },
    h('h1', { tabindex: '-1' }, t('cadernoTitulo')),
    h('p', {}, t('cadernoGeralIntro')),
    feitas.length ? h('div', { class: 'acoes esq' }, h('button', { class: 'btn alt mini', onclick: () => exportarCaderno(feitas) }, ic('baixar'), t('exportar')), h('button', { class: 'btn alt mini', onclick: () => baixarPortfolio(C) }, ic('baixar'), t('portBaixar'))) : null,
    entradas.length ? entradas : h('p', { class: 'vazio' }, t('cadernoVazio')),
    notasOficinas()));
}

function notasOficinas() {
  const ofs = E.estado().oficinas || {};
  const com = C.mundos.filter(w => ofs[w.n]?.nota?.trim());
  if (!com.length) return null;
  return h('section', { class: 'notas-oficinas' }, h('h2', {}, t('ofCaderno')), com.map(w => h('article', { class: 'entrada-caderno' },
    h('p', { class: 'kicker' }, `${t('mundo')} ${String(w.n).padStart(2, '0')} · ${t('ofLivre')}`),
    h('h3', {}, tx(oficinaDoMundo(w.n).titulo)), h('p', { class: 'notas' }, ofs[w.n].nota))));
}

function exportarCaderno(feitas) {
  const st = E.estado();
  const linhas = [`# Sepia.lab · ${t('cadernoTitulo')}`, ''];
  feitas.forEach(m => {
    const p = st.missoes[m.id];
    linhas.push(`## ${tx(m.titulo)}`, '', `**${t('pergunta')}:** ${tx(m.pergunta)}`, '');
    if (p.previsoes.length) { linhas.push(`**${t('suasPrevisoes')}:**`); p.previsoes.forEach(x => linhas.push(`- ${x}`)); linhas.push(''); }
    if (p.caderno?.ok) linhas.push(`**${t('conclusao')}:** ${tx(m.caderno.opcoes[p.caderno.escolha].texto)}`, '');
    linhas.push(`**${t('limites')}:** ${tx(m.caderno.limites)}`, '');
    if (st.notas[m.id]) linhas.push(`**${t('suasNotas')}:** ${st.notas[m.id]}`, '');
  });
  const a = h('a', { href: URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/markdown' })), download: 'sepia-lab-caderno.md' });
  document.body.append(a); a.click(); a.remove();
}

function telaBiblioteca(foco) {
  const busca = h('input', { type: 'search', id: 'busca', placeholder: t('buscar'), 'aria-label': t('buscar') });
  const lista = h('div', { class: 'conceitos' });
  const porEixo = { logica: [1, 6], dados: [7, 12], ia: [13, 18] };
  function render() {
    const q = busca.value.trim().toLowerCase();
    limpar(lista);
    let total = 0;
    for (const eixo of C.eixos) {
      const [a, b] = porEixo[eixo.id];
      const cs = C.biblioteca.filter(c => c.mundo >= a && c.mundo <= b && (!q || `${tx(c.nome)} ${tx(c.def)}`.toLowerCase().includes(q)));
      if (!cs.length) continue;
      total += cs.length;
      lista.append(h('h2', {}, tx(eixo.nome)), h('div', { class: 'grade-conceitos' }, cs.map(c => h('article', { class: 'conceito', id: `c-${c.id}`, tabindex: '-1' },
        h('p', { class: 'kicker' }, `${t('mundo')} ${String(c.mundo).padStart(2, '0')} · ${C.mundos.find(w => w.n === c.mundo)?.nome || ''}`),
        h('h3', {}, tx(c.nome)), h('p', {}, tx(c.def)), h('p', { class: 'exemplo' }, h('strong', {}, `${t('exemplo')}: `), tx(c.ex))))));
    }
    if (!total) lista.append(h('p', { class: 'vazio' }, t('nenhum')));
  }
  busca.addEventListener('input', render);
  render();
  pagina('biblioteca', h('div', { class: 'largura biblioteca' }, h('h1', { tabindex: '-1' }, t('bibTitulo')), h('p', {}, t('bibIntro')), busca, lista));
  if (foco) setTimeout(() => { const el = document.getElementById(`c-${foco}`); if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); el.classList.add('destacado'); } }, 50);
}

function telaSobre() {
  pagina('sobre', h('article', { class: 'largura estreita sobre' },
    h('h1', { tabindex: '-1' }, t('sobreTitulo')),
    h('img', { src: srcSepia(), alt: '', class: 'sobre-sepia' }),
    h('p', {}, t('sobre1')), h('p', {}, t('sobre2')), h('p', {}, t('sobre3')), h('p', {}, t('sobre4')),
    h('h2', {}, L('Personagens', 'Characters')),
    h('ul', { class: 'personagens' }, Object.entries(C.personagens).map(([k, p]) => h('li', {}, fala(k, p.descricao, C.personagens))))));
}

// ---------- ajustes ----------
function abrirAjustes() {
  const a = E.estado().ajustes;
  const voltarFoco = document.activeElement;
  const fechar = () => { dlg.close(); dlg.remove(); voltarFoco?.focus?.(); };
  a.somBicho ??= a.efeitos;
  const volume = (chave, rotulo) => {
    const id = 'aj-' + chave;
    const r = h('input', { type: 'range', id, min: 0, max: 100, step: 5, value: a[chave] ?? 50 });
    r.addEventListener('input', () => { a[chave] = Number(r.value); aplicarAudio(a, true); });
    r.addEventListener('change', () => { E.salvar(); if (chave === 'volEfeitos') som('ok'); });
    return h('div', { class: 'aj-linha aj-vol' }, h('label', { for: id }, rotulo), r);
  };
  const alternar = (chave, rotulo, depois) => {
    const b = h('button', { class: 'alternar', role: 'switch', 'aria-checked': String(!!a[chave]), onclick: () => {
      a[chave] = !a[chave];
      b.setAttribute('aria-checked', String(a[chave]));
      b.querySelector('.estado').textContent = a[chave] ? t('ligado') : t('desligado');
      E.salvar(); aplicarAjustes(); depois?.();
    } }, h('span', {}, rotulo), h('span', { class: 'estado' }, a[chave] ? t('ligado') : t('desligado')));
    return b;
  };
  const tamanhos = h('div', { class: 'seg', role: 'group', 'aria-label': t('ajTexto') }, ['normal', 'maior', 'grande'].map(k => h('button', { 'aria-pressed': String(a.texto === k), onclick: e => {
    a.texto = k; E.salvar(); aplicarAjustes();
    tamanhos.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
  } }, t(k))));
  let confirmar = false;
  const apagar = h('button', { class: 'btn perigo mini', onclick: () => {
    if (!confirmar) { confirmar = true; apagar.textContent = t('ajApagarQ'); return; }
    E.apagarTudo(usuario()?.id); aplicarAjustes(); anunciar(t('ajApagado')); fechar(); rotear();
  } }, usuario() ? L('Apagar todo o progresso, neste aparelho e na conta', 'Erase all progress, on this device and in the account') : t('ajApagar'));
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajTitulo')), h('button', { class: 'icbtn', 'aria-label': t('fechar'), onclick: fechar }, ic('x'))),
    h('div', { class: 'aj-linha' }, h('span', {}, t('ajTexto')), tamanhos),
    alternar('contraste', t('ajContraste')),
    alternar('movimento', t('ajMovimento')),
    alternar('particulas', t('ajParticulas')),
    alternar('ambiente', t('ajAmbiente'), () => aplicarAudio(a, true)),
    volume('volAmbiente', t('ajVolAmbiente')),
    alternar('efeitos', t('ajEfeitos')),
    volume('volEfeitos', t('ajVolEfeitos')),
    alternar('somBicho', L('Som do bicho', 'Animal sounds'), vozDoBicho),
    alternar('metricas', t('ajMetricas')),
    h('p', { class: 'small' }, t('ajMetricasTx'), ' ', h('a', { href: 'numeros.html' }, t('verNumeros'))),
    h('p', { class: 'small' }, t('ajSalvo')),
    apagar);
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

// ---------- rotas ----------
function navegar(r) { location.hash = `#/${r}`; }

function rotear() {
  rotearTela();
  // Telas de leitura (caderno, biblioteca, revisão, diagnóstico, certificado, sobre): um painel do casco com a Sepia na escotilha.
  const painel = app.querySelector('main > article.largura, main > div.largura.estreita, main > div.largura.biblioteca');
  if (painel && !app.querySelector('.missao, .abertura')) {
    painel.classList.add('casco');
    if (!painel.querySelector(':scope > .escotilha')) painel.prepend(escotilhaSepia('casco-sepia'));
  }
}

function rotearTela() {
  const partes = location.hash.replace(/^#\/?/, '').split('/');
  const [rota, arg, extra] = partes;
  document.querySelectorAll('dialog').forEach(d => d.remove());
  if (!rota) return E.estado().viuAbertura ? telaMapa() : telaAbertura();
  if (rota === 'inicio') return telaAbertura();
  if (rota === 'mapa') return telaMapa();
  if (rota === 'mundo') return telaMundo(arg);
  if (rota === 'caderno') return telaCaderno();
  if (rota === 'biblioteca') return telaBiblioteca(arg);
  if (rota === 'sobre') return telaSobre();
  if (rota === 'diagnostico') { pagina('mapa'); document.title = `${t('diagTitulo')} · Sepia.lab`; return telaDiagnostico(app.querySelector('main'), C, { aoSair: () => navegar('mapa') }); }
  if (rota === 'certificado') { pagina('mapa'); document.title = `${t('certTitulo')} · Sepia.lab`; return telaCertificado(app.querySelector('main'), C, arg); }
  if (rota === 'oficina' && oficinaDoMundo(arg)) { pagina('mapa'); const d = oficinaDoMundo(arg); document.title = `${tx(d.titulo)} · ${t('ofLivre')} · Sepia.lab`; return telaOficina(app.querySelector('main'), C, arg); }
  if (rota === 'revisao') { pagina('mapa'); document.title = `${t('revTitulo')} · Sepia.lab`; return telaRevisao(app.querySelector('main'), C, { aoSair: () => navegar('mapa') }); }
  if (rota === 'fossa') {
    E.estado().viuAbertura = true;
    pagina('mapa', h('p', { class: 'carregando' }, t('fossaCarregando')));
    const aqui = location.hash, main = app.querySelector('main');
    document.title = `${t('fossaTitulo')} · Sepia.lab`;
    fossa().then(f => {
      if (location.hash !== aqui || !main.isConnected) return; // a pessoa já foi para outra tela
      const nome = arg ? f.abrirMergulho(main, C, arg) : f.telaFossa(main, C);
      if (nome) document.title = `${nome} · Sepia.lab`;
      main.querySelector('h1')?.focus({ preventScroll: true });
    }).catch(() => { if (main.isConnected) limpar(main).append(h('p', { class: 'erro-carga' }, t('erroCarga'))); });
    return undefined;
  }
  if (rota === 'missao' && C.missoes[arg]) {
    E.estado().viuAbertura = true; E.salvar();
    const i = C.ordem.indexOf(arg);
    const prox = C.ordem.slice(i + 1).map(id => C.missoes[id]).find(Boolean);
    limpar(app).append(topo('missao'), h('main', { id: 'conteudo', tabindex: '-1' }));
    document.title = `${tx(C.missoes[arg].titulo)} · Sepia.lab`;
    return telaMissao(app.querySelector('main'), C.missoes[arg], {
      personagens: C.personagens, biblioteca: C.biblioteca, proxima: prox, licao: C.licoes[arg],
      apenasTransferencia: extra === 'transferencia' && !!E.estado().missoes[arg]?.concluida,
      aoSair: () => navegar('mapa'),
      conquistas: conquistasAtuais,
    });
  }
  return telaMapa();
}

function depoisDeRotear() {
  document.title = document.title.includes('·') && /^#\/(missao|fossa)/.test(location.hash) ? document.title : (getLang() === 'en' ? 'Programming logic, data and AI for free, by playing · Sepia.lab' : 'Lógica de programação, dados e IA grátis, jogando · Sepia.lab');
  const alvo = app.querySelector('h1[tabindex]') || app.querySelector('main');
  if (alvo && !location.hash.startsWith('#/biblioteca/')) alvo.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

async function iniciar() {
  E.carregar();
  setLang(E.estado().lang || langInicial());
  aplicarAjustes();
  particulas();
  // O topo fixo muda de altura (celular, texto maior, conta): a rolagem até um elemento focado deixa esse espaço livre.
  const folga = () => { const tp = document.querySelector('.topo'); if (tp) document.documentElement.style.scrollPaddingTop = `${tp.offsetHeight + 12}px`; };
  if ('ResizeObserver' in window) new ResizeObserver(folga).observe(app);
  window.addEventListener('resize', folga);
  // o navegador só libera o áudio depois de um gesto: o primeiro clique ou tecla liga o ambiente
  const liberar = () => aplicarAudio(E.estado().ajustes, true);
  ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, liberar, { once: true }));
  try {
    await carregarConteudo();
  } catch {
    limpar(app).append(h('p', { class: 'erro-carga' }, t('erroCarga')));
    return;
  }
  window.addEventListener('hashchange', () => { rotear(); depoisDeRotear(); });
  document.querySelector('.pular')?.addEventListener('click', e => { e.preventDefault(); document.getElementById('conteudo')?.focus(); });
  rotear();
  iniciarMetricas();
  // Conta opcional: quando entra, sai ou o progresso da nuvem chega, redesenha a tela (menos no meio de uma missão).
  // Progresso que chega da conta ou de outra aba não refaz a tela por baixo de quem está respondendo, escrevendo ou navegando nela.
  let quem = usuario()?.id;
  const semAtrapalhar = () => {
    const trocou = quem !== usuario()?.id, foco = document.activeElement, main = app.querySelector('main'), campos = 'input, textarea, select';
    quem = usuario()?.id;
    const ocupada = main?.contains(foco) && (trocou ? foco.matches(campos) : foco !== main && !foco.matches('h1'));
    if (/^#\/(missao|fossa)\//.test(location.hash) || ocupada || (!trocou && (!telaDeConsulta() || main?.querySelector('input[type="text"], textarea')))) {
      app.querySelector('.conta-btn')?.replaceWith(botaoConta());
      return;
    }
    const y = scrollY; rotear(); if (!trocou) scrollTo(0, y);
  };
  E.quandoVierDeFora(() => { aplicarAjustes(); semAtrapalhar(); });
  iniciarConta(semAtrapalhar);
}

iniciar();
