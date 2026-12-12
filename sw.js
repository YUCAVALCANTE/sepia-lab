// Deixa o Sepia.lab jogável sem internet depois da primeira visita.
// Arquivos do jogo: rede primeiro (para as atualizações chegarem), cópia guardada se estiver offline.
// Fontes do Google: cópia guardada primeiro, atualizada por trás.
const VERSAO = 'sepia-lab-0a6fb7f6f0';
const BASICO = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/lab.css",
  "js/app.js",
  "js/audio.js",
  "js/estado.js",
  "js/grafico.js",
  "js/i18n.js",
  "js/logica.js",
  "js/motor.js",
  "js/ui.js",
  "js/missoes/alarme.js",
  "js/missoes/detector.js",
  "js/missoes/distribuicao.js",
  "js/missoes/index.js",
  "js/missoes/investigacao.js",
  "js/missoes/lumen.js",
  "js/missoes/rota.js",
  "conteudo/biblioteca.json",
  "conteudo/mundos.json",
  "conteudo/personagens.json",
  "conteudo/missoes/alarme.json",
  "conteudo/missoes/coleta.json",
  "conteudo/missoes/dentro-da-lumen.json",
  "conteudo/missoes/detector.json",
  "conteudo/missoes/escaneamento.json",
  "conteudo/missoes/filtro.json",
  "conteudo/missoes/grupos-de-sons.json",
  "conteudo/missoes/inventario.json",
  "conteudo/missoes/lumen-causa.json",
  "conteudo/missoes/media-mediana.json",
  "conteudo/missoes/operacao-nereida.json",
  "conteudo/missoes/prologo-echo.json",
  "conteudo/missoes/protocolo.json",
  "conteudo/missoes/registros.json",
  "conteudo/missoes/regra-ou-modelo.json",
  "conteudo/missoes/sensor-variaveis.json",
  "conteudo/missoes/sonar-acaso.json",
  "conteudo/missoes/turbidez.json",
  "img/icone.svg",
  "img/nereida-parada.svg",
  "img/nereida.svg",
  "img/sepia-parada.svg",
  "img/sepia-rosto-parada.svg",
  "img/sepia-rosto.svg",
  "img/sepia.svg",
  "img/icone-192.png"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASICO)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.open(VERSAO).then(async c => {
      const guardado = await c.match(e.request);
      const rede = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => guardado);
      return guardado || rede;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
