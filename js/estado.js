// Sepia.lab: progresso e ajustes, guardados no localStorage deste navegador.
// Com a conta opcional da Code Fauna (js/conta.js), o progresso também vai para a nuvem; os ajustes ficam no aparelho.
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
    revisao: {}, // itemId -> {b: caixa 0..5, t: dia da última resposta, e: erros}
    meta: { porSemana: 0, dias: [] }, // meta semanal opcional e dias (número) com atividade
    oficinas: {}, // mundo -> {ideias: [índices testados], nota, visitas, em} (oficinas livres; não dão XP)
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

export function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    E = bruto ? migrar(JSON.parse(bruto)) : novo();
  } catch {
    disponivel = false;
    E = novo();
  }
  return E;
}
export function salvar() {
  if (!disponivel) return;
  try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch { disponivel = false; }
  aoSalvar?.();
}

// ---------- progresso na nuvem ----------
// Só o progresso vai para a conta; idioma e ajustes são do aparelho.
export function progresso() {
  return { versao: VERSAO, missoes: E.missoes, notas: E.notas, revisao: E.revisao, meta: E.meta, diagnostico: E.diagnostico, oficinas: E.oficinas, xp: E.xp, viuAbertura: E.viuAbertura };
}

const melhorReg = (a, b) => !a ? b : !b ? a : (a.demo && !b.demo) ? b : (b.demo && !a.demo) ? a : (a.em || 0) <= (b.em || 0) ? a : b;
const unir = (a = [], b = [], max, chave) => {
  const vistos = new Set(), out = [];
  [...a, ...b].forEach(x => { const k = chave ? chave(x) : JSON.stringify(x); if (!vistos.has(k)) { vistos.add(k); out.push(x); } });
  return out.slice(-max);
};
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
    passo: (a.concluida || b.concluida) ? undefined : Math.max(a.passo || 0, b.passo || 0) || undefined,
  };
}

// Junta o progresso deste navegador com o da conta: nada que foi feito em um dos dois se perde.
export function juntarProgresso(nuvem) {
  if (!nuvem || typeof nuvem !== 'object') return false;
  const antes = JSON.stringify(progresso());
  const missoes = { ...(nuvem.missoes || {}) };
  Object.entries(E.missoes).forEach(([id, m]) => { missoes[id] = juntarMissao(m, missoes[id]); });
  const notas = { ...(nuvem.notas || {}) };
  Object.entries(E.notas).forEach(([id, n]) => { if (n && (!notas[id] || n.length >= notas[id].length)) notas[id] = n; });
  const revisao = { ...(nuvem.revisao || {}) };
  Object.entries(E.revisao || {}).forEach(([k, v]) => { if (!revisao[k] || (v.t || 0) >= (revisao[k].t || 0)) revisao[k] = v; });
  const nm = nuvem.meta || {};
  const meta = { porSemana: E.meta?.porSemana || nm.porSemana || 0, dias: [...new Set([...(nm.dias || []), ...(E.meta?.dias || [])])].sort((a, b) => a - b).slice(-120), xpRevisao: Math.max(E.meta?.xpRevisao || 0, nm.xpRevisao || 0) };
  const diagnostico = { ...(nuvem.diagnostico || {}), ...(E.diagnostico || {}) };
  const oficinas = { ...(nuvem.oficinas || {}) };
  Object.entries(E.oficinas || {}).forEach(([k, o]) => {
    const n = oficinas[k] || {};
    oficinas[k] = { ...n, ...o, ideias: [...new Set([...(n.ideias || []), ...(o.ideias || [])])].sort((a, b) => a - b),
      nota: (o.em || 0) >= (n.em || 0) ? (o.nota || n.nota || '') : (n.nota || o.nota || ''), visitas: Math.max(o.visitas || 0, n.visitas || 0), em: Math.max(o.em || 0, n.em || 0) };
  });
  E.missoes = missoes; E.notas = notas; E.revisao = revisao; E.meta = meta; E.diagnostico = diagnostico; E.oficinas = oficinas;
  E.xp = Object.values(missoes).reduce((s, m) => s + (m.xp || 0), 0) + (meta.xpRevisao || 0);
  E.viuAbertura = !!(E.viuAbertura || nuvem.viuAbertura);
  salvar();
  return antes !== JSON.stringify(progresso());
}

// Ao sair da conta, o progresso some deste navegador (computador compartilhado); idioma e ajustes ficam.
export function limparProgresso() {
  const { lang, ajustes } = E;
  E = novo(); E.lang = lang; E.ajustes = ajustes; E.viuAbertura = true;
  salvar();
}
export function estado() { return E; }
export function apagarTudo() {
  const lang = E.lang;
  E = novo();
  E.lang = lang;
  salvar();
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
export function definirMeta(n) { E.meta.porSemana = n; salvar(); }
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
  m.passo = passo;
  salvar();
}

export function salvarNota(id, texto) {
  E.notas[id] = texto;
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
  if (sabe) E.diagnostico[id] = hoje(); else delete E.diagnostico[id];
  E.diagnosticoFeito = true;
  salvar();
}
export const sabePeloDiagnostico = id => !!E.diagnostico?.[id] && !E.missoes[id]?.concluida;
