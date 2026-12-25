// Sepia.lab · nível avançado: confere um programa pelo que ele FAZ, nunca pelo texto.
// Roda a função da pessoa nos casos com nome e em casos sorteados na hora, e compara com a solução oficial
// (que roda nos mesmos casos). Quando erra, procura entre os erros típicos da etapa um que produza
// exatamente os mesmos resultados: é daí que vem o retorno específico. Sem tela: também roda no Node.
import { ler, preparar, traduzir, traduzirDados, iguais, copia, sorteador, ErroLingua } from './lingua.js';

const D = (a, lang) => (Array.isArray(a) ? a[lang === 'en' ? 1 : 0] : a);
export const noIdioma = (codigo, m, lang) => (lang === 'en' ? traduzir(codigo, m.dic) : codigo);
export const dadosNoIdioma = (v, m, lang) => (lang === 'en' ? traduzirDados(v, m.dic) : v);
export const dadosDaEtapa = (m, e, lang) => dadosNoIdioma({ ...(m.dados || {}), ...(e.dados || {}) }, m, lang);
export const opcoesDe = (m, e, lang, extra = {}) => ({ dados: dadosDaEtapa(m, e, lang), proibidas: e.proibidas || [], limite: e.passos || 3e6, ...extra });

// O erro típico pode vir como programa inteiro ou como trocas em cima da solução.
export function codigoTipico(e, t) {
  if (t.codigo) return t.codigo;
  return t.troca.reduce((s, [de, por]) => { if (!s.includes(de)) throw new Error(`troca não encontrada: ${de}`); return s.replace(de, por); }, e.solucao);
}

// Lista de casos: os escritos à mão (com nome) e os sorteados agora.
export function montarCasos(m, e, lang, semente) {
  const r = sorteador(semente);
  const R = Object.assign(r, {
    int: (a, b) => a + Math.floor(r() * (b - a + 1)), dec: (a, b, c = 1) => Number((a + r() * (b - a)).toFixed(c)), um: l => l[Math.floor(r() * l.length)],
    lista: (n, f) => Array.from({ length: n }, (_, i) => f(i)), mistura: l => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; },
    normal: (md, dp) => md + dp * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()),
  });
  const fixos = e.casos.map(c => ({ nome: D(c[0], lang), args: dadosNoIdioma(c[1], m, lang), grupo: 0 }));
  const sorteados = e.gerar ? Array.from({ length: e.quantos || 12 }, () => ({ nome: null, args: dadosNoIdioma(e.gerar(R), m, lang), grupo: 1 })) : [];
  return [...fixos, ...sorteados];
}

const roda = (codigo, m, e, lang, casos, semente, limitar = true) => {
  let p = preparar(codigo, opcoesDe(m, e, lang, { semente, ...(limitar ? {} : { limite: 2e7 }) }));
  try { p.rodar(); } catch (x) {
    // a parte de fora das funções (os `mostre` de teste) quebrou: confere as funções mesmo assim, e guarda o erro
    if (!(x instanceof ErroLingua) || x.tipo === 'sintaxe') throw x;
    p = preparar(ler(codigo).filter(c => c.k !== 'faz'), opcoesDe(m, e, lang, { semente }));
    p.rodar(); p.erroFora = x;
  }
  return { p, chama: c => {
    const uma = () => { p.est.passos = 0; const args = copia(c.args), v = copia(p.chamar(noIdioma(e.funcao, m, lang), args, e.preserva)); if (e.preserva && !iguais(args, c.args)) c.mexeu = true; return v; };
    return e.repete ? Array.from({ length: e.repete }, uma) : uma(); // funções que sorteiam: chama muitas vezes e olha a frequência
  } };
};

export function corrigir(m, e, codigo, lang, semente = 1) {
  const casos = montarCasos(m, e, lang, semente);
  const nomes = [...e.casos.map(c => D(c[0], lang)), ...(e.gerar ? [lang === 'en' ? `${e.quantos || 12} cases drawn just now` : `${e.quantos || 12} casos sorteados agora`] : [])];
  const provas = nomes.map(nome => ({ nome, ok: null }));
  const marca = (i, ok) => { const k = Math.min(i, provas.length - 1); if (provas[k].ok !== false) provas[k].ok = ok; };
  const erro = x => ({ ok: false, tipo: 'erro', linha: x.linha, sub: x.tipo, mensagem: lang === 'en' ? x.en : x.pt, provas });
  let dela, prog;
  try { prog = preparar(codigo, opcoesDe(m, e, lang, { semente })); } catch (x) { if (x instanceof ErroLingua) return erro(x); throw x; }
  const nomeF = noIdioma(e.funcao, m, lang);
  if (!prog.tem(nomeF)) return { ok: false, tipo: 'semfuncao', provas, mensagem: lang === 'en' ? `I looked for the function \`${nomeF}\` and it is not there. Keep this exact name: it is how the station calls your program.` : `Procurei a função \`${nomeF}\` e ela não está no programa. Mantenha esse nome: é por ele que a estação chama o seu programa.` };
  try { dela = roda(codigo, m, e, lang, casos, semente); } catch (x) { if (x instanceof ErroLingua) return { ...erro(x), saida: prog.saida }; throw x; }
  const saida = dela.p.saida.slice();
  const oficial = roda(noIdioma(e.solucao, m, lang), m, e, lang, casos, semente + 77, false);
  const certos = [], veios = [];
  let falha = null;
  for (let i = 0; i < casos.length; i++) {
    const c = casos[i];
    let veio, x = null, mexeu = false;
    const certo = oficial.chama(c); certos.push(certo); c.mexeu = false;
    try { veio = dela.chama(c); } catch (err) { if (!(err instanceof ErroLingua)) throw err; x = err; }
    veios.push(x ? { erro: x.tipo } : veio);
    let ok = !x, porque = null;
    if (ok) {
      if (e.confere) { const r = e.confere(veio, c.args, certo, lang); ok = r === true; if (!ok && r) porque = D(r, lang); } else ok = iguais(veio, certo, e.tol ?? 1e-6);
    }
    if (ok && c.mexeu) { ok = false; mexeu = true; porque = lang === 'en' ? 'The result is right, but your function changed the records it received. Build a new record for each one and change only the new one: the original stays as it came.' : 'O resultado está certo, mas a sua função alterou as fichas que recebeu. Monte uma ficha nova para cada uma e mude só a nova: o original fica como veio.'; }
    marca(i, ok);
    if (!ok && !falha) falha = { c, veio, certo, x, porque, i, mexeu };
    if (x && i >= e.casos.length) break;
  }
  if (!falha && dela.p.erroFora) return { ...erro(dela.p.erroFora), saida };
  if (!falha) return { ok: true, tipo: 'ok', provas, saida, prog: dela.p.prog };
  if (falha.mexeu) return { ok: false, tipo: 'diferente', provas, saida, mensagem: falha.porque };
  if (e.repete && Array.isArray(falha.veio)) falha.veio = falha.veio.slice(0, 8);
  const base = { ok: false, tipo: falha.x ? 'erroNoCaso' : 'diferente', provas, saida, caso: { nome: falha.c.nome, args: falha.c.args, veio: falha.veio, certo: e.confere && !e.mostraCerto ? undefined : falha.certo }, linha: falha.x?.linha, sub: falha.x?.tipo };
  // erro típico: outro programa conhecido dá exatamente os mesmos resultados?
  const n = veios.length;
  for (const t of e.tipicos || []) {
    let bate = true;
    try {
      const q = roda(noIdioma(codigoTipico(e, t), m, lang), m, e, lang, casos, semente, true);
      let algumaDiferenca = false;
      // com `mesma`, basta que o caso que falhou tenha a cara deste erro (há sorteio: os números não repetem)
      for (let i = t.mesma ? falha.i : 0; i < (t.mesma ? falha.i + 1 : n) && bate; i++) {
        let v; try { v = q.chama(casos[i]); } catch (err) { v = { erro: err.tipo }; }
        if (e.confere && !e.mostraCerto) bate = t.mesma ? t.mesma(veios[i], v, casos[i].args) : iguais(veios[i], v, 1e-6);
        else bate = iguais(veios[i], v, 1e-6);
        if (bate && !iguais(v, certos[i], e.tol ?? 1e-6)) algumaDiferenca = true;
      }
      bate = bate && (algumaDiferenca || !!e.confere);
    } catch { bate = false; }
    if (bate) return { ...base, tipico: true, mensagem: D(t.diz, lang) };
  }
  if (falha.x) return { ...base, mensagem: lang === 'en' ? falha.x.en : falha.x.pt };
  if (falha.porque) return { ...base, mensagem: falha.porque };
  return { ...base, mensagem: generico(falha.veio, falha.certo, lang) };
}

function generico(v, c, lang) {
  const E = (pt, en) => (lang === 'en' ? en : pt);
  if ((v === null || v === undefined) && c !== null) return E('A função terminou sem devolver nada neste caso. Há um `devolva` em todos os caminhos?', 'The function ended without returning anything in this case. Is there a `return` on every path?');
  if (c === null) return E('Neste caso não há resposta possível, e o combinado é devolver `nada`.', 'In this case there is no possible answer, and the agreement is to return `none`.');
  const tipo = x => (Array.isArray(x) ? 'l' : typeof x);
  if (tipo(v) !== tipo(c)) return E('O tipo do resultado é outro. Compare o que veio com o esperado, logo abaixo.', 'The result is of another kind. Compare what came with what was expected, just below.');
  if (Array.isArray(v) && v.length !== c.length) return E(`Vieram ${v.length} itens e eram esperados ${c.length}. Confira onde a lista começa e termina.`, `It returned ${v.length} items and ${c.length} were expected. Check where the list starts and ends.`);
  if (typeof v === 'number' && Math.abs(v - c) === 1) return E('A diferença é de exatamente 1: costuma ser o primeiro item, o último ou o caso do limite.', 'The difference is exactly 1: it is usually the first item, the last one or the limit case.');
  if (typeof v === 'number' && Math.abs(v - c) < 0.01 * Math.max(1, Math.abs(c))) return E('Está muito perto. Você arredondou no meio da conta?', 'Very close. Did you round in the middle of the calculation?');
  return E('Refaça este caso no papel, com os mesmos valores, e compare com o que o programa fez.', 'Work this case out on paper, with the same values, and compare with what the program did.');
}

// Roda só para ver: a saída do `mostre` e o rastro das linhas.
export function rodarLivre(m, e, codigo, lang, { rastro = false, max = 400 } = {}) {
  const quadros = [];
  let p = null;
  const ver = v => copia(v);
  const prontos = new Set(Object.keys(dadosDaEtapa(m, e, lang)).map(k => k.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()));
  try {
    p = preparar(codigo, opcoesDe(m, e, lang, {
      semente: Math.floor(Math.random() * 1e9),
      rastro: rastro ? (linha, env, globais) => {
        if (quadros.length >= max) return;
        const de = env === globais ? {} : ver(env);
        if (env === globais) { Object.keys(globais).forEach(k => { if (!prontos.has(k)) de[k] = ver(globais[k]); }); }
        quadros.push({ linha, vars: de, saida: p ? p.saida.length : 0 });
      } : null,
    }));
    p.rodar();
    return { ok: true, saida: p.saida, quadros, cheio: quadros.length >= max, p };
  } catch (x) {
    if (!(x instanceof ErroLingua)) throw x;
    return { ok: false, saida: p?.saida || [], quadros, linha: x.linha, sub: x.tipo, mensagem: lang === 'en' ? x.en : x.pt };
  }
}
