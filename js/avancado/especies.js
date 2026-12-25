// Sepia.lab · nível avançado: os bichos (e a fumarola) de cada estação da Fossa, em pontilhado (ferramentas/arte/fossa.js).
import { h } from '../ui.js';
import { L } from '../i18n.js';

// Cada nome só entra se o bicho já foi registrado perto da profundidade da estação (prof, em conteudo/avancado). Quando o registro
// que chega lá é do gênero, e não da espécie, o rótulo fica no gênero ("sp.").
const ESPECIES = [
  ['peixe-tripé', 'tripodfish', 'Bathypterois grallator'],
  ['peixe-víbora', 'Sloane’s viperfish', 'Chauliodus sloani'],
  ['verme-tubo-gigante', 'giant tube worm', 'Riftia pachyptila'],
  ['mexilhão das profundezas', 'deep-sea mussel', 'Bathymodiolus sp.'],
  ['caranguejo-yeti', 'yeti crab', 'Kiwa hirsuta'],
  ['chaminé negra', 'black smoker', null],
  ['camarão das fontes', 'vent shrimp', 'Rimicaris exoculata'],
  ['caracol-de-pé-escamoso', 'scaly-foot snail', 'Chrysomallon squamiferum'],
  ['lírio-do-mar (crinoide)', 'sea lily (crinoid)', null],
  ['porco-do-mar', 'sea pig', 'Scotoplanes globosa'],
  ['polvo-dumbo', 'dumbo octopus', 'Grimpoteuthis sp.'],
  ['esponja carnívora', 'carnivorous sponge', 'Chondrocladia sp.'],
  ['peixe-pelicano', 'pelican eel', 'Eurypharynx pelecanoides'],
  ['lula-de-braços-longos', 'bigfin squid', 'Magnapinna sp.'],
  ['peixe-caracol das Marianas', 'Mariana snailfish', 'Pseudoliparis swirei'],
];
export const pranchaFossa = (n, classe = '') => h('img', { class: `fossil ${classe}`.trim(), src: `img/pranchas/fossa-${String(n).padStart(2, '0')}.webp`, alt: '', width: 500, height: 500, decoding: 'async', draggable: 'false' });
export function legendaFossa(n) {
  const [pt, en, latim] = ESPECIES[n - 1];
  return h('p', { class: 'mod-especie' }, L(pt, en), latim ? [' · ', h('i', { lang: 'la' }, latim)] : null);
}
