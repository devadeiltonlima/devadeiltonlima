// Efeito de panning com animação de entrada e saída de conteúdo na timeline
class PanningEffect {
    constructor() {
        this.timelineItems = document.querySelectorAll('.timeline-item');
        this.timelineLine = document.querySelector('.timeline-line');
        this.init();
    }

    init() {
        // Registrar o ScrollTrigger
        gsap.registerPlugin(ScrollTrigger);

        // Configurar animações para cada item da timeline
        this.timelineItems.forEach((item, index) => {
            const tl = gsap.timeline({
                                                scrollTrigger: {
                    trigger: item,
                    start: "top 90%",
                    end: "bottom 10%",
                    scrub: 1,
                    toggleActions: "play none none reverse"
                }
            });

            // Animação de entrada do item
            tl.fromTo(item, 
                {
                    opacity: 0,
                    scale: 0.8,
                    y: 50,
                    rotation: index % 2 === 0 ? -2 : 2
                },
                {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    rotation: 0,
                    duration: 0.8,
                    ease: "power2.out"
                },
                0
            );

            // Animação do conteúdo interno com delay
            const content = item.querySelector('.timeline-content');
            const dot = item.querySelector('.timeline-dot');
            const date = item.querySelector('.timeline-date');
            const title = item.querySelector('h3');
            const description = item.querySelector('p');

            tl.fromTo(content, 
                { opacity: 0, y: 30 },
                { 
                    opacity: 1, 
                    y: 0, 
                    duration: 0.6,
                    ease: "power2.out"
                },
                0.2
            );

            tl.fromTo(dot,
                { scale: 0, boxShadow: "none" },
                { 
                    scale: 1, 
                    boxShadow: "0 0 20px rgba(37, 99, 235, 0.5)",
                    duration: 0.3,
                    ease: "power2.out"
                },
                0.1
            );

            tl.fromTo(date,
                { opacity: 0, y: 20 },
                { 
                    opacity: 1, 
                    y: 0, 
                    duration: 0.4,
                    ease: "power2.out"
                },
                0.3
            );

            tl.fromTo(title,
                { opacity: 0, y: 25 },
                { 
                    opacity: 1, 
                    y: 0, 
                    duration: 0.5,
                    ease: "power2.out"
                },
                0.4
            );

            tl.fromTo(description,
                { opacity: 0, y: 20 },
                { 
                    opacity: 1, 
                    y: 0, 
                    duration: 0.5,
                    ease: "power2.out"
                },
                0.5
            );
        });

        // Animação da linha da timeline
        // Animação da linha da timeline
        if (this.timelineLine) {
            gsap.fromTo(this.timelineLine,
                { scaleY: 0 },
                {
                    scaleY: 1,
                    duration: 2,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: ".timeline-container",
                        start: "top 90%",
                        end: "bottom 10%",
                        scrub: 1
                    }
                }
            );
        }

        // Efeito de parallax para os elementos decorativos
        this.setupParallaxEffects();
    }

    setupParallaxEffects() {
        const parallaxElements = document.querySelectorAll('.parallax-bg, .particle');
        
        parallaxElements.forEach((element, index) => {
            gsap.to(element, {
                y: () => {
                    const rect = element.getBoundingClientRect();
                    const scrollY = window.scrollY;
                    return scrollY * 0.5; // Ajuste a velocidade do parallax aqui
                },
                scrollTrigger: {
                    trigger: ".jornada",
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                },
                ease: "none"
            });
        });
    }
}

// Inicializar o efeito quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    // Verificar se o GSAP e ScrollTrigger estão disponíveis
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        new PanningEffect();
    } else {
        console.error('GSAP ou ScrollTrigger não estão disponíveis');
    }
});

// Atualizar animações quando a janela for redimensionada
window.addEventListener('resize', function() {
    ScrollTrigger.refresh();
});
