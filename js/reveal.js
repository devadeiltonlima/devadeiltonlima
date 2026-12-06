// Reveals de entrada: divide títulos [data-split] em palavras mascaradas e marca
// [data-reveal]/[data-split] com .is-in ao entrarem na tela (uma vez só).
// O texto original fica disponível para leitores de tela; a cópia animada é aria-hidden.
(() => {
  for (const el of document.querySelectorAll("[data-split]")) {
    const text = el.textContent.trim().replace(/\s+/g, " ");
    const visual = document.createElement("span");
    visual.setAttribute("aria-hidden", "true");
    text.split(" ").forEach((word, i) => {
      const outer = document.createElement("span");
      outer.className = "split-word";
      const inner = document.createElement("span");
      inner.className = "split-word__inner";
      inner.style.setProperty("--i", i);
      inner.textContent = word;
      outer.append(inner);
      visual.append(outer, " ");
    });
    const sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = text;
    el.replaceChildren(sr, visual);
  }

  const targets = document.querySelectorAll("[data-reveal], [data-split]");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  targets.forEach((el) => io.observe(el));
})();
