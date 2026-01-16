(() => {
    const root = document.documentElement;
    root.classList.add('is-loading');

    window.addEventListener('load', () => {
        root.classList.remove('is-loading');
        root.classList.add('is-ready');
    });

    document.addEventListener('DOMContentLoaded', () => {
        const nav = document.querySelector('.primary-nav');
        const navToggle = document.querySelector('.nav-toggle');
        const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
        const sections = Array.from(document.querySelectorAll('section[data-section]'));
        const metrics = Array.from(document.querySelectorAll('.metric[data-count]'));
        const backToTopBtn = document.getElementById('backToTop');
        const header = document.querySelector('.site-header');
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const customCursorMedia = window.matchMedia('(hover: hover) and (pointer: fine)');

        if (window.lucide) {
            window.lucide.createIcons();
        }

        setupScrollPositionRestoration();
        setupNavigation();
        setupSectionObserver();
        setupMetrics();
        setupBackToTop();
        setupHeaderState();
        setupContactForm();
        setupResizeWatcher();
        setupAccordions();
        setupScrollCueInteraction();

        if (!prefersReducedMotion) {
            setupGsapAnimations();
        } else {
            sections.forEach(section => {
                section.style.opacity = '1';
                section.style.transform = 'none';
            });
        }

        function setupNavigation() {
            if (!nav || !navToggle) return;

            navToggle.addEventListener('click', () => {
                const isOpen = nav.classList.toggle('is-open');
                navToggle.setAttribute('aria-expanded', String(isOpen));
            });

            navLinks.forEach(link => {
                link.addEventListener('click', (event) => {
                    // Limpa a posição salva ao navegar para uma seção específica
                    if (link.hash) {
                        localStorage.removeItem('scrollPosition');
                    }
                    nav.classList.remove('is-open');
                    navToggle.setAttribute('aria-expanded', 'false');
                });
            });
        }

        function setupSectionObserver() {
            if (!sections.length) return;

            const linkById = new Map(
                navLinks
                    .filter(link => link.hash)
                    .map(link => [link.hash.replace('#', ''), link])
            );

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const id = entry.target.id;
                        if (!id) return;

                        navLinks.forEach(link => link.classList.remove('is-active'));
                        const activeLink = linkById.get(id);
                        if (activeLink) {
                            activeLink.classList.add('is-active');
                        }
                    }
                });
            }, {
                threshold: 0.55,
                rootMargin: '0px 0px -10% 0px'
            });

            sections.forEach(section => observer.observe(section));
        }

        function setupMetrics() {
            if (!metrics.length) return;

            const seen = new WeakSet();

            const observer = new IntersectionObserver((entries, obs) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !seen.has(entry.target)) {
                        seen.add(entry.target);
                        animateMetric(entry.target);
                        obs.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.6
            });

            metrics.forEach(metric => observer.observe(metric));
        }

        function animateMetric(element) {
            const valueEl = element.querySelector('.metric-value');
            if (!valueEl) return;

            const target = Number(element.dataset.count || 0);
            const suffix = element.dataset.suffix || '';
            const duration = 1400;
            const start = performance.now();

            function frame(now) {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 2);
                const current = Math.round(target * eased);
                valueEl.textContent = `${current}${suffix}`;
                if (progress < 1) {
                    requestAnimationFrame(frame);
                }
            }

            requestAnimationFrame(frame);
        }

        function setupBackToTop() {
            if (!backToTopBtn) return;

            const revealAt = 300;

            window.addEventListener('scroll', () => {
                const shouldReveal = window.scrollY > revealAt;
                backToTopBtn.classList.toggle('is-visible', shouldReveal);
            }, { passive: true });

            backToTopBtn.addEventListener('click', (event) => {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }

        function setupHeaderState() {
            if (!header) return;

            const toggleHeader = () => {
                header.classList.toggle('is-scrolled', window.scrollY > 12);
            };

            toggleHeader();
            window.addEventListener('scroll', toggleHeader, { passive: true });
        }

        function setupContactForm() {
            const form = document.querySelector('.contact-form');
            if (!form) return;

            const status = form.querySelector('.form-status');
            const textarea = form.querySelector('#mensagem');
            const charCounter = form.querySelector('#char-counter');
            const minLength = 20;

            if (textarea && charCounter) {
                charCounter.textContent = `0/${minLength}`;

                textarea.addEventListener('input', () => {
                    const currentLength = textarea.value.length;
                    charCounter.textContent = `${currentLength}/${minLength}`;

                    if (currentLength < minLength) {
                        charCounter.classList.add('invalid');
                        charCounter.classList.remove('valid');
                    } else {
                        charCounter.classList.add('valid');
                        charCounter.classList.remove('invalid');
                    }
                });
            }

            form.addEventListener('submit', (event) => {
                event.preventDefault();

                const formData = new FormData(form);
                const nome = formData.get('nome');
                const email = formData.get('email');
                const mensagem = formData.get('mensagem');

                if (mensagem.length < minLength) {
                    if (status) {
                        status.textContent = `A mensagem precisa ter pelo menos ${minLength} caracteres.`;
                        status.style.color = '#ff5c5c';
                        setTimeout(() => {
                            status.textContent = '';
                            status.style.color = 'var(--color-primary)';
                        }, 4000);
                    }
                    return;
                }

                // Seu número de WhatsApp com código do país
                const numeroWhatsapp = '5569992806053';

                // Formata a mensagem com emojis
                const mensagemFormatada = `
�Y'< Olá, Adeilton!
*Nome:* ${nome}
*Email:* ${email}

*Mensagem:*
${mensagem}
                `;

                // Codifica a mensagem para a URL
                const mensagemCodificada = encodeURIComponent(mensagemFormatada.trim());

                // Cria o link do WhatsApp
                const linkWhatsapp = `https://wa.me/${numeroWhatsapp}?text=${mensagemCodificada}`;

                // Abre o link em uma nova aba
                window.open(linkWhatsapp, '_blank');

                // Exibe mensagem de sucesso e limpa o formulário
                if (status) {
                    status.textContent = `Obrigado, ${nome}! Sua mensagem está sendo enviada.`;
                }
                form.reset();
                if (charCounter) {
                    charCounter.textContent = `0/${minLength}`;
                    charCounter.classList.remove('valid', 'invalid');
                }
                setTimeout(() => {
                    if (status) status.textContent = '';
                }, 6000);
            });
        }

        function setupResizeWatcher() {
            if (!nav || !navToggle) return;

            const closeOnDesktop = () => {
                if (window.innerWidth > 900 && nav.classList.contains('is-open')) {
                    nav.classList.remove('is-open');
                    navToggle.setAttribute('aria-expanded', 'false');
                }
            };

            window.addEventListener('resize', closeOnDesktop);
        }

        function setupAccordions() {
            const caseToggles = document.querySelectorAll('.case-insights-toggle');
            const certificationsToggle = document.querySelector('.certifications-toggle');
            const testimonialsToggle = document.querySelector('.testimonials-toggle');

            caseToggles.forEach(toggle => {
                toggle.addEventListener('click', () => {
                    const content = toggle.nextElementSibling;
                    if (!content || !content.classList.contains('case-insights-content')) return;

                    const isCurrentlyActive = toggle.classList.contains('active');

                    // Primeiro fecha todos os cards
                    caseToggles.forEach(otherToggle => {
                        otherToggle.classList.remove('active');
                        otherToggle.setAttribute('aria-expanded', 'false');
                        const otherContent = otherToggle.nextElementSibling;
                        if (otherContent && otherContent.classList.contains('case-insights-content')) {
                            otherContent.classList.remove('active');
                        }
                    });

                    // Se o card clicado não estava ativo, abre ele
                    if (!isCurrentlyActive) {
                        toggle.classList.add('active');
                        toggle.setAttribute('aria-expanded', 'true');
                        content.classList.add('active');
                    }

                    if (window.lucide) {
                        window.lucide.createIcons();
                    }
                });
            });

            if (certificationsToggle) {
                certificationsToggle.addEventListener('click', () => {
                    const content = document.querySelector('.certifications-content');
                    const isActive = certificationsToggle.classList.contains('active');

                    certificationsToggle.classList.toggle('active');
                    if (content) {
                        content.classList.toggle('active');
                    }
                    certificationsToggle.setAttribute('aria-expanded', String(!isActive));

                    if (window.lucide) {
                        window.lucide.createIcons();
                    }
                });
            }

            if (testimonialsToggle) {
                testimonialsToggle.addEventListener('click', () => {
                    const content = document.querySelector('.testimonials-content');
                    const isActive = testimonialsToggle.classList.contains('active');

                    testimonialsToggle.classList.toggle('active');
                    if (content) {
                        content.classList.toggle('active');
                    }
                    testimonialsToggle.setAttribute('aria-expanded', String(!isActive));

                    if (window.lucide) {
                        window.lucide.createIcons();
                    }
                });
            }
        }

        function setupScrollCueInteraction() {
            const scrollCue = document.querySelector('[data-scroll-cue]');
            const cursorFollower = document.querySelector('[data-cursor-follower]');
            if (!scrollCue || !cursorFollower || !header) return;

            let customCursorEnabled = false;
            let cursorApplied = false;
            let hasPointerMoved = false;
            let rafHandle = null;
            let pointerX = window.innerWidth / 2;
            let pointerY = window.innerHeight / 2;

            const updateCursorPosition = () => {
                cursorFollower.style.left = `${pointerX}px`;
                cursorFollower.style.top = `${pointerY}px`;
            };

            const applyCursor = () => {
                if (cursorApplied) return;
                document.body.classList.add('is-custom-cursor');
                updateCursorPosition();
                cursorApplied = true;
            };

            const removeCursor = () => {
                if (!cursorApplied) return;
                document.body.classList.remove('is-custom-cursor');
                cursorApplied = false;
            };

            const enableCustomCursor = () => {
                if (customCursorEnabled || !customCursorMedia.matches) return;
                customCursorEnabled = true;
                scrollCue.classList.add('is-hidden');

                if (hasPointerMoved) {
                    applyCursor();
                }
            };

            const disableCustomCursor = () => {
                if (!customCursorEnabled) return;
                customCursorEnabled = false;
                scrollCue.classList.remove('is-hidden');
                removeCursor();
            };

            const evaluateCueState = () => {
                if (!customCursorMedia.matches) {
                    disableCustomCursor();
                    return;
                }

                const cueRect = scrollCue.getBoundingClientRect();
                const headerRect = header?.getBoundingClientRect() ?? { bottom: 0 };
                const threshold = headerRect.bottom + 24;

                if (cueRect.top <= threshold) {
                    enableCustomCursor();
                } else {
                    disableCustomCursor();
                }
            };

            const requestEvaluation = () => {
                if (rafHandle) return;
                rafHandle = requestAnimationFrame(() => {
                    evaluateCueState();
                    rafHandle = null;
                });
            };

            const handlePointerMove = (event) => {
                hasPointerMoved = true;
                pointerX = event.clientX;
                pointerY = event.clientY;

                if (customCursorEnabled && !cursorApplied) {
                    applyCursor();
                }

                if (customCursorEnabled) {
                    updateCursorPosition();
                }
            };

            window.addEventListener('scroll', requestEvaluation, { passive: true });
            window.addEventListener('resize', requestEvaluation);
            document.addEventListener('mousemove', handlePointerMove);

            const handleMediaChange = (event) => {
                if (!event.matches) {
                    disableCustomCursor();
                }
                requestEvaluation();
            };

            if (typeof customCursorMedia.addEventListener === 'function') {
                customCursorMedia.addEventListener('change', handleMediaChange);
            } else if (typeof customCursorMedia.addListener === 'function') {
                customCursorMedia.addListener(handleMediaChange);
            }

            evaluateCueState();
        }

        function setupGsapAnimations() {
            if (!window.gsap) return;

            const gsap = window.gsap;
            const hasScrollTrigger = Boolean(window.ScrollTrigger);

            if (hasScrollTrigger) {
                gsap.registerPlugin(window.ScrollTrigger);
            }

            gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.4 } })
                .from('.hero-copy .section-eyebrow', { opacity: 0, y: 15, duration: 0.3 })
                .from('.hero-copy h1', { opacity: 0, y: 20 }, '-=0.15')
                .from('.hero-copy p', { opacity: 0, y: 15 }, '-=0.2')
                .from('.hero-cta', { opacity: 0, y: 15 }, '-=0.25')
                .from('.hero-metrics .metric', { opacity: 0, y: 15, stagger: 0.05 }, '-=0.2')
                .from('.hero-portrait', { opacity: 0, scale: 0.95 }, '-=0.3');

            // Filtra elementos que não estão no hero e que não possuem animações específicas
            // Isso evita conflitos de animação dupla (double-binding) em cards
            const animatedElements = Array.from(document.querySelectorAll('[data-animate]'))
                .filter(element =>
                    !element.closest('#hero') &&
                    !element.classList.contains('skill-card') &&
                    !element.classList.contains('case-card')
                );

            animatedElements.forEach(element => {
                const delay = Number(element.dataset.delay || 0);
                const animationType = element.dataset.animate || 'fade-up';
                const { from, to } = getAnimationConfig(animationType);

                const baseConfig = {
                    opacity: 0,
                    ...from
                };

                const targetConfig = {
                    opacity: 1,
                    ...to,
                    delay,
                    duration: 0.5,
                    ease: 'power2.out',
                    overwrite: true
                };

                if (hasScrollTrigger) {
                    targetConfig.scrollTrigger = {
                        trigger: element,
                        start: 'top 85%',
                        toggleActions: 'play none none reverse'
                    };
                }

                gsap.fromTo(element, baseConfig, targetConfig);
            });

            if (hasScrollTrigger) {
                gsap.to('.hero-portrait', {
                    yPercent: 5,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: '.hero',
                        start: 'top top',
                        end: 'bottom top',
                        scrub: 0.8
                    }
                });

                gsap.utils.toArray('.value-card').forEach((card, index) => {
                    gsap.from(card, {
                        scrollTrigger: {
                            trigger: card,
                            start: 'top 90%',
                            toggleActions: 'play none none reverse'
                        },
                        opacity: 0,
                        y: 20,
                        duration: 0.4,
                        delay: index * 0.08,
                        ease: 'power2.out'
                    });
                });

                // Animação específica para Skill Cards
                gsap.utils.toArray('.skill-card').forEach((card, index) => {
                    gsap.from(card, {
                        scrollTrigger: {
                            trigger: card,
                            start: 'top 88%',
                            toggleActions: 'play none none reverse'
                        },
                        opacity: 0,
                        y: 25,
                        scale: 0.97,
                        duration: 0.5,
                        delay: index * 0.08,
                        ease: 'power2.out'
                    });
                });

                // Animação específica para Case Cards (Projetos)
                gsap.utils.toArray('.case-card').forEach((card, index) => {
                    gsap.from(card, {
                        scrollTrigger: {
                            trigger: card,
                            start: 'top 85%',
                            toggleActions: 'play none none reverse'
                        },
                        opacity: 0,
                        y: 30,
                        duration: 0.6,
                        delay: index * 0.1,
                        ease: 'power2.out'
                    });
                });
            }
        }

        function getAnimationConfig(type) {
            switch (type) {
                case 'fade-left':
                    return { from: { x: 30 }, to: { x: 0 } };
                case 'fade-right':
                    return { from: { x: -30 }, to: { x: 0 } };
                case 'fade-up':
                    return { from: { y: 30 }, to: { y: 0 } };
                case 'fade-down':
                    return { from: { y: -30 }, to: { y: 0 } };
                default:
                    return { from: { y: 30 }, to: { y: 0 } };
            }
        }

        function setupScrollPositionRestoration() {
            // Verifica se é um dispositivo móvel
            const isMobile = window.matchMedia('(max-width: 768px)').matches;
            if (!isMobile) return;

            const navigationEntry = typeof performance.getEntriesByType === 'function'
                ? performance.getEntriesByType('navigation')[0]
                : null;
            const legacyNavigationType = performance.navigation && performance.navigation.type;
            const navigationType = navigationEntry?.type || legacyNavigationType;
            const isBackForwardNavigation =
                navigationType === 'back_forward' ||
                navigationType === performance.navigation?.TYPE_BACK_FORWARD;
            const isReloadNavigation =
                navigationType === 'reload' ||
                navigationType === performance.navigation?.TYPE_RELOAD;

            const hasHashInUrl = window.location.hash && document.querySelector(window.location.hash);
            const shouldRestorePosition = !hasHashInUrl && isBackForwardNavigation;

            if (!shouldRestorePosition || isReloadNavigation) {
                localStorage.removeItem('scrollPosition');
            }

            if (shouldRestorePosition) {
                const savedScrollPosition = localStorage.getItem('scrollPosition');
                if (savedScrollPosition) {
                    setTimeout(() => {
                        window.scrollTo(0, parseInt(savedScrollPosition, 10));
                    }, 10);
                }
            }

            window.addEventListener('beforeunload', () => {
                localStorage.setItem('scrollPosition', window.scrollY.toString());
            });

            let scrollTimeout;
            window.addEventListener('scroll', () => {
                clearTimeout(scrollTimeout);
                scrollTimeout = setTimeout(() => {
                    localStorage.setItem('scrollPosition', window.scrollY.toString());
                }, 250);
            }, { passive: true });
        }
    });
})();

