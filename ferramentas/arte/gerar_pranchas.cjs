// Desenha as pranchas de espécimes (ferramentas/arte/pontilhado.js) no Chromium e grava img/pranchas/*.webp.
// Uso: node ferramentas/arte/gerar_pranchas.cjs [nome ...]   (precisa do Playwright)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const SAIDA = path.join(__dirname, '..', '..', 'img', 'pranchas');
const so = process.argv.slice(2);
const pecas = [
  ...Array.from({ length: 18 }, (_, i) => ({ nome: `mundo-${String(i + 1).padStart(2, '0')}`, id: i + 1 })),
  ...['ada', 'marea', 'echo', 'sepia', 'cupula'].map(id => ({ nome: id, id })),
  ...[1, 2, 3].map(t => ({ nome: `fundo-${t}`, tipo: t })),
  ...Array.from({ length: 15 }, (_, i) => ({ nome: `fossa-${String(i + 1).padStart(2, '0')}`, id: `f${i + 1}` })),
  ...['talude', 'fontes', 'planicie', 'fundo'].map(z => ({ nome: `parede-${z}`, zona: z })),
].filter(p => !so.length || so.includes(p.nome));
(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const b = await chromium.launch();
  await Promise.all([0, 1, 2, 3].map(async r => {
    const pg = await b.newPage();
    pg.on('pageerror', e => console.error(e.message));
    await pg.addScriptTag({ path: path.join(__dirname, 'pontilhado.js') });
    await pg.addScriptTag({ path: path.join(__dirname, 'fossa.js') });
    for (const p of pecas.filter((_, i) => i % 4 === r)) {
      const url = await pg.evaluate(o => (o.zona ? window.Pranchas.parede(o.zona) : o.tipo ? window.Pranchas.fundo(o.tipo, 1600, 420, 1) : window.Pranchas.especime(o.id, 1.25)).toDataURL('image/webp', .8), p);
      fs.writeFileSync(path.join(SAIDA, `${p.nome}.webp`), Buffer.from(url.split(',')[1], 'base64'));
    }
  }));
  await b.close();
  console.log(`${pecas.length} imagens em img/pranchas/`);
})();
