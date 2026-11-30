/* Registra o service worker e ajusta o comportamento do app instalado. */
(function () {
  "use strict";

  /* ---------- App instalado: sem zoom com os dedos ----------
   * Vale só quando o site roda como app (display-mode standalone ou
   * "Adicionar à Tela de Início" no iPhone). No navegador, o zoom continua. */
  var standalone =
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true;

  if (standalone) {
    document.documentElement.classList.add("is-app");

    var vp = document.querySelector('meta[name="viewport"]');
    if (vp) vp.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover");

    // Safari (iPhone/iPad) ignora user-scalable=no; bloqueia o gesto de pinça diretamente.
    ["gesturestart", "gesturechange", "gestureend"].forEach(function (t) {
      document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
    });
    document.addEventListener("touchmove", function (e) {
      if (e.touches && e.touches.length > 1) e.preventDefault();
    }, { passive: false });
  }

  /* ---------- Service worker ---------- */
  if (!("serviceWorker" in navigator)) return;
  if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") return;
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function () { /* sem SW: o site segue normal */ });
  });
})();
