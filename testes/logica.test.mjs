// Testes das regras de avaliação (js/logica.js) e da solubilidade das missões.
// Uso: node --test testes/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from '../js/logica.js';

const missao = id => JSON.parse(readFileSync(new URL(`../conteudo/missoes/${id}.json`, import.meta.url)));

test('rota: demonstrações resolvem e só a regra geral passa nas rotas ocultas', () => {
  const m = missao('prologo-echo');
  const e = m.etapas[0], tr = m.transferencia;
  assert.ok(L.executarRota(e.demonstracao, e.rota).ok);
  assert.ok(L.executarRota(tr.demonstracao, tr.rota).ok);
  assert.ok(L.rotaGeral(tr.demonstracao, tr.rotasOcultas));
  assert.equal(L.rotaGeral(e.demonstracao, tr.rotasOcultas), false);
});

test('rota: erros de estrutura e de execução', () => {
  const r = [{ id: 1 }, { id: 2 }];
  assert.equal(L.executarRota([{ op: 'para_cada' }, { op: 'ir_atual' }], r).erros[0].tipo, 'bloco_aberto');
  assert.equal(L.executarRota([{ op: 'fim' }], r).erros[0].tipo, 'fim_sobrando');
  assert.equal(L.executarRota([{ op: 'ir_atual' }], r).erros[0].tipo, 'atual_fora');
  assert.equal(L.executarRota([{ op: 'registrar' }], r).erros[0].tipo, 'registro_na_base');
  assert.equal(L.executarRota([{ op: 'ir', ponto: 9 }], r).erros[0].tipo, 'ponto_inexistente');
  const sem = L.executarRota([{ op: 'ir', ponto: 1 }, { op: 'registrar' }], r);
  assert.deepEqual(sem.faltando, [2]);
  assert.equal(sem.final, 1);
});

test('alarme: a regra original falha em 20% e a referência não tem contraexemplo', () => {
  const m = missao('alarme');
  const [prever, corrigir] = m.etapas;
  assert.equal(L.avaliarRegra(prever.regraAtual, { bateria: 20 }), false);
  assert.equal(L.contraExemplo(corrigir.demonstracao, corrigir.referencia, corrigir.faixas), null);
  // "< 21" parece certo com inteiros, mas falha em 20,5
  const quase = { conds: [{ v: 'bateria', op: '<', n: 21 }], junta: 'ou' };
  assert.equal(L.contraExemplo(quase, corrigir.referencia, corrigir.faixas).bateria, 20.5);
  const t = m.transferencia;
  assert.equal(L.contraExemplo(t.demonstracao, t.referencia, t.faixas), null);
  const comE = { ...t.demonstracao, junta: 'e' };
  assert.notEqual(L.contraExemplo(comE, t.referencia, t.faixas), null);
});

test('distribuição: números citados nos textos', () => {
  const m = missao('media-mediana');
  assert.equal(L.media(m.dados), 8);
  assert.equal(L.mediana(m.dados), 3);
  const [temp, oxi] = m.transferencia.itens.map(i => i.dados);
  assert.equal(L.arred(L.media(temp)), 12.2);
  assert.equal(L.mediana(temp), 12.2);
  assert.equal(L.arred(L.media(oxi)), 5.1);
  assert.equal(L.mediana(oxi), 6.2);
  const c = m.etapas[1].controle;
  const extremo = v => { const d = [...m.dados]; d[c.indice] = v; return d; };
  assert.equal(L.arred(L.media(extremo(c.min))), 3.2);
  assert.equal(L.arred(L.media(extremo(c.max))), 14.4);
  assert.equal(L.mediana(extremo(c.max)), 3);
});

test('lumen: a série tem associação negativa forte', () => {
  const s = missao('lumen-causa').serie;
  assert.ok(L.correlacao(s.temperatura, s.oxigenio) < -0.9);
  assert.ok(L.correlacao(s.algas, s.oxigenio) < -0.9);
});

test('detector: números do texto e metas alcançáveis', () => {
  const m = missao('detector');
  const r = m.registros;
  assert.equal(r.length, 100);
  assert.equal(r.filter(x => x.real).length, 10);
  const beta = L.matrizConfusao(r, 0.5);
  assert.deepEqual(beta, { vp: 8, fn: 2, fp: 12, vn: 78 });
  const mt = L.metricas(beta);
  assert.equal(Math.round(mt.acuracia * 100), 86);
  assert.equal(Math.round(mt.precisao * 100), 40);
  const alfa = L.metricas(L.matrizConfusao(r.map(x => ({ ...x, score: 0 })), 1));
  assert.equal(alfa.acuracia, 0.9);
  assert.equal(alfa.recall, 0);
  assert.equal(alfa.precisao, null);
  const meta = m.etapas[2].meta;
  const d = L.matrizConfusao(r, m.etapas[2].demonstracao);
  assert.ok(L.metricas(d).recall >= meta.recallMin && d.fp <= meta.fpMax);
  const t = m.transferencia.meta;
  for (const lim of [0.65, 0.7, 0.72]) {
    const x = L.metricas(L.matrizConfusao(r, lim));
    assert.ok(x.precisao >= t.precisaoMin && x.recall >= t.recallMin, `limiar ${lim}`);
  }
});
