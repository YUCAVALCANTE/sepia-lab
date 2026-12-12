// Sepia.lab: paisagem sonora do fundo do mar, toda sintetizada no navegador (sem arquivos de áudio).
// Ambiente: correnteza grave, bolhas, pings de sonar distantes e cantos graves de baleia.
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

function ruidoMarrom(seg = 6) {
  const n = Math.floor(ctx.sampleRate * seg);
  const b = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = b.getChannelData(0);
  let ult = 0;
  for (let i = 0; i < n; i++) { ult = (ult + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = ult * 3.5; }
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
function agendar(fn, minS, maxS) {
  const loop = () => {
    if (!ambienteLigado) return;
    try { fn(); } catch { /* ignora */ }
    timers.push(setTimeout(loop, (minS + Math.random() * (maxS - minS)) * 1000));
  };
  timers.push(setTimeout(loop, (minS + Math.random() * (maxS - minS)) * 500));
}

let fonteCorrente;
function ligarAmbiente() {
  if (ambienteLigado) return;
  ambienteLigado = true;
  // correnteza: ruído marrom passando por um passa-baixa que respira devagar
  fonteCorrente = ctx.createBufferSource(); fonteCorrente.buffer = ruidoMarrom(); fonteCorrente.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 0.6;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoG = ctx.createGain(); lfoG.gain.value = 140;
  lfo.connect(lfoG).connect(lp.frequency);
  const vol = ctx.createGain(); vol.gain.value = 0.55;
  fonteCorrente.connect(lp).connect(vol).connect(ambiente);
  fonteCorrente.start(); lfo.start();
  fonteCorrente._lfo = lfo;
  // zumbido grave do observatório
  const hum = ctx.createOscillator(); hum.frequency.value = 55; hum.type = 'sine';
  const humG = ctx.createGain(); humG.gain.value = 0.025; hum.connect(humG).connect(ambiente); hum.start();
  fonteCorrente._hum = hum;
  ambiente.gain.cancelScheduledValues(ctx.currentTime);
  ambiente.gain.setTargetAtTime(volAmb, ctx.currentTime, 1.5);
  // bolhas soltas
  agendar(() => { const k = 1 + Math.floor(Math.random() * 4); for (let i = 0; i < k; i++) nota({ f: 250 + Math.random() * 350, f2: 700 + Math.random() * 900, ini: i * 0.08, dur: 0.07, vol: 0.025, destino: ambiente }); }, 2.5, 7);
  // ping de sonar distante (passa pela reverberação)
  agendar(() => { const t0 = ctx.currentTime; const o = ctx.createOscillator(); o.frequency.value = 1180; const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.03, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2); o.connect(g); g.connect(ambiente); g.connect(eco); o.start(t0); o.stop(t0 + 1.3); }, 9, 16);
  // canto de baleia: glissando grave e lento
  agendar(() => {
    const t0 = ctx.currentTime, dur = 3 + Math.random() * 2;
    const o = ctx.createOscillator(); o.type = 'sine';
    const base = 140 + Math.random() * 90;
    o.frequency.setValueAtTime(base, t0);
    o.frequency.linearRampToValueAtTime(base * 1.6, t0 + dur * 0.4);
    o.frequency.linearRampToValueAtTime(base * 0.8, t0 + dur);
    const vib = ctx.createOscillator(); vib.frequency.value = 5; const vibG = ctx.createGain(); vibG.gain.value = 4; vib.connect(vibG).connect(o.frequency);
    const lp2 = ctx.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 700;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.035, t0 + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(lp2).connect(g); g.connect(ambiente); g.connect(eco);
    o.start(t0); vib.start(t0); o.stop(t0 + dur + 0.1); vib.stop(t0 + dur + 0.1);
  }, 22, 45);
}

function desligarAmbiente() {
  if (!ambienteLigado) return;
  ambienteLigado = false;
  timers.forEach(clearTimeout); timers = [];
  if (!ctx) return;
  ambiente.gain.cancelScheduledValues(ctx.currentTime);
  ambiente.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
  const f = fonteCorrente;
  setTimeout(() => { try { f.stop(); f._lfo.stop(); f._hum.stop(); } catch { /* já parou */ } }, 1500);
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
