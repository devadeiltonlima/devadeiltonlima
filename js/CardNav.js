document.addEventListener('DOMContentLoaded', () => {
    const items = [
        {
            label: "Sobre",
            bgColor: "#0D0716",
            textColor: "#fff",
            links: [
                { label: "Quem sou eu", href: "#sobre" },
                { label: "Minha Jornada", href: "#jornada" }
            ]
        },
        {
            label: "Habilidades",
            bgColor: "#170D27",
            textColor: "#fff",
            links: [
                { label: "Tecnologias", href: "#habilidades" },
                { label: "Objetivos", href: "#objetivos" }
            ]
        },
        {
            label: "Contato",
            bgColor: "#271E37",
            textColor: "#fff",
            links: [
                { label: "Fale Comigo", href: "#contato" },
                { label: "Projetos", href: "#projetos" }
            ]
        }
    ];

    const logoUrl = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM4YjVjZjYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSdtMTggMTYgNC00LTQtNCcLz48cGF0aCBkPSdtNiA4LTQgNCA0IDQnLz48cGF0aCBkPSdtMTQuNSA0LTUgMTYnLz48L3N2Zz4=';

    const config = {
        logo: logoUrl,
        logoAlt: "Company Logo",
        items: items,
        baseColor: "#fff",
        menuColor: "#000",
        buttonBgColor: "#111",
        buttonTextColor: "#fff",
        ease: "power3.out"
    };

    const root = document.getElementById('card-nav-root');
    if (!root) return;

    let isExpanded = false;
    let isHamburgerOpen = false;
    let tl = null;

    const createCardNavHTML = () => {
        const itemsHTML = config.items.slice(0, 3).map(item => `
            <div class="nav-card" style="background-color: ${item.bgColor}; color: ${item.textColor};">
                <div class="nav-card-label">${item.label}</div>
                <div class="nav-card-links">
                    ${item.links.map(link => `
                        <a href="${link.href}" class="nav-card-link">
                            <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 16 16" class="nav-card-link-icon" aria-hidden="true" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M14 2.5a.5.5 0 0 0-.5-.5h-6a.5.5 0 0 0 0 1h4.793L2.146 13.146a.5.5 0 0 0 .708.708L13 3.707V8.5a.5.5 0 0 0 1 0v-6z"></path></svg>
                            ${link.label}
                        </a>
                    `).join('')}
                </div>
            </div>
        `).join('');

        return `
            <div class="card-nav-container">
                <nav class="card-nav" style="background-color: ${config.baseColor};">
                    <div class="card-nav-top">
                        <div style="display: flex; align-items: center; gap: 15px;">
                            <div class="hamburger-menu" role="button" aria-label="Open menu" tabindex="0" style="color: ${config.menuColor || '#000'};">
                                <div class="hamburger-line"></div>
                                <div class="hamburger-line"></div>
                            </div>
                            <button type="button" class="theme-toggle-button" aria-label="Alternar tema">
                                <i data-lucide="moon" class="lucide-moon"></i>
                                <i data-lucide="sun" class="lucide-sun"></i>
                            </button>
                        </div>
                        <div class="logo-container">
                            <img src="${config.logo}" alt="${config.logoAlt}" class="logo" />
                        </div>
                        <button type="button" class="card-nav-cta-button" style="background-color: ${config.buttonBgColor}; color: ${config.buttonTextColor};">
                            Contato
                        </button>
                    </div>
                    <div class="card-nav-content" aria-hidden="true">
                        ${itemsHTML}
                    </div>
                </nav>
            </div>
        `;
    };

    root.innerHTML = createCardNavHTML();

    // Renderiza os ícones do Lucide que acabaram de ser adicionados ao DOM
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    const navEl = root.querySelector('.card-nav');
    const cards = Array.from(root.querySelectorAll('.nav-card'));
    const hamburgerMenu = root.querySelector('.hamburger-menu');

    const calculateHeight = () => {
        if (!navEl) return 260;
        const isMobile = window.matchMedia('(max-width: 768px)').matches;
        if (isMobile) {
            const contentEl = navEl.querySelector('.card-nav-content');
            if (contentEl) {
                const wasVisible = contentEl.style.visibility;
                const wasPointerEvents = contentEl.style.pointerEvents;
                const wasPosition = contentEl.style.position;
                const wasHeight = contentEl.style.height;

                contentEl.style.visibility = 'visible';
                contentEl.style.pointerEvents = 'auto';
                contentEl.style.position = 'static';
                contentEl.style.height = 'auto';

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
    };

    const createTimeline = () => {
        if (!navEl) return null;

        gsap.set(navEl, { height: 60, overflow: 'hidden' });
        gsap.set(cards, { y: 50, opacity: 0 });

        const timeline = gsap.timeline({ paused: true });

        timeline.to(navEl, {
            height: calculateHeight,
            duration: 0.4,
            ease: config.ease
        });

        timeline.to(cards, { y: 0, opacity: 1, duration: 0.4, ease: config.ease, stagger: 0.08 }, '-=0.1');

        return timeline;
    };

    tl = createTimeline();

    const toggleMenu = () => {
        if (!tl) return;
        if (!isExpanded) {
            isHamburgerOpen = true;
            hamburgerMenu.classList.add('open');
            hamburgerMenu.setAttribute('aria-label', 'Close menu');
            navEl.classList.add('open');
            
            isExpanded = true;
            tl.play(0);
        } else {
            isHamburgerOpen = false;
            hamburgerMenu.classList.remove('open');
            hamburgerMenu.setAttribute('aria-label', 'Open menu');
            
            tl.eventCallback('onReverseComplete', () => {
                isExpanded = false;
                navEl.classList.remove('open');
            });
            tl.reverse();
        }
    };
    
    hamburgerMenu.addEventListener('click', toggleMenu);
    
    // Smooth scroll for nav links
    root.querySelectorAll('.nav-card-link').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
            if (isExpanded) {
                toggleMenu();
            }
        });
    });
    // Adicionar evento de clique ao botão "Contato"
    const contactButton = root.querySelector('.card-nav-cta-button');
    if (contactButton) {
        contactButton.addEventListener('click', function(e) {
            e.preventDefault();
            // Usar a função scrollToSection do script.js se disponível, senão usar scrollIntoView
            if (typeof scrollToSection === 'function') {
                scrollToSection('#contato');
            } else {
                const targetElement = document.querySelector('#contato');
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            }
            // Fechar o menu se estiver aberto
            if (isExpanded) {
                toggleMenu();
            }
        });
    }


    window.addEventListener('resize', () => {
        if (!tl) return;

        if (isExpanded) {
            const newHeight = calculateHeight();
            gsap.set(navEl, { height: newHeight });

            tl.kill();
            const newTl = createTimeline();
            if (newTl) {
                newTl.progress(1);
                tl = newTl;
            }
        } else {
            tl.kill();
            tl = createTimeline();
        }
    });
});