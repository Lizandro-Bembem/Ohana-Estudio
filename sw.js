/*
 * Service worker da Ohana Estúdio.
 * - Guarda só arquivos do próprio site (nunca Analytics, YouTube ou outros terceiros).
 * - Páginas: rede primeiro, cache se estiver offline, e página offline como último recurso.
 * - Arquivos estáticos: responde do cache e atualiza em segundo plano.
 * Ao alterar arquivos do site, aumente VERSION para os visitantes receberem a versão nova.
 */
const VERSION = "ohana-v5";
const CORE = [
  "./",
  "index.html",
  "offline.html",
  "privacidade.html",
  "termos.html",
  "cookies.html",
  "cancelamento-reembolso.html",
  "css/style.css",
  "js/config.js",
  "js/consent.js",
  "js/main.js",
  "js/pwa.js",
  "js/app-mode.js",
  "favicon.svg",
  "manifest.webmanifest",
  "assets/img/weave.svg",
  "assets/img/ohana-identidade.webp",
  "assets/img/ohana-logo.webp",
  "assets/fonts/bowlby-one.woff2",
  "assets/fonts/manrope.woff2",
  "assets/fonts/instrument-serif.woff2",
  "assets/fonts/instrument-serif-italic.woff2",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION)
      // cache: "reload" ignora o cache HTTP, garantindo os arquivos novos a cada versão
      .then((cache) => cache.addAll(CORE.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // terceiros passam direto, sem cache

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true })
            .then((hit) => hit || caches.match("offline.html"))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req)
        .then((res) => {
          if (res.ok && res.type === "basic") {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        // Sem rede e sem cache: devolve um erro de rede válido (respondWith não aceita undefined)
        .catch(() => hit || Response.error());
      return hit || network;
    })
  );
});
