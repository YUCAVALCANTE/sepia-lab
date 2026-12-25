// Sepia.lab · nível avançado: a tela de um mergulho (#/fossa/<id>). O caso e a lição, as etapas com editor de um lado
// e o resultado do outro, e o fim. Tudo aberto: dá para ir a qualquer etapa a qualquer momento.
import { h, ic, anunciar, som, limpar, retorno, escolha, reagirSepia, humorLumen } from '../ui.js';
import { L, getLang, num } from '../i18n.js';
import * as E from '../estado.js';
import { ev } from '../metricas.js';
import { escotilhaSepia } from '../observatorio.js';
import { preparar, emPython, escreve } from './lingua.js';
import { corrigir, rodarLivre, noIdioma, dadosDaEtapa, opcoesDe } from './corretor.js';
import { editor, codigoParado, abrirCaderneta } from './editor.js';
import { marcado, dadosDaVista, saidaImpressa, grafico, passoAPasso } from './painel.js';
import { pranchaFossa, legendaFossa } from './especies.js';

const D = a => L(a[0], a[1]);
const semente = () => Math.floor(Math.random() * 1e9);
const metros = n => `${num(n, 0)} m`;

export function telaMergulho(raiz, m, { proxima, personagens }) {
  const lang = getLang();
  const md = texto => marcado(texto, lang === 'en' ? c => noIdioma(c, m, 'en') : undefined);
  const paragrafo = (a, cls) => h('p', { class: cls }, md(D(a)));
  const vista = v => (v || []).map(x => ({ ...x, nomeTela: noIdioma(x.nome, m, lang) }));
  const passos = [{ fase: 'caso' }, ...m.etapas.map((e, i) => ({ fase: 'etapa', e, i })), { fase: 'fim' }];
  const reg = () => E.avancada(m.id);
  const feita = e => !!reg().etapas?.[e.id]?.ok;
  const salvo = reg();
  let atual = salvo.concluida ? 0 : Math.max(0, Math.min(salvo.passo || 0, passos.length - 1));
  ev('licao_inicio', { licao: m.id, detalhe: atual ? `retomada:${atual}` : undefined });

  // ---------- moldura ----------
  const nomePasso = p => (p.fase === 'caso' ? L('O caso e a lição', 'The case and the lesson') : p.fase === 'fim' ? L('Fim: de volta à superfície', 'End: back to the surface') : D(p.e.titulo));
  const trilha = h('ol', { class: 'mg-trilha' });
  const corpo = h('div', { class: 'mg-corpo' });
  const topo = h('header', { class: 'mg-topo' },
    h('div', { class: 'mg-ident' },
      h('a', { class: 'btn fantasma mini', href: '#/fossa' }, ic('voltar'), L('A Fossa', 'The Trench')),
      h('div', {}, h('p', { class: 'kicker' }, L(`Estação ${m.n} · ${metros(m.prof)}`, `Station ${m.n} · ${metros(m.prof)}`)), h('h1', { tabindex: '-1' }, D(m.titulo)))),
    h('nav', { 'aria-label': L('Partes do mergulho', 'Parts of the dive') }, trilha));
  limpar(raiz).append(h('div', { class: `mergulho zona-${zona(m.prof)}` }, topo, corpo));

  function desenharTrilha() {
    trilha.replaceChildren(...passos.map((p, i) => {
      const ok = p.fase === 'etapa' ? feita(p.e) : p.fase === 'fim' ? m.etapas.every(feita) : false;
      const ponta = p.fase !== 'etapa', rot = p.fase === 'caso' ? L('Caso', 'Case') : p.fase === 'fim' ? L('Fim', 'End') : String(p.i + 1);
      return h('li', { class: `${ok ? 'feito' : ''}${ponta ? ' ponta' : ''}`.trim() }, h('button', { type: 'button', 'aria-current': i === atual ? 'step' : null, 'aria-label': `${p.fase === 'etapa' ? L(`Etapa ${p.i + 1}: `, `Step ${p.i + 1}: `) : ''}${nomePasso(p)}${ok ? L(' (feita)', ' (done)') : ''}`, title: nomePasso(p), onclick: () => ir(i) }, ok && p.fase === 'etapa' ? ic('ok') : rot));
    }));
  }
  function ir(i, foco = true) {
    atual = i; E.passoAvancada(m.id, i); desenharTrilha();
    const p = passos[i];
    corpo.replaceChildren(p.fase === 'caso' ? telaCaso() : p.fase === 'fim' ? telaFim() : p.e.tipo === 'codigo' ? etapaCodigo(p) : etapaPergunta(p));
    if (foco) { window.scrollTo(0, 0); corpo.querySelector('h2')?.focus({ preventScroll: true }); }
  }
  const titulo = (texto, kicker) => h('div', { class: 'mg-tit' }, h('p', { class: 'kicker' }, kicker), h('h2', { tabindex: '-1' }, texto));
  const botaoProxima = () => h('button', { type: 'button', class: 'btn', onclick: () => ir(atual + 1) }, passos[atual + 1].fase === 'fim' ? L('Terminar o mergulho', 'Finish the dive') : L('Próxima etapa', 'Next step'), ic('seta'));

  // ---------- caso e lição ----------
  function telaCaso() {
    // a ideia que vem logo antes de um exemplo fica ao lado do programa
    const ideia = b => h('section', { class: 'mg-ideia' }, b.h ? h('h3', {}, D(b.h)) : null, b.p ? paragrafo(b.p) : null);
    const licao = m.licao.map((b, k) => (b.codigo ? exemplo(b, k && !m.licao[k - 1].codigo ? ideia(m.licao[k - 1]) : null) : m.licao[k + 1]?.codigo ? null : ideia(b)));
    return h('div', { class: 'mg-caso' },
      h('section', { class: 'papel mg-abre' },
        h('div', { class: 'mg-janela', 'aria-hidden': 'true' }, pranchaFossa(m.n)),
        h('div', { class: 'mg-caso-texto' }, titulo(L('O caso', 'The case'), `${m.min} min`), m.caso.map(p => paragrafo(p, 'corrido')), h('p', { class: 'mg-meta' }, h('b', {}, L('Sua tarefa: ', 'Your task: ')), D(m.resumo)), legendaFossa(m.n)),
        dadosDaVista(vista(m.vista), dadosDaEtapa(m, {}, lang), false)),
      h('section', { class: 'papel mg-licao', 'aria-labelledby': 'mg-licao-t' }, h('h2', { id: 'mg-licao-t' }, L('A lição', 'The lesson')), licao,
        h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn grande', onclick: () => ir(1) }, L('Ir para a primeira etapa', 'Go to the first step'), ic('seta')))));
  }
  function exemplo(b, ideia) {
    const alvo = { dados: b.dados, funcao: '' };
    const saida = h('div', { class: 'impressora' }, h('p', { class: 'imp-vazia' }, L('Rode o exemplo. Depois mude um número e rode de novo.', 'Run the example. Then change a number and run it again.')));
    const ed = editor({ codigo: noIdioma(b.codigo, m, lang), rotulo: L('Exemplo, pode mudar', 'Example, you may change it'), teclas: false, aoRodar: () => roda(false) });
    const roda = passo => {
      const r = rodarLivre(m, alvo, ed.valor(), lang, { rastro: passo, max: 600 });
      ed.marcar(r.ok ? 0 : r.linha); som('clique');
      saida.replaceChildren(...[r.ok ? null : retorno('nao', L(`Linha ${r.linha || '?'}`, `Line ${r.linha || '?'}`), md(r.mensagem)), passo ? passoAPasso({ quadros: r.quadros, saida: r.saida, cheio: r.cheio, aoIr: l => ed.marcar(l, 'passo') }) : saidaImpressa(r.saida)].filter(Boolean));
      if (!passo) anunciar(L('Programa rodou.', 'The program ran.'));
    };
    return h('div', { class: `mg-exemplo${ideia ? '' : ' sem-ideia'}` }, ideia,
      h('div', { class: 'mg-ex-cod' }, ed.el, h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn mini', onclick: () => roda(false) }, ic('play'), L('Rodar', 'Run')), h('button', { type: 'button', class: 'btn alt mini', onclick: () => roda(true) }, L('Passo a passo', 'Step by step'))), saida),
      b.p ? paragrafo(b.p, 'mg-ex-nota') : null);
  }

  // ---------- pistas ----------
  function pistas(e, { solucao }) {
    let aberta = reg().pistas?.[e.id] || 0;
    const total = e.dicas.length + (solucao ? 1 : 0);
    const lista = h('ol', { class: 'pistas-lista' }), btn = h('button', { type: 'button', class: 'btn alt mini' }), aviso = h('p', { class: 'small' });
    const mostra = k => lista.append(h('li', {}, k <= e.dicas.length ? h('p', {}, md(D(e.dicas[k - 1]))) : solucao()));
    for (let k = 1; k <= Math.min(aberta, total); k++) mostra(k);
    const ajusta = () => {
      btn.hidden = aberta >= total;
      btn.replaceChildren(ic('luz'), aberta < e.dicas.length ? L(`Abrir a pista ${aberta + 1}`, `Open hint ${aberta + 1}`) : L('Ver uma solução', 'See a solution'));
      aviso.textContent = aberta === e.dicas.length && solucao ? L('A solução fica registrada. Refaça depois sem olhar para trocar o registro.', 'Seeing the solution is recorded. Redo it later without looking to replace the record.') : '';
    };
    btn.addEventListener('click', () => { aberta += 1; E.pistaAvancada(m.id, e.id, aberta); mostra(aberta); ajusta(); som('clique'); lista.lastChild.setAttribute('tabindex', '-1'); lista.lastChild.focus({ preventScroll: true }); });
    ajusta();
    // fila: limpa na próxima vez que resolver do zero
    return { el: h('section', { class: 'mg-pistas', 'aria-label': L('Pistas', 'Hints') }, h('h3', {}, ic('luz'), L('Pistas', 'Hints')), lista, btn, aviso), nivel: () => ({ pistaMax: Math.min(aberta, e.dicas.length), demo: aberta > e.dicas.length }) };
  }
  function acertou(e, p) {
    const antes = feita(e);
    E.registrarAvancada(m.id, e.id, p.nivel()); som('ok'); humorLumen('feliz');
    if (!reg().concluida && m.etapas.every(feita)) { E.concluirAvancada(m.id); ev('licao_fim', { licao: m.id }); som('fim'); }
    desenharTrilha();
    return antes;
  }

  // ---------- etapa com programa ----------
  function etapaCodigo({ e, i }) {
    const chave = `${e.id}_${lang}`, inicio = noIdioma(e.inicio, m, lang);
    const dados = dadosDaEtapa(m, e, lang);
    const p = pistas(e, { solucao: () => { const cod = noIdioma(e.solucao, m, lang); return h('div', {}, h('p', {}, L('Um jeito de resolver. Leia, feche e escreva o seu.', 'One way to solve it. Read it, close it and write yours.')), codigoParado(cod)); } });
    const res = h('div', { class: 'impressora', 'aria-live': 'off' });
    const vazio = () => res.replaceChildren(h('p', { class: 'imp-vazia' }, L('Rodar mostra o que o seu programa escreve. Conferir chama a sua função em casos que você não vê, e diz onde ela falhou.', 'Run shows what your program prints. Check calls your function on cases you cannot see, and says where it failed.')));
    let t = null;
    const ed = editor({ codigo: reg().rascunhos?.[chave]?.t ?? inicio, rotulo: L(`Programa da etapa ${i + 1}`, `Program for step ${i + 1}`),
      aoMudar: v => { clearTimeout(t); t = setTimeout(() => E.rascunhoAvancada(m.id, chave, v === inicio ? null : v), 500); }, aoRodar: () => conferir() });
    const ocupado = fn => () => { res.replaceChildren(h('p', { class: 'imp-vazia rodando' }, L('Rodando…', 'Running…'))); setTimeout(() => { E.rascunhoAvancada(m.id, chave, ed.valor() === inicio ? null : ed.valor()); fn(); vaiAoResultado(); }, 20); };
    const vaiAoResultado = () => { if (matchMedia('(max-width: 1000px)').matches) res.scrollIntoView({ block: 'nearest', behavior: 'auto' }); };
    const rodar = passo => ocupado(() => {
      const r = rodarLivre(m, e, ed.valor(), lang, { rastro: passo, max: 800 });
      ed.marcar(r.ok ? 0 : r.linha); som('clique');
      res.replaceChildren(...[r.ok ? null : retorno('nao', r.linha ? L(`Parou na linha ${r.linha}`, `It stopped at line ${r.linha}`) : L('O programa parou', 'The program stopped'), md(r.mensagem)),
        passo && r.quadros.length ? passoAPasso({ quadros: r.quadros, saida: r.saida, cheio: r.cheio, aoIr: l => ed.marcar(l, 'passo') })
          : saidaImpressa(r.saida) || (r.ok ? h('p', { class: 'imp-vazia' }, md(L('Rodou sem mostrar nada. Use `mostre( )` para ver um valor.', 'It ran without showing anything. Use `mostre( )` to see a value.'))) : null)].filter(Boolean));
      if (r.ok && !passo) anunciar(L('Programa rodou.', 'The program ran.'));
    });
    const conferir = ocupado(() => {
      const r = corrigir(m, e, ed.valor(), lang, semente());
      ev('resposta', { licao: m.id, exercicio: e.id, acertou: r.ok, detalhe: r.ok ? undefined : r.tipico ? `tipico:${r.tipo}` : r.sub || r.tipo });
      ed.marcar(r.ok ? 0 : r.linha);
      if (r.ok) { acertou(e, p); res.replaceChildren(...certo(e, r)); } else { som('erro'); res.replaceChildren(...errado(e, r)); }
    });
    function provas(r) {
      if (!r.provas?.length) return null;
      return h('ul', { class: 'provas' }, r.provas.map(x => h('li', { class: x.ok === true ? 'passou' : x.ok === false ? 'falhou' : 'nada' }, h('span', { class: 'pv', 'aria-hidden': 'true' }, x.ok === true ? '✓' : x.ok === false ? '✗' : '·'), h('span', { class: 'sr' }, x.ok === true ? L('Passou: ', 'Passed: ') : x.ok === false ? L('Falhou: ', 'Failed: ') : L('Não conferido: ', 'Not checked: ')), x.nome)));
    }
    const valor = v => { const x = escreve(v, lang, 6); return x.length > 420 ? h('details', {}, h('summary', {}, h('code', {}, `${x.slice(0, 160)}…`)), h('code', { class: 'valor-longo', tabindex: '0', role: 'region', 'aria-label': L('Valor inteiro', 'Whole value') }, x)) : h('code', {}, x); };
    function caso(c) {
      if (!c) return null;
      return h('dl', { class: 'caso-falho' },
        h('dt', {}, c.nome ? L(`Caso: ${c.nome}`, `Case: ${c.nome}`) : L('Um caso sorteado agora', 'A case drawn just now')), h('dd', {}, h('code', {}, `${noIdioma(e.funcao, m, lang)}(`), c.args.map((a, k) => [k ? ', ' : null, valor(a)]), h('code', {}, ')')),
        c.veio === undefined ? null : [h('dt', {}, L('A sua função devolveu', 'Your function returned')), h('dd', {}, valor(c.veio))],
        c.certo === undefined ? null : [h('dt', {}, L('O esperado', 'Expected')), h('dd', {}, valor(c.certo))]);
    }
    const veiaDaSaida = r => (r.saida?.length ? h('details', { class: 'saida-dobrada' }, h('summary', {}, L('O que o programa escreveu', 'What the program printed')), saidaImpressa(r.saida)) : null);
    function errado(x, r) {
      const perto = r.provas?.some(q => q.ok);
      const tit = r.tipo === 'erro' ? (r.linha ? L(`Linha ${r.linha}`, `Line ${r.linha}`) : L('O programa parou', 'The program stopped')) : r.tipo === 'semfuncao' ? L('Cadê a função?', 'Where is the function?') : perto ? L('Quase.', 'Almost.') : L('Ainda não.', 'Not yet.');
      return [retorno(perto ? 'quase' : 'nao', tit, md(r.mensagem)), caso(r.caso), provas(r), veiaDaSaida(r)].filter(Boolean);
    }
    function certo(x, r) {
      let py = null;
      try { py = emPython(r.prog); } catch { py = null; }
      const cod = ed.valor(), nl = cod.split('\n').filter(l => l.trim() && !l.trim().startsWith('#')).length;
      return [retorno('ok', x.final ? L('Estação conquistada!', 'Station conquered!') : L('Passou em tudo.', 'It passed everything.'), L(`${nl} linhas, conferidas em casos fixos e em casos sorteados agora.`, `${nl} lines, checked on fixed cases and on cases drawn just now.`)),
        h('div', { class: 'acoes' }, botaoProxima()), desenho(x, r), provas(r),
        py ? h('details', { class: 'em-python' }, h('summary', {}, L('O mesmo programa em Python', 'The same program in Python')), h('p', {}, L('É a sua lógica, com outra grafia. Se você lê isto, já lê Python.', 'It is your logic, spelled differently. If you can read this, you can already read Python.')), h('pre', { class: 'crt-parado', tabindex: '0', role: 'region', 'aria-label': 'Python' }, h('code', { translate: 'no' }, py))) : null].filter(Boolean);
    }
    function desenho(x, r) {
      if (typeof x.desenho !== 'function') return null;
      try {
        const k = x.casos[x.casoDoDesenho || 0], args = lang === 'en' ? dadosDaEtapa({ dic: m.dic, dados: { a: k[1] } }, {}, lang) : { a: k[1] };
        const lista = Object.values(args)[0], q = preparar(ed.valor(), opcoesDe(m, x, lang, { semente: 5 }));
        q.rodar(); return grafico(x.desenho(q.chamar(noIdioma(x.funcao, m, lang), JSON.parse(JSON.stringify(lista))), lista));
      } catch { return null; }
    }
    vazio();
    if (feita(e)) res.prepend(h('p', { class: 'ja-feita' }, ic('ok'), L('Você já resolveu esta etapa. Pode refazer à vontade.', 'You already solved this step. Feel free to redo it.')), h('div', { class: 'acoes' }, botaoProxima()));
    const recomecar = h('button', { type: 'button', class: 'link mini', onclick: () => { ed.definir(inicio); vazio(); ed.foco(); } }, L('Voltar ao programa inicial', 'Back to the starting program'));
    const mostraDados = vista(e.vista || m.vista);
    return h('div', { class: 'mg-etapa com-editor' },
      h('section', { class: 'papel mg-enun' }, titulo(D(e.titulo), L(`Etapa ${i + 1} de ${m.etapas.length}`, `Step ${i + 1} of ${m.etapas.length}`)), paragrafo(e.texto, 'corrido'), dadosDaVista(mostraDados, dados, !!e.vista), typeof e.desenho === 'object' && e.desenho ? grafico(e.desenho) : null),
      h('section', { class: 'mg-mesa', 'aria-label': L('Editor', 'Editor') },
        h('div', { class: 'mesa-barra' }, h('span', { class: 'lampadas', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), h('code', {}, noIdioma(e.funcao, m, lang)), h('button', { type: 'button', class: 'btn alt mini', onclick: () => abrirCaderneta(md) }, ic('caderno'), L('Caderneta', 'Notebook'))),
        ed.el,
        h('div', { class: 'mesa-acoes' }, h('button', { type: 'button', class: 'btn', onclick: () => conferir() }, ic('ok'), L('Conferir', 'Check')), h('button', { type: 'button', class: 'btn alt', onclick: () => rodar(false)() }, ic('play'), L('Rodar', 'Run')), h('button', { type: 'button', class: 'btn alt', onclick: () => rodar(true)() }, L('Passo a passo', 'Step by step')), recomecar)),
      h('div', { class: 'mg-lado' }, h('section', { class: 'mg-result', 'aria-label': L('Resultado', 'Result') }, h('div', { class: 'imp-cab', 'aria-hidden': 'true' }, h('span', {}, L('Impressora da estação', 'Station printer')), escotilhaSepia('pequena')), res), p.el));
  }

  // ---------- etapa de escolha ou de números ----------
  function etapaPergunta({ e, i }) {
    const area = h('div', { class: 'impressora' });
    const p = pistas(e, { solucao: e.tipo === 'numeros' ? () => h('ul', {}, e.campos.map(c => h('li', {}, `${D(c.rotulo)}: `, h('b', {}, num(c.r, 3))))) : null });
    const fecha = (texto, graf) => { acertou(e, p); area.replaceChildren(...[retorno('ok', L('Isso!', 'Right!'), md(texto)), graf, h('div', { class: 'acoes' }, botaoProxima())].filter(Boolean)); };
    let bancada;
    if (e.tipo === 'escolha') {
      const ops = e.opcoes.map(o => ({ texto: { pt: o[0][0], en: o[0][1] }, ret: o[1], ok: !!o[2] }));
      bancada = escolha({ opcoes: ops, rotulo: D(e.titulo), aoResponder: o => {
        ev('resposta', { licao: m.id, exercicio: e.id, acertou: o.ok, detalhe: String(ops.indexOf(o)) });
        if (o.ok) { fecha(D(o.ret)); return true; }
        som('erro'); area.replaceChildren(retorno('nao', L('Ainda não.', 'Not yet.'), md(D(o.ret)))); return false;
      } }).el;
    } else {
      const campos = e.campos.map((c, k) => {
        const id = `mgc-${e.id}-${k}`;
        const inp = h('input', { id, type: 'text', inputmode: 'text', autocomplete: 'off', 'aria-describedby': `${id}-r` }), ret = h('p', { class: 'campo-ret', id: `${id}-r` });
        return { c, inp, ret, el: h('div', { class: 'mg-campo' }, h('label', { for: id }, D(c.rotulo)), inp, ret) };
      });
      const le = v => { const x = v.trim().replace(/\s|%/g, '').replace('−', '-'); if (!x) return NaN; const br = /^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(x) && lang === 'pt', us = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(x) && lang === 'en'; return Number(br ? x.replace(/\./g, '').replace(',', '.') : us ? x.replace(/,/g, '') : x.replace(',', '.')); };
      bancada = h('form', { class: 'mg-campos', onsubmit: ev2 => {
        ev2.preventDefault(); let bons = 0, vazios = 0, primeiro = null;
        campos.forEach(({ c, inp, ret }) => {
          const v = le(inp.value), perto = (a, b) => Math.abs(a - b) <= (c.tol ?? 0) + 1e-9;
          let msg = '', ok = false;
          if (!Number.isFinite(v)) { vazios++; msg = inp.value.trim() ? L('Escreva só um número.', 'Write just a number.') : L('Falta este.', 'This one is missing.'); } else if (perto(v, c.r)) { ok = true; bons++; } else msg = D((c.erros || []).find(x => perto(v, x[0]))?.[1] || ['Refaça esta conta com os números do enunciado.', 'Redo this calculation with the numbers in the task.']);
          inp.setAttribute('aria-invalid', String(!ok)); ret.className = `campo-ret ${ok ? 'bom' : 'ruim'}`; ret.replaceChildren(...(ok ? [ic('ok'), L('Certo', 'Correct')] : md(msg)));
          if (!ok && !primeiro) primeiro = inp;
        });
        const ok = bons === campos.length;
        if (vazios < campos.length) ev('resposta', { licao: m.id, exercicio: e.id, acertou: ok, detalhe: `${bons}/${campos.length}` });
        if (ok) return fecha(D(e.certo), typeof e.desenho === 'object' ? grafico(e.desenho) : null);
        som('erro'); area.replaceChildren(retorno(bons ? 'quase' : 'nao', L(`${bons} de ${campos.length} certos.`, `${bons} of ${campos.length} correct.`), L('O recado está ao lado de cada campo.', 'The note is next to each field.'))); primeiro?.focus();
        return undefined;
      } }, campos.map(c => c.el), h('div', { class: 'acoes' }, h('button', { class: 'btn', type: 'submit' }, ic('ok'), L('Conferir', 'Check'))));
    }
    area.append(...(feita(e) ? [h('p', { class: 'ja-feita' }, ic('ok'), L('Você já resolveu esta etapa. Pode refazer à vontade.', 'You already solved this step. Feel free to redo it.')), h('div', { class: 'acoes' }, botaoProxima())] : [h('p', { class: 'imp-vazia' }, L('A resposta sai aqui, com o porquê.', 'The answer comes out here, with the reason why.'))]));
    return h('div', { class: 'mg-etapa pergunta' },
      h('section', { class: 'papel mg-enun' }, titulo(D(e.titulo), L(`Etapa ${i + 1} de ${m.etapas.length}`, `Step ${i + 1} of ${m.etapas.length}`)), paragrafo(e.texto, 'corrido'), dadosDaVista(vista(e.vista), dadosDaEtapa(m, e, lang), true), typeof e.desenho === 'object' && e.desenho && e.tipo === 'escolha' ? grafico(e.desenho) : null, bancada),
      h('div', { class: 'mg-lado' }, h('section', { class: 'mg-result', 'aria-label': L('Resultado', 'Result') }, h('div', { class: 'imp-cab', 'aria-hidden': 'true' }, h('span', {}, L('Impressora da estação', 'Station printer')), escotilhaSepia('pequena')), area), p.el));
  }

  // ---------- fim ----------
  function telaFim() {
    const faltam = m.etapas.filter(e => !feita(e)), regs = m.etapas.map(e => reg().etapas?.[e.id]).filter(Boolean);
    const sozinho = regs.filter(r => !r.demo).length, bloco = (tit, a) => h('section', { class: 'mg-ideia' }, h('h3', {}, tit), paragrafo(a, 'corrido'));
    if (!faltam.length) setTimeout(() => reagirSepia('ok'), 300);
    return h('div', { class: 'mg-fim' },
      h('section', { class: 'papel' },
        h('div', { class: 'mg-janela', 'aria-hidden': 'true' }, pranchaFossa(m.n)),
        titulo(faltam.length ? L('Ainda há trabalho lá embaixo', 'There is still work down there') : L(`Você chegou a ${metros(m.prof)}`, `You reached ${metros(m.prof)}`), D(m.titulo)),
        faltam.length ? h('div', {}, h('p', {}, L('Falta resolver:', 'Still to solve:')), h('ul', { class: 'mg-faltam' }, faltam.map(e => h('li', {}, h('button', { type: 'button', class: 'link', onclick: () => ir(m.etapas.indexOf(e) + 1) }, D(e.titulo))))))
          : h('p', { class: 'corrido' }, sozinho === regs.length ? L('Todas as etapas saíram do seu próprio programa ou raciocínio.', 'Every step came from your own program or reasoning.') : L(`${sozinho} de ${regs.length} etapas foram resolvidas sem ver a solução. As outras valem uma segunda visita daqui a alguns dias.`, `${sozinho} of ${regs.length} steps were solved without seeing the solution. The others deserve a second visit in a few days.`)),
        bloco(L('Até onde isto vale', 'How far this holds'), m.fim.limites), bloco(L('No trabalho', 'At work'), m.fim.trabalho),
        h('section', { class: 'mg-ideia' }, h('h3', {}, L('Para continuar', 'To keep going')), paragrafo(m.fim.ponte, 'corrido'), h('p', {}, h('a', { href: `/${m.fim.curso[1]}/` }, L(`Abrir ${m.fim.curso[0]}`, `Open ${m.fim.curso[0]}`)))),
        m.fim.ficha ? ficha(m.fim.ficha) : null,
        h('div', { class: 'acoes' }, proxima && !faltam.length ? h('a', { class: 'btn', href: `#/fossa/${proxima.id}` }, L(`Descer para ${metros(proxima.prof)}: ${D(proxima.titulo)}`, `Go down to ${metros(proxima.prof)}: ${D(proxima.titulo)}`), ic('seta')) : null, h('a', { class: 'btn alt', href: '#/fossa' }, L('Ver a Fossa inteira', 'See the whole Trench')))));
  }
  // Projeto final: o documento que a pessoa leva embora, com os números do programa dela e o texto dela.
  function ficha(f) {
    const e = m.etapas.at(-1), chave = `${e.id}_${lang}`, cod = reg().rascunhos?.[chave]?.t;
    let r = null;
    if (cod && feita(e)) { try { const q = preparar(cod, opcoesDe(m, e, lang, { semente: 5 })); q.rodar(); r = q.chamar(noIdioma(e.funcao, m, lang), Object.values(dadosDaEtapa({ dic: m.dic, dados: f.args.reduce((o, a, k) => ({ ...o, [`_${k}`]: a }), {}) }, {}, lang))); } catch { r = null; } }
    const textos = reg().ficha?.textos || [];
    const areas = f.campos.map((c, k) => { const ta = h('textarea', { id: `ficha-${k}`, rows: 3, maxlength: 1500 }); ta.value = textos[k] || ''; ta.addEventListener('change', () => E.fichaAvancada(m.id, areas.map(x => x.ta.value))); return { ta, el: h('div', { class: 'mg-campo' }, h('label', { for: `ficha-${k}` }, D(c)), ta) }; });
    const rotulos = Object.fromEntries(Object.entries(f.rotulos || {}).map(([k, a]) => [noIdioma(k, m, lang), D(a)]));
    const linhas = r ? Object.entries(r).map(([k, v]) => [rotulos[k] || k, v]) : [];
    const baixar = () => {
      const nome = E.estado().ajustes.nome?.trim(), corpoMd = [`# ${D(f.titulo)}: ${D(m.titulo)}`, '', nome ? `${L('Responsável', 'Responsible')}: ${nome}` : null, `${L('Data', 'Date')}: ${new Date().toLocaleDateString(lang === 'en' ? 'en' : 'pt-BR')}`, '', L('Dados simulados do Sepia.lab. Exercício de curso.', 'Simulated data from Sepia.lab. Course exercise.'), '', `| ${L('Medida', 'Measure')} | ${L('Valor', 'Value')} |`, '|---|---|', ...linhas.map(([k, v]) => `| ${k} | ${escreve(v, lang, 3).replace(/^"|"$/g, '')} |`), '', f.nota ? D(f.nota) : null, '', ...f.campos.flatMap((c, k) => [`## ${D(c)}`, '', areas[k].ta.value.trim() || L('(sem resposta)', '(no answer)'), '']), `## ${L('Programa', 'Program')}`, '', '```', cod || '', '```', ''].filter(x => x !== null).join('\n');
      const a = h('a', { href: URL.createObjectURL(new Blob([corpoMd], { type: 'text/markdown' })), download: L('ficha-do-modelo.md', 'model-card.md') });
      document.body.append(a); a.click(); a.remove(); E.fichaAvancada(m.id, areas.map(x => x.ta.value));
    };
    return h('section', { class: 'mg-ficha' }, h('h3', {}, D(f.titulo)), paragrafo(f.texto),
      r ? h('table', {}, h('caption', { class: 'sr' }, D(f.titulo)), h('tbody', {}, linhas.map(([k, v]) => h('tr', {}, h('th', { scope: 'row' }, k), h('td', {}, escreve(v, lang, 3).replace(/^"|"$/g, '')))))) : h('p', { class: 'small' }, L('Resolva a última etapa para os números aparecerem aqui.', 'Solve the last step for the numbers to appear here.')),
      r && f.nota ? paragrafo(f.nota, 'small') : null, areas.map(a => a.el), h('button', { type: 'button', class: 'btn alt', onclick: baixar }, ic('baixar'), L('Baixar a ficha (.md)', 'Download the card (.md)')));
  }

  ir(atual, false);
}

export function zona(prof) { return prof < 2000 ? 'talude' : prof < 3000 ? 'fontes' : prof < 6000 ? 'planicie' : 'fundo'; }
