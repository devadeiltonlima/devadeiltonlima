class CardNav {
  constructor(config) {
    this.logo = config.logo || null;
    this.logoAlt = config.logoAlt || "Logo";
    this.items = config.items || [];
    this.className = config.className || "";
    this.ease = config.ease || "power3.out";
    this.baseColor = config.baseColor || "#fff";
    this.menuColor = config.menuColor || "#000";
    this.buttonBgColor = config.buttonBgColor || "#111";
    this.buttonTextColor = config.buttonTextColor || "#fff";
    
    this.isHamburgerOpen = false;
    this.isExpanded = false;
    this.navRef = null;
    this.cardsRef = [];
    this.tlRef = null;
    
    this.init();
  }

  init() {
    this.render();
    this.setupEventListeners();
    this.setupGSAP();
  }

  calculateHeight() {
    const navEl = this.navRef;
    if (!navEl) return 260;

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    if (isMobile) {
      const contentEl = navEl.querySelector(".card-nav-content");
      if (contentEl) {
        const wasVisible = contentEl.style.visibility;
        const wasPointerEvents = contentEl.style.pointerEvents;
        const wasPosition = contentEl.style.position;
        const wasHeight = contentEl.style.height;

        contentEl.style.visibility = "visible";
        contentEl.style.pointerEvents = "auto";
        contentEl.style.position = "static";
        contentEl.style.height = "auto";

        contentEl.offsetHeight;

        const topBar = 60;
        const padding = 16;
        const contentHeight = contentEl.scrollHeight;

        contentEl.style.visibility = wasVisible;
        contentEl.style.pointerEvents = wasPointerEvents;
        contentEl.style.position = wasPosition;
        contentEl.style.height = wasHeight;

        return topBar + contentHeight + padding;
      }
    }
    return 260;
  }

  createTimeline() {
    const navEl = this.navRef;
    if (!navEl) return null;

    gsap.set(navEl, { height: 60, overflow: "hidden" });
    gsap.set(this.cardsRef, { y: 50, opacity: 0 });

    const tl = gsap.timeline({ paused: true });

    tl.to(navEl, {
      height: () => this.calculateHeight(),
      duration: 0.4,
      ease: this.ease,
    });

    tl.to(
      this.cardsRef,
      { y: 0, opacity: 1, duration: 0.4, ease: this.ease, stagger: 0.08 },
      "-=0.1"
    );

    return tl;
  }

  setupGSAP() {
    const tl = this.createTimeline();
    this.tlRef = tl;

    // Handle resize
    const handleResize = () => {
      if (!this.tlRef) return;

      if (this.isExpanded) {
        const newHeight = this.calculateHeight();
        gsap.set(this.navRef, { height: newHeight });

        this.tlRef.kill();
        const newTl = this.createTimeline();
        if (newTl) {
          newTl.progress(1);
          this.tlRef = newTl;
        }
      } else {
        this.tlRef.kill();
        const newTl = this.createTimeline();
        if (newTl) {
          this.tlRef = newTl;
        }
      }
    };

    window.addEventListener("resize", handleResize);
  }

  toggleMenu() {
    const tl = this.tlRef;
    if (!tl) return;
    
    if (!this.isExpanded) {
      this.isHamburgerOpen = true;
      this.isExpanded = true;
      this.updateHamburgerState();
      tl.play(0);
    } else {
      this.isHamburgerOpen = false;
      this.updateHamburgerState();
      tl.eventCallback("onReverseComplete", () => {
        this.isExpanded = false;
        this.updateNavState();
      });
      tl.reverse();
    }
  }

  updateHamburgerState() {
    const hamburger = this.navRef.querySelector('.hamburger-menu');
    if (this.isHamburgerOpen) {
      hamburger.classList.add('open');
    } else {
      hamburger.classList.remove('open');
    }
  }

  updateNavState() {
    if (this.isExpanded) {
      this.navRef.classList.add('open');
    } else {
      this.navRef.classList.remove('open');
    }
  }

  setupEventListeners() {
    const hamburger = this.navRef.querySelector('.hamburger-menu');
    hamburger.addEventListener('click', () => this.toggleMenu());
    
    // Handle keyboard navigation
    hamburger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.toggleMenu();
      }
    });
  }

  createArrowIcon() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "14");
    svg.setAttribute("height", "14");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.className = "nav-card-link-icon";
    
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M7 7h10v10");
    svg.appendChild(path);
    
    const path2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path2.setAttribute("d", "M7 17 17 7");
    svg.appendChild(path2);
    
    return svg;
  }

  render() {
    const container = document.createElement('div');
    container.className = `card-nav-container ${this.className}`;
    
    const nav = document.createElement('nav');
    nav.className = 'card-nav';
    nav.style.backgroundColor = this.baseColor;
    
    // Top section
    const top = document.createElement('div');
    top.className = 'card-nav-top';
    
    // Hamburger menu
    const hamburger = document.createElement('div');
    hamburger.className = 'hamburger-menu';
    hamburger.setAttribute('role', 'button');
    hamburger.setAttribute('aria-label', 'Open menu');
    hamburger.setAttribute('tabIndex', '0');
    hamburger.style.color = this.menuColor;
    
    const line1 = document.createElement('div');
    line1.className = 'hamburger-line';
    const line2 = document.createElement('div');
    line2.className = 'hamburger-line';
    
    hamburger.appendChild(line1);
    hamburger.appendChild(line2);
    
    // Logo
    const logoContainer = document.createElement('div');
    logoContainer.className = 'logo-container';
    
    if (this.logo) {
      const logoImg = document.createElement('img');
      logoImg.src = this.logo;
      logoImg.alt = this.logoAlt;
      logoImg.className = 'logo';
      logoContainer.appendChild(logoImg);
    } else {
      // Fallback text logo
      const logoText = document.createElement('div');
      logoText.textContent = 'AL';
      logoText.style.fontWeight = 'bold';
      logoText.style.fontSize = '18px';
      logoContainer.appendChild(logoText);
    }
    
    // CTA Button
    const ctaButton = document.createElement('button');
    ctaButton.type = 'button';
    ctaButton.className = 'card-nav-cta-button';
    ctaButton.style.backgroundColor = this.buttonBgColor;
    ctaButton.style.color = this.buttonTextColor;
    ctaButton.textContent = 'Contato';
    
    // Add click handler for CTA button
    ctaButton.addEventListener('click', () => {
      const contactSection = document.querySelector('#contato');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
    
    top.appendChild(hamburger);
    top.appendChild(logoContainer);
    top.appendChild(ctaButton);
    
    // Content section
    const content = document.createElement('div');
    content.className = 'card-nav-content';
    content.setAttribute('aria-hidden', 'true');
    
    // Create cards
    this.items.slice(0, 3).forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'nav-card';
      card.style.backgroundColor = item.bgColor;
      card.style.color = item.textColor;
      
      const label = document.createElement('div');
      label.className = 'nav-card-label';
      label.textContent = item.label;
      
      const links = document.createElement('div');
      links.className = 'nav-card-links';
      
      if (item.links) {
        item.links.forEach(link => {
          const linkEl = document.createElement('a');
          linkEl.className = 'nav-card-link';
          linkEl.href = link.href || '#';
          linkEl.setAttribute('aria-label', link.ariaLabel || link.label);
          
          const icon = this.createArrowIcon();
          linkEl.appendChild(icon);
          linkEl.appendChild(document.createTextNode(link.label));
          
          links.appendChild(linkEl);
        });
      }
      
      card.appendChild(label);
      card.appendChild(links);
      content.appendChild(card);
      
      this.cardsRef.push(card);
    });
    
    nav.appendChild(top);
    nav.appendChild(content);
    container.appendChild(nav);
    
    this.navRef = nav;
    
    // Replace existing header
    const existingHeader = document.querySelector('.header');
    if (existingHeader) {
      existingHeader.parentNode.replaceChild(container, existingHeader);
    } else {
      document.body.insertBefore(container, document.body.firstChild);
    }
  }
}

// Initialize the navigation when DOM is loaded - VERSÃO SIMPLIFICADA PARA TESTE
document.addEventListener('DOMContentLoaded', function() {
  console.log('CardNav: DOM carregado, iniciando navbar...');
  
  // Verificar se o GSAP está disponível
  if (typeof gsap === 'undefined') {
    console.error('GSAP não está carregado!');
    return;
  }
  
  console.log('GSAP disponível, criando navbar...');

  const items = [
    {
      label: "Sobre",
      bgColor: "#0D0716",
      textColor: "#fff",
      links: [
        { label: "Quem sou", ariaLabel: "Sobre mim", href: "#sobre" },
        { label: "Habilidades", ariaLabel: "Minhas habilidades", href: "#habilidades" }
      ]
    },
    {
      label: "Projetos", 
      bgColor: "#170D27",
      textColor: "#fff",
      links: [
        { label: "Portfolio", ariaLabel: "Meus projetos", href: "#projetos" },
        { label: "Jornada", ariaLabel: "Minha jornada", href: "#jornada" }
      ]
    },
    {
      label: "Contato",
      bgColor: "#271E37", 
      textColor: "#fff",
      links: [
        { label: "Email", ariaLabel: "Entre em contato", href: "#contato" },
        { label: "GitHub", ariaLabel: "Meu GitHub", href: "https://github.com" },
        { label: "LinkedIn", ariaLabel: "Meu LinkedIn", href: "https://linkedin.com" }
      ]
    }
  ];

  try {
    const cardNav = new CardNav({
      logo: null, // Usará o logo de texto padrão "AL"
      logoAlt: "Adeilton Lima",
      items: items,
      baseColor: "rgba(255, 255, 255, 0.9)",
      menuColor: "#000",
      buttonBgColor: "#8b5cf6",
      buttonTextColor: "#fff",
      ease: "power3.out"
    });
    console.log('CardNav criada com sucesso!');
  } catch (error) {
    console.error('Erro ao criar CardNav:', error);
  }
});
