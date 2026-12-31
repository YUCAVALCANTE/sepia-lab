// Sepia.lab: progresso e ajustes, guardados no localStorage deste navegador.
// Com a sua conta da Code Fauna (js/conta.js), o progresso também vai para a nuvem; os ajustes ficam no aparelho.
// O formato tem número de versão; ao mudar a estrutura, acrescente uma migração em migrar().

const CHAVE = 'sepia-lab:v1';
const VERSAO = 2;

function novo() {
  return {
    versao: VERSAO,
    lang: null,
    viuAbertura: false,
    ajustes: { texto: 'normal', contraste: false, movimento: false, particulas: true, ambiente: true, efeitos: true, volAmbiente: 50, volEfeitos: 70, metricas: true, nome: '' },
    missoes: {}, // id -> {etapas:{}, transf:null, caderno:null, erros:[], previsoes:[], concluida:false, xp:0}
    notas: {},
    notasEm: {}, // quando cada nota foi escrita
    revisao: {}, // itemId -> {b: caixa 0..5, t: dia da última resposta, e: erros}
    meta: { porSemana: 0, dias: [] }, // meta semanal opcional e dias (número) com atividade
    oficinas: {}, // mundo -> {ideias: [índices testados], nota, visitas, em} (oficinas livres; não dão XP)
    avancado: {}, // nível avançado (a Fossa): id -> {etapas:{}, rascunhos:{}, passo, concluida, concluidaEm, ficha}; não dá XP nem conta para o certificado
    diagnostico: {}, // missão -> dia em que a pessoa mostrou no diagnóstico que já sabe (não conta como concluída)
    xp: 0,
    ultima: null,
  };
}

function migrar(e) {
  if (!e || typeof e !== 'object') return novo();
  const base = novo();
  const out = { ...base, ...e, ajustes: { ...base.ajustes, ...(e.ajustes || {}) } };
  // v1 -> v2: o antigo ajuste único "som" (desligado por padrão) virou ambiente + efeitos, ligados por padrão.
  if ((e.versao || 1) < 2) { delete out.ajustes.som; out.ajustes.ambiente = true; out.ajustes.efeitos = true; }
  out.versao = VERSAO;
  return out;
}

let E = novo();
let disponivel = true;
let aoSalvar = null;
export function quandoSalvar(fn) { aoSalvar = fn; }

// ---------- o progresso não se perde por causa de outra aba, de outro aparelho ou de outra pessoa ----------
// O que vem do aparelho ou da conta pode estar estragado por dentro: cada campo volta ao tipo certo em vez de travar o jogo.
const objeto = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const lista = x => (Array.isArray(x) ? x : []);
const fichas = o => Object.fromEntries(Object.entries(objeto(o)).filter(([, f]) => f && typeof f === 'object'));
function arrumar(j) {
  const r = migrar({ ...j, ajustes: objeto(j.ajustes) });
  r.missoes = fichas(r.missoes); r.notas = objeto(r.notas); r.notasEm = objeto(r.notasEm); r.xp = Number(r.xp) || 0;
  for (const m of Object.values(r.missoes)) { m.etapas = objeto(m.etapas); m.erros = lista(m.erros); m.previsoes = lista(m.previsoes); m.xp = Number(m.xp) || 0; }
  for (const a of Object.values(r.avancado = fichas(r.avancado))) { a.etapas = objeto(a.etapas); a.rascunhos = fichas(a.rascunhos); }
  r.revisao = fichas(r.revisao); r.oficinas = fichas(r.oficinas); r.diagnostico = objeto(r.diagnostico);
  r.meta = { porSemana: 0, ...objeto(r.meta) }; r.meta.dias = lista(r.meta.dias).filter(Number.isFinite);
  return r;
}

// Duas abas gravam no mesmo lugar: antes de gravar, o que a outra aba escreveu é lido e juntado.
let gravado = null, aoVirDeFora = () => {};
export function quandoVierDeFora(fn) { aoVirDeFora = fn; }
function doAparelho() {
  const bruto = localStorage.getItem(CHAVE);
  if (!bruto || bruto === gravado) return null;
  gravado = bruto;
  try { const j = JSON.parse(bruto); return j && typeof j === 'object' ? arrumar(j) : null; } catch { return null; }
}
function juntarAparelho(ajustes) {
  const d = doAparelho();
  if (!d) return false;
  if ((d.limpo || 0) > (E.limpo || 0)) { const { lang, ajustes: aj } = E; E = d; if (!ajustes) { E.lang = lang; E.ajustes = aj; } return true; } // a outra aba apagou tudo
  if ((d.limpo || 0) < (E.limpo || 0)) return false; // quem apagou foi esta aba
  juntar(d);
  E.zero = Math.max(E.zero || 0, d.zero || 0);
  for (const k of Object.keys(d)) E[k] ??= d[k];
  if (ajustes) Object.assign(E.ajustes, d.ajustes);
  return true;
}

export function carregar() {
  try { const d = doAparelho(); if (d) E = d; } catch { disponivel = false; }
  globalThis.addEventListener?.('storage', ev => { if (ev.key !== CHAVE || !ev.newValue) return; try { if (juntarAparelho(true)) aoVirDeFora(); } catch { /* sem armazenamento */ } });
  return E;
}
function gravar() {
  try { juntarAparelho(); const x = JSON.stringify(E); localStorage.setItem(CHAVE, x); gravado = x; disponivel = true; } catch { disponivel = false; }
}
export function salvar() { gravar(); aoSalvar?.(); }

// ---------- progresso na nuvem ----------
// Só o progresso vai para a conta; idioma e ajustes são do aparelho.
export function progresso() {
  return { versao: VERSAO, missoes: E.missoes, notas: E.notas, notasEm: E.notasEm, revisao: E.revisao, meta: E.meta, diagnostico: E.diagnostico, oficinas: E.oficinas, avancado: avancadoParaNuvem(), xp: E.xp, viuAbertura: E.viuAbertura, ...(E.zero ? { zero: E.zero } : {}) };
}

// A tabela da conta recusa linhas acima de 200 mil bytes (supabase/esquema.sql). Os rascunhos dos editores são o que mais cresce:
// vão os mais recentes, até este teto; os outros continuam guardados neste navegador.
const TETO_RASCUNHOS = 60000;
function avancadoParaNuvem() {
  const todos = Object.entries(E.avancado || {}).flatMap(([id, a]) => Object.entries(a.rascunhos || {}).map(([k, r]) => ({ id, k, r })));
  let uso = 0;
  const cabem = {};
  todos.sort((x, y) => (y.r.em || 0) - (x.r.em || 0)).forEach(({ id, k, r }) => {
    const n = new Blob([r.t || '']).size + k.length + 30;
    if (uso + n > TETO_RASCUNHOS) return;
    uso += n; (cabem[id] ??= {})[k] = r;
  });
  return Object.fromEntries(Object.entries(E.avancado || {}).map(([id, a]) => [id, { ...a, rascunhos: cabem[id] || {} }]));
}

const melhorReg = (a, b) => !a ? b : !b ? a : (a.demo && !b.demo) ? b : (b.demo && !a.demo) ? a : (a.em || 0) <= (b.em || 0) ? a : b;
const unir = (a = [], b = [], max, chave) => {
  const vistos = new Set(), out = [];
  [...a, ...b].forEach(x => { const k = chave ? chave(x) : JSON.stringify(x); if (!vistos.has(k)) { vistos.add(k); out.push(x); } });
  return out.slice(-max);
};
// O passo em que a pessoa parou: vale o mais recente; sem a hora (progresso antigo), o mais adiante.
const passoDe = (a, b) => ((a.passoEm || 0) === (b.passoEm || 0) ? Math.max(a.passo || 0, b.passo || 0) : (a.passoEm || 0) > (b.passoEm || 0) ? a.passo : b.passo);
function juntarMissao(a, b) {
  if (!a) return b; if (!b) return a;
  const etapas = { ...b.etapas };
  Object.entries(a.etapas || {}).forEach(([k, v]) => { etapas[k] = melhorReg(v, etapas[k]); });
  const cad = !a.caderno ? b.caderno : !b.caderno ? a.caderno : (b.caderno.ok && !a.caderno.ok) ? b.caderno : a.caderno;
  const em = [a.concluidaEm, b.concluidaEm].filter(Boolean);
  return {
    ...b, ...a, etapas, transf: melhorReg(a.transf, b.transf), caderno: cad,
    erros: unir(b.erros, a.erros, 40, x => `${x.etapa}|${x.texto}|${x.em}`).sort((x, y) => (x.em || 0) - (y.em || 0)),
    previsoes: unir(b.previsoes, a.previsoes, 12, x => x),
    concluida: !!(a.concluida || b.concluida), concluidaEm: em.length ? Math.min(...em) : undefined,
    xp: Math.max(a.xp || 0, b.xp || 0),
    passo: (a.concluida || b.concluida) ? undefined : passoDe(a, b) || undefined, passoEm: Math.max(a.passoEm || 0, b.passoEm || 0) || undefined,
  };
}

// Nível avançado: junta estação por estação. Etapa resolvida em qualquer um dos dois lados fica; rascunho e ficha, o mais novo.
function juntarAvancada(a, b) {
  if (!a) return b; if (!b) return a;
  const etapas = { ...b.etapas };
  Object.entries(a.etapas || {}).forEach(([k, v]) => { etapas[k] = melhorReg(v, etapas[k]); });
  const rascunhos = { ...(b.rascunhos || {}) };
  Object.entries(a.rascunhos || {}).forEach(([k, v]) => { if (!rascunhos[k] || (v.em || 0) >= (rascunhos[k].em || 0)) rascunhos[k] = v; });
  const em = [a.concluidaEm, b.concluidaEm].filter(Boolean);
  const out = { ...b, ...a, etapas, rascunhos, concluida: !!(a.concluida || b.concluida) };
  if (em.length) out.concluidaEm = Math.min(...em);
  if (a.passoEm || b.passoEm) { out.passo = passoDe(a, b); out.passoEm = Math.max(a.passoEm || 0, b.passoEm || 0); }
  const ficha = !a.ficha ? b.ficha : !b.ficha ? a.ficha : (a.ficha.em || 0) >= (b.ficha.em || 0) ? a.ficha : b.ficha;
  if (ficha) out.ficha = ficha;
  if (a.pistas || b.pistas) { out.pistas = { ...(b.pistas || {}) }; Object.entries(a.pistas || {}).forEach(([k, n]) => { out.pistas[k] = Math.max(out.pistas[k] || 0, n); }); }
  return out;
}

// Junta com outra cópia do progresso (da conta ou de outra aba). As fichas daqui são atualizadas no lugar: a missão aberta
// na tela continua escrevendo na mesma ficha.
const noLugar = (ficha, nova) => { if (!ficha || ficha === nova) return nova; for (const k of Object.keys(ficha)) if (!(k in nova)) delete ficha[k]; return Object.assign(ficha, nova); };
function juntarNotas(nuvem) { // vale a nota escrita por último; se uma delas é de antes de guardarmos a hora, a mais longa
  for (const [id, n] of Object.entries(nuvem.notas || {})) {
    const minha = E.notas[id], tl = E.notasEm[id] || 0, tn = nuvem.notasEm?.[id] || 0;
    if (minha === undefined || (tl && tn ? tn > tl : String(n || '').length > String(minha || '').length)) E.notas[id] = n;
    E.notasEm[id] = Math.max(tl, tn, 1);
  }
}
function juntar(nuvem) {
  for (const [id, m] of Object.entries(nuvem.missoes || {})) E.missoes[id] = noLugar(E.missoes[id], juntarMissao(E.missoes[id], m));
  juntarNotas(nuvem);
  for (const [k, v] of Object.entries(nuvem.revisao || {})) if (!E.revisao[k] || (v.t || 0) > (E.revisao[k].t || 0)) E.revisao[k] = v;
  const nm = nuvem.meta || {}, lm = E.meta, dela = (nm.em || 0) > (lm.em || 0) || (!lm.em && !lm.porSemana);
  lm.porSemana = (dela ? nm.porSemana : lm.porSemana) || 0;
  if (dela && nm.em) lm.em = nm.em;
  lm.dias = [...new Set([...(nm.dias || []), ...lm.dias])].sort((a, b) => a - b).slice(-120);
  lm.xpRevisao = Math.max(lm.xpRevisao || 0, nm.xpRevisao || 0);
  if (nm.ultimoXpRevisao) lm.ultimoXpRevisao = Math.max(lm.ultimoXpRevisao || 0, nm.ultimoXpRevisao);
  E.diagnostico = { ...(nuvem.diagnostico || {}), ...E.diagnostico };
  for (const [k, n] of Object.entries(nuvem.oficinas || {})) {
    const o = E.oficinas[k] || {}, tl = o.em || 0, tn = n.em || 0;
    E.oficinas[k] = { ...n, ...o, ideias: [...new Set([...(n.ideias || []), ...(o.ideias || [])])].sort((a, b) => a - b),
      nota: (tl > tn ? o.nota : tn > tl ? n.nota : o.nota || n.nota) || '', visitas: Math.max(o.visitas || 0, n.visitas || 0), em: Math.max(tl, tn) };
  }
  for (const [id, a] of Object.entries(nuvem.avancado || {})) E.avancado[id] = noLugar(E.avancado[id], juntarAvancada(E.avancado[id], a));
  E.xp = Object.values(E.missoes).reduce((s, m) => s + (m.xp || 0), 0) + (E.meta.xpRevisao || 0);
  E.viuAbertura = !!(E.viuAbertura || nuvem.viuAbertura);
}

// Junta o progresso da conta com o deste aparelho sem perder nada dos dois lados. Só um "apagar" pedido na própria conta,
// mais novo que o outro lado, vale por cima. Grava no aparelho sem pedir outro envio.
export function juntarProgresso(nuvem, dono) {
  if (dono && E.dono && E.dono !== dono) trocarDeDono();
  if (nuvem && typeof nuvem === 'object') {
    const n = arrumar(nuvem), mesma = !!dono && E.dono === dono, zn = n.zero || 0, zl = E.zero || 0;
    if (mesma && zn > zl) { const { lang, ajustes, limpo } = E, depois = feitasDepois(zn); E = { ...n, lang, ajustes, limpo, viuAbertura: true }; juntar(depois); }
    else juntar(mesma && zl > zn ? feitasDepois(zl, n) : n); // apagado aqui: da conta, só vale o que veio depois
    E.zero = mesma ? Math.max(zn, zl) : zn;
  }
  if (dono) { E.dono = dono; retomarGuardado(dono); }
  gravar();
}
// Aparelho dividido: quem saiu sem conseguir subir deixou o progresso aqui. Se entra outra pessoa, ele não se mistura com o dela:
// fica guardado à parte e volta quando o dono entrar de novo.
const lugarDe = dono => `${CHAVE}:guardado:${dono}`;
function trocarDeDono() {
  try { localStorage.setItem(lugarDe(E.dono), JSON.stringify(progresso())); } catch { /* sem espaço */ }
  E = { ...novo(), lang: E.lang, viuAbertura: true, ajustes: { ...E.ajustes, nome: '' }, limpo: Math.max(Date.now(), (E.limpo || 0) + 1) };
}
function retomarGuardado(dono) {
  try {
    const g = JSON.parse(localStorage.getItem(lugarDe(dono)) || 'null');
    if (!g) return;
    const n = arrumar(g), z = E.zero || 0;
    juntar(z > (n.zero || 0) ? feitasDepois(z, n) : n); localStorage.removeItem(lugarDe(dono));
  } catch { /* estragado ou sem armazenamento */ }
}
// O progresso foi apagado em outro aparelho. O que é de antes some junto; o que foi feito depois fica.
function feitasDepois(t, de = E) {
  const r = novo(), nova = x => ((x?.em || 0) > t ? x : null), novas = o => Object.fromEntries(Object.entries(objeto(o)).filter(([, x]) => nova(x)));
  r.notasEm = {};
  for (const [id, m] of Object.entries(de.missoes)) {
    if (m.concluida && (m.concluidaEm || 0) > t) { r.missoes[id] = m; continue; }
    const etapas = novas(m.etapas), n = Object.keys(etapas).length, transf = nova(m.transf), caderno = nova(m.caderno);
    if (!n && !transf && !caderno && !((m.passoEm || 0) > t)) continue;
    r.missoes[id] = { ...m, etapas, transf, caderno, concluida: false, concluidaEm: undefined, xp: n * 10 + (transf ? 20 : 0) + (caderno ? 10 : 0) };
  }
  for (const [id, a] of Object.entries(de.avancado || {})) {
    if (a.concluida && (a.concluidaEm || 0) > t) { r.avancado[id] = a; continue; }
    const etapas = novas(a.etapas), rascunhos = novas(a.rascunhos), ficha = nova(a.ficha);
    if (Object.keys(etapas).length || Object.keys(rascunhos).length || ficha) r.avancado[id] = { etapas, rascunhos, passo: a.passo, ...(ficha ? { ficha } : {}) };
  }
  for (const [id, em] of Object.entries(de.notasEm || {})) if (em > t) { r.notas[id] = de.notas[id]; r.notasEm[id] = em; }
  return r;
}

// Esvazia o aparelho; idioma e ajustes ficam. Com dono (quem está na conta), marca também a conta, e o vazio vale por cima do que está lá.
export function limparProgresso(dono) {
  const { lang, ajustes } = E, agora = Math.max(Date.now(), (E.limpo || 0) + 1);
  E = { ...novo(), lang, ajustes, viuAbertura: true, limpo: agora };
  if (dono) { E.zero = agora; E.dono = dono; }
  salvar();
}
export function estado() { return E; }
export function apagarTudo(dono) { // o botão dos ajustes: volta também os ajustes ao começo
  E.ajustes = novo().ajustes;
  limparProgresso(dono);
  E.viuAbertura = false; salvar();
}

export function missao(id) {
  if (!E.missoes[id]) E.missoes[id] = { etapas: {}, transf: null, caderno: null, erros: [], previsoes: [], concluida: false, xp: 0 };
  return E.missoes[id];
}

function ganhar(id, n) {
  const m = missao(id);
  m.xp += n;
  E.xp += n;
  return n;
}

// Registra uma etapa resolvida. pistaMax: maior nível de pista aberto (0 a 3). demo: usou a demonstração.
// O XP só é dado na primeira vez; o melhor resultado (sem demonstração) é o que fica.
export function registrarEtapa(id, etapa, { pistaMax = 0, demo = false, transf = false } = {}) {
  const m = missao(id);
  const reg = { ok: true, pistaMax, demo, em: Date.now() };
  let xp = 0;
  if (transf) {
    if (!m.transf) xp = ganhar(id, 20);
    if (!m.transf || (m.transf.demo && !demo)) m.transf = reg;
  } else {
    if (!m.etapas[etapa]) xp = ganhar(id, 10);
    if (!m.etapas[etapa] || (m.etapas[etapa].demo && !demo)) m.etapas[etapa] = reg;
  }
  E.ultima = id;
  registrarAtividade();
  salvar();
  return xp;
}

export function registrarErro(id, etapa, texto) {
  const m = missao(id);
  m.erros.push({ etapa, texto, em: Date.now() });
  if (m.erros.length > 40) m.erros.shift();
  salvar();
}

export function registrarPrevisao(id, texto) {
  const m = missao(id);
  if (!m.previsoes.includes(texto)) m.previsoes.push(texto);
  if (m.previsoes.length > 12) m.previsoes.shift();
  salvar();
}

export function registrarCaderno(id, { escolha, ok, primeira }) {
  const m = missao(id);
  let xp = 0;
  if (!m.caderno) xp = ganhar(id, 10);
  if (!m.caderno || (!m.caderno.ok && ok)) m.caderno = { escolha, ok, primeira, em: Date.now() };
  salvar();
  return xp;
}

export function concluirMissao(id) {
  const m = missao(id);
  delete m.passo;
  m.concluida = true;
  m.concluidaEm = m.concluidaEm || Date.now();
  salvar();
}

// ---------- revisão espaçada e meta semanal ----------
// Dia local como número (dias desde 1970), para contar intervalos sem fuso atrapalhar.
export const hoje = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
export function registrarAtividade() {
  const d = hoje();
  if (!E.meta) E.meta = { porSemana: 0, dias: [] };
  if (!E.meta.dias.includes(d)) { E.meta.dias.push(d); E.meta.dias = E.meta.dias.slice(-120); salvar(); }
}
export function definirMeta(n) { E.meta.porSemana = n; E.meta.em = Date.now(); salvar(); }
// Dias com atividade na semana atual (segunda a domingo)
export function diasNaSemana() {
  const d = hoje(), dow = (new Date().getDay() + 6) % 7, inicio = d - dow;
  return (E.meta?.dias || []).filter(x => x >= inicio && x <= d).length;
}
export function responderRevisao(item, certo) {
  const r = E.revisao[item] || { b: 0, t: 0, e: 0 };
  if (certo) r.b = Math.min(r.b + 1, 5); else { r.b = 0; r.e = (r.e || 0) + 1; }
  r.t = hoje();
  E.revisao[item] = r;
  salvar();
}
// XP da revisão: 5 por sessão, uma vez por dia (o GDD pede XP também por revisar)
export function xpRevisao() {
  const d = hoje();
  if (E.meta.ultimoXpRevisao === d) return 0;
  E.meta.ultimoXpRevisao = d;
  E.meta.xpRevisao = (E.meta.xpRevisao || 0) + 5;
  E.xp += 5;
  salvar();
  return 5;
}

// Onde a pessoa parou dentro da missão (índice do passo), para retomar dali.
export function salvarPasso(id, passo) {
  const m = missao(id);
  if (m.concluida) return;
  m.passo = passo; m.passoEm = Date.now();
  salvar();
}

export function salvarNota(id, texto) {
  E.notas[id] = texto; E.notasEm[id] = Date.now();
  salvar();
}

// Rubrica do GDD (capítulo 11): 1 reconhecer, 2 aplicar, 3 transferir, 4 avaliar.
export function nivel(id, def) {
  const m = E.missoes[id];
  if (!m || !def) return 0;
  const etapas = def.etapas.map(e => m.etapas[e.id]).filter(Boolean);
  // missão concluída antes de ganhar etapas novas (ex.: Operação Nereida em 5 entregas) mantém o nível pelo que foi feito
  if (etapas.length < def.etapas.length && !m.concluida) return 0;
  if (!etapas.length) return m.concluida ? 2 : 0;
  const usouDemo = etapas.some(e => e.demo);
  if (usouDemo) return 1;
  if (!m.transf || m.transf.demo) return 2;
  if (!m.caderno || !m.caderno.ok) return 3;
  return 4;
}

// ---------- diagnóstico opcional ----------
// Acertar a pergunta de um mundo no diagnóstico marca "já sei": o mapa sugere pular, mas a missão
// continua aberta e os conceitos entram na revisão espaçada. Não conta como missão concluída.
export function marcarDiagnostico(id, sabe) {
  E.diagnostico = E.diagnostico || {};
  if (sabe) E.diagnostico[id] = hoje(); else if (E.diagnostico[id]) E.diagnostico[id] = 0; // 0: mudou de resposta, e a conta não traz a antiga de volta
  E.diagnosticoFeito = true;
  salvar();
}
export const sabePeloDiagnostico = id => !!E.diagnostico?.[id] && !E.missoes[id]?.concluida;

// ---------- nível avançado (a Fossa) ----------
// Guardado à parte de E.missoes: o certificado do curso conta só as 20 missões principais.
export const AVANCADAS = 15;
export function avancada(id) { return E.avancado?.[id] || { etapas: {}, rascunhos: {} }; }
function mudarAvancada(id, fn) {
  E.avancado = E.avancado || {};
  const a = (E.avancado[id] ||= { etapas: {}, rascunhos: {} });
  a.etapas ||= {};
  fn(a);
  salvar();
  return a;
}
// Guarda o melhor registro da etapa: resolver sem ver a solução substitui um registro com demonstração.
export function registrarAvancada(id, etapa, { pistaMax = 0, demo = false } = {}) {
  mudarAvancada(id, a => { if (!a.etapas[etapa] || (a.etapas[etapa].demo && !demo)) a.etapas[etapa] = { ok: true, pistaMax, demo, em: Date.now() }; });
  registrarAtividade();
}
export function concluirAvancada(id) { mudarAvancada(id, a => { a.concluida = true; a.concluidaEm = a.concluidaEm || Date.now(); }); }
export function passoAvancada(id, passo) { mudarAvancada(id, a => { a.passo = passo; a.passoEm = Date.now(); }); }
// Texto do editor, por exercício e idioma. Vazio (ou igual ao programa inicial) apaga o rascunho.
export function rascunhoAvancada(id, chave, texto) {
  mudarAvancada(id, a => { a.rascunhos = { ...(a.rascunhos || {}) }; a.rascunhos[chave] = { t: texto == null ? null : texto.slice(0, 8000), em: Date.now() }; });
}
// Pista mais alta aberta em cada etapa (3 = viu a solução): vale mesmo que a pessoa saia e volte.
export function pistaAvancada(id, etapa, n) { mudarAvancada(id, a => { a.pistas = { ...(a.pistas || {}) }; a.pistas[etapa] = Math.max(a.pistas[etapa] || 0, n); }); }
export function fichaAvancada(id, textos) { mudarAvancada(id, a => { a.ficha = { textos, em: Date.now() }; }); }
export const avancadasFeitas = () => Object.values(E.avancado || {}).filter(a => a.concluida).length;
