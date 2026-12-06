// Contato: ano dinâmico, status de disponibilidade, formulário "me chame" e botão magnético.
(() => {
  const WHATSAPP = "5569992806053";

  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // Disponibilidade declarada: seg a sex, das 18h às 23h, horário de Rondônia.
  const status = document.querySelector("[data-availability]");
  if (status) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Porto_Velho",
      weekday: "short",
      hour: "numeric",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const day = parts.find((p) => p.type === "weekday").value;
    const hour = Number(parts.find((p) => p.type === "hour").value);
    const online = !["Sat", "Sun"].includes(day) && hour >= 18 && hour < 23;
    status.classList.toggle("is-online", online);
    status.querySelector("[data-availability-text]").textContent = online
      ? "Online agora, até as 23h"
      : "Atendo de seg a sex, das 18h às 23h";
  }

  // "Prefere que eu chame?": abre o WhatsApp com o e-mail informado (comportamento original).
  const form = document.querySelector("[data-callme]");
  if (form) {
    const msg = form.querySelector("[data-callme-status]");
    const input = form.querySelector('input[type="email"]');
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.textContent = "Digite um e-mail válido, por favor.";
        msg.classList.add("is-error");
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      msg.classList.remove("is-error");
      msg.textContent = "Show! Abrindo o WhatsApp para a gente conversar…";
      const text = encodeURIComponent(`Olá, Adeilton! Meu e-mail é ${email} e quero conversar sobre um projeto.`);
      window.open(`https://wa.me/${WHATSAPP}?text=${text}`, "_blank", "noopener");
      form.reset();
    });
  }

  // Botão magnético: só o conteúdo visual se desloca (máx. ~10px); o link fica parado.
  const fine = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    const inner = el.firstElementChild;
    const move = (e) => {
      if (!fine.matches) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      el.classList.add("is-tracking");
      inner.style.setProperty("--mx", `${(x * 10).toFixed(2)}px`);
      inner.style.setProperty("--my", `${(y * 8).toFixed(2)}px`);
    };
    const reset = () => {
      el.classList.remove("is-tracking");
      inner.style.removeProperty("--mx");
      inner.style.removeProperty("--my");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", reset);
  });
})();
