// Deixa o Sepia.lab jogável sem internet depois da primeira visita.
// Arquivos do jogo: rede primeiro (para as atualizações chegarem), cópia guardada se estiver offline.
// Tudo vem do próprio site (fontes incluídas): nenhuma requisição a terceiros.
const VERSAO = 'sepia-lab-807f92c34e';
const BASICO = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/fontes.css",
  "css/lab.css",
  "js/app.js",
  "js/audio.js",
  "js/certificado.js",
  "js/conquistas.js",
  "js/conta.js",
  "js/diagnostico.js",
  "js/estado.js",
  "js/grafico.js",
  "js/i18n.js",
  "js/logica.js",
  "js/metricas.js",
  "js/motor.js",
  "js/numeros.js",
  "js/observatorio.js",
  "js/oficina-graficos.js",
  "js/oficina.js",
  "js/oficinas.js",
  "js/ordem.js",
  "js/revisao.js",
  "js/ui.js",
  "js/missoes/alarme.js",
  "js/missoes/detector.js",
  "js/missoes/distribuicao.js",
  "js/missoes/index.js",
  "js/missoes/investigacao.js",
  "js/missoes/lumen.js",
  "js/missoes/rota.js",
  "conteudo/biblioteca.json",
  "conteudo/licoes.json",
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
  "conteudo/missoes/mare-evidencias.json",
  "conteudo/missoes/media-mediana.json",
  "conteudo/missoes/operacao-nereida.json",
  "conteudo/missoes/prologo-echo.json",
  "conteudo/missoes/protocolo-mergulho.json",
  "conteudo/missoes/protocolo.json",
  "conteudo/missoes/registros.json",
  "conteudo/missoes/regra-ou-modelo.json",
  "conteudo/missoes/sensor-variaveis.json",
  "conteudo/missoes/sonar-acaso.json",
  "conteudo/missoes/turbidez.json",
  "img/icone.svg",
  "img/pranchas/ada.webp",
  "img/pranchas/cupula.webp",
  "img/pranchas/echo.webp",
  "img/pranchas/fundo-1.webp",
  "img/pranchas/fundo-2.webp",
  "img/pranchas/fundo-3.webp",
  "img/pranchas/marea.webp",
  "img/pranchas/mundo-01.webp",
  "img/pranchas/mundo-02.webp",
  "img/pranchas/mundo-03.webp",
  "img/pranchas/mundo-04.webp",
  "img/pranchas/mundo-05.webp",
  "img/pranchas/mundo-06.webp",
  "img/pranchas/mundo-07.webp",
  "img/pranchas/mundo-08.webp",
  "img/pranchas/mundo-09.webp",
  "img/pranchas/mundo-10.webp",
  "img/pranchas/mundo-11.webp",
  "img/pranchas/mundo-12.webp",
  "img/pranchas/mundo-13.webp",
  "img/pranchas/mundo-14.webp",
  "img/pranchas/mundo-15.webp",
  "img/pranchas/mundo-16.webp",
  "img/pranchas/mundo-17.webp",
  "img/pranchas/mundo-18.webp",
  "img/pranchas/sepia.webp",
  "img/icone-192.png",
  "fontes/atkinson-hyperlegible-latin-400-italic.woff2",
  "fontes/atkinson-hyperlegible-latin-400-normal.woff2",
  "fontes/atkinson-hyperlegible-latin-700-normal.woff2",
  "fontes/fraunces-latin-600-normal.woff2",
  "fontes/fraunces-latin-700-normal.woff2",
  "fontes/ibm-plex-mono-latin-500-normal.woff2"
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
  if (url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
