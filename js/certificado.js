// Sepia.lab: certificado por ato e portfólio do curso.
// O certificado aparece quando todos os mundos de um eixo foram concluídos (o diagnóstico não conta).
// O nome fica só neste aparelho (ajustes), nunca vai para a conta. Não é certificação profissional.

import { t, tx, getLang } from './i18n.js';
import { h, ic, limpar, anunciar } from './ui.js';
import * as E from './estado.js';
import { CONQUISTAS, seloSVG } from './conquistas.js';
import { usuario, nomeUsuario, abrirConta, emitirCertificado } from './conta.js';

const dataLonga = ms => new Date(ms).toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

export function eixoCompleto(C, eixoId) {
  const st = E.estado().missoes;
  const mundos = C.mundos.filter(w => w.eixo === eixoId);
  return mundos.length > 0 && mundos.every(w => st[w.missoes[0]]?.concluida);
}

export function telaCertificado(main, C, eixoId) {
  if (eixoId === 'curso') return telaCertificadoCurso(main, C);
  const eixo = C.eixos.find(e => e.id === eixoId);
  const st = E.estado();
  const mundos = C.mundos.filter(w => w.eixo === eixoId);
  const voltar = h('a', { href: '#/mapa', class: 'link' }, ic('voltar'), t('voltarMapa'));
  if (!eixo || !eixoCompleto(C, eixoId)) {
    const feitos = mundos.filter(w => st.missoes[w.missoes[0]]?.concluida).length;
    limpar(main).append(h('article', { class: 'largura estreita' }, voltar,
      h('h1', { tabindex: '-1' }, t('certTitulo')),
      h('p', {}, eixo ? t('certFalta', { a: feitos, b: mundos.length, e: tx(eixo.nome) }) : t('certFaltaGeral'))));
    return;
  }
  const quando = Math.max(...mundos.map(w => st.missoes[w.missoes[0]].concluidaEm || Date.now()));
  const nomeTxt = h('span', { class: 'cert-nome' });
  const pintarNome = () => { nomeTxt.textContent = st.ajustes.nome?.trim() || t('certSemNome'); };
  pintarNome();
  const campo = h('input', { id: 'cert-nome', type: 'text', maxlength: 60, autocomplete: 'name', value: st.ajustes.nome || '' });
  campo.addEventListener('input', () => { st.ajustes.nome = campo.value.slice(0, 60); E.salvar(); pintarNome(); });
  const selos = CONQUISTAS.filter(c => c.mundos.every(n => mundos.some(w => w.n === n)));
  const certificado = h('section', { class: 'certificado', 'aria-labelledby': 'cert-h' },
    h('p', { class: 'cert-marca' }, 'Code Fauna · Sepia.lab'),
    h('h2', { id: 'cert-h' }, t('certCabecalho')),
    h('p', { class: 'cert-texto' }, t('certCertifica'), ' ', nomeTxt, ' ', t('certConcluiu', { ato: tx(eixo.ato), e: tx(eixo.nome) })),
    h('ul', { class: 'cert-mundos' }, mundos.map(w => {
      const m = C.missoes[w.missoes[0]];
      const n = E.nivel(m.id, m);
      return h('li', {}, h('b', {}, `${String(w.n).padStart(2, '0')} · ${w.nome}`), ` · ${tx(w.competencia)}${n ? ` · ${t('niveis')[n]}` : ''}`);
    })),
    h('div', { class: 'cert-selos' }, selos.map(c => h('span', { class: 'selo ganho' }, seloSVG(c), h('small', {}, tx(c.nome))))),
    h('p', { class: 'cert-data' }, dataLonga(quando)),
    h('p', { class: 'cert-nota' }, t('certNota')));
  limpar(main).append(h('article', { class: 'largura estreita pagina-cert' }, voltar,
    h('h1', { tabindex: '-1' }, t('certTitulo')),
    h('p', {}, t('certIntro')),
    h('p', { class: 'cert-campo' }, h('label', { for: 'cert-nome' }, t('certNomeRotulo')), campo, h('small', {}, t('certNomeTx'))),
    certificado,
    h('div', { class: 'acoes esq' },
      h('button', { class: 'btn', onclick: () => window.print() }, ic('baixar'), t('certImprimir'))),
    h('p', { class: 'small cert-aviso' }, t('certAtoSemCodigo'), ' ', h('a', { href: '#/certificado/curso' }, t('certCursoVer')))));
}

// ---------- certificado do curso completo, com código de validação e QR ----------
export const cursoCompleto = C => C.ordem.every(id => E.estado().missoes[id]?.concluida);

const MOTIVOS = { precisa_entrar: 'certErroEntrar', curso_incompleto: 'certErroIncompleto', nome_invalido: 'certErroNome', curso_sem_certificado: 'certErroRede', rede: 'certErroRede' };

function telaCertificadoCurso(main, C) {
  const st = E.estado();
  const total = C.ordem.length;
  const feitas = C.ordem.filter(id => st.missoes[id]?.concluida).length;
  const voltar = h('a', { href: '#/mapa', class: 'link' }, ic('voltar'), t('voltarMapa'));
  if (feitas < total) {
    limpar(main).append(h('article', { class: 'largura estreita pagina-cert' }, voltar,
      h('h1', { tabindex: '-1' }, t('certCursoTitulo')),
      h('p', {}, t('certCursoFalta', { a: feitas, b: total })),
      h('p', { class: 'small' }, t('certCursoComo'))));
    return;
  }
  const quando = Math.max(...C.ordem.map(id => st.missoes[id].concluidaEm || Date.now()));
  const nomeTxt = h('span', { class: 'cert-nome' });
  const nomeAtual = () => (st.ajustes.nome?.trim() || nomeUsuario() || '').slice(0, 80);
  const pintarNome = () => { nomeTxt.textContent = st.certificado?.nome || nomeAtual() || t('certSemNome'); };
  const campo = h('input', { id: 'cert-nome', type: 'text', maxlength: 80, autocomplete: 'name', value: nomeAtual() });
  campo.addEventListener('input', () => { st.ajustes.nome = campo.value.slice(0, 80); E.salvar(); if (!st.certificado) pintarNome(); });
  const validacao = h('div', { class: 'cert-validacao', hidden: true });
  const status = h('div', { class: 'cert-status', 'aria-live': 'polite' });

  function mostrarCodigo(cert) {
    limpar(validacao);
    const qr = h('div', { class: 'cert-qr' });
    if (cert.qr) {
      const doc = new DOMParser().parseFromString(cert.qr, 'image/svg+xml');
      if (doc.documentElement?.nodeName === 'svg') qr.append(document.importNode(doc.documentElement, true));
    }
    validacao.append(qr, h('div', {},
      h('p', { class: 'cert-codigo-rot' }, t('certCodigo')),
      h('p', { class: 'cert-codigo' }, cert.codigo),
      h('p', { class: 'cert-verifique' }, t('certVerifique'), ' ', h('a', { href: cert.url || `https://yucavalcante.com/code-fauna/validar/?c=${encodeURIComponent(cert.codigo)}` }, 'yucavalcante.com/code-fauna/validar/'))));
    validacao.hidden = false;
    pintarNome();
  }

  const emitir = h('button', { class: 'btn', onclick: async () => {
    emitir.disabled = true;
    limpar(status).append(h('p', {}, t('certEmitindo')));
    try {
      const cert = await emitirCertificado(campo.value.trim() || nomeAtual());
      st.certificado = { codigo: cert.codigo, nome: cert.nome, url: cert.url, qr: cert.qr, em: cert.emitido_em };
      const carga = main.querySelector('.cert-carga');
      if (carga) carga.textContent = t('certCarga', { n: cargaHoraria() });
      E.salvar();
      mostrarCodigo(st.certificado);
      limpar(status).append(h('p', { class: 'ok' }, t('certEmitido')));
      anunciar(`${t('certEmitido')} ${cert.codigo}`);
    } catch (e) {
      const k = MOTIVOS[e.motivo] || 'certErroRede';
      limpar(status).append(h('p', { class: 'erro' }, e.texto || t(k, { n: Math.max(0, (e.minimo || 0) - (e.feitos || 0)) })),
        e.motivo === 'precisa_entrar' ? h('button', { class: 'btn alt mini', onclick: () => abrirConta() }, t('entrar')) : null);
    } finally { emitir.disabled = false; }
  } }, ic('ok'), t('certEmitir'));

  const blocoEmitir = usuario()
    ? h('section', { class: 'nota-caderno cert-emitir' },
        h('h2', {}, t('certCodigoTitulo')),
        h('p', {}, t('certCodigoTx')),
        h('p', { class: 'cert-campo' }, h('label', { for: 'cert-nome' }, t('certNomeRotulo')), campo, h('small', {}, t('certNomeContaTx'))),
        h('div', { class: 'acoes esq' }, emitir), status)
    : h('section', { class: 'nota-caderno cert-emitir' },
        h('h2', {}, t('certCodigoTitulo')),
        h('p', {}, t('certErroEntrar')),
        h('div', { class: 'acoes esq' }, h('button', { class: 'btn', onclick: () => abrirConta() }, ic('pessoa'), t('entrar'))),
        h('p', { class: 'small' }, t('certLocalAviso')));

  const certificado = h('section', { class: 'certificado', 'aria-labelledby': 'cert-h' },
    h('p', { class: 'cert-marca' }, 'Code Fauna · Sepia.lab'),
    h('h2', { id: 'cert-h' }, t('certCabecalho')),
    h('p', { class: 'cert-texto' }, t('certCertifica'), ' ', nomeTxt, ' ', t('certCursoConcluiu', { n: total })),
    h('ul', { class: 'cert-mundos' }, C.eixos.map(eixo => h('li', {}, h('b', {}, tx(eixo.ato)), ` · ${tx(eixo.nome)}`))),
    h('div', { class: 'cert-selos' }, CONQUISTAS.map(c => h('span', { class: 'selo ganho' }, seloSVG(c), h('small', {}, tx(c.nome))))),
    h('p', { class: 'cert-carga' }, t('certCarga', { n: cargaHoraria() })),
    h('p', { class: 'cert-data' }, dataLonga(quando)),
    validacao,
    h('p', { class: 'cert-nota' }, t('certNota')));
  pintarNome();
  if (st.certificado?.codigo) mostrarCodigo(st.certificado);
  limpar(main).append(h('article', { class: 'largura estreita pagina-cert' }, voltar,
    h('h1', { tabindex: '-1' }, t('certCursoTitulo')),
    blocoEmitir, certificado,
    h('div', { class: 'acoes esq' }, h('button', { class: 'btn alt', onclick: () => window.print() }, ic('baixar'), t('certImprimir')))));
}

// Carga horária do curso completo: o número oficial fica no hub (CodeFaunaCertificado.cargaHoraria,
// docs/certificados.md). Antes de o ajudante do hub carregar, usa a mesma estimativa daqui.
const CARGA_HORAS = 3;
function cargaHoraria() {
  return window.CodeFaunaCertificado?.cargaHoraria?.('lab') || CARGA_HORAS;
}

// ---------- portfólio: uma página HTML independente com todo o percurso ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function baixarPortfolio(C) {
  const st = E.estado();
  const lang = getLang();
  const feitosN = new Set(C.mundos.filter(w => st.missoes[w.missoes[0]]?.concluida).map(w => w.n));
  const selos = CONQUISTAS.filter(c => c.mundos.every(n => feitosN.has(n)));
  const blocos = C.eixos.map(eixo => {
    const ms = C.mundos.filter(w => w.eixo === eixo.id).map(w => C.missoes[w.missoes[0]]).filter(m => m && st.missoes[m.id]?.concluida);
    if (!ms.length) return '';
    return `<section><h2>${esc(tx(eixo.ato))}: ${esc(tx(eixo.nome))}</h2>` + ms.map(m => {
      const p = st.missoes[m.id];
      const concl = p.caderno?.ok ? tx(m.caderno.opcoes[p.caderno.escolha].texto) : '';
      return `<article><p class="k">${esc(t('mundo'))} ${String(m.mundo).padStart(2, '0')} · ${esc(t('niveis')[E.nivel(m.id, m)])}${p.transf?.ok && !p.transf.demo ? ' · ' + esc(t('portTransf')) : ''}</p>
<h3>${esc(tx(m.titulo))}</h3>
<p><b>${esc(t('pergunta'))}:</b> ${esc(tx(m.pergunta))}</p>
${p.previsoes?.length ? `<p><b>${esc(t('suasPrevisoes'))}:</b></p><ul>${p.previsoes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
${concl ? `<p><b>${esc(t('conclusao'))}:</b> ${esc(concl)}</p>` : ''}
<p><b>${esc(t('limites'))}:</b> ${esc(tx(m.caderno.limites))}</p>
${st.notas[m.id] ? `<p><b>${esc(t('suasNotas'))}:</b> ${esc(st.notas[m.id])}</p>` : ''}</article>`;
    }).join('\n') + '</section>';
  }).join('\n');
  const nome = st.ajustes.nome?.trim();
  const html = `<!DOCTYPE html>
<html lang="${lang === 'en' ? 'en' : 'pt-BR'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t('portTitulo'))}${nome ? ' · ' + esc(nome) : ''}</title>
<style>body{font:16px/1.6 system-ui,sans-serif;color:#17282D;background:#F6F0DF;max-width:820px;margin:0 auto;padding:32px 20px}
h1,h2,h3{font-family:Georgia,serif;color:#183A43}h2{border-bottom:2px solid #D9AA60;padding-bottom:4px;margin-top:40px}
article{background:#FFFBF1;border:1px solid #E2D7BC;border-radius:12px;padding:12px 18px;margin:14px 0;break-inside:avoid}
.k{font:600 .8rem ui-monospace,monospace;color:#155F5C;text-transform:uppercase;margin:0}.nota{font-size:.85rem;color:#4D5F63}
.selos span{display:inline-block;background:#183A43;color:#F6F0DF;border-radius:999px;padding:2px 12px;margin:2px}</style></head>
<body><p class="k">Code Fauna · Sepia.lab</p><h1>${esc(t('portTitulo'))}</h1>
${nome ? `<p><b>${esc(nome)}</b></p>` : ''}
<p>${esc(t('portIntro', { n: feitosN.size, d: dataLonga(Date.now()) }))}</p>
${selos.length ? `<p class="selos">${selos.map(c => `<span>${esc(tx(c.nome))}</span>`).join(' ')}</p>` : ''}
${blocos || `<p>${esc(t('cadernoVazio'))}</p>`}
<p class="nota">${esc(t('certNota'))} https://yucavalcante.com/sepia-lab/</p></body></html>`;
  const a = h('a', { href: URL.createObjectURL(new Blob([html], { type: 'text/html' })), download: 'sepia-lab-portfolio.html' });
  document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  anunciar(t('portBaixado'));
}
