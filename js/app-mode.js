/*
 * Carregado de forma síncrona no <head>, logo após a meta viewport,
 * para valer antes da primeira renderização (o iPhone ignora mudanças
 * de viewport feitas depois que a página já apareceu).
 * App instalado: sem zoom por pinça ou toque duplo. No navegador, o zoom continua.
 */
(function () {
  "use strict";
  var standalone =
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true;
  if (!standalone) return;

  document.documentElement.classList.add("is-app");

  var vp = document.querySelector('meta[name="viewport"]');
  if (vp) vp.setAttribute("content", "width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover");

  // Safari (iPhone/iPad) não respeita user-scalable=no por completo: bloqueia o gesto de pinça.
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (t) {
    document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener("touchmove", function (e) {
    if ((e.touches && e.touches.length > 1) || (typeof e.scale === "number" && e.scale !== 1)) e.preventDefault();
  }, { passive: false });
})();
