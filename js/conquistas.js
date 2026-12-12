// Sepia.lab: as cinco conquistas do GDD (cap. 11), ganhas ao concluir grupos de mundos.
// Servem de marcos no caminho (gradiente de meta): mostram quanto falta para o próximo selo.
// Não liberam nada e não certificam domínio.

export const CONQUISTAS = [
  { id: 'explorador', mundos: [1, 2, 3, 4, 5, 6], cor: '#207C79', icone: 'M5 12h14 M12 5l7 7-7 7',
    nome: { pt: 'Explorador lógico', en: 'Logic explorer' },
    desc: { pt: 'Concluiu os seis mundos de lógica (Ato I).', en: 'Completed the six logic worlds (Act I).' } },
  { id: 'curador', mundos: [7, 8, 9], cor: '#B9654D', icone: 'M4 6h16 M4 12h16 M4 18h10',
    nome: { pt: 'Curador de dados', en: 'Data curator' },
    desc: { pt: 'Coletou, limpou e resumiu dados (mundos 7 a 9).', en: 'Collected, cleaned and summarised data (worlds 7 to 9).' } },
  { id: 'investigador', mundos: [10, 11, 12], cor: '#C8902F', icone: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-5-5',
    nome: { pt: 'Investigador crítico', en: 'Critical investigator' },
    desc: { pt: 'Separou padrão de acaso e testou causas (mundos 10 a 12).', en: 'Told patterns from chance and tested causes (worlds 10 to 12).' } },
  { id: 'avaliador', mundos: [13, 14, 15, 16], cor: '#3E6FA0', icone: 'M4 19V9 M10 19V5 M16 19v-7 M22 19H2',
    nome: { pt: 'Avaliador de modelos', en: 'Model evaluator' },
    desc: { pt: 'Construiu e avaliou modelos com dados separados (mundos 13 a 16).', en: 'Built and evaluated models on held-out data (worlds 13 to 16).' } },
  { id: 'guardiao', mundos: [17, 18], cor: '#6B4E8C', icone: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    nome: { pt: 'Guardião ético', en: 'Ethical guardian' },
    desc: { pt: 'Abriu a Lumen e decidiu a Operação Nereida (mundos 17 e 18).', en: 'Opened up Lumen and decided Operation Nereida (worlds 17 and 18).' } },
];

// mundosFeitos: Set com os números dos mundos cuja missão principal foi concluída
export function progressoConquistas(mundosFeitos) {
  return CONQUISTAS.map(c => {
    const feitos = c.mundos.filter(n => mundosFeitos.has(n)).length;
    return { ...c, feitos, total: c.mundos.length, ganha: feitos === c.mundos.length };
  });
}

export function seloSVG(c, ganha = true) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'selo-svg');
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); s.append(e); return e; };
  el('circle', { cx: 24, cy: 24, r: 22, fill: ganha ? c.cor : 'none', stroke: ganha ? c.cor : 'currentColor', 'stroke-width': 2, 'stroke-dasharray': ganha ? '' : '4 4', opacity: ganha ? 1 : 0.55 });
  el('circle', { cx: 24, cy: 24, r: 17, fill: 'none', stroke: ganha ? '#F6F0DF' : 'currentColor', 'stroke-width': 1, opacity: ganha ? 0.6 : 0.3 });
  const g = el('g', { transform: 'translate(12 12)', fill: 'none', stroke: ganha ? '#F6F0DF' : 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: ganha ? 1 : 0.55 });
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', c.icone); g.append(p);
  return s;
}
