(function () {
  "use strict";

  var cfg = window.OHANA_CONFIG || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Links das redes vindos da configuração ---------- */
  $$("[data-link]").forEach(function (a) {
    var url = cfg[a.getAttribute("data-link")];
    if (url) a.href = url;
  });
  $$("[data-contact]").forEach(function (node) {
    var kind = node.getAttribute("data-contact");
    if (kind === "email" && cfg.email) {
      node.hidden = false;
      var a = node.querySelector("a");
      a.href = "mailto:" + cfg.email;
      var small = a.querySelector("small");
      if (small) small.textContent = cfg.email;
    }
    if (kind === "whatsapp" && cfg.whatsapp) {
      node.hidden = false;
      node.querySelector("a").href = "https://wa.me/" + cfg.whatsapp.replace(/\D/g, "");
    }
  });

  /* ---------- Situação real do Analytics na Política de Cookies ---------- */
  $$("[data-ga-status]").forEach(function (n) {
    n.textContent = cfg.gaId
      ? "Situação atual: ativada (somente para quem consentir)."
      : "Situação atual: desativada. Nenhum cookie de medição é gravado, mesmo que você aceite.";
  });

  /* ---------- Ano no rodapé ---------- */
  $$("[data-year]").forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* ---------- Cabeçalho e menu ---------- */
  var header = $(".site-header");
  var toggle = $(".nav-toggle");
  var nav = $("#site-nav");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.documentElement.classList.toggle("menu-open", open);
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
    });
    // Safari < 14 só tem addListener; sem essa checagem o erro interromperia o resto do script (filtros, formulário).
    var mqDesktop = window.matchMedia("(min-width: 900px)");
    var closeMenu = function () { setMenu(false); };
    if (mqDesktop.addEventListener) mqDesktop.addEventListener("change", closeMenu);
    else if (mqDesktop.addListener) mqDesktop.addListener(closeMenu);
  }

  /* ---------- Revelação ao rolar ---------- */
  var reveals = $$("[data-reveal]");
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (n) { io.observe(n); });
  }

  /* ---------- Parallax suave no padrão do hero ---------- */
  var weave = $(".hero__weave");
  if (weave && !reduce) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 900);
        weave.style.transform = "translate3d(0," + (y * 0.12) + "px,0)";
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Filtro do portfólio ---------- */
  var filters = $$(".filter");
  var works = $$(".work");
  var live = $("#work-status");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filters.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      var n = 0;
      works.forEach(function (w) {
        var show = f === "all" || (w.getAttribute("data-cat") || "").split(" ").indexOf(f) > -1;
        w.hidden = !show;
        if (show) n++;
      });
      if (live) live.textContent = n + (n === 1 ? " projeto exibido" : " projetos exibidos");
    });
  });

  /* ---------- Vídeo do YouTube (só com consentimento de mídia) ---------- */
  var player = $(".player");
  function mountVideo() {
    if (!player || !cfg.youtubeVideoId) return;
    var id = encodeURIComponent(cfg.youtubeVideoId);
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0&autoplay=1";
    f.title = "Vídeo da Ohana Estúdio no YouTube";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.loading = "lazy";
    player.innerHTML = "";
    player.appendChild(f);
    player.classList.add("is-playing");
  }
  if (player) {
    if (!cfg.youtubeVideoId) {
      player.classList.add("is-channel");
    } else {
      var playBtn = $(".player__play", player);
      if (playBtn) playBtn.addEventListener("click", function () {
        if (!window.OhanaConsent.has("media")) window.OhanaConsent.grant("media");
        mountVideo();
      });
    }
  }

  /* ---------- Formulário de contato ----------
   * O site não armazena nem envia os dados a servidor próprio:
   * a mensagem é montada no navegador e aberta no WhatsApp ou no
   * aplicativo de e-mail do visitante, que decide se envia. */
  var form = $("#contact-form");
  if (form) {
    var status = $("#form-status");
    var channel = cfg.whatsapp ? "whatsapp" : (cfg.email ? "email" : "instagram");
    var label = { whatsapp: "Continuar no WhatsApp", email: "Abrir no meu e-mail", instagram: "Copiar e abrir o Instagram" }[channel];
    var submit = $("button[type=submit]", form);
    if (submit) submit.querySelector("span").textContent = label;
    var hint = $("#form-channel");
    if (hint) hint.textContent = {
      whatsapp: "Ao continuar, sua mensagem abre no WhatsApp já preenchida. Nada é enviado até você tocar em enviar lá.",
      email: "Ao continuar, seu aplicativo de e-mail abre com a mensagem preenchida. Nada é enviado até você confirmar.",
      instagram: "Ao continuar, copiamos sua mensagem e abrimos o nosso Instagram para você colar no Direct."
    }[channel];

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fields = $$("[required]", form);
      var firstBad = null;
      fields.forEach(function (f) {
        var ok = f.type === "checkbox" ? f.checked : f.value.trim().length > 0;
        f.setAttribute("aria-invalid", String(!ok));
        if (!ok && !firstBad) firstBad = f;
      });
      if (firstBad) {
        status.textContent = "Confira os campos destacados antes de continuar.";
        status.className = "form-status is-error";
        firstBad.focus();
        return;
      }
      var name = form.nome.value.trim().slice(0, 80);
      var service = form.servico.value;
      var msg = form.mensagem.value.trim().slice(0, 1500);
      var text = "Olá, Ohana! Sou " + name + ".\nInteresse: " + service + "\n\n" + msg;

      if (channel === "whatsapp") {
        window.open("https://wa.me/" + cfg.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(text), "_blank", "noopener");
      } else if (channel === "email") {
        window.location.href = "mailto:" + cfg.email + "?subject=" + encodeURIComponent("Contato pelo site — " + service) + "&body=" + encodeURIComponent(text);
      } else {
        var done = function () { window.open(cfg.instagram, "_blank", "noopener"); };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
      }
      status.textContent = channel === "instagram"
        ? "Mensagem copiada. Cole no Direct do nosso Instagram."
        : "Pronto! Finalize o envio no aplicativo que abriu.";
      status.className = "form-status is-ok";
    });
    $$("input, select, textarea", form).forEach(function (f) {
      f.addEventListener("input", function () { if (f.getAttribute("aria-invalid") === "true") f.setAttribute("aria-invalid", "false"); });
      f.addEventListener("change", function () { if (f.getAttribute("aria-invalid") === "true") f.setAttribute("aria-invalid", "false"); });
    });
  }
})();
