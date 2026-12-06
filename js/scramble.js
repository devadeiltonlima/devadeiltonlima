// Text scramble para rótulos técnicos curtos ([data-scramble]).
// O texto real fica em .sr-only; a versão embaralhada é decorativa (aria-hidden).
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_";
  const DURATION = 700;

  function prepare(el) {
    const text = el.textContent;
    const sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = text;
    const visual = document.createElement("span");
    visual.setAttribute("aria-hidden", "true");
    visual.textContent = text;
    el.replaceChildren(sr, visual);
    return { text, visual };
  }

  function run({ text, visual }) {
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / DURATION, 1);
      const settled = Math.floor(t * text.length);
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        out += i < settled || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      visual.textContent = out;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const items = new Map();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      run(items.get(e.target));
      io.unobserve(e.target);
    }
  });
  document.querySelectorAll("[data-scramble]").forEach((el) => {
    items.set(el, prepare(el));
    io.observe(el);
  });
})();
