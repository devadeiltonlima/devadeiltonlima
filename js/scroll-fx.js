// Movimento ligado à rolagem. Um único loop rAF escreve variáveis CSS:
//   --p  (0→1) elemento [data-scroll] atravessando a viewport
//   --q  (0→1) progresso dentro de uma composição sticky ([data-scroll="sticky"])
//   --hero-exit (0→1) saída do hero ([data-scroll="hero"])
// Só observa o que está perto da tela. Com movimento reduzido, nada roda e o CSS
// usa os valores padrão (estado final).
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  // mesma condição do CSS que ativa o sticky (css/projects.css)
  const stickyMq = matchMedia("(min-width: 1024px) and (min-height: 680px)");
  const els = [...document.querySelectorAll("[data-scroll]")];
  const active = new Set();
  const props = ["--p", "--q", "--hero-exit"];
  let frame = 0;
  let io = null;

  const clamp = (n) => Math.min(Math.max(n, 0), 1).toFixed(4);

  function update() {
    frame = 0;
    const vh = innerHeight;
    for (const el of active) {
      const r = el.getBoundingClientRect();
      const kind = el.dataset.scroll;
      if (kind === "hero") {
        el.style.setProperty("--hero-exit", clamp(-r.top / vh));
        continue;
      }
      el.style.setProperty("--p", clamp((vh - r.top) / (vh + r.height)));
      if (kind === "sticky") {
        if (stickyMq.matches) el.style.setProperty("--q", clamp(-r.top / (r.height - vh)));
        else el.style.removeProperty("--q");
      }
    }
  }

  function request() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function start() {
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.isIntersecting ? active.add(e.target) : active.delete(e.target);
        request();
      },
      { rootMargin: "15% 0px" },
    );
    els.forEach((el) => io.observe(el));
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
  }

  function stop() {
    io?.disconnect();
    io = null;
    active.clear();
    cancelAnimationFrame(frame);
    frame = 0;
    removeEventListener("scroll", request);
    removeEventListener("resize", request);
    els.forEach((el) => props.forEach((p) => el.style.removeProperty(p)));
  }

  reduce.matches ? stop() : start();
  reduce.addEventListener("change", () => (stop(), reduce.matches || start()));
})();
