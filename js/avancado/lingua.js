// Sepia.lab · nível avançado: a linguagem da Echo, o mesmo pseudocódigo das missões do curso, agora executável.
// Um interpretador pequeno, sem eval: lê o texto, monta a árvore e executa com limite de passos, para que laço
// infinito, lista gigante ou erro de digitação virem uma mensagem clara com a linha. Aceita as palavras em
// português e em inglês. Nada de tela aqui: tudo roda também no Node (testes/avancado.test.mjs).
//
//   total ← 0
//   para cada x em leituras:
//       se x > 10 E x ≠ 99:
//           total ← total + x
//   mostre(total)
//
// Posições de lista começam em 1, como nas tabelas do curso.

export class ErroLingua extends Error {
  constructor(pt, en, linha = 0, tipo = 'erro') { super(pt); this.pt = pt; this.en = en; this.linha = linha; this.tipo = tipo; }
}

export const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const norm = s => semAcento(s).toLowerCase();

// ---------- palavras da linguagem ----------
export const PALAVRAS = [ // [interno, português, inglês]
  ['se', 'se', 'if'], ['senao', 'senão', 'else'], ['enquanto', 'enquanto', 'while'], ['para', 'para', 'for'], ['cada', 'cada', 'each'], ['em', 'em', 'in'],
  ['de', 'de', 'from'], ['ate', 'até', 'to'], ['funcao', 'função', 'function'], ['devolva', 'devolva', 'return'], ['pare', 'pare', 'stop'], ['pule', 'pule', 'skip'],
  ['e', 'E', 'AND'], ['ou', 'OU', 'OR'], ['nao', 'NÃO', 'NOT'], ['resto', 'resto', 'mod'], ['verdadeiro', 'verdadeiro', 'true'], ['falso', 'falso', 'false'], ['nada', 'nada', 'none'],
];
const CHAVE = {};
PALAVRAS.forEach(([k, pt, en]) => { CHAVE[norm(pt)] = k; CHAVE[norm(en)] = k; });
const CONTEXTUAIS = new Set(['cada', 'de', 'ate', 'resto']); // só valem no lugar certo; fora dele podem ser nomes

export const FUNCOES = [ // [interno, português, inglês, mínimo de valores, máximo]
  ['mostre', 'mostre', 'show', 1, 9], ['tamanho', 'tamanho', 'size', 1, 1], ['acrescente', 'acrescente', 'append', 2, 2], ['ordene', 'ordene', 'sort', 1, 1],
  ['soma', 'soma', 'sum', 1, 1], ['minimo', 'mínimo', 'min', 1, 9], ['maximo', 'máximo', 'max', 1, 9], ['arredonde', 'arredonde', 'round', 1, 2], ['absoluto', 'absoluto', 'abs', 1, 1],
  ['raiz', 'raiz', 'sqrt', 1, 1], ['exp', 'exp', 'exp', 1, 1], ['log', 'log', 'log', 1, 1], ['inteiro', 'inteiro', 'floor', 1, 1], ['chaves', 'chaves', 'keys', 1, 1],
  ['fatia', 'fatia', 'slice', 3, 3], ['separe', 'separe', 'split', 2, 2], ['minusculas', 'minúsculas', 'lower', 1, 1], ['troque', 'troque', 'replace', 3, 3], ['numero', 'número', 'number', 1, 1],
  ['embaralhe', 'embaralhe', 'shuffle', 1, 1], ['sorteie', 'sorteie', 'random', 0, 0],
];
const FN = {};
FUNCOES.forEach(f => { FN[norm(f[1])] = f; FN[norm(f[2])] = f; });

// ---------- leitura do texto ----------
const SIMBOLOS = ['<-', '<=', '>=', '!=', '<>', '==', '←', '≤', '≥', '≠', '−', '×', '÷', '·', '+', '-', '*', '/', '^', '%', '=', '<', '>', '(', ')', '[', ']', '{', '}', ',', ':', '.'];
const IGUAL = { '<-': '←', '≤': '<=', '≥': '>=', '≠': '!=', '<>': '!=', '−': '-', '×': '*', '·': '*', '÷': '/', '%': 'resto', '==': '=' };

function pedacos(texto) {
  const linhas = [];
  let atual = null, abertos = 0;
  String(texto).replace(/\r/g, '').split('\n').forEach((cru, i) => {
    const n = i + 1, ln = cru.replace(/\t/g, '    ');
    let p = ln.length - ln.trimStart().length;
    if (!abertos) atual = { n, recuo: p, ts: [] };
    while (p < ln.length) {
      const c = ln[p];
      if (c === ' ' || c === '\u00a0') { p++; continue; }
      if (c === '#') break;
      if (c === '"' || c === "'" || c === '“' || c === '”') {
        const fim = c === '"' || c === "'" ? c : '”"';
        let j = p + 1, s = '';
        while (j < ln.length && !fim.includes(ln[j])) s += ln[j++];
        if (j >= ln.length) throw new ErroLingua(`O texto que começa em ${ln.slice(p, p + 12)} não foi fechado. Falta a aspa no fim.`, `The text starting at ${ln.slice(p, p + 12)} was never closed. The final quote is missing.`, n, 'sintaxe');
        atual.ts.push({ t: 'texto', v: s, n }); p = j + 1; continue;
      }
      if (/[0-9]/.test(c)) {
        const m = /^[0-9]+(\.[0-9]+)?/.exec(ln.slice(p))[0];
        atual.ts.push({ t: 'num', v: Number(m), n }); p += m.length;
        if (/[\p{L}_]/u.test(ln[p] || '')) throw new ErroLingua(`"${m}${ln[p]}" mistura número e letra. Um nome não pode começar com número.`, `"${m}${ln[p]}" mixes a number and a letter. A name cannot start with a number.`, n, 'sintaxe');
        continue;
      }
      const nome = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(ln.slice(p));
      if (nome) {
        const v = nome[0], k = norm(v);
        atual.ts.push(CHAVE[k] ? { t: 'chave', v: CHAVE[k], nome: k, cru: v, n } : { t: 'nome', v: k, cru: v, n });
        p += v.length; continue;
      }
      const s = SIMBOLOS.find(x => ln.startsWith(x, p));
      if (!s) throw new ErroLingua(`Não conheço o símbolo "${c}".`, `I don't know the symbol "${c}".`, n, 'sintaxe');
      const v = IGUAL[s] || s;
      if ('([{'.includes(v)) abertos++;
      if (')]}'.includes(v)) abertos = Math.max(0, abertos - 1);
      atual.ts.push(v === 'resto' ? { t: 'chave', v: 'resto', nome: 'resto', cru: '%', n } : { t: 's', v, n }); p += s.length;
    }
    if (!abertos && atual.ts.length) linhas.push(atual);
  });
  if (abertos) throw new ErroLingua('Um parêntese, colchete ou chave foi aberto e não foi fechado.', 'A parenthesis, bracket or brace was opened and never closed.', atual.n, 'sintaxe');
  return linhas;
}

// ---------- árvore ----------
export function ler(texto) {
  const L = pedacos(texto);
  let i = 0, ts = [], p = 0, n = 0;
  const falha = (pt, en) => { throw new ErroLingua(pt, en, n, 'sintaxe'); };
  const ve = (t, v) => ts[p] && ts[p].t === t && (v === undefined || ts[p].v === v);
  const come = (t, v) => (ve(t, v) ? ts[p++] : null);
  const mostraTk = tk => (tk ? `"${tk.cru ?? tk.v}"` : null);
  const exige = (v, pt, en) => come('s', v) || falha(pt, en);
  const ehNome = () => ts[p] && (ts[p].t === 'nome' || (ts[p].t === 'chave' && CONTEXTUAIS.has(ts[p].v)));
  const palavraReservada = tk => falha(`${mostraTk(tk)} é uma palavra da linguagem e não pode ser nome nem valor. Se é uma variável sua, escolha outro nome.`, `${mostraTk(tk)} is a word of the language and cannot be a name or a value. If it is a variable of yours, choose another name.`);
  const comeNome = (pt, en) => { if (!ehNome()) { if (ts[p]?.t === 'chave') palavraReservada(ts[p]); falha(pt, en); } const tk = ts[p++]; return { nome: tk.nome || tk.v, cru: tk.cru }; };

  function expr() { let a = conj(); while (come('chave', 'ou')) a = { k: 'ou', a, b: conj(), n }; return a; }
  function conj() { let a = nega(); while (come('chave', 'e')) a = { k: 'e', a, b: nega(), n }; return a; }
  function nega() { return come('chave', 'nao') ? { k: 'nao', a: nega(), n } : compara(); }
  function compara() {
    let a = adic();
    if (ve('s') && ['=', '!=', '<', '<=', '>', '>='].includes(ts[p].v)) {
      const op = ts[p++].v; a = { k: 'cmp', op, a, b: adic(), n };
      if (ve('s') && ['=', '!=', '<', '<=', '>', '>='].includes(ts[p].v)) falha('Compare dois valores de cada vez e junte com E: `0 < x E x < 10`.', 'Compare two values at a time and join them with AND: `0 < x AND x < 10`.');
      return a;
    }
    if (ve('chave', 'nao') && ts[p + 1]?.t === 'chave' && ts[p + 1].v === 'em') { p += 2; return { k: 'nao', a: { k: 'em', a, b: adic(), n }, n }; }
    if (come('chave', 'em')) return { k: 'em', a, b: adic(), n };
    return a;
  }
  function adic() { let a = mult(); while (ve('s', '+') || ve('s', '-')) { const op = ts[p++].v; a = { k: 'op', op, a, b: mult(), n }; } return a; }
  function mult() { let a = sinal(); while (ve('s', '*') || ve('s', '/') || ve('chave', 'resto')) { const op = ts[p++].v; a = { k: 'op', op, a, b: sinal(), n }; } return a; }
  function sinal() { if (come('s', '-')) return { k: 'neg', a: sinal(), n }; return pot(); }
  function pot() { const a = pos(); return come('s', '^') ? { k: 'op', op: '^', a, b: sinal(), n } : a; }
  function pos() {
    let a = atomo();
    for (;;) {
      if (come('s', '(')) {
        if (a.k !== 'var') falha('Só dá para chamar uma função pelo nome.', 'You can only call a function by its name.');
        a = { k: 'chama', nome: a.nome, cru: a.cru, args: lista(')'), n };
      } else if (come('s', '[')) {
        const idx = expr(); exige(']', 'Faltou fechar o colchete `]`.', 'The closing bracket `]` is missing.');
        a = { k: 'item', a, i: idx, n };
      } else if (come('s', '.')) {
        const tk = ts[p];
        if (!tk || (tk.t !== 'nome' && tk.t !== 'chave')) falha('Depois do ponto vem o nome do campo, como em `r.temperatura`.', 'After the dot comes the field name, as in `r.temperature`.');
        p++; a = { k: 'campo', a, campo: tk.cru, n };
      } else return a;
    }
  }
  function lista(fim) {
    const out = [];
    while (!come('s', fim)) {
      if (p >= ts.length) falha(`Faltou fechar com \`${fim}\`.`, `The closing \`${fim}\` is missing.`);
      out.push(expr());
      if (!come('s', ',') && !ve('s', fim)) falha(`Entre um valor e outro vai uma vírgula, e no fim \`${fim}\`. Encontrei ${mostraTk(ts[p]) || 'o fim da linha'}.`, `Values are separated by commas and end with \`${fim}\`. I found ${mostraTk(ts[p]) || 'the end of the line'}.`);
    }
    return out;
  }
  function atomo() {
    const tk = ts[p];
    if (!tk) falha('A linha acabou no meio da conta: falta um valor.', 'The line ended in the middle of the expression: a value is missing.');
    if (tk.t === 'num' || tk.t === 'texto') { p++; return { k: 'val', v: tk.v, n }; }
    if (come('s', '(')) { const a = expr(); exige(')', 'Faltou fechar o parêntese `)`.', 'The closing parenthesis `)` is missing.'); return { k: 'par', a, n }; }
    if (come('s', '[')) return { k: 'lista', itens: lista(']'), n };
    if (come('s', '{')) {
      const pares = [];
      while (!come('s', '}')) {
        const c = ehNome() && ts[p + 1]?.v === ':' ? { k: 'val', v: ts[p++].cru, n } : expr();
        exige(':', 'No mapa, cada chave vem com dois-pontos e o valor: `{"norte": 4}`.', 'In a map, each key is followed by a colon and the value: `{"north": 4}`.');
        pares.push([c, expr()]);
        if (!come('s', ',') && !ve('s', '}')) falha('Separe os pares do mapa com vírgula.', 'Separate the map pairs with commas.');
      }
      return { k: 'mapa', pares, n };
    }
    if (tk.t === 'chave') {
      if (tk.v === 'verdadeiro' || tk.v === 'falso') { p++; return { k: 'val', v: tk.v === 'verdadeiro', n }; }
      if (tk.v === 'nada') { p++; return { k: 'val', v: null, n }; }
    }
    if (ehNome()) { p++; return { k: 'var', nome: tk.nome || tk.v, cru: tk.cru, n }; }
    if (tk.t === 's' && tk.v === '←') falha('A seta `←` só aparece uma vez, depois do nome que vai guardar o valor.', 'The arrow `←` appears only once, after the name that will hold the value.');
    if (tk.t === 'chave') palavraReservada(tk);
    return falha(`Não esperava ${mostraTk(tk)} aqui.`, `I did not expect ${mostraTk(tk)} here.`);
  }

  function bloco(recuo, dono) {
    const corpo = [];
    if (!L[i] || L[i].recuo <= recuo) { n = dono; falha('Depois dos dois-pontos, a linha de baixo precisa estar recuada (4 espaços).', 'After the colon, the next line must be indented (4 spaces).'); }
    const r = L[i].recuo;
    while (L[i] && L[i].recuo > recuo) {
      if (L[i].recuo !== r) { n = L[i].n; falha('O recuo desta linha não combina com o das vizinhas do mesmo bloco.', 'This line’s indentation does not match its neighbours in the same block.'); }
      corpo.push(comando());
    }
    return corpo;
  }
  function abre(oque) {
    if (!come('s', ':')) {
      if (ve('s', '←')) falha('Numa condição, para perguntar se é igual use `=`. A seta `←` guarda um valor.', 'In a condition, use `=` to ask whether values are equal. The arrow `←` stores a value.');
      falha(`Faltam os dois-pontos \`:\` no fim da linha do \`${oque}\`.`, `The colon \`:\` is missing at the end of the \`${oque}\` line.`);
    }
    if (p < ts.length) falha('O que vem depois dos dois-pontos vai na linha de baixo, recuado.', 'Whatever comes after the colon goes on the next line, indented.');
  }
  function comando() {
    const ln = L[i++]; ts = ln.ts; p = 0; n = ln.n;
    const tk = ts[0], dono = ln.n, cru = tk.cru;
    const no = (k, x) => ({ k, n: dono, ...x });
    if (tk.t === 'chave') {
      if (tk.v === 'se' || tk.v === 'enquanto') {
        p++; const cond = expr(); abre(cru);
        const corpo = bloco(ln.recuo, dono);
        if (tk.v === 'enquanto') return no('enquanto', { cond, corpo });
        const ramos = [{ cond, corpo, n: dono }]; let senao = null;
        while (L[i] && L[i].recuo === ln.recuo && L[i].ts[0].t === 'chave' && L[i].ts[0].v === 'senao') {
          const l2 = L[i++]; ts = l2.ts; p = 1; n = l2.n;
          if (come('chave', 'se')) { const c2 = expr(); abre(l2.ts[0].cru); ramos.push({ cond: c2, corpo: bloco(ln.recuo, l2.n), n: l2.n }); } else { abre(l2.ts[0].cru); senao = bloco(ln.recuo, l2.n); break; }
        }
        return no('se', { ramos, senao });
      }
      if (tk.v === 'senao') falha('Este `senão` está sem um `se` logo acima, no mesmo recuo.', 'This `else` has no `if` right above it at the same indentation.');
      if (tk.v === 'para') {
        p++;
        const cada = come('chave', 'cada');
        const v = comeNome('Depois de `para cada` vem um nome para o item da vez.', 'After `for each` comes a name for the current item.');
        if (come('chave', 'em')) { const l = expr(); abre(cru); return no('cada', { v: v.nome, l, corpo: bloco(ln.recuo, dono) }); }
        if (cada || !come('chave', 'de')) falha('Escreva `para cada item em lista:` ou `para i de 1 até 10:`.', 'Write `for each item in list:` or `for i from 1 to 10:`.');
        const a = adic();
        if (!come('chave', 'ate')) falha('Falta o `até`: `para i de 1 até 10:`.', 'The `to` is missing: `for i from 1 to 10:`.');
        const b = adic(); abre(cru);
        return no('conta', { v: v.nome, a, b, corpo: bloco(ln.recuo, dono) });
      }
      if (tk.v === 'funcao') {
        p++; const nome = comeNome('Depois de `função` vem o nome dela.', 'After `function` comes its name.');
        exige('(', 'Depois do nome da função vêm os parênteses com os parâmetros.', 'After the function name come the parentheses with the parameters.');
        const pars = [];
        while (!come('s', ')')) { pars.push(comeNome('Entre os parênteses vão os nomes dos parâmetros.', 'Parameter names go between the parentheses.').nome); if (!come('s', ',') && !ve('s', ')')) falha('Separe os parâmetros com vírgula e feche o parêntese.', 'Separate parameters with commas and close the parenthesis.'); }
        abre(cru);
        return no('funcao', { nome: nome.nome, cru: nome.cru, pars, corpo: bloco(ln.recuo, dono) });
      }
      if (tk.v === 'devolva') { p++; const v = p < ts.length ? expr() : null; fimLinha(); return no('devolva', { v }); }
      if (tk.v === 'pare' || tk.v === 'pule') { p++; fimLinha(); return no(tk.v); }
    }
    const alvo = expr();
    if (alvo.k === 'cmp' && alvo.op === '=' && p >= ts.length && ['var', 'item', 'campo'].includes(alvo.a.k)) return no('guarda', { alvo: alvo.a, v: alvo.b }); // "x = 3" sozinho também guarda
    if (come('s', '←')) {
      if (!['var', 'item', 'campo'].includes(alvo.k)) falha('À esquerda da seta `←` vai o nome que guarda o valor.', 'To the left of the arrow `←` goes the name that holds the value.');
      const v = expr(); fimLinha(); return no('guarda', { alvo, v });
    }
    fimLinha();
    if (alvo.k !== 'chama') falha('Esta linha calcula um valor e não faz nada com ele. Guarde com `←`, mostre com `mostre( )` ou devolva.', 'This line computes a value and does nothing with it. Store it with `←`, display it with `show( )` or return it.');
    return no('faz', { v: alvo });
  }
  function fimLinha() {
    if (p >= ts.length) return;
    if (ve('s', ':')) falha('Esta linha não abre um bloco, então não leva dois-pontos.', 'This line does not open a block, so it takes no colon.');
    falha(`Sobrou ${mostraTk(ts[p])} no fim da linha. Falta um sinal ou uma vírgula antes?`, `There is a leftover ${mostraTk(ts[p])} at the end of the line. Is an operator or comma missing before it?`);
  }
  const prog = [];
  while (L[i]) {
    if (L[i].recuo) { n = L[i].n; falha('Esta linha está recuada sem pertencer a um bloco.', 'This line is indented but belongs to no block.'); }
    prog.push(comando());
  }
  return prog;
}

// ---------- execução ----------
const tipoDe = v => (v === null || v === undefined ? 'nada' : Array.isArray(v) ? 'lista' : typeof v === 'object' ? 'mapa' : typeof v === 'number' ? 'numero' : typeof v === 'boolean' ? 'logico' : 'texto');
const NOME_TIPO = { nada: ['nada', 'none'], lista: ['uma lista', 'a list'], mapa: ['um mapa', 'a map'], numero: ['um número', 'a number'], logico: ['verdadeiro ou falso', 'true or false'], texto: ['um texto', 'a text'] };
export function iguais(a, b, tol = 0) {
  if (typeof a === 'number' && typeof b === 'number') return a === b || Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  if (tipoDe(a) !== tipoDe(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => iguais(x, b[i], tol));
  if (a && typeof a === 'object') { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => k in b && iguais(a[k], b[k], tol)); }
  return (a ?? null) === (b ?? null);
}
export function escreve(v, lang = 'pt', casas = 6) {
  const f = x => escreve(x, lang, casas);
  if (v === null || v === undefined) return lang === 'en' ? 'none' : 'nada';
  if (typeof v === 'boolean') return lang === 'en' ? String(v) : v ? 'verdadeiro' : 'falso';
  if (typeof v === 'number') return String(Number.isInteger(v) ? v : Number(v.toFixed(casas)) || Number(v.toPrecision(3)));
  if (Array.isArray(v)) return `[${v.map(f).join(', ')}]`;
  if (typeof v === 'object') return `{${Object.entries(v).map(([k, x]) => `"${k}": ${f(x)}`).join(', ')}}`;
  return `"${v}"`;
}

const novoMapa = () => Object.create(null);
export function copia(v) {
  if (Array.isArray(v)) return v.map(copia);
  if (v && typeof v === 'object') { const o = novoMapa(); for (const k of Object.keys(v)) o[k] = copia(v[k]); return o; }
  return v;
}
export function sorteador(semente) {
  let a = semente >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 2 ** 32; };
}

/* Prepara um programa. Devolve { rodar(), chamar(nome, args), saida, passos, prog }.
   opcoes: dados (nomes já prontos), semente, limite (passos), tempo (ms), proibidas (funções prontas que a missão pede para construir),
   rastro (função chamada a cada linha com a linha e os nomes guardados). */
export function preparar(texto, { dados = {}, semente = 1, limite = 3e6, tempo = 4000, proibidas = [], rastro = null } = {}) {
  const prog = typeof texto === 'string' ? ler(texto) : texto;
  const globais = novoMapa(), funcs = novoMapa(), saida = [];
  const est = { passos: 0 };
  const sorte = sorteador(semente);
  let prazo = 0, fundo = 0, linha = 0;
  Object.entries(dados).forEach(([k, v]) => { globais[norm(k)] = copia(v); });
  const falha = (pt, en, n, tipo = 'execucao') => { throw new ErroLingua(pt, en, n ?? linha, tipo); };
  const passo = n => {
    linha = n;
    if (++est.passos > limite) falha('O programa passou do limite de passos. Algum laço não termina, ou o caminho escolhido repete trabalho demais. Confira o que muda a cada volta.', 'The program went over the step limit. Some loop never ends, or the approach repeats too much work. Check what changes at each turn.', n, 'laco');
    if ((est.passos & 4095) === 0 && Date.now() > prazo) falha('O programa demorou demais e foi interrompido.', 'The program took too long and was stopped.', n, 'laco');
  };
  const precisaNum = (v, n, oque) => { if (typeof v !== 'number') falha(`${oque[0]} precisa de números, e recebeu ${NOME_TIPO[tipoDe(v)][0]}${tipoDe(v) === 'texto' ? ` (${escreve(v)})` : ''}.`, `${oque[1]} needs numbers, and got ${NOME_TIPO[tipoDe(v)][1]}${tipoDe(v) === 'texto' ? ` (${escreve(v, 'en')})` : ''}.`, n); return v; };
  const finito = (v, n) => { if (!Number.isFinite(v)) falha('A conta deu um número grande demais para guardar.', 'The calculation produced a number too large to store.', n); return v; };
  const logico = (v, n) => { if (typeof v !== 'boolean') falha(`A condição precisa dar verdadeiro ou falso, e deu ${NOME_TIPO[tipoDe(v)][0]}. Falta uma comparação?`, `The condition must be true or false, and it gave ${NOME_TIPO[tipoDe(v)][1]}. Is a comparison missing?`, n); return v; };

  function posicao(l, i, n) {
    if (typeof i !== 'number' || !Number.isInteger(i)) falha(`A posição numa lista é um número inteiro, e aqui chegou ${escreve(i)}.`, `A list position is a whole number, and here it was ${escreve(i, 'en')}.`, n);
    if (i === 0) falha('A posição 0 não existe: aqui a primeira posição da lista é a 1.', 'Position 0 does not exist: here the first position of a list is 1.', n, 'posicao');
    if (i < 1 || i > l.length) falha(`Pediu a posição ${i} numa lista com ${l.length} ${l.length === 1 ? 'item' : 'itens'}.`, `Asked for position ${i} in a list with ${l.length} ${l.length === 1 ? 'item' : 'items'}.`, n, 'posicao');
    return i - 1;
  }
  const chave = (k, n) => { if (typeof k !== 'string' && typeof k !== 'number') falha(`A chave de um mapa é um texto ou um número, e aqui chegou ${escreve(k)}.`, `A map key is a text or a number, and here it was ${escreve(k, 'en')}.`, n); return String(k); };
  function pega(o, k, no) {
    if (Array.isArray(o)) { no.tipo = 'lista'; return o[posicao(o, k, no.n)]; }
    if (tipoDe(o) === 'mapa') {
      no.tipo = 'mapa'; const c = chave(k, no.n);
      if (!(c in o)) falha(`O mapa não tem a chave "${c}". Chaves: ${Object.keys(o).slice(0, 6).join(', ') || 'nenhuma'}. Confira antes com \`${escreve(c)} em mapa\`.`, `The map has no key "${c}". Keys: ${Object.keys(o).slice(0, 6).join(', ') || 'none'}. Check first with \`${escreve(c)} in map\`.`, no.n, 'chave');
      return o[c];
    }
    if (typeof o === 'string') { no.tipo = 'lista'; return o[posicao(o, k, no.n)]; }
    return falha(`Só listas e mapas têm itens. Isto aqui é ${NOME_TIPO[tipoDe(o)][0]}.`, `Only lists and maps have items. This is ${NOME_TIPO[tipoDe(o)][1]}.`, no.n);
  }
  function campo(o, no) {
    if (tipoDe(o) !== 'mapa') falha(`\`.${no.campo}\` só funciona num registro (mapa), e isto é ${NOME_TIPO[tipoDe(o)][0]}.`, `\`.${no.campo}\` only works on a record (map), and this is ${NOME_TIPO[tipoDe(o)][1]}.`, no.n);
    if (no.campo in o) { no.real = no.campo; return no.campo; }
    const k = Object.keys(o).find(x => norm(x) === norm(no.campo));
    if (k !== undefined) no.real = k;
    return k;
  }

  // Cada nó vira uma função de JavaScript: bem mais rápido do que percorrer a árvore a cada volta.
  const acha = (nome, env, no) => {
    if (env !== globais && nome in env) return env[nome];
    if (nome in globais) return globais[nome];
    if (funcs[nome] || FN[nome]) falha(`"${no.cru}" é uma função: para usar, abra parênteses, como em \`${no.cru}(…)\`.`, `"${no.cru}" is a function: to use it, open parentheses, as in \`${no.cru}(…)\`.`, no.n, 'nome');
    const perto = [...Object.keys(env), ...Object.keys(globais)].find(k => distancia(k, nome) <= Math.max(1, Math.floor(nome.length / 4)));
    return falha(`O nome "${no.cru}" ainda não guarda nada.${perto ? ` Você quis dizer "${perto}"?` : ' Dê um valor a ele antes de usar.'}`, `The name "${no.cru}" does not hold anything yet.${perto ? ` Did you mean "${perto}"?` : ' Give it a value before using it.'}`, no.n, 'nome');
  };
  function ex(no) {
    const n = no.n;
    switch (no.k) {
      case 'val': { const v = no.v; return () => v; }
      case 'par': return ex(no.a);
      case 'var': return env => acha(no.nome, env, no);
      case 'lista': { const f = no.itens.map(ex); return env => f.map(g => g(env)); }
      case 'mapa': { const f = no.pares.map(([a, b]) => [ex(a), ex(b)]); return env => { const o = novoMapa(); f.forEach(([a, b]) => { o[chave(a(env), n)] = b(env); }); return o; }; }
      case 'e': { const a = ex(no.a), b = ex(no.b); return env => logico(a(env), n) && logico(b(env), n); }
      case 'ou': { const a = ex(no.a), b = ex(no.b); return env => logico(a(env), n) || logico(b(env), n); }
      case 'nao': { const a = ex(no.a); return env => !logico(a(env), n); }
      case 'neg': { const a = ex(no.a); return env => -precisaNum(a(env), n, ['O sinal de menos', 'The minus sign']); }
      case 'cmp': {
        const a = ex(no.a), b = ex(no.b), op = no.op;
        return env => {
          const x = a(env), y = b(env);
          if (op === '=') return iguais(x, y);
          if (op === '!=') return !iguais(x, y);
          if (typeof x !== typeof y || (typeof x !== 'number' && typeof x !== 'string')) falha(`Não dá para comparar ${NOME_TIPO[tipoDe(x)][0]} com ${NOME_TIPO[tipoDe(y)][0]} usando ${op}.`, `You cannot compare ${NOME_TIPO[tipoDe(x)][1]} with ${NOME_TIPO[tipoDe(y)][1]} using ${op}.`, n);
          return op === '<' ? x < y : op === '<=' ? x <= y : op === '>' ? x > y : x >= y;
        };
      }
      case 'em': {
        const a = ex(no.a), b = ex(no.b);
        return env => { const x = a(env), l = b(env); if (Array.isArray(l)) { est.passos += l.length >> 3; return l.some(y => iguais(x, y)); } if (tipoDe(l) === 'mapa') return chave(x, n) in l; if (typeof l === 'string' && typeof x === 'string') return l.includes(x); return falha(`À direita de \`em\` vai uma lista ou um mapa, e veio ${NOME_TIPO[tipoDe(l)][0]}.`, `To the right of \`in\` goes a list or a map, and it was ${NOME_TIPO[tipoDe(l)][1]}.`, n); };
      }
      case 'op': {
        const a = ex(no.a), b = ex(no.b), op = no.op, OQ = [`A conta com ${op === 'resto' ? 'resto' : op}`, `The ${op === 'resto' ? 'mod' : op} operation`];
        return env => {
          const x = a(env), y = b(env);
          if (typeof x === 'number' && typeof y === 'number') {
            if (op === '+') return finito(x + y, n); if (op === '-') return finito(x - y, n); if (op === '*') return finito(x * y, n);
            if (op === '^') { const r = x ** y; if (Number.isNaN(r)) falha('Esta potência não tem resultado real (base negativa com expoente quebrado).', 'This power has no real result (negative base with a fractional exponent).', n); return finito(r, n); }
            if (y === 0) falha('Divisão por zero. Trate antes o caso em que o divisor pode ser 0 (lista vazia, grupo sem registros).', 'Division by zero. Handle first the case where the divisor can be 0 (empty list, group with no records).', n, 'zero');
            return op === '/' ? finito(x / y, n) : ((x % y) + y) % y;
          }
          if (op === '+' && typeof x === 'string' && typeof y === 'string') { if (x.length + y.length > 1e5) falha('O texto ficou grande demais.', 'The text got too large.', n, 'laco'); return x + y; }
          if (op === '+' && Array.isArray(x) && Array.isArray(y)) { est.passos += (x.length + y.length) >> 3; if (x.length + y.length > 2e5) falha('A lista ficou grande demais.', 'The list got too large.', n, 'laco'); return [...x, ...y]; }
          if (op === '+' && (typeof x === 'string' || typeof y === 'string')) falha(`Não dá para somar ${NOME_TIPO[tipoDe(x)][0]} com ${NOME_TIPO[tipoDe(y)][0]}. Para mostrar os dois juntos, separe com vírgula: \`mostre("total", total)\`.`, `You cannot add ${NOME_TIPO[tipoDe(x)][1]} and ${NOME_TIPO[tipoDe(y)][1]}. To display both, separate them with a comma: \`show("total", total)\`.`, n);
          precisaNum(x, n, OQ); return precisaNum(y, n, OQ);
        };
      }
      case 'item': { const a = ex(no.a), i = ex(no.i); return env => pega(a(env), i(env), no); }
      case 'campo': { const a = ex(no.a); return env => { const o = a(env), k = campo(o, no); if (k === undefined) falha(`O registro não tem o campo "${no.campo}". Campos: ${Object.keys(o).slice(0, 8).join(', ') || 'nenhum'}.`, `The record has no field "${no.campo}". Fields: ${Object.keys(o).slice(0, 8).join(', ') || 'none'}.`, n, 'chave'); return o[k]; }; }
      case 'chama': { const args = no.args.map(ex); return env => chamar(no, args.map(f => f(env))); }
      default: return falha('Expressão desconhecida.', 'Unknown expression.', n);
    }
  }

  function chamar(no, args) {
    const { nome, n } = no;
    const f = funcs[nome];
    if (f) {
      if (args.length !== f.pars.length) falha(`A função \`${f.cru}\` espera ${f.pars.length} ${f.pars.length === 1 ? 'valor' : 'valores'} (${f.pars.join(', ')}) e recebeu ${args.length}.`, `The function \`${f.cru}\` expects ${f.pars.length} ${f.pars.length === 1 ? 'value' : 'values'} (${f.pars.join(', ')}) and got ${args.length}.`, n);
      if (++fundo > 180) { fundo = 0; falha(`A função \`${f.cru}\` chama a si mesma sem parar. Falta o caso em que ela devolve direto.`, `The function \`${f.cru}\` keeps calling itself. The case where it returns directly is missing.`, n, 'laco'); }
      const env = novoMapa(); f.pars.forEach((p, i) => { env[p] = args[i]; });
      const sinal = f.corpo(env); fundo--;
      return sinal && sinal.k === 'devolva' ? sinal.v : null;
    }
    const b = FN[nome];
    if (!b) { const perto = [...Object.keys(funcs), ...Object.keys(FN)].find(k => distancia(k, nome) <= Math.max(1, Math.floor(nome.length / 4))); falha(`Não existe a função "${no.cru}".${perto ? ` Você quis dizer "${perto}"?` : ''}`, `There is no function "${no.cru}".${perto ? ` Did you mean "${perto}"?` : ''}`, n, 'nome'); }
    if (proibidas.includes(b[0])) falha(`Nesta etapa a função pronta \`${b[1]}\` fica de fora: a ideia é você construir essa conta.`, `In this step the ready-made \`${b[2]}\` is off limits: the idea is for you to build it.`, n, 'proibida');
    if (args.length < b[3] || args.length > b[4]) falha(`\`${b[1]}\` recebe ${b[3] === b[4] ? b[3] : `de ${b[3]} a ${b[4]}`} ${b[4] === 1 ? 'valor' : 'valores'}, e aqui recebeu ${args.length}.`, `\`${b[2]}\` takes ${b[3] === b[4] ? b[3] : `${b[3]} to ${b[4]}`} ${b[4] === 1 ? 'value' : 'values'}, and here it got ${args.length}.`, n);
    return pronta(b, args, n);
  }
  function pronta(b, a, n) {
    const x = a[0], OQ = [`\`${b[1]}\``, `\`${b[2]}\``];
    const lista = v => { if (!Array.isArray(v)) falha(`${OQ[0]} precisa de uma lista, e recebeu ${NOME_TIPO[tipoDe(v)][0]}.`, `${OQ[1]} needs a list, and got ${NOME_TIPO[tipoDe(v)][1]}.`, n); est.passos += v.length >> 2; return v; };
    const num = v => precisaNum(v, n, OQ);
    const texto = v => { if (typeof v !== 'string') falha(`${OQ[0]} precisa de um texto, e recebeu ${NOME_TIPO[tipoDe(v)][0]}.`, `${OQ[1]} needs a text, and got ${NOME_TIPO[tipoDe(v)][1]}.`, n); return v; };
    switch (b[0]) {
      case 'mostre': if (saida.length < 200) saida.push(a.map(copia)); else if (saida.length === 200) saida.push(null); return null;
      case 'tamanho': if (typeof x === 'string') return x.length; if (tipoDe(x) === 'mapa') return Object.keys(x).length; return Array.isArray(x) ? x.length : lista(x).length;
      case 'acrescente': if (!Array.isArray(x)) lista(x); if (x.length >= 2e5) falha('A lista passou de 200 mil itens. Algum laço não termina?', 'The list went past 200 thousand items. Is there a loop that never ends?', n, 'laco'); x.push(a[1]); return x;
      case 'ordene': {
        // números, textos ou listas (pares como [distância, posição]: compara o primeiro, no empate o segundo)
        const l = lista(x);
        const cmp = (p, q) => {
          const t = tipoDe(p);
          if (t !== tipoDe(q) || !['numero', 'texto', 'lista'].includes(t)) falha('`ordene` precisa de uma lista só de números, só de textos ou só de listas parecidas.', '`sort` needs a list of only numbers, only texts or only lists of the same shape.', n);
          if (t !== 'lista') return p < q ? -1 : p > q ? 1 : 0;
          for (let k = 0; k < Math.min(p.length, q.length); k++) { const c = cmp(p[k], q[k]); if (c) return c; }
          return p.length - q.length;
        };
        if (l.length) cmp(l[0], l[0]);
        est.passos += l.length * 2; return [...l].sort(cmp);
      }
      case 'soma': return finito(lista(x).reduce((s, v) => s + num(v), 0), n);
      case 'minimo': case 'maximo': {
        const l = a.length === 1 ? lista(x) : a; if (!l.length) falha(`${OQ[0]} de uma lista vazia não existe. Trate esse caso antes.`, `${OQ[1]} of an empty list does not exist. Handle that case first.`, n, 'vazia');
        let m = num(l[0]); for (const v of l) { num(v); if (b[0] === 'minimo' ? v < m : v > m) m = v; } return m;
      }
      case 'arredonde': { const k = 10 ** (a.length > 1 ? num(a[1]) : 0); return Math.sign(num(x)) * Math.round((Math.abs(x) + 1e-12) * k) / k + 0; }
      case 'absoluto': return Math.abs(num(x));
      case 'raiz': if (num(x) < 0) falha('Raiz quadrada de número negativo.', 'Square root of a negative number.', n); return Math.sqrt(x);
      case 'exp': return finito(Math.exp(num(x)), n);
      case 'log': if (num(x) <= 0) falha('O logaritmo só existe para números maiores que zero.', 'The logarithm only exists for numbers greater than zero.', n); return Math.log(x);
      case 'inteiro': return Math.floor(num(x));
      case 'chaves': if (tipoDe(x) !== 'mapa') falha(`${OQ[0]} precisa de um mapa.`, `${OQ[1]} needs a map.`, n); return Object.keys(x);
      case 'fatia': { const l = typeof x === 'string' ? x : lista(x); return l.slice(Math.max(0, num(a[1]) - 1), Math.max(0, num(a[2]))); }
      case 'separe': return texto(x).split(texto(a[1])).filter(s => s !== '');
      case 'minusculas': return texto(x).toLowerCase();
      case 'troque': return texto(a[1]) === '' ? texto(x) : texto(x).split(a[1]).join(texto(a[2]));
      case 'numero': { const v = typeof x === 'number' ? x : /^\s*-?\d+([.,]\d+)?\s*$/.test(texto(x)) ? Number(x.trim().replace(',', '.')) : NaN; if (Number.isNaN(v)) falha(`O texto ${escreve(x)} não é um número.`, `The text ${escreve(x, 'en')} is not a number.`, n); return v; }
      case 'embaralhe': { const l = [...lista(x)]; est.passos += l.length; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
      case 'sorteie': return sorte();
      default: return null;
    }
  }

  const PARE = { k: 'pare' }, PULE = { k: 'pule' };
  function bloco(cs) {
    const f = cs.map(cmd);
    return env => { for (let i = 0; i < f.length; i++) { const s = f[i](env); if (s) return s; } return null; };
  }
  function atribui(alvo) {
    if (alvo.k === 'var') return (env, v) => { if (env === globais && funcs[alvo.nome]) falha(`"${alvo.cru}" já é o nome de uma função. Use outro nome para o valor.`, `"${alvo.cru}" is already the name of a function. Use another name for the value.`, alvo.n, 'nome'); env[alvo.nome] = v; };
    if (alvo.k === 'item') {
      const a = ex(alvo.a), i = ex(alvo.i);
      return (env, v) => { const o = a(env), k = i(env); if (Array.isArray(o)) { alvo.tipo = 'lista'; o[posicao(o, k, alvo.n)] = v; } else if (tipoDe(o) === 'mapa') { alvo.tipo = 'mapa'; o[chave(k, alvo.n)] = v; } else falha('Só dá para guardar um item dentro de uma lista ou de um mapa.', 'You can only store an item inside a list or a map.', alvo.n); };
    }
    const a = ex(alvo.a);
    return (env, v) => { const o = a(env); const k = campo(o, alvo) ?? alvo.campo; alvo.real = k; o[k] = v; };
  }
  function cmd(no) {
    const n = no.n, visto = rastro ? env => rastro(n, env, globais) : null;
    const f = cru(no);
    if (!visto) return f;
    return env => { const s = f(env); if (!['se', 'enquanto', 'cada', 'conta', 'funcao'].includes(no.k)) visto(env); return s; };
  }
  function cru(no) {
    const n = no.n, visto = rastro ? env => rastro(n, env, globais) : () => {};
    switch (no.k) {
      case 'guarda': { const v = ex(no.v), g = atribui(no.alvo); return env => { passo(n); g(env, v(env)); return null; }; }
      case 'faz': { const v = ex(no.v); return env => { passo(n); v(env); return null; }; }
      case 'devolva': { const v = no.v ? ex(no.v) : () => null; return env => { passo(n); return { k: 'devolva', v: v(env) }; }; }
      case 'pare': return () => { passo(n); return PARE; };
      case 'pule': return () => { passo(n); return PULE; };
      case 'funcao': return () => { passo(n); return null; };
      case 'se': {
        const rs = no.ramos.map(r => [ex(r.cond), bloco(r.corpo), r.n]), s = no.senao ? bloco(no.senao) : null;
        return env => { for (const [c, b, m] of rs) { passo(m); const r = logico(c(env), m); if (rastro) rastro(m, env, globais); if (r) return b(env); } return s ? s(env) : null; };
      }
      case 'enquanto': {
        const c = ex(no.cond), b = bloco(no.corpo);
        return env => { for (;;) { passo(n); const r = logico(c(env), n); visto(env); if (!r) return null; const s = b(env); if (s === PARE) return null; if (s && s !== PULE) return s; } };
      }
      case 'cada': {
        const l = ex(no.l), b = bloco(no.corpo), v = no.v;
        return env => {
          let xs = l(env); if (tipoDe(xs) === 'mapa') xs = Object.keys(xs); else if (typeof xs === 'string') xs = [...xs];
          if (!Array.isArray(xs)) falha(`\`para cada\` percorre uma lista ou as chaves de um mapa, e recebeu ${NOME_TIPO[tipoDe(xs)][0]}.`, `\`for each\` goes through a list or the keys of a map, and got ${NOME_TIPO[tipoDe(xs)][1]}.`, n);
          for (let i = 0; i < xs.length; i++) { passo(n); env[v] = xs[i]; visto(env); const s = b(env); if (s === PARE) return null; if (s && s !== PULE) return s; }
          return null;
        };
      }
      case 'conta': {
        const a = ex(no.a), z = ex(no.b), b = bloco(no.corpo), v = no.v;
        return env => {
          const x = precisaNum(a(env), n, ['O `para … de … até …`', 'The `for … from … to …`']), y = precisaNum(z(env), n, ['O `para … de … até …`', 'The `for … from … to …`']);
          for (let i = x; i <= y; i++) { passo(n); env[v] = i; visto(env); const s = b(env); if (s === PARE) return null; if (s && s !== PULE) return s; }
          return null;
        };
      }
      default: return falha('Comando desconhecido.', 'Unknown command.', n);
    }
  }

  // funções valem no programa inteiro, mesmo quando usadas antes de escritas
  prog.forEach(c => { if (c.k === 'funcao') { if (FN[c.nome]) falha(`"${c.cru}" já é uma função pronta da linguagem. Escolha outro nome.`, `"${c.cru}" is already a built-in function. Choose another name.`, c.n, 'nome'); funcs[c.nome] = { cru: c.cru, pars: c.pars, corpo: null }; } });
  (function semFuncaoDentro(cs, dentro) { cs.forEach(c => { if (c.k === 'funcao' && dentro) falha('Escreva a função fora de outros blocos, sem recuo.', 'Write the function outside other blocks, with no indentation.', c.n, 'sintaxe'); (c.ramos || []).forEach(r => semFuncaoDentro(r.corpo, true)); if (c.senao) semFuncaoDentro(c.senao, true); if (c.corpo) semFuncaoDentro(c.corpo, true); }); })(prog, false);
  prog.forEach(c => { if (c.k === 'funcao') funcs[c.nome].corpo = bloco(c.corpo); });
  const principal = bloco(prog);
  const comPrazo = fn => {
    prazo = Date.now() + tempo; fundo = 0;
    try { return fn(); } catch (e) {
      if (e instanceof ErroLingua) throw e;
      if (e instanceof RangeError) throw new ErroLingua('O programa se chamou fundo demais e foi interrompido.', 'The program nested too deeply and was stopped.', linha, 'laco');
      throw e;
    }
  };
  return {
    prog, saida, est, globais,
    tem: nome => !!funcs[norm(nome)],
    parametros: nome => funcs[norm(nome)]?.pars || [],
    rodar: () => comPrazo(() => { const s = principal(globais); if (s?.k === 'devolva') falha('`devolva` só faz sentido dentro de uma função.', '`return` only makes sense inside a function.'); if (s) falha('`pare` e `pule` só fazem sentido dentro de um laço.', '`stop` and `skip` only make sense inside a loop.'); }),
    // `diretos`: entrega os próprios valores, sem copiar, para quem chama poder ver se o programa mexeu neles
    chamar: (nome, args, diretos) => comPrazo(() => chamar({ nome: norm(nome), cru: nome, n: 0 }, diretos ? args : args.map(copia))),
  };
}

function distancia(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let l = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const m = [i]; for (let j = 1; j <= b.length; j++) m[j] = Math.min(l[j] + 1, m[j - 1] + 1, l[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); l = m; }
  return l[b.length];
}

// ---------- tradução dos programas do conteúdo (PT -> EN) ----------
// Os programas são escritos uma vez, em português; as palavras da linguagem mudam sozinhas e os nomes pelo dicionário da missão.
const PARA_EN = {};
PALAVRAS.forEach(([, pt, en]) => { PARA_EN[pt] = en; });
FUNCOES.forEach(([, pt, en]) => { PARA_EN[pt] = en; });
PARA_EN.senao = 'else'; PARA_EN.funcao = 'function'; PARA_EN.ate = 'to';
export function traduzir(codigo, dic = {}, faltou = null) {
  const temDe = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  return String(codigo).replace(/"([^"\n]*)"|#([^\n]*)|[\p{L}_][\p{L}\p{N}_]*/gu, (m, txt, com) => {
    if (txt !== undefined) return `"${temDe(dic, txt) ? dic[txt] : txt.split(' ').map(w => (temDe(dic, w) ? dic[w] : w)).join(' ')}"`;
    if (com !== undefined) { const c = com.trim(); if (!temDe(dic, c)) faltou?.(`# ${c}`); return `# ${temDe(dic, c) ? dic[c] : c}`; }
    if (temDe(PARA_EN, m)) return PARA_EN[m];
    if (temDe(dic, m)) return dic[m];
    if (m.length > 1) faltou?.(m);
    return m;
  });
}
export function traduzirDados(v, dic = {}) {
  const w = s => (Object.prototype.hasOwnProperty.call(dic, s) ? dic[s] : s.split(' ').map(x => (Object.prototype.hasOwnProperty.call(dic, x) ? dic[x] : x)).join(' '));
  if (typeof v === 'string') return w(v);
  if (Array.isArray(v)) return v.map(x => traduzirDados(x, dic));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [w(k), traduzirDados(x, dic)]));
  return v;
}

// ---------- a mesma ideia em Python ----------
// Reescreve o programa em Python, para a pessoa ver que já sabe ler código "de verdade".
// Precisa que o programa já tenha rodado: é a execução que conta se cada colchete olhava uma lista ou um mapa.
export function emPython(prog) {
  const imp = new Set();
  const RES = new Set(['and', 'as', 'assert', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield', 'list', 'sum', 'min', 'max', 'len', 'round', 'abs', 'print', 'range', 'sorted', 'math', 'random', 'none', 'true', 'false']);
  const id = x => (RES.has(x) ? `${x}_` : x);
  const P = { ou: 1, e: 2, nao: 3, cmp: 4, em: 4, '+': 5, '-': 5, '*': 6, '/': 6, resto: 6, neg: 7, '^': 8 };
  const nivel = no => (no.k === 'op' ? P[no.op] : P[no.k] || 9);
  const g = (no, min) => (nivel(no) < min ? `(${x(no)})` : x(no));
  const pos = no => { if (no.k === 'val' && typeof no.v === 'number') return String(no.v - 1); if (no.k === 'op' && no.op === '+' && no.b.k === 'val' && no.b.v === 1) return x(no.a); return `${g(no, 5)} - 1`; };
  function x(no) {
    switch (no.k) {
      case 'val': return no.v === null ? 'None' : typeof no.v === 'boolean' ? (no.v ? 'True' : 'False') : typeof no.v === 'string' ? JSON.stringify(no.v) : String(no.v);
      case 'par': return ['val', 'var', 'par', 'chama', 'lista'].includes(no.a.k) ? x(no.a) : `(${x(no.a)})`;
      case 'var': return id(no.nome);
      case 'lista': return `[${no.itens.map(x).join(', ')}]`;
      case 'mapa': return `{${no.pares.map(([a, b]) => `${x(a)}: ${x(b)}`).join(', ')}}`;
      case 'e': return `${g(no.a, 2)} and ${g(no.b, 3)}`;
      case 'ou': return `${g(no.a, 1)} or ${g(no.b, 2)}`;
      case 'nao': return no.a.k === 'em' ? `${g(no.a.a, 5)} not in ${g(no.a.b, 5)}` : `not ${g(no.a, 3)}`;
      case 'neg': return `-${g(no.a, 7)}`;
      case 'cmp': if (no.b.k === 'val' && no.b.v === null && '=!='.includes(no.op)) return `${g(no.a, 5)} ${no.op === '=' ? 'is' : 'is not'} None`; return `${g(no.a, 5)} ${no.op === '=' ? '==' : no.op} ${g(no.b, 5)}`;
      case 'em': return `${g(no.a, 5)} in ${g(no.b, 5)}`;
      case 'op': { const p = P[no.op], op = { resto: '%', '^': '**' }[no.op] || no.op; return `${g(no.a, no.op === '^' ? 9 : p)} ${op} ${g(no.b, no.op === '^' ? 7 : p + 1)}`; }
      case 'item': return `${g(no.a, 9)}[${no.tipo === 'mapa' ? x(no.i) : pos(no.i)}]`;
      case 'campo': return `${g(no.a, 9)}[${JSON.stringify(no.real || no.campo)}]`;
      case 'chama': {
        const a = no.args.map(x), b = FN[no.nome];
        if (!b || prog.some(c => c.k === 'funcao' && c.nome === no.nome)) return `${id(no.nome)}(${a.join(', ')})`;
        const mat = f => { imp.add('math'); return `math.${f}(${a.join(', ')})`; };
        switch (b[0]) {
          case 'mostre': return `print(${a.join(', ')})`; case 'tamanho': return `len(${a[0]})`; case 'acrescente': return `${g(no.args[0], 9)}.append(${a[1]})`; case 'ordene': return `sorted(${a[0]})`;
          case 'soma': return `sum(${a[0]})`; case 'minimo': return `min(${a.join(', ')})`; case 'maximo': return `max(${a.join(', ')})`; case 'arredonde': return `round(${a.join(', ')})`; case 'absoluto': return `abs(${a[0]})`;
          case 'raiz': return mat('sqrt'); case 'exp': return mat('exp'); case 'log': return mat('log'); case 'inteiro': return mat('floor'); case 'chaves': return `list(${a[0]})`;
          case 'fatia': return `${g(no.args[0], 9)}[${pos(no.args[1])}:${a[2]}]`; case 'separe': return a[1] === '" "' ? `${g(no.args[0], 9)}.split()` : `${g(no.args[0], 9)}.split(${a[1]})`; case 'minusculas': return `${g(no.args[0], 9)}.lower()`;
          case 'troque': return `${g(no.args[0], 9)}.replace(${a[1]}, ${a[2]})`; case 'numero': return `float(${a[0]})`;
          case 'embaralhe': imp.add('random'); return `random.sample(${a[0]}, len(${a[0]}))`; case 'sorteie': imp.add('random'); return 'random.random()';
          default: return '';
        }
      }
      default: return '';
    }
  }
  const out = [];
  const corpo = (cs, r) => cs.forEach(c => cmd(c, r));
  function cmd(c, r) {
    const w = s => out.push('    '.repeat(r) + s);
    switch (c.k) {
      case 'guarda': w(`${x(c.alvo)} = ${x(c.v)}`); break;
      case 'faz': w(x(c.v)); break;
      case 'devolva': w(c.v ? `return ${x(c.v)}` : 'return'); break;
      case 'pare': w('break'); break; case 'pule': w('continue'); break;
      case 'se': c.ramos.forEach((q, i) => { w(`${i ? 'elif' : 'if'} ${x(q.cond)}:`); corpo(q.corpo, r + 1); }); if (c.senao) { w('else:'); corpo(c.senao, r + 1); } break;
      case 'enquanto': w(`while ${x(c.cond)}:`); corpo(c.corpo, r + 1); break;
      case 'cada': w(`for ${id(c.v)} in ${x(c.l)}:`); corpo(c.corpo, r + 1); break;
      case 'conta': { const b = c.b, fim = b.k === 'op' && b.op === '-' && b.b.k === 'val' && b.b.v === 1 ? x(b.a) : b.k === 'val' ? String(b.v + 1) : `${g(b, 5)} + 1`; w(`for ${id(c.v)} in range(${x(c.a)}, ${fim}):`); corpo(c.corpo, r + 1); break; }
      case 'funcao': if (out.length) w(''); w(`def ${id(c.nome)}(${c.pars.map(id).join(', ')}):`); corpo(c.corpo, r + 1); w(''); break;
      default:
    }
  }
  corpo(prog, 0);
  const txt = out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return (imp.size ? [...imp].sort().map(m => `import ${m}`).join('\n') + '\n\n' : '') + txt + '\n';
}
