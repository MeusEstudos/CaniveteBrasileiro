/* Service Worker do Canivete Brasileiro.
 * Guarda em cache os arquivos do app (HTML, CSS, JS, fontes e ícones) para que ele
 * abra e funcione 100% offline. Os dados cadastrados NÃO ficam aqui: ficam no
 * IndexedDB (veja js/db.js).
 *
 * Manutenção: ao alterar qualquer arquivo do app, aumente VERSION abaixo. Assim o
 * navegador baixa a versão nova e o app mostra o aviso "Nova versão disponível".
 * Ao criar um arquivo novo que precise funcionar offline, inclua-o em SHELL.
 */
const VERSION = 'v1.0.3';
const CACHE = 'canivete-' + VERSION;

// Arquivos baixados e guardados na instalação do Service Worker.
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/app.js',
  './js/db.js',
  './js/seed.js',
  './fonts/fraunces.woff2',
  './fonts/fraunces-italic.woff2',
  './fonts/nunito.woff2',
  './favicon.svg',
  './favicon.ico',
  './apple-touch-icon.png',
  './icons/logo.svg',
  './icons/badge-cc-by-nc-sa.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png'
];

// Instalação: baixa e guarda todos os arquivos do app.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
});

// Ativação: apaga caches de versões antigas e assume o controle das abas abertas.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('canivete-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Mensagem enviada pelo app quando a pessoa toca em "Atualizar".
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return; // só requisições de leitura passam pelo cache
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // links externos seguem direto para a rede

  // Navegação: rede primeiro (para pegar atualizações), cache como reserva offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }

  // Demais arquivos: responde pelo cache e atualiza a cópia em segundo plano
  // (estratégia conhecida como "stale-while-revalidate").
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
