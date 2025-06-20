const DEFAULT_BEHIND_GRADIENT =
  "radial-gradient(farthest-side circle at var(--pointer-x) var(--pointer-y),hsla(266,100%,90%,var(--card-opacity)) 4%,hsla(266,50%,80%,calc(var(--card-opacity)*0.75)) 10%,hsla(266,25%,70%,calc(var(--card-opacity)*0.5)) 50%,hsla(266,0%,60%,0) 100%),radial-gradient(35% 52% at 55% 20%,#00ffaac4 0%,#073aff00 100%),radial-gradient(100% 100% at 50% 50%,#00c1ffff 1%,#073aff00 76%),conic-gradient(from 124deg at 50% 50%,#c137ffff 0%,#07c6ffff 40%,#07c6ffff 60%,#c137ffff 100%)";

const DEFAULT_INNER_GRADIENT =
  "linear-gradient(145deg,#60496e8c 0%,#71C4FF44 100%)";

const ANIMATION_CONFIG = {
  SMOOTH_DURATION: 600,
  INITIAL_DURATION: 1500,
  INITIAL_X_OFFSET: 70,
  INITIAL_Y_OFFSET: 60,
};

const clamp = (value, min = 0, max = 100) =>
  Math.min(Math.max(value, min), max);

const round = (value, precision = 3) =>
  parseFloat(value.toFixed(precision));

const adjust = (
  value,
  fromMin,
  fromMax,
  toMin,
  toMax
) =>
  round(toMin + ((toMax - toMin) * (value - fromMin)) / (fromMax - fromMin));

const easeInOutCubic = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

// Versão adaptada para vanilla JS
function createProfileCard(containerId, options = {}) {
  const container = document.getElementById(containerId);
  if (!container) {
    console.error(`Container with id "${containerId}" not found`);
    return;
  }

  const config = {
    avatarUrl: "./minha_foto.png",
    iconUrl: "",
    grainUrl: "",
    behindGradient: null,
    innerGradient: null,
    showBehindGradient: true,
    className: "",
    enableTilt: true,
    miniAvatarUrl: "",
    name: "Adeilton Lima",
    title: "Backend Developer",
    handle: "devadeiltonlima",
    status: "Online",
    contactText: "Contato",
    showUserInfo: true,
    onContactClick: () => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    },
    ...options
  };

  // Criar o HTML do ProfileCard
  const cardStyle = {
    "--icon": config.iconUrl ? `url(${config.iconUrl})` : "none",
    "--grain": config.grainUrl ? `url(${config.grainUrl})` : "none",
    "--behind-gradient": config.showBehindGradient
      ? (config.behindGradient ?? DEFAULT_BEHIND_GRADIENT)
      : "none",
    "--inner-gradient": config.innerGradient ?? DEFAULT_INNER_GRADIENT,
  };

  container.innerHTML = `
    <div class="pc-card-wrapper ${config.className}">
      <section class="pc-card">
        <div class="pc-inside">
          <div class="pc-shine"></div>
          <div class="pc-glare"></div>
          <div class="pc-content pc-avatar-content">
            <img
              class="avatar"
              src="${config.avatarUrl}"
              alt="${config.name || "User"} avatar"
              loading="lazy"
              onerror="this.style.display='none'"
            />
            ${config.showUserInfo ? `
              <div class="pc-user-info">
                <div class="pc-user-details">
                  <div class="pc-mini-avatar">
                    <img
                      src="${config.miniAvatarUrl || config.avatarUrl}"
                      alt="${config.name || "User"} mini avatar"
                      loading="lazy"
                      onerror="this.style.opacity='0.5'; this.src='${config.avatarUrl}'"
                    />
                  </div>
                  <div class="pc-user-text">
                    <div class="pc-handle">@${config.handle}</div>
                    <div class="pc-status">${config.status}</div>
                  </div>
                </div>
                <button
                  class="pc-contact-btn"
                  onclick="scrollToContact()"
                  style="pointer-events: auto"
                  type="button"
                  aria-label="Contact ${config.name || "user"}"
                >
                  ${config.contactText}
                </button>
              </div>
            ` : ''}
          </div>
          <div class="pc-content">
            <div class="pc-details">
              <h3>${config.name}</h3>
              <p>${config.title}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  // Aplicar estilos CSS customizados
  const wrapRef = container.querySelector('.pc-card-wrapper');
  Object.entries(cardStyle).forEach(([property, value]) => {
    wrapRef.style.setProperty(property, value);
  });

  if (config.enableTilt) {
    initializeTiltEffect(wrapRef);
  }
}

function initializeTiltEffect(wrapRef) {
  const cardRef = wrapRef.querySelector('.pc-card');
  
  if (!wrapRef || !cardRef) return;

  let rafId = null;

  const updateCardTransform = (offsetX, offsetY) => {
    const width = cardRef.clientWidth;
    const height = cardRef.clientHeight;

    const percentX = clamp((100 / width) * offsetX);
    const percentY = clamp((100 / height) * offsetY);

    const centerX = percentX - 50;
    const centerY = percentY - 50;

    const properties = {
      "--pointer-x": `${percentX}%`,
      "--pointer-y": `${percentY}%`,
      "--background-x": `${adjust(percentX, 0, 100, 35, 65)}%`,
      "--background-y": `${adjust(percentY, 0, 100, 35, 65)}%`,
      "--pointer-from-center": `${clamp(Math.hypot(percentY - 50, percentX - 50) / 50, 0, 1)}`,
      "--pointer-from-top": `${percentY / 100}`,
      "--pointer-from-left": `${percentX / 100}`,
      "--rotate-x": `${round(-(centerX / 5))}deg`,
      "--rotate-y": `${round(centerY / 4)}deg`,
    };

    Object.entries(properties).forEach(([property, value]) => {
      wrapRef.style.setProperty(property, value);
    });
  };

  const createSmoothAnimation = (duration, startX, startY) => {
    const startTime = performance.now();
    const targetX = wrapRef.clientWidth / 2;
    const targetY = wrapRef.clientHeight / 2;

    const animationLoop = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = clamp(elapsed / duration);
      const easedProgress = easeInOutCubic(progress);

      const currentX = adjust(easedProgress, 0, 1, startX, targetX);
      const currentY = adjust(easedProgress, 0, 1, startY, targetY);

      updateCardTransform(currentX, currentY);

      if (progress < 1) {
        rafId = requestAnimationFrame(animationLoop);
      }
    };

    rafId = requestAnimationFrame(animationLoop);
  };

  const handlePointerMove = (event) => {
    const rect = cardRef.getBoundingClientRect();
    updateCardTransform(
      event.clientX - rect.left,
      event.clientY - rect.top
    );
  };

  const handlePointerEnter = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    wrapRef.classList.add("active");
    cardRef.classList.add("active");
  };

  const handlePointerLeave = (event) => {
    createSmoothAnimation(
      ANIMATION_CONFIG.SMOOTH_DURATION,
      event.offsetX,
      event.offsetY
    );
    wrapRef.classList.remove("active");
    cardRef.classList.remove("active");
  };

  cardRef.addEventListener("pointerenter", handlePointerEnter);
  cardRef.addEventListener("pointermove", handlePointerMove);
  cardRef.addEventListener("pointerleave", handlePointerLeave);

  const initialX = wrapRef.clientWidth - ANIMATION_CONFIG.INITIAL_X_OFFSET;
  const initialY = ANIMATION_CONFIG.INITIAL_Y_OFFSET;

  updateCardTransform(initialX, initialY);
  createSmoothAnimation(
    ANIMATION_CONFIG.INITIAL_DURATION,
    initialX,
    initialY
  );
}

function scrollToContact() {
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
}

// Exportar para uso global
window.createProfileCard = createProfileCard;
window.scrollToContact = scrollToContact;
