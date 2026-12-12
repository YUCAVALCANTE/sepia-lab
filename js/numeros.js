// Sepia.lab: página de números abertos (numeros.html). Lê só o painel agregado do Supabase
// (função painel com jogo = 'lab'); a tabela de eventos em si ninguém lê pela API.
const URL_SB = 'https://mssudkzjvzbbdnlwnxso.supabase.co';
const CHAVE = 'sb_publishable_PSiSjHw3-xnuczAaKUvrOg_B0oe5wuR';

const T = {
  pt: { titulo: 'Números abertos', intro: 'Estes números são anônimos e agregados: nenhum nome, conta, e-mail, IP ou identificador é guardado. Servem para saber em que missão as pessoas param e que etapas mais confundem, e melhorar o jogo a partir disso. As métricas podem ser desligadas nos ajustes do jogo e nada é enviado com "Não rastrear" ligado.',
    periodo: 'Período', dias: n => `${n} dias`, idioma: 'English', carregando: 'Carregando…',
    erro: 'Não deu para carregar os números agora. Tente de novo mais tarde.',
    visitas: 'visitas', comecaram: 'começaram uma missão', terminaram: 'terminaram uma missão', treinos: 'rodadas de revisão',
    funil: 'Missão a missão', missao: 'Missão', mundo: 'Mundo', com: 'Começaram', ter: 'Terminaram', taxa: 'Terminaram (%)',
    dificeis: 'Etapas que mais confundem', dificeisTx: 'Só aparecem etapas com pelo menos 5 respostas.', etapa: 'Etapa', respostas: 'Respostas', pctErro: 'Erros (%)',
    treino: 'Revisão', treinoTx: (r, p) => `${r} rodadas de revisão; em ${p ?? 0}% delas a pessoa acertou tudo de primeira.`,
    vazio: 'Ainda não há dados neste período.' },
  en: { titulo: 'Open numbers', intro: 'These numbers are anonymous and aggregated: no name, account, email, IP or identifier is stored. They show which mission people stop at and which steps confuse them most, so the game can get better. Metrics can be turned off in the game settings, and nothing is sent when "Do Not Track" is on.',
    periodo: 'Period', dias: n => `${n} days`, idioma: 'Português', carregando: 'Loading…',
    erro: 'Could not load the numbers right now. Please try again later.',
    visitas: 'visits', comecaram: 'started a mission', terminaram: 'finished a mission', treinos: 'review rounds',
    funil: 'Mission by mission', missao: 'Mission', mundo: 'World', com: 'Started', ter: 'Finished', taxa: 'Finished (%)',
    dificeis: 'Steps that confuse the most', dificeisTx: 'Only steps with at least 5 answers are shown.', etapa: 'Step', respostas: 'Answers', pctErro: 'Errors (%)',
    treino: 'Review', treinoTx: (r, p) => `${r} review rounds; in ${p ?? 0}% of them every answer was right the first time.`,
    vazio: 'No data for this period yet.' },
};

let lang = 'pt';
try { lang = JSON.parse(localStorage.getItem('sepia-lab:v1') || '{}').lang === 'en' ? 'en' : 'pt'; } catch { /* sem estado */ }
const t = k => T[lang][k];
const $ = id => document.getElementById(id);
const el = (tag, attrs = {}, ...filhos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  for (const f of filhos) e.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return e;
};
const fmt = n => Number(n || 0).toLocaleString(lang === 'en' ? 'en' : 'pt-BR');

let missoes = {}, dados = null;

async function carregarConteudo() {
  const mundos = await (await fetch('conteudo/mundos.json')).json();
  await Promise.all(mundos.mundos.flatMap(m => m.missoes.map(async id => {
    const d = await (await fetch(`conteudo/missoes/${id}.json`)).json();
    const etapas = { transferencia: { pt: 'Transferência', en: 'Transfer' } };
    for (const e of d.etapas || []) etapas[e.id] = e.titulo || e.id;
    missoes[id] = { titulo: d.titulo, mundo: m.n, chave: `${m.n}${d.integradora ? 'i' : ''}`, nomeMundo: m.nome, etapas };
  })));
}

async function carregarPainel(dias) {
  const r = await fetch(`${URL_SB}/rest/v1/rpc/painel`, { method: 'POST', headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify({ dias, jogo: 'lab' }) });
  if (!r.ok) throw new Error('painel ' + r.status);
  return r.json();
}

const nome = o => (o && typeof o === 'object') ? (o[lang] ?? o.pt) : (o ?? '');

function tabela(cab, linhas, numericas) {
  const thead = el('thead', {}, el('tr', {}, ...cab.map((c, i) => el('th', { scope: 'col', ...(numericas.includes(i) ? { class: 'n' } : {}) }, c))));
  const tbody = el('tbody', {}, ...linhas.map(l => el('tr', {}, ...l.map((c, i) => el('td', numericas.includes(i) ? { class: 'n' } : {}, c)))));
  return el('table', {}, thead, tbody);
}

function desenhar() {
  const saida = $('saida');
  saida.replaceChildren();
  if (!dados) return;
  const licoes = dados.licoes || [];
  const soma = k => licoes.reduce((s, l) => s + Number(l[k] || 0), 0);
  saida.append(el('div', { class: 'grandes' },
    ...[[dados.visitas, t('visitas')], [soma('comecaram'), t('comecaram')], [soma('terminaram'), t('terminaram')], [dados.treino?.rodadas, t('treinos')]]
      .map(([n, r]) => el('p', { class: 'grande' }, el('b', {}, fmt(n)), r))));

  saida.append(el('h2', {}, t('funil')));
  const porId = Object.fromEntries(licoes.map(l => [l.licao, l]));
  const linhas = Object.entries(missoes).sort((a, b) => a[1].mundo - b[1].mundo).map(([id, m]) => {
    const l = porId[id] || {}; const c = Number(l.comecaram || 0), f = Number(l.terminaram || 0);
    const pct = c ? Math.round(100 * Math.min(f, c) / c) : null;
    const celula = el('span', {}, pct == null ? '–' : `${pct}%`);
    if (pct != null) celula.append(el('span', { class: 'barra', style: `width:${Math.max(2, pct * 0.6)}px`, 'aria-hidden': 'true' }));
    return [`${m.mundo} · ${m.nomeMundo}`, nome(m.titulo), fmt(c), fmt(f), celula];
  });
  saida.append(tabela([t('mundo'), t('missao'), t('com'), t('ter'), t('taxa')], linhas, [2, 3, 4]));

  saida.append(el('h2', {}, t('dificeis')), el('p', { class: 'small' }, t('dificeisTx')));
  const dif = dados.mais_erradas || [];
  if (!dif.length) saida.append(el('p', {}, t('vazio')));
  else {
    // o exercício vem como "<mundo>.<etapa>" (ou "<mundo>i.<etapa>" nas missões integradoras)
    const achar = ex => {
      const [n, etapa] = String(ex).split(/\.(.*)/s);
      const m = Object.values(missoes).find(m => m.chave === n);
      return m ? `${nome(m.titulo)}: ${nome(m.etapas[etapa] ?? etapa)}` : ex;
    };
    saida.append(tabela([t('etapa'), t('respostas'), t('pctErro')], dif.map(d => [achar(d.exercicio), fmt(d.respostas), `${d.pct_erro}%`]), [1, 2]));
  }

  saida.append(el('h2', {}, t('treino')), el('p', {}, t('treinoTx')(fmt(dados.treino?.rodadas), dados.treino?.pct_sem_erro)));
}

function textos() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  document.title = `${t('titulo')} · Sepia.lab`;
  $('titulo').textContent = t('titulo'); $('intro').textContent = t('intro');
  $('rotulo-dias').textContent = t('periodo'); $('idioma').textContent = t('idioma');
  for (const o of $('dias').options) o.textContent = t('dias')(o.value);
}

async function atualizar() {
  $('saida').replaceChildren(el('p', {}, t('carregando')));
  try { dados = await carregarPainel(Number($('dias').value)); desenhar(); }
  catch { dados = null; $('saida').replaceChildren(el('p', {}, t('erro'))); }
}

$('idioma').addEventListener('click', () => { lang = lang === 'en' ? 'pt' : 'en'; textos(); if (dados) desenhar(); });
$('dias').addEventListener('change', atualizar);
textos();
carregarConteudo().catch(() => {}).then(atualizar);
