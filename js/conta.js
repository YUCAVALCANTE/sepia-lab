// Sepia.lab: conta opcional da Code Fauna (a mesma do Coral.py e do Silk.web), pelo Supabase.
// Ninguém precisa entrar para jogar. Quem entra com Google, GitHub ou Microsoft tem o progresso salvo
// na nuvem e pode continuar em outro aparelho.
//
// Privacidade: a biblioteca do Supabase (js/vendor/supabase.js, servida pelo próprio site) só é carregada
// quando a pessoa abre "Entrar" ou já tem uma sessão guardada. Quem nunca entra não faz nenhuma
// requisição para fora.
//
// A chave abaixo é a "publishable", feita para ficar no navegador; quem protege os dados são as regras
// de acesso do banco (supabase/esquema.sql): cada pessoa só lê e grava a própria linha.

import { t, L } from './i18n.js';
import { h, ic, anunciar } from './ui.js';
import * as E from './estado.js';

const NUVEM = {
  url: 'https://mssudkzjvzbbdnlwnxso.supabase.co',
  chave: 'sb_publishable_PSiSjHw3-xnuczAaKUvrOg_B0oe5wuR',
  provedores: ['google', 'github', 'azure'],
};
const TABELA = 'progresso_sepia';
// Mesma chave de sessão do Coral.py e do Silk.web (mesmo domínio): quem entrou lá já chega conectado aqui.
const CHAVE_SESSAO = 'sb-mssudkzjvzbbdnlwnxso-auth-token';

let sb = null, U = null, ativos = null, situacao = 'fora', envioT = null, aoMudar = () => {};
// lido: o progresso da nuvem já foi lido e juntado nesta sessão. Sem isso, nada é gravado por cima dele.
let lido = false;
// situacao: 'fora' | 'carregando' | 'dentro' | 'erro'

export const usuario = () => U;
export const nomeUsuario = () => U ? (U.user_metadata?.full_name || U.user_metadata?.name || U.user_metadata?.user_name || U.email || '') : '';
export const situacaoConta = () => situacao;

function temSessao() {
  try {
    return /[?&]code=|error_description|access_token/.test(location.href) || !!localStorage.getItem(CHAVE_SESSAO);
  } catch { return false; }
}

let promessaLib = null;
function carregarLib() {
  if (window.supabase) return Promise.resolve();
  promessaLib = promessaLib || new Promise((ok, falha) => {
    const s = document.createElement('script');
    s.src = 'js/vendor/supabase.js';
    s.onload = ok; s.onerror = () => { promessaLib = null; falha(new Error('supabase')); };
    document.head.append(s);
  });
  return promessaLib;
}

async function conectar() {
  if (sb) return sb;
  await carregarLib();
  sb = window.supabase.createClient(NUVEM.url, NUVEM.chave, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } });
  sb.auth.onAuthStateChange((ev, ses) => {
    if (ev === 'SIGNED_OUT') { carregadoPara = null; if (U) { U = null; situacao = 'fora'; aoMudar(); } }
    else if (ses) setTimeout(() => entrou(ses), 0);
  });
  return sb;
}

async function provedoresAtivos() {
  if (ativos) return ativos;
  try {
    const r = await fetch(`${NUVEM.url}/auth/v1/settings`, { headers: { apikey: NUVEM.chave } });
    const j = await r.json();
    ativos = NUVEM.provedores.filter(p => j.external?.[p]);
  } catch { ativos = null; }
  return ativos;
}

// Tira ?code=... do endereço depois da volta do login, sem perder a tela (#/...).
function limparEndereco() {
  if (/[?&](code|error|error_description)=/.test(location.search)) history.replaceState(history.state, '', location.pathname + location.hash);
}

let carregadoPara = null;
async function entrou(ses) {
  if (!ses) { U = null; carregadoPara = null; situacao = 'fora'; aoMudar(); return; }
  if (carregadoPara === ses.user.id) return; // o mesmo login chega por mais de um caminho
  carregadoPara = ses.user.id;
  U = ses.user; situacao = 'dentro';
  limparEndereco();
  lido = false;
  await enviar();
  aoMudar();
}

// Lê a linha da pessoa e junta com o que está no aparelho. Se falhar, a próxima gravação tenta de novo.
async function ler() {
  const quem = U.id;
  const { data, error } = await sb.from(TABELA).select('dados').eq('user_id', quem).maybeSingle();
  if (error || U?.id !== quem) return false;
  lido = true;
  E.juntarProgresso(data?.dados);
  return true;
}

async function enviar() {
  if (!sb || !U) return;
  if (!lido && !await ler()) { if (U && situacao !== 'erro') { situacao = 'erro'; aoMudar(); } return; }
  const { error } = await sb.from(TABELA).upsert({ user_id: U.id, dados: E.progresso(), atualizado: new Date().toISOString() });
  const antes = situacao;
  situacao = error ? 'erro' : 'dentro';
  if (antes !== situacao) aoMudar();
}

// Chamado na abertura do jogo. Só conecta se já houver sessão (daqui ou do Coral.py/Silk.web) ou se a pessoa
// está voltando do Google/GitHub/Microsoft.
export async function iniciarConta(quandoMudar) {
  aoMudar = quandoMudar || aoMudar;
  E.quandoSalvar(() => { if (sb && U) { clearTimeout(envioT); envioT = setTimeout(enviar, 800); } });
  window.addEventListener('pagehide', () => { if (envioT && U) { clearTimeout(envioT); enviar(); } });
  if (!temSessao()) return;
  situacao = 'carregando';
  try {
    await conectar();
    const { data, error } = await sb.auth.getSession();
    if (error) throw error;
    limparEndereco();
    if (data.session) await entrou(data.session);
    else { situacao = 'fora'; aoMudar(); }
  } catch {
    limparEndereco();
    situacao = 'fora'; aoMudar();
  }
}

async function entrar(p) {
  await conectar();
  await sb.auth.signInWithOAuth({ provider: p, options: { redirectTo: location.origin + location.pathname, ...(p === 'azure' ? { scopes: 'email' } : {}) } });
}

async function sair() {
  clearTimeout(envioT);
  if (sb && U) await enviar();
  U = null; carregadoPara = null; situacao = 'fora';
  E.limparProgresso();
  if (sb) await sb.auth.signOut().catch(() => {});
  aoMudar();
}

function baixarDados() {
  const dados = {
    jogo: 'Sepia.lab', exportado: new Date().toISOString(),
    conta: U ? { id: U.id, email: U.email || null, nome: nomeUsuario() || null, provedor: U.app_metadata?.provider || null, criada: U.created_at || null } : null,
    progresso: E.progresso(),
  };
  const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' })), download: 'sepia-lab-meus-dados.json' });
  document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

async function apagarConta() {
  if (!sb || !U) return false;
  const { error } = await sb.rpc('apagar_minha_conta');
  if (error) return false;
  clearTimeout(envioT);
  U = null; carregadoPara = null; situacao = 'fora';
  E.limparProgresso();
  await sb.auth.signOut().catch(() => {});
  return true;
}

// ---------- certificado com código de validação (base comum do hub: /code-fauna/js/certificado.js) ----------
// O banco confere no progresso salvo na conta se o curso foi concluído; por isso o progresso é enviado antes.
let promessaCert = null;
function carregarAjudanteCert() {
  if (window.CodeFaunaCertificado) return Promise.resolve();
  const script = src => new Promise((ok, falha) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => falha(new Error(src)); document.head.append(s);
  });
  promessaCert = promessaCert || script('/code-fauna/js/vendor/qrcode.js').then(() => script('/code-fauna/js/certificado.js')).catch(e => { promessaCert = null; throw e; });
  return promessaCert;
}
export async function emitirCertificado(nome) {
  if (!sb || !U) throw Object.assign(new Error('precisa_entrar'), { motivo: 'precisa_entrar' });
  clearTimeout(envioT);
  await enviar();
  try { await carregarAjudanteCert(); } catch { throw Object.assign(new Error('rede'), { motivo: 'rede' }); }
  const C = window.CodeFaunaCertificado;
  const cert = await C.emitir(sb, 'lab', nome);
  return { ...cert, qr: C.qrSvg(cert.codigo, { alt: L(`QR code para validar o certificado ${cert.codigo}`, `QR code to verify certificate ${cert.codigo}`) }) };
}

// ---------- tela ----------
const svg = (viewBox, paths) => {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', viewBox); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'marca-prov');
  paths.forEach(([fill, d]) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', fill); p.setAttribute('d', d); s.append(p); });
  return s;
};
const MARCAS = {
  google: () => svg('0 0 48 48', [
    ['#EA4335', 'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'],
    ['#4285F4', 'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'],
    ['#FBBC05', 'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z'],
    ['#34A853', 'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z']]),
  github: () => svg('0 0 24 24', [['currentColor', 'M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 23.5 12C23.5 5.7 18.3.5 12 .5z']]),
  azure: () => svg('0 0 23 23', [['#f35325', 'M1 1h10v10H1z'], ['#81bc06', 'M12 1h10v10H12z'], ['#05a6f0', 'M1 12h10v10H1z'], ['#ffba08', 'M12 12h10v10H12z']]),
};
const NOME_PROV = { google: 'Google', github: 'GitHub', azure: 'Microsoft' };

// Botão do topo: "Entrar" ou a inicial de quem está conectado.
export function botaoConta() {
  const dentro = !!U;
  const nome = nomeUsuario();
  const b = h('button', { class: `icbtn conta-btn${dentro ? ' dentro' : ''}`, 'aria-label': dentro ? t('contaDe', { n: nome }) : t('entrar'), title: dentro ? t('contaDe', { n: nome }) : t('entrar') },
    dentro ? h('span', { class: 'inicial', 'aria-hidden': 'true' }, (nome.trim()[0] || '?').toUpperCase()) : ic('pessoa'),
    dentro ? null : h('span', { class: 'conta-txt' }, t('entrar')));
  b.addEventListener('click', () => abrirConta());
  return b;
}

export function abrirConta() {
  const voltarFoco = document.activeElement;
  const fechar = () => { dlg.close(); dlg.remove(); voltarFoco?.isConnected && voltarFoco.focus?.(); };
  const corpo = h('div', { class: 'conta-corpo' });
  const dlg = h('dialog', { class: 'ajustes conta', 'aria-labelledby': 'ct-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'ct-t' }, U ? t('contaTitulo') : t('entrarTitulo')), h('button', { class: 'icbtn', 'aria-label': t('fechar'), onclick: fechar }, ic('x'))),
    corpo);
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();

  if (U) {
    let confirmar = false;
    const apagar = h('button', { class: 'btn perigo mini', onclick: async () => {
      if (!confirmar) { confirmar = true; apagar.textContent = t('apagarContaQ'); aviso.hidden = false; return; }
      apagar.disabled = true;
      const ok = await apagarConta();
      if (ok) { anunciar(t('contaApagada')); fechar(); aoMudar(); } else { apagar.disabled = false; anunciar(t('contaErro')); estado.textContent = t('contaErro'); }
    } }, t('apagarConta'));
    const aviso = h('p', { class: 'small aviso-apagar', hidden: true }, t('apagarContaTx'));
    const estado = h('p', { class: 'small', role: 'status' }, situacao === 'erro' ? t('contaErro') : t('contaSincronizada'));
    corpo.append(
      h('p', {}, t('conectadoComo'), ' ', h('b', {}, nomeUsuario() || '—'), U.app_metadata?.provider ? ` (${NOME_PROV[U.app_metadata.provider] || U.app_metadata.provider})` : ''),
      estado,
      h('div', { class: 'acoes esq' },
        h('button', { class: 'btn alt mini', onclick: async () => { await sair(); anunciar(t('saiu')); fechar(); } }, t('sair')),
        h('button', { class: 'btn alt mini', onclick: baixarDados }, ic('baixar'), t('baixarDados'))),
      h('hr'),
      aviso, apagar);
    return;
  }

  const lista = h('div', { class: 'provedores', role: 'group', 'aria-label': t('entrarTitulo') }, h('p', { class: 'small' }, t('carregando')));
  corpo.append(h('p', {}, t('entrarTx')), lista, h('p', { class: 'small' }, t('entrarPriv')));
  provedoresAtivos().then(at => {
    // Se não deu para saber quais estão ligados, mostra os três; o Supabase avisa se algum não estiver.
    const provs = at && at.length ? at : NUVEM.provedores;
    lista.replaceChildren(...provs.map(p => h('button', { class: `btn alt provedor prov-${p}`, onclick: async e => {
      e.currentTarget.disabled = true;
      try { await entrar(p); } catch { e.currentTarget.disabled = false; anunciar(t('contaErro')); }
    } }, MARCAS[p](), L(`Entrar com ${NOME_PROV[p]}`, `Sign in with ${NOME_PROV[p]}`))));
    lista.querySelector('button')?.focus();
  });
}
