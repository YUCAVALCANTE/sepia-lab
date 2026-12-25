// Ponta a ponta do nível avançado (a Fossa): joga as 15 estações no navegador, em PT e em EN.
// 1) progresso antigo (concluído e no meio) continua igual: XP, missões, etapas e certificado;
// 2) estação fechada não abre pelo endereço; a rota do mundo que falta aparece;
// 3) em cada etapa, um erro típico recebe o retorno próprio e a solução passa;
// 4) o rascunho fica guardado, a conta junta os dois lados e o envio cabe no limite da tabela;
// 5) acessibilidade (axe-core), 320 px, teclado e alto contraste nas telas novas.
// Uso: python3 -m http.server 8765 e depois node testes/e2e/fossa.cjs   (PARTES=progresso,pt,en,acesso para rodar só algumas)
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const RAIZ = path.resolve(__dirname, '../..');
const BASE = process.env.BASE || 'http://localhost:8765/';
const PARTES = (process.env.PARTES || 'progresso,pt,en,acesso').split(',');
const SB = 'https://mssudkzjvzbbdnlwnxso.supabase.co', CHAVE_SESSAO = 'sb-mssudkzjvzbbdnlwnxso-auth-token', K = 'sepia-lab:v1';
const falhas = []; const ok = (c, msg) => { if (!c) { falhas.push(msg); console.log('FALHA', msg); } else console.log('ok  ', msg); };
const ajustes = { ambiente: false, efeitos: false, movimento: true };
const feita = (em = Date.now(), xp = 60) => ({ etapas: { a: { ok: true, pistaMax: 0, demo: false, em } }, transf: { ok: true, demo: false, em }, caderno: { ok: true }, erros: [], previsoes: [], concluida: true, concluidaEm: em, xp });

(async () => {
  const { MISSOES } = await import('../../conteudo/avancado/indice.js');
  const { noIdioma, codigoTipico } = await import('../../js/avancado/corretor.js');
  const mundos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/mundos.json')));
  const todas = mundos.mundos.flatMap(w => w.missoes);
  const curso = () => Object.fromEntries(todas.map(id => [id, feita()]));
  const base = (extra = {}) => ({ versao: 2, lang: 'pt', viuAbertura: true, ajustes, missoes: {}, notas: {}, xp: 0, ...extra });
  const b = await chromium.launch();
  const erros = [];
  async function abrir(estado, hash, opcoes = {}, rotas) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, ...opcoes });
    if (rotas) await rotas(ctx);
    const p = await ctx.newPage();
    p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) erros.push(m.text()); });
    await p.addInitScript(([k, s]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, s); }, [K, JSON.stringify(estado)]);
    await p.goto(BASE + hash); await p.waitForSelector('main h1, main h2');
    return { ctx, p };
  }
  const guardado = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), K);

  if (PARTES.includes('progresso')) {
    // concluído
    const antigo = base({ missoes: curso(), xp: 1200, notas: { alarme: 'minha nota' }, revisao: {}, oficinas: {} });
    let { ctx, p } = await abrir(antigo, '#/fossa');
    ok(await p.locator('.est').count() === 15, 'a Fossa mostra as 15 estações');
    ok(await p.locator('a.est-corpo').count() === 15, 'curso concluído: todas abertas');
    await p.goto(BASE + '#/fossa/av-funcao'); await p.locator('.mg-caso').waitFor();
    await p.goto(BASE + '#/mapa'); await p.locator('.fossa-borda').waitFor(); await p.waitForTimeout(400);
    let st = await guardado(p);
    ok(JSON.stringify(st.missoes) === JSON.stringify(antigo.missoes) && st.xp === 1200 && st.notas.alarme === 'minha nota', 'progresso antigo concluído ficou igual');
    const cert = await p.evaluate(async () => { const c = await import('./js/certificado.js'); return Object.keys(c); });
    ok(cert.includes('cursoCompleto'), 'certificado: módulo de antes');
    await ctx.close();
    // no meio
    const meio = base({ missoes: { alarme: { etapas: { a: { ok: true, pistaMax: 1, demo: false, em: 1 } }, transf: null, caderno: null, erros: [], previsoes: [], concluida: false, xp: 10 }, inventario: feita() }, xp: 70 });
    ({ ctx, p } = await abrir(meio, '#/fossa'));
    ok(await p.locator('a.est-corpo').count() === 1, 'no meio do curso: só abre a estação do mundo concluído');
    ok(await p.locator('.est-falta a').count() === 14, 'as fechadas apontam para o mundo que abre');
    await p.goto(BASE + '#/fossa/av-dossie'); await p.waitForURL(/#\/fossa$/); ok(true, 'estação fechada não abre pelo endereço');
    await p.goto(BASE + '#/missao/alarme'); await p.waitForSelector('main h1, main h2'); await p.waitForTimeout(300);
    st = await guardado(p);
    ok(JSON.stringify(st.missoes.alarme.etapas) === JSON.stringify(meio.missoes.alarme.etapas) && st.xp === 70, 'missão no meio continua do mesmo ponto');
    await ctx.close();

    // conta: junta os dois lados e respeita o limite da tabela (200 mil bytes por linha)
    const agora = Date.now(), exp = Math.floor(agora / 1000) + 3600, enviados = [];
    const user = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'pessoa@exemplo.org', app_metadata: { provider: 'github' }, user_metadata: { full_name: 'Marina Teste' }, created_at: '2026-01-01T00:00:00Z' };
    const etapa = { ok: true, pistaMax: 0, demo: false, em: 5 };
    const nuvem = { versao: 2, viuAbertura: true, xp: 60, notas: {}, missoes: { inventario: feita() }, avancado: { 'av-funcao': { etapas: { [MISSOES[0].etapas[0].id]: etapa }, rascunhos: { x_pt: { t: 'da nuvem', em: agora } }, passo: 1 } } };
    const grande = Object.fromEntries(MISSOES.flatMap(m => m.etapas).filter(e => e.tipo === 'codigo').map((e, i) => [`${e.id}_pt`, { t: '# '.repeat(4000), em: agora - i * 1000 }]));
    const local = base({ missoes: { inventario: feita() }, xp: 60, avancado: { 'av-funcao': { etapas: { [MISSOES[0].etapas[1].id]: etapa }, rascunhos: { ...grande, x_pt: { t: 'antigo', em: 1 } }, passo: 2 } } });
    ({ ctx, p } = await abrir(local, '#/fossa', {}, async c => {
      await c.route(SB + '/**', r => { const q = r.request(), u = q.url();
        if (u.includes('/rest/v1/progresso_sepia') && q.method() === 'GET') return r.fulfill({ json: { dados: nuvem } });
        if (u.includes('/rest/v1/progresso_sepia') && q.method() === 'POST') { enviados.push(JSON.parse(q.postData())); return r.fulfill({ status: 201, body: '' }); }
        if (u.includes('/auth/v1/user')) return r.fulfill({ json: user });
        if (u.includes('/auth/v1/logout')) return r.fulfill({ status: 204, body: '' });
        return r.fulfill({ status: 404, body: '' }); });
      await c.addInitScript(([k, s]) => { if (!localStorage.getItem('teste:posto')) { localStorage.setItem(k, s); localStorage.setItem('teste:posto', '1'); } }, [CHAVE_SESSAO, JSON.stringify({ access_token: 'x.y.z', token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'r', user })]);
    }));
    await p.getByRole('button', { name: 'Conta de Marina Teste' }).waitFor({ timeout: 10000 }); await p.waitForTimeout(1500);
    st = await guardado(p); const a = st.avancado['av-funcao'];
    ok(Object.keys(a.etapas).length === 2, 'conta: etapas do aparelho e da nuvem juntas');
    ok(a.rascunhos.x_pt.t === 'da nuvem', 'conta: vale o rascunho mais novo');
    const env = enviados.at(-1)?.dados;
    ok(!!env && Object.keys(env.avancado['av-funcao'].etapas).length === 2, 'conta: o nível avançado vai junto no envio');
    ok(!!env && Buffer.byteLength(JSON.stringify(env)) < 150000, `conta: o envio cabe na tabela (${env ? Buffer.byteLength(JSON.stringify(env)) : 0} bytes)`);
    ok(Object.keys(a.rascunhos).length > Object.keys(env?.avancado['av-funcao'].rascunhos || {}).length, 'conta: no aparelho nenhum rascunho se perde');
    await ctx.close();
  }

  // ---------- jogar as 15 ----------
  async function jogar(lang) {
    const i = lang === 'en' ? 1 : 0;
    const { ctx, p } = await abrir(base({ lang, missoes: curso(), xp: 1200 }), '#/fossa');
    const Conferir = p.locator('.mesa-acoes .btn').first(), avanca = p.locator('.mg-result .acoes .btn').last();
    const responde = async () => { await p.locator('.impressora .rodando').waitFor({ state: 'detached', timeout: 60000 }); };
    for (const m of MISSOES) {
      const antes = falhas.length; let tipicos = 0;
      await p.goto(`${BASE}#/fossa/${m.id}`); await p.locator('.mg-caso').waitFor();
      ok((await p.locator('.mergulho h1').innerText()).trim() === m.titulo[i], `${m.id} [${lang}] abre no caso`);
      for (const ex of await p.locator('.mg-ex-cod').all()) { await ex.locator('.btn').first().click(); await ex.locator('.fita-saida li').first().waitFor(); }
      await p.locator('.mg-licao .acoes .btn.grande').click();
      for (const [k, e] of m.etapas.entries()) {
        const onde = `${m.id}.${e.id} [${lang}]`; await p.locator('.mg-enun h2', { hasText: e.titulo[i] }).waitFor();
        if (e.tipo === 'codigo') {
          const t = e.tipicos[0];
          await p.locator('.crt-texto').first().fill(noIdioma(codigoTipico(e, t), m, lang)); await Conferir.click(); await p.waitForTimeout(40); await responde();
          const dito = await p.locator('.impressora .retorno').first().innerText();
          const limpo = s => s.replace(/[`*\s]/g, ''); if (!limpo(dito).includes(limpo(t.diz[i]).slice(0, 40))) { if (lang === 'pt' || !t.diz[i].slice(0, 60).includes('`')) ok(false, `${onde}: retorno do erro típico: ${dito.slice(0, 160)}`); }
          tipicos++;
          await p.locator('.crt-texto').first().fill(noIdioma(e.solucao, m, lang)); await Conferir.click(); await p.waitForTimeout(40); await responde();
        } else if (e.tipo === 'escolha') {
          const errada = e.opcoes.findIndex(x => !x[2]), certa = e.opcoes.findIndex(x => x[2]);
          const verifica = p.locator('.mg-enun .escolha .acoes .btn');
          await p.locator(`.opcao[data-op="${errada}"]`).click(); await verifica.click(); if (await p.locator('.impressora .ret-nao').count() !== 1) ok(false, `${onde}: alternativa errada sem retorno`);
          await p.locator(`.opcao[data-op="${certa}"]`).click(); await verifica.click();
        } else {
          const campos = p.locator('.mg-campo input'); const c0 = e.campos[0];
          await campos.first().fill(String(c0.erros?.[0]?.[0] ?? 987654)); await p.locator('.mg-campos .acoes .btn').click();
          if (!(await p.locator('.campo-ret').first().innerText()).trim()) ok(false, `${onde}: campo errado sem recado`);
          for (const [j, c] of e.campos.entries()) await campos.nth(j).fill(lang === 'pt' ? String(c.r).replace('.', ',') : String(c.r));
          await p.locator('.mg-campos .acoes .btn').click();
        }
        const passou = await p.locator('.impressora .ret-ok').waitFor({ timeout: 20000 }).then(() => true, () => false);
        if (!passou) { ok(false, `${onde}: a solução não passou: ${(await p.locator('.impressora').first().innerText()).slice(0, 300)}`); await p.locator('.mg-trilha button').nth(k + 2).click(); continue; }
        await avanca.click();
      }
      await p.locator('.mg-fim').waitFor();
      if (m.fim.ficha) {
        ok(await p.locator('.mg-ficha tbody tr').count() >= 3, `${m.id} [${lang}]: a ficha traz os números do programa`);
        for (const ta of await p.locator('.mg-ficha textarea').all()) await ta.fill('texto da pessoa');
        const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.mg-ficha .btn').click()]);
        const md = fs.readFileSync(await d.path(), 'utf8'); ok(md.includes('texto da pessoa') && md.includes('```') && /\| .+ \| .+ \|/.test(md), `${m.id} [${lang}]: ficha baixada em Markdown`);
      }
      const st = await guardado(p);
      ok(falhas.length === antes && st.avancado[m.id].concluida && m.etapas.every(e => st.avancado[m.id].etapas[e.id]?.ok), `${m.id} [${lang}] jogada até o fim (${m.etapas.length} etapas, ${tipicos} erros típicos)`);
    }
    const st = await guardado(p);
    ok(st.xp === 1200, 'o nível avançado não mexe no XP');
    await p.goto(BASE + '#/fossa'); await p.locator('.est.feita').first().waitFor(); ok(await p.locator('.est.feita').count() === 15, `[${lang}] as 15 estações conquistadas`);
    if (lang === 'pt') { // rascunho volta depois de recarregar
      await p.goto(BASE + '#/fossa/av-funcao'); await p.locator('.mg-trilha button').nth(1).click(); await p.locator('.crt-texto').fill('# meu rascunho\nmostre(1)'); await p.waitForTimeout(800); await p.reload(); await p.locator('.mg-trilha button').nth(1).click();
      ok((await p.locator('.crt-texto').inputValue()).startsWith('# meu rascunho'), 'o rascunho sobrevive a recarregar');
      await p.locator('.crt-texto').fill('enquanto verdadeiro:\n    x ← 1'); await p.locator('.mesa-acoes .btn').nth(1).click(); await p.waitForTimeout(40); await responde();
      ok(await p.locator('.impressora .ret-nao').count() === 1, 'laço sem fim para e explica');
      await p.locator('.crt-texto').fill('para i de 1 até 3:\n    mostre(i)'); await p.locator('.mesa-acoes .btn').nth(2).click(); await p.locator('.pp').waitFor(); await p.locator('.pp-regua .btn').last().click();
      ok(/2/.test(await p.locator('.pp-fala').innerText()) && await p.locator('.ln.m-passo').count() === 1, 'passo a passo marca a linha');
    }
    await ctx.close();
  }
  await Promise.all([PARTES.includes('pt') ? jogar('pt') : null, PARTES.includes('en') ? jogar('en') : null]);

  // ---------- acessibilidade ----------
  if (PARTES.includes('acesso')) {
    const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
    const avancado = { 'av-funcao': { etapas: {}, rascunhos: {}, concluida: true, concluidaEm: 1 } };
    const modos = { normal: {}, contraste: {}, movel: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, '320px': { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true } };
    let telas = 0;
    for (const [modo, op] of Object.entries(modos)) {
      const { ctx, p } = await abrir(base({ missoes: modo === 'normal' ? { inventario: feita(), alarme: feita(), 'media-mediana': feita() } : curso(), avancado, ajustes: { ...ajustes, contraste: modo === 'contraste' } }), '#/fossa', { ...op, bypassCSP: true });
      const audita = async nome => {
        await p.waitForTimeout(250); if (!await p.evaluate(() => !!window.axe)) await p.addScriptTag({ content: AXE });
        const v = await p.evaluate(async () => {
          const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
          const v = r.violations.map(x => `${x.id}: ${x.nodes.slice(0, 2).map(n => `${n.target.join(' ')} ${(n.failureSummary || '').split('\n')[1] || ''}`).join(' | ')}`);
          const sobra = document.documentElement.scrollWidth - document.documentElement.clientWidth; if (sobra > 0) v.push(`rolagem horizontal ${sobra}px`);
          const peq = [...document.querySelectorAll('main button, main a, main summary, main input')].filter(e => { const q = e.getBoundingClientRect(); return q.width > 0 && (q.width < 24 || q.height < 24) && !e.closest('p, li, td, dd'); }).map(e => e.textContent.trim().slice(0, 30)); if (peq.length) v.push(`alvo pequeno: ${peq.join(', ')}`);
          // desenho: trilha e teclas em uma linha, Conferir à mão no computador, "Fim" só dourado com tudo resolvido, sinal quando o código continua para o lado
          const topos = s => new Set([...document.querySelectorAll(s)].map(e => Math.round(e.getBoundingClientRect().top))).size;
          if (topos('.mg-trilha button') > 1) v.push('a trilha quebrou em duas linhas'); if (topos('.crt-teclas .tecla') > 1) v.push('as teclas quebraram em duas linhas');
          const conf = document.querySelector('.mesa-acoes .btn')?.getBoundingClientRect(); if (conf && innerWidth > 1000 && scrollY === 0 && conf.bottom > innerHeight) v.push('Conferir ficou abaixo da dobra');
          const li = [...document.querySelectorAll('.mg-trilha li')]; if (li.length && li.at(-1).classList.contains('feito') !== li.slice(1, -1).every(x => x.classList.contains('feito'))) v.push('"Fim" dourado com etapa em aberto');
          document.querySelectorAll('.crt-quadro').forEach(q => { const r = q.firstElementChild; if ((r.scrollWidth - r.clientWidth - r.scrollLeft > 6) !== q.classList.contains('mais-dir')) v.push('código cortado sem sinal de rolagem'); });
          return v;
        });
        telas++; if (v.length) ok(false, `${modo} ${nome}: ${v.join('\n      ')}`);
      };
      await audita('a Fossa'); await p.goto(BASE + '#/mapa'); await p.locator('.fossa-borda').waitFor(); await audita('mapa');
      for (const m of modo === 'normal' ? MISSOES.slice(0, 1) : MISSOES) {
        await p.goto(`${BASE}#/fossa/${m.id}`); await p.locator('.mg-trilha').waitFor(); await p.locator('.mg-trilha button').first().click(); await audita(`${m.id} caso`);
        for (const [k, e] of m.etapas.entries()) { await p.locator('.mg-trilha button').nth(k + 1).click();
          await p.evaluate(() => document.querySelectorAll('.mg-enun details').forEach(d => { d.open = true; }));
          if (e.tipo === 'codigo') { await p.locator('.mesa-acoes .btn').first().click(); await p.locator('.impressora .retorno').first().waitFor({ timeout: 30000 }); await p.locator('.mg-pistas .btn').click(); }
          await audita(`${m.id}.${e.id}`); }
        await p.locator('.mg-trilha button').last().click(); await audita(`${m.id} fim`);
      }
      if (modo !== 'contraste') { await p.goto(BASE + '#/fossa/av-funcao'); await p.locator('.mg-trilha button').nth(1).click(); await p.locator('.mesa-barra .btn').click(); await p.locator('dialog.caderneta[open]').waitFor(); await audita('caderneta'); await p.keyboard.press('Escape'); ok(await p.locator('dialog.caderneta[open]').count() === 0, `${modo}: Esc fecha a caderneta`); }
      if (modo === 'normal') { // teclado: Tab recua dentro do editor e Esc libera a saída
        const ta = p.locator('.crt-texto'); await ta.fill('x ← 1'); await ta.focus(); await p.keyboard.press('Home'); await p.keyboard.press('Tab'); ok((await ta.inputValue()).startsWith('    x'), 'teclado: Tab recua a linha');
        await p.keyboard.press('Escape'); await p.keyboard.press('Tab'); ok(!await ta.evaluate(e => e === document.activeElement), 'teclado: Esc e Tab saem do editor');
        await ta.focus(); await p.keyboard.press('Control+Enter'); await p.locator('.impressora .retorno').first().waitFor(); ok(true, 'teclado: Ctrl+Enter confere');
      }
      await ctx.close();
    }
    ok(telas > 100, `acessibilidade: ${telas} telas vistas`);
  }
  ok(erros.length === 0, 'sem erros de página ' + [...new Set(erros)].slice(0, 5).join(' | '));
  await b.close();
  if (falhas.length) { console.error(`\n${falhas.length} falha(s)`); process.exit(1); }
  console.log('\nFossa: tudo certo.');
})();
