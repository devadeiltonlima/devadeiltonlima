// Navegação: estado de rolagem, seção ativa e menu mobile acessível.
(() => {
  const nav = document.querySelector("[data-nav]");
  if (!nav) return;
  const toggle = nav.querySelector(".nav__toggle");
  const toggleLabel = nav.querySelector("[data-toggle-label]");
  const menu = document.getElementById(toggle.getAttribute("aria-controls"));
  const links = [...nav.querySelectorAll(".nav__links a")];
  const outside = [document.getElementById("main"), document.querySelector(".footer")];
  const desktop = matchMedia("(min-width: 1024px)");

  // Fundo sólido + linha depois que a página sai do topo
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });

  // Menu mobile
  function setOpen(open, { focusToggle = false } = {}) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggleLabel.textContent = open ? "Fechar" : "Menu";
    document.documentElement.style.overflow = open ? "hidden" : "";
    outside.forEach((el) => el && (el.inert = open));
    if (open) links[0]?.focus({ preventScroll: true });
    else if (focusToggle) toggle.focus();
  }

  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) setOpen(false, { focusToggle: true });
  });
  desktop.addEventListener("change", (e) => e.matches && setOpen(false));

  // Seção ativa: a que cruza a faixa central da viewport
  const byId = new Map(links.map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const link = byId.get(e.target.id);
        if (!link) continue;
        if (e.isIntersecting) {
          links.forEach((a) => a.removeAttribute("aria-current"));
          link.setAttribute("aria-current", "true");
        } else if (link.hasAttribute("aria-current")) {
          link.removeAttribute("aria-current");
        }
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  document.querySelectorAll("[data-section]").forEach((s) => io.observe(s));
})();
