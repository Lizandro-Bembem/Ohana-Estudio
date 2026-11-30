/* Registra o service worker (instalação como app e funcionamento offline).
 * O comportamento do app instalado (sem zoom) fica em js/app-mode.js. */
(function () {
  "use strict";
  if (!("serviceWorker" in navigator)) return;
  if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") return;
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function () { /* sem SW: o site segue normal */ });
  });
})();
