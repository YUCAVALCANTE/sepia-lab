// Sepia.lab: progresso e ajustes, guardados só no localStorage deste navegador.
// O formato tem número de versão; ao mudar a estrutura, acrescente uma migração em migrar().

const CHAVE = 'sepia-lab:v1';
const VERSAO = 2;

function novo() {
  return {
    versao: VERSAO,
    lang: null,
    viuAbertura: false,
    ajustes: { texto: 'normal', contraste: false, movimento: false, particulas: true, ambiente: true, efeitos: true, volAmbiente: 50, volEfeitos: 70 },
    missoes: {}, // id -> {etapas:{}, transf:null, caderno:null, erros:[], previsoes:[], concluida:false, xp:0}
    notas: {},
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
  m.concluida = true;
  m.concluidaEm = m.concluidaEm || Date.now();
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
  if (etapas.length < def.etapas.length) return 0;
  const usouDemo = etapas.some(e => e.demo);
  if (usouDemo) return 1;
  if (!m.transf || m.transf.demo) return 2;
  if (!m.caderno || !m.caderno.ok) return 3;
  return 4;
}
