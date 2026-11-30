/*
 * Gestão de consentimento (LGPD).
 * - Nada opcional é carregado antes de uma escolha.
 * - "Recusar" tem o mesmo destaque que "Aceitar".
 * - A escolha fica no armazenamento local do navegador por até 12 meses
 *   e pode ser alterada a qualquer momento pelo link no rodapé.
 */
(function () {
  "use strict";

  var KEY = "ohana_consent";
  var VERSION = 1;
  var MAX_AGE_MS = 1000 * 60 * 60 * 24 * 365; // 12 meses
  var cfg = window.OHANA_CONFIG || {};
  var listeners = [];
  var lastFocus = null;

  function read() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || data.v !== VERSION) return null;
      if (Date.now() - new Date(data.date).getTime() > MAX_AGE_MS) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  function save(choice) {
    var prev = read();
    var data = {
      v: VERSION,
      date: new Date().toISOString(),
      analytics: !!choice.analytics,
      media: !!choice.media
    };
    try {
      window.localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) { /* armazenamento bloqueado: vale só para esta visita */ }
    current = data;
    // Revogação de analytics: apaga cookies do GA e recarrega para descarregar o script.
    if (prev && prev.analytics && !data.analytics) {
      clearAnalyticsCookies();
      window.location.reload();
      return;
    }
    apply(data);
    listeners.forEach(function (fn) { fn(data); });
  }

  var current = read();

  /* ---------- Analytics (só com consentimento e ID configurado) ---------- */
  var gaLoaded = false;
  function loadAnalytics() {
    if (gaLoaded || !cfg.gaId || !/^G-[A-Z0-9]+$/.test(cfg.gaId)) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    window.gtag("config", cfg.gaId, {
      cookie_expires: 60 * 60 * 24 * 395, // ~13 meses
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.gaId);
    document.head.appendChild(s);
  }

  function clearAnalyticsCookies() {
    var host = window.location.hostname;
    var domains = ["", host, "." + host, "." + host.split(".").slice(-2).join(".")];
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^_ga/.test(name) || name === "_gid") {
        domains.forEach(function (d) {
          document.cookie = name + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
        });
      }
    });
  }

  function apply(data) {
    if (data && data.analytics) loadAnalytics();
  }

  /* ---------- Interface ---------- */
  var banner, dialog;

  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function buildBanner() {
    banner = el(
      '<section class="cc-banner" role="region" aria-label="Aviso de cookies" hidden>' +
        '<div class="cc-banner__text">' +
          '<p class="cc-banner__title">Sua privacidade, sua escolha.</p>' +
          '<p>Usamos apenas o armazenamento essencial para o site funcionar. Com sua permissão, também podemos medir visitas de forma agregada e exibir vídeos do YouTube, que definem cookies próprios. ' +
          '<a href="cookies.html">Política de Cookies</a>.</p>' +
        '</div>' +
        '<div class="cc-banner__actions">' +
          '<button type="button" class="btn btn--ghost" data-cc="reject">Recusar</button>' +
          '<button type="button" class="btn btn--ghost" data-cc="custom">Personalizar</button>' +
          '<button type="button" class="btn btn--solid" data-cc="accept">Aceitar</button>' +
        '</div>' +
      '</section>'
    );
    document.body.appendChild(banner);
    banner.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cc]");
      if (!b) return;
      var a = b.getAttribute("data-cc");
      if (a === "accept") { save({ analytics: true, media: true }); hideBanner(); }
      if (a === "reject") { save({ analytics: false, media: false }); hideBanner(); }
      if (a === "custom") openDialog();
    });
  }

  function buildDialog() {
    var gaNote = cfg.gaId ? "" : " <em>(desativado no momento: nenhuma ferramenta de medição está configurada)</em>";
    dialog = el(
      '<div class="cc-modal" hidden>' +
        '<div class="cc-modal__backdrop" data-cc-close></div>' +
        '<div class="cc-modal__panel" role="dialog" aria-modal="true" aria-labelledby="cc-title" aria-describedby="cc-desc" tabindex="-1">' +
          '<h2 id="cc-title" class="cc-modal__title">Preferências de cookies</h2>' +
          '<p id="cc-desc">Escolha o que podemos usar. Você pode mudar de ideia quando quiser, pelo link “Preferências de cookies” no rodapé.</p>' +
          '<div class="cc-opt">' +
            '<div><p class="cc-opt__name">Essenciais</p><p class="cc-opt__desc">Guardam a sua escolha sobre cookies. Não identificam você e não podem ser desligados.</p></div>' +
            '<span class="cc-opt__fixed">Sempre ativos</span>' +
          '</div>' +
          '<div class="cc-opt">' +
            '<div><p class="cc-opt__name" id="cc-a-l">Medição de audiência</p><p class="cc-opt__desc" id="cc-a-d">Google Analytics 4, com sinais de publicidade desligados, para saber quais páginas são mais visitadas.' + gaNote + '</p></div>' +
            '<label class="switch"><input type="checkbox" id="cc-analytics" aria-labelledby="cc-a-l" aria-describedby="cc-a-d"><span aria-hidden="true"></span></label>' +
          '</div>' +
          '<div class="cc-opt">' +
            '<div><p class="cc-opt__name" id="cc-m-l">Mídia externa</p><p class="cc-opt__desc" id="cc-m-d">Permite exibir vídeos do YouTube dentro do site. O YouTube (Google) pode definir cookies e receber seu endereço IP.</p></div>' +
            '<label class="switch"><input type="checkbox" id="cc-media" aria-labelledby="cc-m-l" aria-describedby="cc-m-d"><span aria-hidden="true"></span></label>' +
          '</div>' +
          '<div class="cc-modal__actions">' +
            '<button type="button" class="btn btn--ghost" data-cc-act="reject">Recusar opcionais</button>' +
            '<button type="button" class="btn btn--solid" data-cc-act="save">Salvar escolhas</button>' +
          '</div>' +
          '<button type="button" class="cc-modal__close" data-cc-close aria-label="Fechar">×</button>' +
        '</div>' +
      '</div>'
    );
    document.body.appendChild(dialog);
    dialog.addEventListener("click", function (e) {
      if (e.target.closest("[data-cc-close]")) return closeDialog();
      var b = e.target.closest("[data-cc-act]");
      if (!b) return;
      if (b.getAttribute("data-cc-act") === "reject") {
        save({ analytics: false, media: false });
      } else {
        save({
          analytics: dialog.querySelector("#cc-analytics").checked,
          media: dialog.querySelector("#cc-media").checked
        });
      }
      hideBanner();
      closeDialog();
    });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "Escape") return closeDialog();
      if (e.key !== "Tab") return;
      var f = dialog.querySelectorAll("button, input, a[href]");
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function hideBanner() { if (banner) banner.hidden = true; }

  function openDialog() {
    if (!dialog) buildDialog();
    var c = current || { analytics: false, media: false };
    var a = dialog.querySelector("#cc-analytics");
    a.checked = !!c.analytics && !!cfg.gaId;
    a.disabled = !cfg.gaId;
    dialog.querySelector("#cc-media").checked = !!c.media;
    lastFocus = document.activeElement;
    dialog.hidden = false;
    document.documentElement.classList.add("no-scroll");
    dialog.querySelector(".cc-modal__panel").focus();
  }

  function closeDialog() {
    if (!dialog) return;
    dialog.hidden = true;
    document.documentElement.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function init() {
    buildBanner();
    if (!current) banner.hidden = false;
    else apply(current);
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-open-consent]")) { e.preventDefault(); openDialog(); }
    });
  }

  window.OhanaConsent = {
    get: function () { return current; },
    has: function (k) { return !!(current && current[k]); },
    grant: function (k) {
      var c = current || { analytics: false, media: false };
      var n = { analytics: c.analytics, media: c.media };
      n[k] = true;
      save(n);
      hideBanner();
    },
    open: openDialog,
    onChange: function (fn) { listeners.push(fn); }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
