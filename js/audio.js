// Sepia.lab: paisagem sonora do fundo do mar, toda sintetizada no navegador (sem arquivos de áudio).
// Ambiente: água em ondas irregulares, acordes graves que vêm e vão, bolhas, sonar distante e baleias.
// Efeitos: bolha (clique), sonar (acerto), batida abafada (erro), cardume de notas (conclusão), bipes da Lumen.
// O áudio só começa depois de um gesto da pessoa (regra dos navegadores) e respeita os ajustes.

let ctx, mestre, efeitos, ambiente, eco, ambienteLigado = false, timers = [];
let volAmb = 0.5, volEf = 0.7;

function iniciar() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  mestre = ctx.createGain(); mestre.gain.value = 0.9; mestre.connect(ctx.destination);
  // "água": reverberação longa e abafada, gerada a partir de ruído com decaimento
  eco = ctx.createConvolver(); eco.buffer = impulso(3.2, 2.6);
  const ecoFiltro = ctx.createBiquadFilter(); ecoFiltro.type = 'lowpass'; ecoFiltro.frequency.value = 1800;
  const ecoVol = ctx.createGain(); ecoVol.gain.value = 0.55;
  eco.connect(ecoFiltro).connect(ecoVol).connect(mestre);
  efeitos = ctx.createGain(); efeitos.gain.value = volEf; efeitos.connect(mestre); efeitos.connect(eco);
  ambiente = ctx.createGain(); ambiente.gain.value = 0; ambiente.connect(mestre);
  return ctx;
}

function impulso(seg, decai) {
  const n = Math.floor(ctx.sampleRate * seg);
  const b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decai);
  }
  return b;
}

// Uma nota com envelope; destino padrão: efeitos
function nota({ f, f2, tipo = 'sine', ini = 0, dur = 0.3, vol = 0.12, ataque = 0.01, destino, filtro }) {
  const t0 = ctx.currentTime + ini;
  const o = ctx.createOscillator(); o.type = tipo;
  o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  let saida = o;
  if (filtro) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = filtro; o.connect(fl); saida = fl; }
  saida.connect(g).connect(destino || efeitos);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

// ---------- efeitos ----------
const EFEITOS = {
  // bolhinha: subida rápida de altura
  clique: () => nota({ f: 380 + Math.random() * 120, f2: 900 + Math.random() * 200, dur: 0.09, vol: 0.07 }),
  bolhas: () => { for (let i = 0; i < 5; i++) nota({ f: 300 + Math.random() * 300, f2: 800 + Math.random() * 700, ini: i * 0.06 + Math.random() * 0.03, dur: 0.08, vol: 0.05 }); },
  // acerto: ping de sonar com eco, seguido de uma quinta
  ok: () => { nota({ f: 1046, dur: 0.9, vol: 0.09, ataque: 0.005 }); nota({ f: 1568, ini: 0.12, dur: 0.8, vol: 0.05, ataque: 0.005 }); EFEITOS.bolhas(); },
  // erro: batida grave e abafada, como bater no casco
  erro: () => { nota({ f: 160, f2: 70, dur: 0.35, vol: 0.18, tipo: 'triangle', filtro: 500 }); nota({ f: 110, f2: 60, ini: 0.12, dur: 0.3, vol: 0.1, tipo: 'triangle', filtro: 400 }); },
  // conclusão: cardume de notas subindo (pentatônica) + ping longo
  fim: () => { [523, 587, 659, 784, 880, 1046, 1175].forEach((f, i) => nota({ f, ini: i * 0.07, dur: 0.6, vol: 0.06 })); nota({ f: 1568, ini: 0.55, dur: 1.6, vol: 0.06, ataque: 0.004 }); EFEITOS.bolhas(); },
  // sonar da Echo: ping curto
  sonar: () => nota({ f: 1320, f2: 1250, dur: 0.5, vol: 0.06, ataque: 0.003 }),
  // passo da Echo: motorzinho
  motor: () => nota({ f: 90, f2: 140, dur: 0.18, vol: 0.06, tipo: 'sawtooth', filtro: 380 }),
  // Lumen: bipes de robô
  lumen: () => { [880, 1320, 990].forEach((f, i) => nota({ f, ini: i * 0.07, dur: 0.06, vol: 0.04, tipo: 'square', filtro: 2600 })); },
  lumenErro: () => { nota({ f: 660, f2: 220, dur: 0.35, vol: 0.05, tipo: 'square', filtro: 1800 }); },
  pagina: () => nota({ f: 2400, f2: 1200, dur: 0.06, vol: 0.02, tipo: 'triangle' }),
};

export function tocar(tipo, ajustes) {
  if (!ajustes?.efeitos) return;
  try {
    if (!iniciar()) return;
    if (ctx.state === 'suspended') ctx.resume();
    (EFEITOS[tipo] || EFEITOS.clique)();
  } catch { /* sem áudio, sem problema */ }
}

// ---------- ambiente ----------
// A ideia: nada fica "ligado o tempo todo" do mesmo jeito. A água vem em ondas lentas e irregulares,
// cada lado do fone com o seu ritmo; de vez em quando surge um acorde grave e some; baleia, sonar e
// bolhas aparecem em intervalos aleatórios. Não há zumbido contínuo nem trecho curto repetido.
function agendar(fn, minS, maxS, primeiro = 0.5) {
  const loop = () => {
    if (!ambienteLigado) return;
    try { fn(); } catch { /* ignora */ }
    timers.push(setTimeout(loop, (minS + Math.random() * (maxS - minS)) * 1000));
  };
  timers.push(setTimeout(loop, (minS + Math.random() * (maxS - minS)) * primeiro * 1000));
}

// Ruído marrom longo, com o fim misturado ao começo para o laço não ter emenda audível.
function agua(seg = 23) {
  const sr = ctx.sampleRate, n = Math.floor(sr * seg), x = Math.floor(sr * 2);
  const b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  const bruto = new Float32Array(n + x);
  let ult = 0;
  for (let i = 0; i < n + x; i++) { ult = (ult + 0.02 * (Math.random() * 2 - 1)) / 1.02; bruto[i] = ult * 3.5; }
  for (let i = 0; i < n; i++) d[i] = bruto[i];
  for (let i = 0; i < x; i++) { const k = i / x; d[i] = bruto[i] * k + bruto[n + i] * (1 - k); }
  return b;
}

let camadas = [];
function camadaAgua(seg, pan, corte) {
  const src = ctx.createBufferSource(); src.buffer = agua(seg); src.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = corte; lp.Q.value = 0.4;
  const onda = ctx.createGain(); onda.gain.value = 0.15;
  const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  src.connect(lp).connect(onda);
  if (p) { p.pan.value = pan; onda.connect(p).connect(ambiente); } else onda.connect(ambiente);
  src.start(ctx.currentTime, Math.random() * seg);
  camadas.push(src);
  // ondas: a cada 5 a 13 s, sobe ou desce devagar até um novo nível, e o filtro abre junto
  agendar(() => {
    const t = ctx.currentTime, nivel = 0.03 + Math.random() * Math.random() * 0.5, tau = 1.6 + Math.random() * 2.5;
    onda.gain.setTargetAtTime(nivel, t, tau);
    lp.frequency.setTargetAtTime(corte * (0.7 + nivel * 1.6), t, tau);
  }, 5, 13, 0.1);
}

// Acorde grave que nasce, fica um pouco e some (modo dórico em ré, sem resolver: suspenso como o fundo do mar)
const ACORDES = [[73.4, 110, 164.8], [65.4, 98, 146.8], [58.3, 87.3, 130.8], [87.3, 130.8, 196], [73.4, 110, 146.8, 220]];
let ultimoAcorde = -1;
function acorde() {
  let k; do { k = Math.floor(Math.random() * ACORDES.length); } while (k === ultimoAcorde);
  ultimoAcorde = k;
  const t0 = ctx.currentTime, sobe = 5 + Math.random() * 3, fica = 4 + Math.random() * 5, desce = 7 + Math.random() * 4;
  const fim = t0 + sobe + fica + desce;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(1, t0 + sobe);
  g.gain.setValueAtTime(1, t0 + sobe + fica);
  g.gain.exponentialRampToValueAtTime(0.0001, fim);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
  g.connect(lp); lp.connect(ambiente); lp.connect(eco);
  ACORDES[k].forEach((f, i) => [-4, 4].forEach(cents => {
    const o = ctx.createOscillator(); o.type = i === 0 ? 'sine' : 'triangle';
    o.frequency.value = f; o.detune.value = cents + (Math.random() - 0.5) * 3;
    const v = ctx.createGain(); v.gain.value = i === 0 ? 0.03 : 0.012;
    o.connect(v).connect(g); o.start(t0); o.stop(fim + 0.1);
  }));
}

function baleia() {
  const t0 = ctx.currentTime, dur = 3 + Math.random() * 2.5;
  const o = ctx.createOscillator(); o.type = 'sine';
  const base = 120 + Math.random() * 90;
  o.frequency.setValueAtTime(base, t0);
  o.frequency.linearRampToValueAtTime(base * (1.4 + Math.random() * 0.4), t0 + dur * 0.4);
  o.frequency.linearRampToValueAtTime(base * 0.8, t0 + dur);
  const vib = ctx.createOscillator(); vib.frequency.value = 4 + Math.random() * 2; const vibG = ctx.createGain(); vibG.gain.value = 3; vib.connect(vibG).connect(o.frequency);
  const lp2 = ctx.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 650;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.028, t0 + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  o.connect(lp2).connect(g);
  if (p) { p.pan.value = Math.random() * 1.4 - 0.7; g.connect(p); p.connect(ambiente); p.connect(eco); } else { g.connect(ambiente); g.connect(eco); }
  o.start(t0); vib.start(t0); o.stop(t0 + dur + 0.1); vib.stop(t0 + dur + 0.1);
}

// Onda: um "vuuu" de água passando, que cresce e se desfaz (ruído em faixa média com envelope lento)
let bufOnda;
function onda() {
  bufOnda = bufOnda || agua(9);
  const t0 = ctx.currentTime, sobe = 2.5 + Math.random() * 2.5, desce = 4 + Math.random() * 4;
  const src = ctx.createBufferSource(); src.buffer = bufOnda;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8;
  bp.frequency.setValueAtTime(260, t0); bp.frequency.linearRampToValueAtTime(520 + Math.random() * 300, t0 + sobe); bp.frequency.linearRampToValueAtTime(220, t0 + sobe + desce);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.25 + Math.random() * 0.25, t0 + sobe); g.gain.exponentialRampToValueAtTime(0.0001, t0 + sobe + desce);
  const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  src.connect(bp).connect(g);
  if (p) { p.pan.setValueAtTime(Math.random() * 1.6 - 0.8, t0); p.pan.linearRampToValueAtTime(Math.random() * 1.6 - 0.8, t0 + sobe + desce); g.connect(p).connect(ambiente); } else g.connect(ambiente);
  src.start(t0, Math.random() * 4); src.stop(t0 + sobe + desce + 0.1);
}

function ligarAmbiente() {
  if (ambienteLigado) return;
  ambienteLigado = true;
  camadaAgua(23, -0.6, 300);
  camadaAgua(29, 0.6, 340);
  ambiente.gain.cancelScheduledValues(ctx.currentTime);
  ambiente.gain.setValueAtTime(0.0001, ctx.currentTime);
  ambiente.gain.setTargetAtTime(volAmb, ctx.currentTime, 2.5);
  // bolhas soltas, às vezes
  agendar(() => { const k = 1 + Math.floor(Math.random() * 4); for (let i = 0; i < k; i++) nota({ f: 250 + Math.random() * 350, f2: 700 + Math.random() * 900, ini: i * 0.08, dur: 0.07, vol: 0.02, destino: ambiente }); }, 6, 18);
  // ping de sonar distante (passa pela reverberação)
  agendar(() => { const t0 = ctx.currentTime; const o = ctx.createOscillator(); o.frequency.value = 1180; const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.022, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2); o.connect(g); g.connect(ambiente); g.connect(eco); o.start(t0); o.stop(t0 + 1.3); }, 20, 45);
  agendar(onda, 7, 16, 0.3);
  agendar(acorde, 28, 55, 0.25);
  agendar(baleia, 35, 75);
}

function desligarAmbiente() {
  if (!ambienteLigado) return;
  ambienteLigado = false;
  timers.forEach(clearTimeout); timers = [];
  if (!ctx) return;
  ambiente.gain.cancelScheduledValues(ctx.currentTime);
  ambiente.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
  const fontes = camadas; camadas = [];
  setTimeout(() => fontes.forEach(f => { try { f.stop(); } catch { /* já parou */ } }), 1500);
}

// Chamado ao mudar ajustes e a cada gesto (o navegador só libera o áudio depois de um gesto).
export function aplicarAudio(ajustes, gesto = false) {
  volAmb = (ajustes.volAmbiente ?? 50) / 100;
  volEf = (ajustes.volEfeitos ?? 70) / 100;
  if (!ctx && !gesto) return;
  if (!iniciar()) return;
  if (ctx.state === 'suspended') ctx.resume();
  efeitos.gain.value = volEf;
  if (ajustes.ambiente && !document.hidden) { ligarAmbiente(); ambiente.gain.setTargetAtTime(volAmb, ctx.currentTime, 0.3); }
  else desligarAmbiente();
}

// Pausa o ambiente quando a aba fica escondida
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend(); else ctx.resume();
});
