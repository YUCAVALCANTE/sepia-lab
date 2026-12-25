// Nível avançado (a Fossa): confere o conteúdo e o corretor de verdade, sem navegador.
// 1) toda solução oficial e toda solução alternativa passa, em PT e em EN, em vários sorteios;
// 2) todo erro típico falha e recebe o SEU retorno; o programa inicial e resposta fixa também falham;
// 3) nenhum nome ficou sem tradução; textos com as duas línguas; formato das etapas;
// 4) laço infinito, texto absurdo e erro de sintaxe viram mensagem com linha;
// 5) o Python mostrado no fim dá os mesmos resultados (roda no python3, se houver).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { MISSOES } from '../conteudo/avancado/indice.js';
import { corrigir, noIdioma, codigoTipico, montarCasos, rodarLivre } from '../js/avancado/corretor.js';
import { preparar, ler, traduzir, emPython, ErroLingua } from '../js/avancado/lingua.js';

const LANGS = ['pt', 'en'];
const SO = process.env.SO ? process.env.SO.split(',') : null;
const missoes = MISSOES.filter(m => !SO || SO.includes(m.id));
const codigos = m => m.etapas.filter(e => e.tipo === 'codigo');
const resumo = r => JSON.stringify({ tipo: r.tipo, msg: r.mensagem, caso: r.caso, linha: r.linha })?.slice(0, 600);

test('formato: ids, textos nas duas línguas, dicas e etapas', () => {
  const ids = MISSOES.map(m => m.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(MISSOES.map(m => m.n), MISSOES.map((_, i) => i + 1));
  const par = (a, onde) => { assert.ok(Array.isArray(a) && a.length >= 2 && a[0].trim() && a[1].trim(), `falta uma língua em ${onde}`); };
  for (const m of missoes) {
    par(m.titulo, m.id); par(m.resumo, m.id); m.caso.forEach(p => par(p, `${m.id} caso`)); ['limites', 'trabalho', 'ponte'].forEach(k => par(m.fim[k], `${m.id} fim.${k}`));
    assert.ok(m.etapas.length >= 4 && m.etapas.length <= 7, `${m.id}: ${m.etapas.length} etapas`);
    assert.equal(new Set(m.etapas.map(e => e.id)).size, m.etapas.length);
    assert.ok(codigos(m).length > m.etapas.length / 2, `${m.id}: prática precisa ser a maioria`);
    assert.ok(m.etapas.at(-1).final && m.etapas.at(-1).tipo === 'codigo', `${m.id}: a última etapa é construir`);
    m.licao.forEach(b => { if (b.h) par(b.h, m.id); if (b.p) par(b.p, m.id); });
    assert.ok(m.licao.some(b => b.codigo), `${m.id}: falta o exemplo resolvido`);
    for (const e of m.etapas) {
      const o = `${m.id}.${e.id}`; par(e.titulo, o); par(e.texto, o);
      assert.equal(e.dicas.length, 2, o); e.dicas.forEach(d => par(d, o));
      if (e.tipo === 'codigo') { assert.ok(e.casos.length >= 1, o); e.casos.forEach(c => par(c[0], o)); assert.ok(e.tipicos.length >= 1, o); e.tipicos.forEach(t => par(t.diz, o)); assert.ok(e.gerar || e.confere, `${o}: sem casos sorteados`); }
      if (e.tipo === 'escolha') { assert.equal(e.opcoes.filter(x => x[2]).length, 1, o); e.opcoes.forEach(x => { par(x[0], o); par(x[1], o); }); }
      if (e.tipo === 'numeros') { e.campos.forEach(c => { par(c.rotulo, o); assert.ok(Number.isFinite(c.r), o); (c.erros || []).forEach(x => { par(x[1], o); assert.ok(Math.abs(x[0] - c.r) > (c.tol ?? 0.01), `${o}: erro previsto igual à resposta`); }); }); par(e.certo, o); }
    }
  }
});

for (const m of missoes) for (const lang of LANGS) {
  test(`${m.id} [${lang}]: soluções passam, erros típicos falham com retorno próprio`, () => {
    for (const e of codigos(m)) {
      const o = `${m.id}.${e.id} [${lang}]`;
      for (const s of [1, 22, 333]) { const r = corrigir(m, e, noIdioma(e.solucao, m, lang), lang, s); assert.ok(r.ok, `${o} solução: ${resumo(r)}`); }
      (e.outras || []).forEach((c, i) => { for (const s of [5, 66]) { const r = corrigir(m, e, noIdioma(c, m, lang), lang, s); assert.ok(r.ok, `${o} alternativa ${i + 1}: ${resumo(r)}`); } });
      const ini = corrigir(m, e, noIdioma(e.inicio, m, lang), lang, 9);
      assert.ok(!ini.ok, `${o}: o programa inicial já passa`);
      e.tipicos.forEach((t, i) => {
        const r = corrigir(m, e, noIdioma(codigoTipico(e, t), m, lang), lang, 9);
        assert.ok(!r.ok, `${o}: o erro típico ${i + 1} passou`);
        assert.equal(r.mensagem, t.diz[lang === 'en' ? 1 : 0], `${o}: erro típico ${i + 1} recebeu outro retorno: ${resumo(r)}`);
      });
    }
  });
}

// Outras maneiras certas de resolver passam sempre; falhas que os números sozinhos não mostram são apontadas.
const etapa = (idM, idE) => { const m = MISSOES.find(x => x.id === idM); return [m, m.etapas.find(e => e.id === idE)]; };
const troca = (e, de, por) => { assert.ok(e.solucao.includes(de), `trecho não achado: ${de}`); return e.solucao.replace(de, por); };
test('soluções escritas de outro jeito passam em muitos sorteios', () => {
  const casos = [
    ['av-amostra', 'repartir', e => troca(e, 'total * percentuais[camada] resto 100', 'total * percentuais[camada] / 100 - inteiro(total * percentuais[camada] / 100)')],
    ['av-dispersao', 'boia', e => troca(e, 'distancia < menor', 'distancia <= menor')],
    ['av-tabela', 'relatorio', e => troca(e, '> total[melhor] / areas[melhor]', '>= total[melhor] / areas[melhor]')],
    ['av-vetores', 'buscar', e => troca(e, 'maior + 0.000001', 'maior')],
    ['av-arvore', 'crescer', e => troca(e, '["prof", "temp"]', '["temp", "prof"]')],
    ['av-arvore', 'crescer', e => troca(e, 'erros ← erros_de(partes[1]) + erros_de(partes[2])', 'erros ← gini(partes[1]) + gini(partes[2])').replace('função melhor_corte', `função gini(exemplos):
    contagem ← {}
    para cada x em exemplos:
        se NÃO (x.especie em contagem):
            contagem[x.especie] ← 0
        contagem[x.especie] ← contagem[x.especie] + 1
    total ← 0
    para cada especie em contagem:
        total ← total + contagem[especie] ^ 2
    devolva tamanho(exemplos) - total / tamanho(exemplos)

função melhor_corte`)],
  ];
  for (const [a, b, faz] of casos) { const [m, e] = etapa(a, b), cod = faz(e); for (const lang of LANGS) for (let s = 1; s <= 25; s++) { const r = corrigir(m, e, noIdioma(cod, m, lang), lang, s * 7919); assert.ok(r.ok, `${a}.${b} [${lang}] semente ${s}: ${resumo(r)}`); } }
});

test('erros que só aparecem de vez em quando falham sempre', () => {
  const casos = [
    ['av-arvore', 'crescer', e => troca(e, '["prof", "temp"]', '["prof"]')],
    ['av-arvore', 'crescer', e => troca(e, '["prof", "temp"]', '["temp"]')],
    ['av-funcao', 'frota', e => e.tipicos[1].codigo],
    ['av-permutacao', 'valor-p', e => troca(e, '(tao_grandes + 1) / (vezes + 1)', 'tao_grandes / vezes'), /arranjos possíveis/],
    ['av-tabela', 'limpar', () => `função limpar(registros):
    limpos ← []
    para cada r em registros:
        se r.qtd ≠ nada:
            r.regiao ← minúsculas(troque(r.regiao, " ", ""))
            se r.unidade = "pe":
                r.prof ← r.prof * 0.3048
            acrescente(limpos, {id: r.id, regiao: r.regiao, prof: r.prof, qtd: r.qtd})
    devolva limpos`, /alterou as fichas/],
  ];
  for (const [a, b, faz, diz] of casos) { const [m, e] = etapa(a, b), cod = faz(e); for (let s = 1; s <= 12; s++) { const r = corrigir(m, e, cod, 'pt', s * 104729); assert.ok(!r.ok, `${a}.${b} semente ${s} passou`); if (diz) assert.match(r.mensagem, diz); } }
});

test('dados para buscadores: o curso tem a carga do certificado, e o avançado fica à parte', () => {
  const ler2 = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  const d = JSON.parse(ler2('index.html').match(/<!-- ld:inicio -->\n<script[^>]*>(.*)<\/script>/)[1]), h = Number(ler2('js/certificado.js').match(/CARGA_HORAS = (\d+)/)[1]);
  assert.equal(d.hasCourseInstance.courseWorkload, `PT${h}H`); assert.equal(d.syllabusSections.length, 18);
  assert.equal(d.hasPart.hasCourseInstance.courseWorkload, `PT${Math.round(MISSOES.reduce((s, m) => s + m.min, 0) / 60)}H`); assert.equal(d.hasPart.syllabusSections.length, 15);
});

test('resposta fixa não engana: devolver o resultado do primeiro caso falha', () => {
  for (const m of missoes) for (const e of codigos(m)) {
    if (e.aberta) continue; // projeto conferido por comportamento e sem entrada (a resposta É a lista de escolhas)
    const p = preparar(e.solucao, { dados: { ...m.dados, ...(e.dados || {}) }, limite: 2e7 }); p.rodar();
    const c = montarCasos(m, e, 'pt', 3)[0], v = p.chamar(e.funcao, c.args);
    if (!c.args.length) continue;
    const lit = JSON.stringify(v, (k, x) => (x === null ? '@nada' : x === true ? '@verdadeiro' : x === false ? '@falso' : x)).replace(/"@(\w+)"/g, '$1').replace(/(\d)e-(\d+)/g, '$1');
    const pars = p.parametros(e.funcao).join(', ');
    const r = corrigir(m, e, `função ${e.funcao}(${pars}):\n    devolva ${lit}`, 'pt', 12);
    assert.ok(!r.ok, `${m.id}.${e.id}: a resposta fixa ${lit.slice(0, 80)} passou`);
  }
});

test('tradução: nenhum nome dos programas ficou sem inglês', () => {
  const faltas = new Set();
  for (const m of missoes) {
    const ver = c => c && traduzir(c, m.dic, w => { if (!(w in m.dic)) faltas.add(`${m.id}: ${w}`); });
    m.licao.forEach(b => ver(b.codigo));
    codigos(m).forEach(e => { [e.inicio, e.solucao, ...(e.outras || [])].forEach(ver); });
  }
  const livres = /: (xs|ys|vs|ok|zz|k\d|[a-z]\d)$/;
  assert.deepEqual([...faltas].filter(x => !livres.test(x)), []);
});

test('exemplos da lição rodam nas duas línguas', () => {
  for (const m of missoes) for (const lang of LANGS) for (const b of m.licao.filter(x => x.codigo)) {
    const r = rodarLivre(m, { dados: b.dados }, noIdioma(b.codigo, m, lang), lang, { rastro: true });
    assert.ok(r.ok, `${m.id} [${lang}]: ${r.mensagem} (linha ${r.linha})`);
    assert.ok(r.saida.length && r.quadros.length, `${m.id}: o exemplo não mostra nada`);
  }
});

test('entrada absurda, laço infinito e sintaxe viram mensagem com linha', () => {
  const m = MISSOES[0], e = m.etapas[0];
  const casos = [
    ['', 'semfuncao'], ['asdf ghjk', 'erro'], ['função contar_fora(a, b, c)\n    devolva 0', 'erro', 1], ['função contar_fora(a, b, c):\ndevolva 0', 'erro', 1],
    ['função contar_fora(a, b, c):\n    enquanto verdadeiro:\n        x ← 1', 'erroNoCaso', 2], ['função contar_fora(a, b):\n    devolva 0', 'erroNoCaso'], ['função contar_fora(a, b, c):\n    devolva zz', 'erroNoCaso', 2],
    ['função contar_fora(a, b, c):\n    devolva contar_fora(a, b, c)', 'erroNoCaso'], ['função contar_fora(a, b, c):\n    l ← [1]\n    enquanto verdadeiro:\n        l ← l + l', 'erroNoCaso', 4], ['"'.repeat(9), 'erro'], ['x ← [[[[', 'erro'], ['😀', 'erro', 1],
  ];
  for (const [c, tipo, linha] of casos) {
    const t0 = Date.now(), r = corrigir(m, e, c, 'pt', 1);
    assert.ok(!r.ok); assert.equal(r.tipo, tipo, c + ' → ' + resumo(r)); assert.ok(r.mensagem.length > 15);
    if (linha) assert.equal(r.linha, linha, c);
    assert.ok(Date.now() - t0 < 6000, 'demorou demais');
  }
  // código aleatório nunca derruba o corretor
  const pedacos = ['função ', 'contar_fora', '(', ')', ':', '\n', '    ', 'se ', 'x', '←', '[', ']', '{', '}', '"', '1', ' + ', 'devolva ', ',', '.', ' em ', 'para cada '];
  let s = 7; const alea = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 4000; i++) { const c = Array.from({ length: 1 + Math.floor(alea() * 25) }, () => pedacos[Math.floor(alea() * pedacos.length)]).join(''); try { preparar(c, { limite: 2000 }).rodar(); } catch (x) { assert.ok(x instanceof ErroLingua, `${JSON.stringify(c)}: ${x.stack}`); } }
});

test('o Python mostrado no fim dá o mesmo resultado', t => {
  const py = spawnSync('python3', ['--version']);
  if (py.status !== 0) return t.skip('sem python3');
  const tarefas = [];
  for (const m of missoes) for (const e of codigos(m)) for (const lang of LANGS) {
    const cod = noIdioma(e.solucao, m, lang);
    const casos = montarCasos(m, e, lang, 4).filter(c => JSON.stringify(c.args).length < 20000);
    const p = preparar(cod, { dados: {}, limite: 2e7 });
    const semMostre = ler(cod).filter(c => c.k === 'funcao');
    const q = preparar(semMostre, { limite: 2e7 }); q.rodar();
    const nome = noIdioma(e.funcao, m, lang);
    const saidas = casos.map(c => q.chamar(nome, c.args));
    void p;
    tarefas.push({ id: `${m.id}.${e.id}.${lang}`, codigo: emPython(semMostre), nome: nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), args: casos.map(c => c.args), saidas, sorteio: /embaralhe|sorteie|shuffle|random/.test(cod) });
  }
  const prog = `
import json, sys, math
def igual(a, b):
    if isinstance(a, bool) or isinstance(b, bool): return a is b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)): return math.isclose(a, b, rel_tol=1e-6, abs_tol=1e-6)
    if isinstance(a, list): return isinstance(b, list) and len(a) == len(b) and all(igual(x, y) for x, y in zip(a, b))
    if isinstance(a, dict): return isinstance(b, dict) and set(a) == set(b) and all(igual(a[k], b[k]) for k in a)
    return a == b
ruins = 0
for t in json.load(sys.stdin):
    amb = {}
    try:
        exec(t["codigo"], amb)
        for a, s in zip(t["args"], t["saidas"]):
            r = json.loads(json.dumps(amb[t["nome"]](*json.loads(json.dumps(a)))))
            if not t["sorteio"] and not igual(r, s): raise Exception(f"{str(a)[:200]} -> {str(r)[:200]} != {str(s)[:200]}")
    except Exception as x:
        ruins += 1; print("RUIM", t["id"], type(x).__name__, x); print(t["codigo"])
print("tarefas ok" if not ruins else "falhou"); sys.exit(1 if ruins else 0)`;
  const r = spawnSync('python3', ['-c', prog], { input: JSON.stringify(tarefas), encoding: 'utf8', maxBuffer: 1e8 });
  assert.equal(r.status, 0, r.stdout.slice(0, 3000) + r.stderr.slice(0, 1500));
});

test('caderneta da linguagem: todo exemplo roda, em PT e em EN', async () => {
  const { CADERNETA } = await import('../js/avancado/caderneta.js');
  assert.ok(CADERNETA.length >= 6);
  for (const lang of LANGS) for (const [i, c] of CADERNETA.entries()) {
    const m = { dic: { prof: 'depth', luz: 'light', total: 'total' }, dados: { prof: 300, luz: 0, total: 0 } };
    const r = rodarLivre(m, { funcao: '' }, c[1][lang === 'en' ? 1 : 0], lang);
    assert.ok(r.ok, `caderneta ${i + 1} [${lang}]: ${r.mensagem}`);
  }
});
