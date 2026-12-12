// Cada tipo de missão exporta etapa(ctx, def). Para criar um tipo novo, acrescente aqui
// e use o campo "tipo" no JSON da missão (veja docs/modelo-de-missao.md).
import * as rota from './rota.js';
import * as alarme from './alarme.js';
import * as distribuicao from './distribuicao.js';
import * as lumen from './lumen.js';
import * as detector from './detector.js';
import * as investigacao from './investigacao.js';

export const TIPOS = { rota, alarme, distribuicao, lumen, detector, investigacao };
