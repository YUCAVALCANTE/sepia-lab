// Sepia.lab: o motor de uma missão. Monta a tela (bancada + lateral), conduz as etapas,
// as pistas em três níveis, a transferência, o caderno de campo e o resultado.
// Cada tipo de missão (js/missoes/*.js) só cuida da interação da sua bancada.
import { oiDaTela } from './espera.js';
import { t, tx } from './i18n.js';
import { h, ic, fala, retorno, escolha, anunciar, som, limpar, humorLumen, calmo, reagirSepia } from './ui.js';
import * as E from './estado.js';
import { vozDoBicho } from './voz.js';
import { TIPOS } from './missoes/index.js';
import { seloSVG } from './conquistas.js';
import { ev } from './metricas.js';
import { escotilhaSepia, peDaBancada } from './observatorio.js';

// Lembrete na agenda: evento às 19h do dia escolhido, com link para continuar.
function baixarLembrete(dias, proxima) {
  const d = new Date(); d.setDate(d.getDate() + dias); d.setHours(19, 0, 0, 0);
  const p = n => String(n).padStart(2, '0');
  const f = x => `${x.getFullYear()}${p(x.getMonth() + 1)}${p(x.getDate())}T${p(x.getHours())}${p(x.getMinutes())}00`;
  const fim = new Date(d.getTime() + 20 * 60000);
  const url = location.origin + location.pathname + (proxima ? `#/missao/${proxima.id}` : '#/mapa');
  const titulo = proxima ? t('lembreteTitulo', { m: tx(proxima.titulo) }) : t('lembreteTituloGeral');
  const esc = s => String(s).replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Code Fauna//Sepia.lab//PT', 'BEGIN:VEVENT',
    `UID:sepia-lab-${Date.now()}@yucavalcante.com`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(d)}`, `DTEND:${f(fim)}`,
    `SUMMARY:${esc(titulo)}`, `DESCRIPTION:${esc(t('lembreteDesc') + ' ' + url)}`, `URL:${url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(titulo)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = h('a', { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'sepia-lab-lembrete.ics' });
  document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

export function telaMissao(raiz, def, { personagens, biblioteca, proxima, aoSair, apenasTransferencia = false, conquistas: opcoesConquistas, licao }) {
  const tipo = TIPOS[def.tipo];
  const conquistasAntes = new Set((opcoesConquistas?.() || []).map(c => c.id));
  const passos = [];
  if (!apenasTransferencia) {
    passos.push({ fase: 'abertura' });
    def.etapas.forEach(e => passos.push({ fase: 'etapa', def: e }));
  }
  passos.push({ fase: 'transf', def: def.transferencia });
  passos.push({ fase: 'caderno' });
  passos.push({ fase: 'resultado' });

  const memoria = {}; // estado compartilhado entre etapas da mesma missão nesta visita
  let atual = 0;
  let pistaMax = 0;
  let demo = false;
  let xpVisita = 0;
  // Retomar de onde parou: quem saiu no meio volta direto para a etapa em que estava.
  const salvo = E.estado().missoes[def.id];
  const retomando = !apenasTransferencia && salvo && !salvo.concluida && salvo.passo > 0 && salvo.passo < passos.length - 1;
  if (retomando) atual = salvo.passo;
  ev('licao_inicio', { licao: def.id, detalhe: apenasTransferencia ? 'transferencia' : retomando ? `retomada:${atual}` : undefined });

  const inicioVisita = Date.now();
  let pausaOferecida = false;

  // Lição curta: a ideia em duas frases e um exemplo resolvido passo a passo, num contexto diferente da missão.
  function corpoLicao(comTitulo = true) {
    return h('div', { class: 'licao-corpo' },
      comTitulo ? h('p', { class: 'licao-ideia' }, tx(licao.ideia)) : h('p', { class: 'small' }, tx(licao.ideia)),
      h('div', { class: 'exemplo-resolvido' },
        h('p', { class: 'kicker' }, t('exemploResolvido')),
        h('p', {}, h('strong', {}, tx(licao.exemplo.situacao))),
        h('ol', {}, licao.exemplo.passos.map(p => h('li', {}, tx(p)))),
        h('p', { class: 'licao-conclusao' }, tx(licao.exemplo.conclusao))));
  }

  // ---------- estrutura da tela ----------
  const progresso = h('ol', { class: 'trilha', 'aria-label': t('etapa', { a: '', b: '' }).trim() });
  const contagem = passos.filter(p => p.fase === 'etapa' || p.fase === 'transf');
  contagem.forEach((p, i) => progresso.append(h('li', { 'data-i': i }, h('span', { class: 'sr' }, p.fase === 'transf' ? t('transferencia') : tx(p.def.titulo)))));

  const topo = h('header', { class: 'missao-topo' },
    h('button', { class: 'btn fantasma mini', onclick: aoSair }, ic('voltar'), t('voltarMapa')),
    h('div', { class: 'missao-titulo' },
      h('p', { class: 'kicker' }, `${t('mundo')} ${String(def.mundo).padStart(2, '0')}${def.integradora ? ` · ${t('integradora')}` : ''}`),
      h('h1', { id: 'titulo-missao', tabindex: '-1' }, tx(def.titulo))),
    progresso);

  const bancada = h('section', { class: 'bancada', 'aria-labelledby': 'titulo-etapa' });
  const caixaPistas = h('div', { class: 'pistas' });
  const listaRegistro = h('ol', { class: 'registro-lista' }, h('li', { class: 'vazio' }, t('registroVazio')));
  const lateral = h('aside', { class: 'lateral', 'aria-label': t('pergunta') },
    h('section', { class: 'cartao-lateral pergunta' }, h('h2', {}, t('pergunta')), h('p', {}, tx(def.pergunta))),
    licao ? h('section', { class: 'cartao-lateral' }, h('details', { class: 'licao-lateral' }, h('summary', {}, t('licaoRever')), corpoLicao(false))) : null,
    h('section', { class: 'cartao-lateral' }, h('h2', {}, ic('luz'), t('pistas')), caixaPistas),
    h('section', { class: 'cartao-lateral' }, h('h2', {}, t('registro')), listaRegistro));

  // Painel de instrumentos da bancada: lâmpadas, leitura da etapa e a escotilha da Sepia (decorativo; a trilha já diz a etapa).
  const leituraEtapa = h('span', { class: 'lcd' });
  const painelBancada = h('div', { class: 'bancada-painel', 'aria-hidden': 'true' },
    h('span', { class: 'lampadas' }, h('i'), h('i'), h('i')),
    h('span', { class: 'bancada-rotulo' }, `${t('bancadaRotulo')} · ${t('mundo')} ${String(def.mundo).padStart(2, '0')}`),
    leituraEtapa,
    escotilhaSepia('bancada-sepia'));
  limpar(raiz).append(h('div', { class: 'missao' }, topo, h('div', { class: 'missao-corpo' }, h('div', { class: 'estacao' }, painelBancada, bancada, peDaBancada(def.mundo)), lateral)));

  function log(texto) {
    const vazio = listaRegistro.querySelector('.vazio');
    if (vazio) vazio.remove();
    listaRegistro.append(h('li', {}, texto));
    while (listaRegistro.children.length > 30) listaRegistro.firstChild.remove();
    listaRegistro.scrollTop = listaRegistro.scrollHeight;
  }

  function marcarTrilha() {
    const idx = contagem.indexOf(passos[atual]);
    [...progresso.children].forEach((li, i) => {
      li.className = i < idx || (idx < 0 && atual > 0 && passos[atual].fase !== 'abertura') ? 'feito' : i === idx ? 'atual' : '';
      if (i === idx) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    const feitas = [...progresso.children].filter(li => li.classList.contains('feito')).length;
    const fase = passos[atual].fase;
    leituraEtapa.textContent = fase === 'abertura' ? t('lcdAbertura') : fase === 'caderno' ? t('lcdCaderno') : fase === 'resultado' ? t('lcdResultado') : `${t('lcdEtapa')} ${Math.min(feitas + 1, contagem.length)}/${contagem.length}`;
  }

  // ---------- pistas em três níveis ----------
  function montarPistas(pistas, aoDemonstrar) {
    limpar(caixaPistas);
    pistaMax = 0; demo = false;
    if (!pistas?.length) { caixaPistas.append(h('p', { class: 'small' }, t('pistasVazio'))); return; }
    const nomes = [t('pista1'), t('pista2'), t('pista3')];
    const lista = h('ol', { class: 'pistas-lista' });
    const botao = h('button', { class: 'btn alt mini' });
    function render() {
      if (pistaMax >= pistas.length) { botao.remove(); return; }
      botao.textContent = '';
      botao.append(ic('luz'), `${t('verPista', { n: pistaMax + 1 })} · ${nomes[pistaMax]}`);
    }
    botao.onclick = () => {
      if (pistaMax === 2) {
        // a demonstração pede confirmação
        const aviso = h('div', { class: 'aviso-demo', role: 'alertdialog', 'aria-label': nomes[2] },
          h('p', {}, t('pistaAviso')),
          h('div', { class: 'acoes' },
            h('button', { class: 'btn mini', onclick: () => { aviso.remove(); revelar(); } }, t('usarDemo')),
            h('button', { class: 'btn alt mini', onclick: () => { aviso.remove(); botao.hidden = false; botao.focus(); } }, t('cancelar'))));
        botao.hidden = true;
        caixaPistas.append(aviso);
        aviso.querySelector('button').focus();
        return;
      }
      revelar();
    };
    function revelar() {
      const n = pistaMax;
      pistaMax++;
      lista.append(h('li', {}, h('strong', {}, nomes[n]), h('p', {}, tx(pistas[n]))));
      log(`${t('pistas')}: ${nomes[n]}`);
      anunciar(tx(pistas[n]));
      if (n === 2) { demo = true; aoDemonstrar?.(); }
      botao.hidden = false;
      render();
    }
    caixaPistas.append(lista, botao);
    render();
  }

  // ---------- contexto entregue a cada tipo de missão ----------
  function ctxPara(passo) {
    const idEtapa = passo.fase === 'transf' ? 'transferencia' : passo.def.id;
    const area = h('div', { class: 'area-retorno', 'aria-live': 'polite' });
    const ctx = {
      def, personagens, memoria, log, anunciar, som,
      area,
      transf: passo.fase === 'transf',
      pistas: (p, aoDemonstrar) => montarPistas(p, aoDemonstrar),
      previsao: texto => E.registrarPrevisao(def.id, texto),
      erro: texto => { E.registrarErro(def.id, idEtapa, texto); ev('resposta', { licao: def.id, exercicio: `${def.mundo}${def.integradora ? 'i' : ''}.${idEtapa}`, acertou: false }); },
      retorno: (tipoR, titulo, texto) => { limpar(area).append(retorno(tipoR, titulo, texto)); if (tipoR === 'nao') { som('erro'); humorLumen('erro'); } else if (tipoR === 'quase') humorLumen('pensando'); },
      concluir: (texto) => {
        const xp = E.registrarEtapa(def.id, idEtapa, { pistaMax, demo, transf: passo.fase === 'transf' });
        ev('resposta', { licao: def.id, exercicio: `${def.mundo}${def.integradora ? 'i' : ''}.${idEtapa}`, acertou: true, detalhe: `pistas:${pistaMax}${demo ? ':demo' : ''}` });
        xpVisita += xp;
        som('ok'); humorLumen('feliz');
        const ultimo = passos[atual + 1]?.fase === 'caderno';
        const prox = h('button', { class: 'btn', onclick: avancar }, ultimo ? t('irCaderno') : passos[atual + 1]?.fase === 'transf' ? t('comecarTransf') : t('proximaEtapa'), ic('seta'));
        limpar(area).append(retorno('ok', t('certo'), texto), h('div', { class: 'acoes' }, prox));
        log(`✓ ${passo.fase === 'transf' ? t('transferencia') : tx(passo.def.titulo)}`);
        anunciar(`${t('certo')} ${texto || ''}`);
        prox.focus({ preventScroll: true });
        area.scrollIntoView({ behavior: calmo() ? 'auto' : 'smooth', block: 'nearest' });
      },
    };
    return ctx;
  }

  function cabecalhoEtapa(titulo, instrucao, rotulo) {
    return h('div', { class: 'etapa-cab' },
      rotulo ? h('p', { class: 'kicker' }, rotulo) : null,
      h('h2', { id: 'titulo-etapa', tabindex: '-1' }, titulo),
      instrucao ? h('p', { class: 'instrucao' }, instrucao) : null);
  }

  // ---------- fases ----------
  function mostrar() {
    const passo = passos[atual];
    limpar(bancada);
    marcarTrilha();
    if (passo.fase === 'abertura') return faseAbertura();
    if (passo.fase === 'etapa' || passo.fase === 'transf') return faseEtapa(passo);
    if (passo.fase === 'caderno') return faseCaderno();
    return faseResultado();
  }

  function avancar() {
    atual++;
    if (!apenasTransferencia && passos[atual].fase !== 'resultado') E.salvarPasso(def.id, atual);
    mostrar();
    const alvo = bancada.querySelector('#titulo-etapa');
    alvo?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: calmo() ? 'auto' : 'smooth' });
  }

  function faseAbertura() {
    montarPistas(null);
    bancada.append(cabecalhoEtapa(tx(def.titulo), tx(def.resumo), def.simulado ? t('simulado') : null));
    const falas = h('div', { class: 'dialogo' });
    let i = 0;
    const btn = h('button', { class: 'btn' }, t('continuarBtn'), ic('seta'));
    function proximaFala() {
      if (i < def.abertura.length) {
        const f = def.abertura[i++];
        falas.append(fala(f.quem, f.texto, personagens));
        anunciar(tx(f.texto));
      }
      if (i >= def.abertura.length) {
        btn.onclick = licao ? mostrarLicao : avancar;
      }
    }
    btn.onclick = proximaFala;
    proximaFala();
    bancada.append(falas, h('div', { class: 'acoes' }, btn));
  }

  // Depois das falas de abertura: a lição curta, com uma pergunta rápida para conferir (pode pular).
  function mostrarLicao() {
    const cab = cabecalhoEtapa(t('licaoTitulo'), t('licaoIntro'), tx(def.titulo));
    const seguir = h('button', { class: 'btn', onclick: avancar }, t('licaoComecar'), ic('seta'));
    const acoesFim = h('div', { class: 'acoes', hidden: true }, seguir);
    const pular = h('button', { class: 'btn fantasma mini', onclick: avancar }, t('licaoPular'));
    let primeira = true;
    const esc = escolha({
      opcoes: licao.teste.opcoes, rotulo: tx(licao.teste.pergunta),
      aoResponder: (op, i, area) => {
        limpar(area);
        ev('resposta', { licao: def.id, exercicio: `${def.mundo}${def.integradora ? 'i' : ''}.licao`, acertou: !!op.ok, detalhe: primeira ? 'licao:1' : 'licao' });
        if (op.ok) {
          area.append(retorno('ok', t('certo'), tx(op.fb)));
          som('ok'); humorLumen('feliz');
          pular.remove(); acoesFim.hidden = false; seguir.focus({ preventScroll: true });
          return true;
        }
        primeira = false;
        area.append(retorno('nao', t('aindaNao'), tx(op.fb)));
        som('erro');
        return false;
      },
    });
    limpar(bancada).append(cab, corpoLicao(),
      h('section', { class: 'nota-caderno' }, h('h3', {}, t('licaoConfira')), h('p', {}, tx(licao.teste.pergunta)), esc.el),
      acoesFim, h('div', { class: 'acoes' }, pular));
    bancada.querySelector('#titulo-etapa')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: calmo() ? 'auto' : 'smooth' });
  }

  // Pausa sugerida: em missão longa, antes da transferência (ou da última etapa, depois de 12 minutos),
  // um aviso diz que é um bom ponto para parar e que o progresso está salvo.
  function ofertaPausa(passo) {
    if (pausaOferecida || apenasTransferencia) return null;
    const etapas = contagem.length - 1;
    const minutos = (Date.now() - inicioVisita) / 60000;
    const antesTransf = passo.fase === 'transf' && etapas >= 2;
    const antesUltima = passo.fase === 'etapa' && etapas >= 3 && contagem.indexOf(passo) === etapas - 1 && minutos >= 12;
    if (!antesTransf && !antesUltima) return null;
    pausaOferecida = true;
    const caixa = h('aside', { class: 'aviso-pausa', 'aria-label': t('pausaTitulo') },
      h('p', {}, h('strong', {}, t('pausaTitulo')), ' ', t('pausaTx')),
      h('div', { class: 'acoes esq' },
        h('button', { class: 'btn alt mini', onclick: aoSair }, t('pausaSair')),
        h('button', { class: 'btn fantasma mini', onclick: () => caixa.remove() }, t('pausaSeguir'))));
    return caixa;
  }

  function faseEtapa(passo) {
    const ehTransf = passo.fase === 'transf';
    const ctx = ctxPara(passo);
    const n = contagem.indexOf(passo) + 1;
    const rotulo = ehTransf ? t('transferencia') : t('etapa', { a: n, b: contagem.length });
    const pausa = ofertaPausa(passo);
    if (pausa) bancada.append(pausa);
    bancada.append(cabecalhoEtapa(tx(passo.def.titulo), tx(passo.def.instrucao), rotulo));
    if (ehTransf && passo.def.fala) { const cab = bancada.querySelector('.etapa-cab'); cab.insertBefore(fala(passo.def.fala.quem, passo.def.fala.texto, personagens), cab.querySelector('.instrucao')); }
    const palco = h('div', { class: 'palco' });
    bancada.append(palco, ctx.area);
    ctx.palco = palco;
    montarPistas(passo.def.pistas);
    tipo.etapa(ctx, passo.def);
  }

  function faseCaderno() {
    montarPistas(null);
    const c = def.caderno;
    const m = E.missao(def.id);
    bancada.append(cabecalhoEtapa(t('cadernoMissao'), t('cadernoIntro')));
    if (m.previsoes.length) {
      bancada.append(h('section', { class: 'nota-caderno' }, h('h3', {}, t('suasPrevisoes')), h('ul', {}, m.previsoes.slice(-4).map(p => h('li', {}, p)))));
    }
    let primeira = true;
    const esc = escolha({
      opcoes: c.opcoes, rotulo: tx(c.pergunta),
      aoResponder: (op, i, area) => {
        limpar(area);
        if (op.ok) {
          xpVisita += E.registrarCaderno(def.id, { escolha: i, ok: true, primeira });
          area.append(retorno('ok', t('certo'), tx(op.fb)));
          som('ok'); humorLumen('feliz');
          fim.hidden = false;
          fim.querySelector('button').focus();
          return true;
        }
        primeira = false;
        E.registrarErro(def.id, 'caderno', tx(op.texto));
        area.append(retorno('nao', t('aindaNao'), tx(op.fb)));
        som('erro'); humorLumen('erro');
        return false;
      },
    });
    const notas = h('textarea', { id: 'notas-missao', rows: 3, placeholder: t('notasPh') }, E.estado().notas[def.id] || '');
    notas.addEventListener('input', () => E.salvarNota(def.id, notas.value));
    const fim = h('div', { class: 'acoes', hidden: true }, h('button', { class: 'btn', onclick: () => { E.concluirMissao(def.id); ev('licao_fim', { licao: def.id, acertou: !Object.values(E.missao(def.id).etapas).some(e => e.demo) }); som('fim'); avancar(); } }, t('concluirMissao'), ic('ok')));
    bancada.append(
      h('section', { class: 'nota-caderno' }, h('h3', {}, tx(c.pergunta)), esc.el),
      h('section', { class: 'nota-caderno limites' }, h('h3', {}, t('limites')), h('p', {}, tx(c.limites))),
      h('section', { class: 'nota-caderno' }, h('label', { for: 'notas-missao' }, h('h3', {}, t('suasNotas'))), notas),
      fim);
  }

  // Selos ganhos agora (comparando com antes da missão).
  function novasConquistas() {
    const novas = (opcoesConquistas?.() || []).filter(c => !conquistasAntes.has(c.id));
    if (!novas.length) return null;
    som('fim');
    return h('section', { class: 'nota-caderno conquista-nova', role: 'status' },
      h('h3', {}, t('conquistaNova')),
      h('ul', { class: 'selos' }, novas.map(c => h('li', { class: 'selo ganho' }, seloSVG(c), h('span', {}, h('b', {}, tx(c.nome)), h('small', {}, tx(c.desc)))))));
  }

  // "Quando você volta?": a própria pessoa marca na agenda (arquivo .ics), sem e-mail nem notificação.
  function quandoVolta() {
    const opcoes = [[1, t('voltaAmanha')], [3, t('volta3')], [7, t('volta7')]];
    return h('section', { class: 'nota-caderno quando-volta' },
      h('h3', {}, t('quandoVolta')),
      h('p', { class: 'small' }, t('quandoVoltaTx')),
      h('div', { class: 'acoes esq' }, opcoes.map(([d, rot]) => h('button', { class: 'btn alt mini', onclick: () => { baixarLembrete(d, proxima); anunciar(t('lembreteBaixado')); } }, ic('baixar'), rot))));
  }

  function faseResultado() {
    setTimeout(() => { if (bancada.isConnected && bancada.querySelector('.resultado')) vozDoBicho(); }, 2200); // depois da música, a Sepia comemora
    montarPistas(null);
    const n = E.nivel(def.id, def);
    const m = E.missao(def.id);
    const conceitos = def.conceitos.map(id => biblioteca.find(c => c.id === id)).filter(Boolean);
    const erro = m.erros.find(e => e.etapa !== 'caderno') || m.erros[0];
    const usouDemo = Object.values(m.etapas).some(e => e.demo) || m.transf?.demo;
    const niveis = t('niveis'), niveisTx = t('niveisTx');
    const medidor = h('div', { class: 'medidor', role: 'img', 'aria-label': `${t('nivel', { n })}: ${niveis[n]}` },
      [1, 2, 3, 4].map(k => h('span', { class: k <= n ? 'on' : '' }, niveis[k])));
    bancada.append(
      cabecalhoEtapa(t('resultado'), null, tx(def.titulo)),
      fala(def.fecho.quem, def.fecho.texto, personagens),
      h('section', { class: 'resultado' },
        h('div', { class: 'res-nivel' }, h('p', { class: 'kicker' }, t('nivel', { n })), h('p', { class: 'nivel-nome' }, niveis[n]), h('p', {}, niveisTx[n]), medidor),
        h('div', { class: 'res-xp' }, h('p', { class: 'xp-grande' }, t('xpGanho', { n: xpVisita })), h('p', { class: 'small' }, t('xpNota')))),
      h('section', { class: 'nota-caderno' }, h('h3', {}, t('aprendido')),
        h('ul', { class: 'conceitos-res' }, conceitos.map(c => h('li', {}, h('a', { href: `#/biblioteca/${c.id}` }, tx(c.nome)))))),
      h('section', { class: 'nota-caderno' }, h('h3', {}, t('erroRelevante')), h('p', {}, erro ? `“${erro.texto}”` : t('semErro'))),
      h('section', { class: 'nota-caderno' }, h('h3', {}, t('revisao')), h('p', {}, usouDemo ? t('revisaoDemo') : t('revisaoOk'))),
      novasConquistas(),
      proxima && def.gancho ? h('section', { class: 'gancho' }, h('h3', {}, t('enquantoIsso')), fala(def.gancho.quem, def.gancho.texto, personagens)) : null,
      quandoVolta(),
      h('p', { class: 'of-res-link' }, ic('onda'), ' ', h('a', { href: `#/oficina/${def.mundo}` }, t('ofResLink'))),
      h('div', { class: 'acoes' },
        proxima ? h('a', { class: 'btn', href: `#/missao/${proxima.id}` }, t('proxima', { m: tx(proxima.titulo) }), ic('seta')) : null,
        h('a', { class: 'btn alt', href: `#/missao/${def.id}/transferencia` }, t('refazerTransf')),
        h('button', { class: 'btn fantasma', onclick: aoSair }, t('voltarMapa'))));
  }

  mostrar();
  if (retomando) {
    const aviso = h('p', { class: 'aviso-retomada', role: 'status' }, ic('play'), t('retomando'));
    bancada.prepend(aviso);
  }
  raiz.querySelector('#titulo-missao')?.focus({ preventScroll: true });
  oiDaTela(raiz.querySelector('.missao'), () => [...raiz.querySelectorAll('.escotilha, .fala .retrato')], () => reagirSepia('ok'));
}
