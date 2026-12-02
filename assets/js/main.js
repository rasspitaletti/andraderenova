/* Andrade Renova — interações do site */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const config = window.SITE_CONFIG || {};

  document.documentElement.classList.add("js");

  /* ---------- Abertura: some sozinha; clique ou tecla pula ---------- */
  const intro = $("[data-intro]");
  if (intro) {
    if (document.documentElement.classList.contains("intro-seen")) intro.remove();
    else {
      const skip = () => intro.classList.add("is-skipping");
      intro.addEventListener("animationend", (e) => {
        if (e.target === intro && (e.animationName === "intro-lift" || e.animationName === "intro-skip")) intro.remove();
      });
      intro.addEventListener("click", skip);
      window.addEventListener("keydown", skip, { once: true });
    }
  }
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- WhatsApp (preparado, sem número) ---------- */
  function setupWhatsApp() {
    const digits = String(config.whatsappNumber || "").replace(/\D/g, "");
    const links = $$("[data-whatsapp-link]");
    if (digits) {
      const url = `https://wa.me/${digits}?text=${encodeURIComponent(config.whatsappMessage || "")}`;
      links.forEach((a) => {
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener";
        a.removeAttribute("aria-disabled");
        if (a.matches(".floating__btn")) a.setAttribute("aria-label", "Conversar pelo WhatsApp (abre em nova aba)");
      });
      $$("[data-whatsapp-label]").forEach((s) => (s.textContent = "Conversar pelo WhatsApp"));
      $("[data-whatsapp-tip]")?.remove();
      return;
    }
    const tip = $("[data-whatsapp-tip]");
    links.forEach((a) => {
      a.removeAttribute("href");
      a.setAttribute("role", "link");
      a.tabIndex = 0;
      const showTip = (e) => {
        e.preventDefault();
        if (!tip || !a.matches(".floating__btn")) return;
        tip.classList.add("is-shown");
        clearTimeout(showTip.t);
        showTip.t = setTimeout(() => tip.classList.remove("is-shown"), 2200);
      };
      a.addEventListener("click", showTip);
      a.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && showTip(e));
    });
  }

  /* ---------- Navegação ---------- */
  function setupNav() {
    const nav = $("[data-nav]");
    const toggle = $("[data-menu-toggle]");
    const menu = $("[data-menu]");
    let lastY = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle("is-solid", y > 40);
      const menuOpen = toggle.getAttribute("aria-expanded") === "true";
      nav.classList.toggle("is-hidden", !menuOpen && y > 500 && y > lastY + 4);
      if (y < lastY - 4 || y < 500) nav.classList.remove("is-hidden");
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const setMenu = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      $(".sr-only", toggle).textContent = open ? "Fechar menu" : "Abrir menu";
      document.body.style.overflow = open ? "hidden" : "";
      nav.classList.toggle("is-solid", open || window.scrollY > 40);
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(() => menu.classList.add("is-open"));
      } else {
        menu.classList.remove("is-open");
        setTimeout(() => { if (toggle.getAttribute("aria-expanded") === "false") menu.hidden = true; }, 260);
      }
    };
    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
    });
    window.addEventListener("resize", () => { if (window.innerWidth > 1100) setMenu(false); });

    // link da seção atual
    const links = $$(".nav__links a");
    const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === `#${en.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => io.observe(s));
  }

  /* ---------- Entradas ao rolar ---------- */
  function setupReveal() {
    const items = $$("[data-reveal], [data-reveal-group]");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    // escalonamento dentro de cada seção
    $$("section, footer").forEach((sec) => {
      $$("[data-reveal]", sec).forEach((el, i) => el.style.setProperty("--d", `${Math.min(i, 4) * 80}ms`));
    });
    $$("[data-reveal-group]").forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty("--d", `${i * 90}ms`)));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- Hero: nome e foto reagem à rolagem ---------- */
  function setupHeroScroll() {
    if (reduceMotion) return;
    const word = $("[data-wordmark]");
    const img = $("[data-hero-img]");
    const hero = $(".hero");
    let ticking = false;
    const update = () => {
      ticking = false;
      const h = hero.offsetHeight;
      const p = Math.min(Math.max(window.scrollY / h, 0), 1);
      word.style.transform = `scale(${1 - p * 0.07})`;
      img.style.transform = `translateY(${p * 12}%) scale(1.04)`;
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    img.addEventListener("animationend", () => { img.style.animation = "none"; update(); }, { once: true });
  }

  /* ---------- Vídeos: tocam só quando visíveis ---------- */
  function setupAutoplay() {
    const vids = $$("video[data-autoplay]");
    if (reduceMotion) return; // mantém só o pôster
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const v = en.target;
        if (en.isIntersecting) {
          if (v.preload === "none") v.preload = "auto";
          v.play().catch(() => {});
        } else v.pause();
      });
    }, { threshold: 0.35 });
    vids.forEach((v) => io.observe(v));
  }

  /* ---------- Filtro do portfólio ---------- */
  function setupFilters() {
    const buttons = $$("[data-filter]");
    const list = $("[data-work-list]");
    const projects = $$(".project", list);
    const empty = $("[data-work-empty]");
    buttons.forEach((btn) => btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      buttons.forEach((b) => { const on = b === btn; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
      let shown = 0;
      projects.forEach((p) => {
        const match = f === "todos" || p.dataset.category.split(" ").includes(f);
        p.hidden = !match;
        if (match) { shown++; p.classList.add("is-in"); }
      });
      list.classList.toggle("is-filtered", f !== "todos");
      empty.hidden = shown > 0;
    }));
  }

  /* ---------- Lightbox (fotos e vídeos) ---------- */
  const photos = $$("[data-photo] img").map((img) => ({
    src: img.currentSrc || img.src,
    full: img.src.replace("-800.webp", "-1400.webp"),
    alt: img.alt,
  }));

  function setupLightbox() {
    const dlg = $("[data-lightbox-dialog]");
    const stage = $("[data-lightbox-stage]");
    const caption = $("[data-lightbox-caption]");
    let index = 0;
    let opener = null;

    const showPhoto = (i) => {
      index = (i + photos.length) % photos.length;
      const p = photos[index];
      stage.innerHTML = "";
      const img = new Image();
      img.src = p.full;
      img.alt = p.alt;
      stage.append(img);
      caption.textContent = `${p.alt} · ${index + 1} de ${photos.length}`;
    };
    const open = (fn) => {
      opener = document.activeElement;
      fn();
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
      document.body.style.overflow = "hidden";
    };
    const close = () => {
      const v = $("video", stage); if (v) v.pause();
      stage.innerHTML = "";
      dlg.close ? dlg.close() : dlg.removeAttribute("open");
    };
    dlg.addEventListener("close", () => { document.body.style.overflow = ""; stage.innerHTML = ""; if (opener) opener.focus(); });

    $$("[data-photo]").forEach((b) => b.addEventListener("click", () => {
      dlg.classList.remove("is-video");
      open(() => showPhoto(Number(b.dataset.photo)));
    }));
    $$("[data-open-gallery]").forEach((b) => b.addEventListener("click", () => {
      dlg.classList.remove("is-video");
      open(() => showPhoto(Number(b.dataset.openGallery)));
    }));
    $$('[data-lightbox="video"]').forEach((b) => b.addEventListener("click", () => {
      dlg.classList.add("is-video");
      open(() => {
        stage.innerHTML = "";
        const v = document.createElement("video");
        v.src = b.dataset.src; v.poster = b.dataset.poster;
        v.controls = true; v.playsInline = true; v.muted = true; v.loop = true; v.autoplay = true;
        stage.append(v);
        caption.textContent = b.dataset.caption || "";
      });
    }));

    $("[data-lightbox-close]").addEventListener("click", close);
    $("[data-lightbox-prev]").addEventListener("click", () => showPhoto(index - 1));
    $("[data-lightbox-next]").addEventListener("click", () => showPhoto(index + 1));
    dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target === stage) close(); });
    dlg.addEventListener("keydown", (e) => {
      if (dlg.classList.contains("is-video")) return;
      if (e.key === "ArrowLeft") showPhoto(index - 1);
      if (e.key === "ArrowRight") showPhoto(index + 1);
    });
    // deslizar no celular
    let sx = null;
    stage.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
    stage.addEventListener("touchend", (e) => {
      if (sx === null || dlg.classList.contains("is-video")) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) showPhoto(index + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---------- Galeria arrastável ---------- */
  function setupGallery() {
    const row = $("[data-gallery]");
    if (!row) return;
    const step = () => row.clientWidth * 0.7;
    $("[data-gallery-prev]").addEventListener("click", () => row.scrollBy({ left: -step(), behavior: reduceMotion ? "auto" : "smooth" }));
    $("[data-gallery-next]").addEventListener("click", () => row.scrollBy({ left: step(), behavior: reduceMotion ? "auto" : "smooth" }));
    row.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); row.scrollBy({ left: step() / 2 }); }
      if (e.key === "ArrowLeft") { e.preventDefault(); row.scrollBy({ left: -step() / 2 }); }
    });
    // arrastar com o mouse (o toque já rola nativamente)
    let down = false, startX = 0, startLeft = 0, moved = false;
    row.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; startX = e.clientX; startLeft = row.scrollLeft;
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5 && !moved) { moved = true; row.classList.add("is-dragging"); }
      if (moved) row.scrollLeft = startLeft - dx;
    });
    window.addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      setTimeout(() => row.classList.remove("is-dragging"), 0);
    });
  }

  /* ---------- Etapas da obra (vídeo controlado pelo deslizante) ---------- */
  function setupScrub() {
    const video = $("[data-scrub-video]");
    const range = $("[data-scrub]");
    const stages = $$("[data-stages] li");
    if (!video || !range) return;
    // segundos em que cada etapa começa no vídeo original
    const starts = [0, 12, 15, 33];
    const names = stages.map((li) => li.querySelector("strong").textContent);
    let target = 0, seeking = false;

    const stageAt = (t) => starts.reduce((acc, s, i) => (t >= s ? i : acc), 0);
    const render = (t) => {
      const s = stageAt(t);
      stages.forEach((li, i) => li.classList.toggle("is-on", i === s));
      range.setAttribute("aria-valuetext", names[s]);
    };
    const seek = () => {
      if (!video.duration) return;
      if (seeking) return;
      seeking = true;
      video.currentTime = target;
    };
    video.addEventListener("seeked", () => { seeking = false; if (Math.abs(video.currentTime - target) > 0.15) seek(); });
    const fromRange = () => {
      const d = video.duration || 56.5;
      target = (range.value / 1000) * d;
      range.style.setProperty("--p", `${range.value / 10}%`);
      render(target);
      seek();
    };
    range.addEventListener("input", fromRange);
    video.addEventListener("loadedmetadata", seek);

    // clicar numa etapa leva o vídeo até ela
    stages.forEach((li, i) => {
      li.style.cursor = "pointer";
      li.addEventListener("click", () => {
        const d = video.duration || 56.5;
        range.value = Math.round(((starts[i] + 1) / d) * 1000);
        fromRange();
      });
    });

    // carrega o vídeo inteiro em memória quando a seção se aproxima:
    // assim ele pode ser percorrido mesmo em servidores sem suporte a "Range".
    const source = $$("source", video).find((s) => !s.media || window.matchMedia(s.media).matches);
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fetch(source.src)
        .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
        .then((blob) => {
          seeking = false;
          video.src = URL.createObjectURL(blob);
        })
        .catch(() => { video.preload = "auto"; video.load(); });
    }, { rootMargin: "400px 0px" });
    io.observe(video);
  }

  /* ---------- Diferenciais: lista ativa troca a foto ---------- */
  function setupValues() {
    const items = $$("[data-values] li");
    const img = $("[data-value-img]");
    if (!items.length || !img) return;
    const activate = (li) => {
      items.forEach((x) => {
        const on = x === li;
        x.classList.toggle("is-active", on);
        $("button", x).setAttribute("aria-expanded", String(on));
      });
      if (img.getAttribute("src") === li.dataset.img) return;
      img.classList.add("is-swapping");
      const next = new Image();
      next.src = li.dataset.img;
      const swap = () => { img.src = li.dataset.img; img.alt = li.dataset.alt; requestAnimationFrame(() => img.classList.remove("is-swapping")); };
      next.decode ? next.decode().then(swap, swap) : (next.onload = swap);
    };
    items.forEach((li) => $("button", li).addEventListener("click", () => activate(li)));
    // pré-carrega as fotos
    items.forEach((li) => { const i = new Image(); i.loading = "lazy"; i.src = li.dataset.img; });
  }

  setupWhatsApp();
  setupNav();
  setupReveal();
  setupHeroScroll();
  setupAutoplay();
  setupFilters();
  setupLightbox();
  setupGallery();
  setupScrub();
  setupValues();
})();
