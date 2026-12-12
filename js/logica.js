// Sepia.lab: as regras de avaliação das missões, sem nada de tela.
// Tudo aqui é função pura, para poder ser testado no Node (testes/logica.test.mjs)
// e para que a correção de uma resposta nunca dependa da interface.

// ---------- Mundo 01 · Signal: o interpretador da rota da sonda ----------
// Um programa é uma lista plana de cartões. "para_cada" abre um bloco que vai até "fim".
// Cartões: {op:'ir', ponto:N} · {op:'ir_atual'} · {op:'registrar'} · {op:'voltar'} · {op:'para_cada'} · {op:'fim'}
export function executarRota(programa, pontos, limitePassos = 200) {
  const ids = pontos.map(p => p.id);
  const passos = [];
  const erros = [];
  const registros = [];
  let pos = 'base';
  let atual = null; // ponto da repetição em andamento

  // confere os blocos antes de rodar
  let prof = 0;
  for (const c of programa) {
    if (c.op === 'para_cada') { if (prof > 0) erros.push({ tipo: 'aninhado' }); prof++; }
    if (c.op === 'fim') { if (prof === 0) erros.push({ tipo: 'fim_sobrando' }); else prof--; }
  }
  if (prof > 0) erros.push({ tipo: 'bloco_aberto' });
  if (erros.length) return { passos, registros, final: pos, erros, ok: false };

  function rodar(lista) {
    for (let i = 0; i < lista.length; i++) {
      if (passos.length >= limitePassos) { erros.push({ tipo: 'limite' }); return; }
      const c = lista[i];
      if (c.op === 'para_cada') {
        let j = i + 1;
        while (lista[j].op !== 'fim') j++;
        const corpo = lista.slice(i + 1, j);
        for (const id of ids) { atual = id; rodar(corpo); if (erros.length) return; }
        atual = null;
        i = j;
      } else if (c.op === 'ir') {
        if (!ids.includes(c.ponto)) { erros.push({ tipo: 'ponto_inexistente', ponto: c.ponto }); return; }
        pos = c.ponto; passos.push({ op: 'ir', pos });
      } else if (c.op === 'ir_atual') {
        if (atual === null) { erros.push({ tipo: 'atual_fora' }); return; }
        pos = atual; passos.push({ op: 'ir', pos });
      } else if (c.op === 'registrar') {
        if (pos === 'base') { erros.push({ tipo: 'registro_na_base' }); return; }
        if (!registros.includes(pos)) registros.push(pos);
        passos.push({ op: 'registrar', pos });
      } else if (c.op === 'voltar') {
        pos = 'base'; passos.push({ op: 'voltar', pos });
      }
    }
  }
  rodar(programa);
  const faltando = ids.filter(id => !registros.includes(id));
  const ok = !erros.length && faltando.length === 0 && pos === 'base';
  return { passos, registros, faltando, final: pos, erros, ok };
}

// O programa é geral se resolve rotas que ele nunca viu.
export function rotaGeral(programa, rotasDeTeste) {
  return rotasDeTeste.every(r => executarRota(programa, r).ok);
}

// ---------- Mundo 03 · Gates: condições ----------
const OPS = {
  '<': (a, b) => a < b, '<=': (a, b) => a <= b, '=': (a, b) => a === b,
  '>=': (a, b) => a >= b, '>': (a, b) => a > b,
};
export const OPERADORES = Object.keys(OPS);

// regra: {conds:[{v:'bateria', op:'<=', n:20}, ...], junta:'ou'|'e'}
export function avaliarRegra(regra, leitura) {
  const res = regra.conds.map(c => OPS[c.op](leitura[c.v], Number(c.n)));
  if (!res.length) return false;
  return regra.junta === 'e' ? res.every(Boolean) : res.some(Boolean);
}

// Procura um caso em que duas regras discordam, varrendo leituras plausíveis (passos de 0,5).
export function contraExemplo(regra, referencia, faixas) {
  const vars = Object.keys(faixas);
  const valores = vars.map(v => {
    const [a, b, passo] = faixas[v];
    const out = [];
    for (let x = a; x <= b + 1e-9; x += passo) out.push(Math.round(x * 10) / 10);
    return out;
  });
  const idx = vars.map(() => 0);
  for (;;) {
    const leitura = Object.fromEntries(vars.map((v, k) => [v, valores[k][idx[k]]]));
    if (avaliarRegra(regra, leitura) !== avaliarRegra(referencia, leitura)) return leitura;
    let k = 0;
    while (k < vars.length) { idx[k]++; if (idx[k] < valores[k].length) break; idx[k] = 0; k++; }
    if (k === vars.length) return null;
  }
}

// ---------- Mundo 09 · Distribution ----------
export function media(xs) { return xs.reduce((s, x) => s + x, 0) / xs.length; }
export function mediana(xs) {
  const o = [...xs].sort((a, b) => a - b);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2;
}
export function arred(x, casas = 1) { const k = 10 ** casas; return Math.round(x * k) / k; }

// ---------- Mundo 10 · Patterns ----------
export function correlacao(xs, ys) {
  const mx = media(xs), my = media(ys);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < xs.length; i++) {
    const dx = xs[i] - mx, dy = ys[i] - my;
    sxy += dx * dy; sxx += dx * dx; syy += dy * dy;
  }
  return sxy / Math.sqrt(sxx * syy);
}

// ---------- Mundo 16 · Validation ----------
// registros: [{real: 0|1, score: 0..1}] · previsão: 1 se score >= limiar
export function matrizConfusao(registros, limiar) {
  let vp = 0, fn = 0, fp = 0, vn = 0;
  for (const r of registros) {
    const prev = r.score >= limiar - 1e-9 ? 1 : 0;
    if (r.real && prev) vp++; else if (r.real) fn++; else if (prev) fp++; else vn++;
  }
  return { vp, fn, fp, vn };
}
export function metricas({ vp, fn, fp, vn }) {
  const total = vp + fn + fp + vn;
  return {
    acuracia: total ? (vp + vn) / total : 0,
    precisao: vp + fp ? vp / (vp + fp) : null, // sem nenhum alarme, a precisão não existe
    recall: vp + fn ? vp / (vp + fn) : null,
  };
}
