// ScrollFloat Component - Efeito de flutuação em scroll usando GASP
// Nota: GSAP deve ser carregado via CDN no HTML

// Função para aguardar GSAP estar disponível
function waitForGSAP(callback) {
  if (typeof gsap !== 'undefined' && gsap.registerPlugin) {
    gsap.registerPlugin(ScrollTrigger);
    callback();
  } else {
    setTimeout(() => waitForGASP(callback), 100);
  }
}

class ScrollFloat {
  constructor(element, options = {}) {
    this.element = element;
    this.options = {
      animationDuration: options.animationDuration || 1,
      ease: options.ease || 'back.inOut(2)',
      scrollStart: options.scrollStart || 'center bottom+=50%',
      scrollEnd: options.scrollEnd || 'bottom bottom-=40%',
      stagger: options.stagger || 0.03,
      containerClassName: options.containerClassName || '',
      textClassName: options.textClassName || '',
      ...options
    };

    this.init();
  }

  init() {
    if (!this.element) return;
    
    // Salvar o texto original
    this.originalText = this.element.textContent || this.element.innerText || '';
    
    // Criar estrutura
    this.createStructure();
    
    // Aplicar animação
    this.setupAnimation();
  }

  createStructure() {
    // Limpar o elemento
    this.element.innerHTML = '';
    
    // Adicionar classes
    this.element.classList.add('scroll-float');
    if (this.options.containerClassName) {
      this.element.classList.add(this.options.containerClassName);
    }

    // Criar container do texto
    const textContainer = document.createElement('span');
    textContainer.classList.add('scroll-float-text');
    if (this.options.textClassName) {
      textContainer.classList.add(this.options.textClassName);
    }

    // Dividir texto em caracteres
    this.chars = this.originalText.split('').map((char, index) => {
      const span = document.createElement('span');
      span.classList.add('char');
      span.textContent = char === ' ' ? '\u00A0' : char; // Usar espaço não-quebrable
      return span;
    });

    // Adicionar caracteres ao container
    this.chars.forEach(char => textContainer.appendChild(char));
    
    // Adicionar container ao elemento
    this.element.appendChild(textContainer);
  }

  setupAnimation() {
    const charElements = this.element.querySelectorAll('.char');
    
    if (charElements.length === 0) return;

    // Verificar se GSAP está disponível
    if (typeof gsap === 'undefined') {
      console.warn('GSAP not available, skipping ScrollFloat animation');
      return;
    }

    // Configurar estado inicial mais sutil para garantir visibilidade
    gsap.set(charElements, {
      opacity: 1,
      yPercent: 0,
      scaleY: 1,
      scaleX: 1,
      transformOrigin: '50% 0%'
    });

    // Configurar animação GSAP com ScrollTrigger
    gsap.fromTo(
      charElements,
      {
        willChange: 'opacity, transform',
        opacity: 0.3,
        yPercent: 50,
        scaleY: 1.2,
        scaleX: 0.9,
        transformOrigin: '50% 0%'
      },
      {
        duration: this.options.animationDuration,
        ease: this.options.ease,
        opacity: 1,
        yPercent: 0,
        scaleY: 1,
        scaleX: 1,
        stagger: this.options.stagger,
        scrollTrigger: {
          trigger: this.element,
          start: this.options.scrollStart,
          end: this.options.scrollEnd,
          scrub: true,
          markers: false, // Mudar para true para debug
          onToggle: self => {
            // Garantir que o texto seja visível mesmo se a animação falhar
            if (!self.isActive) {
              gsap.set(charElements, { opacity: 1 });
            }
          }
        }
      }
    );
  }

  destroy() {
    // Limpar ScrollTrigger
    ScrollTrigger.getAll().forEach(trigger => {
      if (trigger.trigger === this.element) {
        trigger.kill();
      }
    });
  }
}

// Função para inicializar ScrollFloat em elementos específicos
function initializeScrollFloat() {
  // Aguardar que o DOM esteja carregado
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeScrollFloat);
    return;
  }

  // Configurações para diferentes elementos
  const scrollFloatElements = [
    // Títulos das seções
    {
      selector: '.section-title .title-gradient',
      options: {
        animationDuration: 1.2,
        ease: 'back.out(1.7)',
        scrollStart: 'top bottom-=20%',
        scrollEnd: 'center center',
        stagger: 0.05
      }
    },
    // Descrições
    {
      selector: '.about-description, .contact-description',
      options: {
        animationDuration: 0.8,
        ease: 'power2.out',
        scrollStart: 'top bottom-=10%',
        scrollEnd: 'center center+=20%',
        stagger: 0.02
      }
    },
    // Conteúdo do timeline
    {
      selector: '.timeline-content h3, .timeline-content p',
      options: {
        animationDuration: 0.6,
        ease: 'power2.out',
        scrollStart: 'top bottom-=5%',
        scrollEnd: 'center center+=30%',
        stagger: 0.03
      }
    },
    // Labels dos ícones de contato
    {
      selector: '.icon-label',
      options: {
        animationDuration: 0.8,
        ease: 'back.out(1.5)',
        scrollStart: 'top bottom',
        scrollEnd: 'center center',
        stagger: 0.04
      }
    },
    // Código em construção
    {
      selector: '.construction-message',
      options: {
        animationDuration: 1,
        ease: 'power2.out',
        scrollStart: 'top bottom-=10%',
        scrollEnd: 'center center',
        stagger: 0.03
      }
    },
    // Texto do footer
    {
      selector: '.footer-text',
      options: {
        animationDuration: 0.6,
        ease: 'power2.out',
        scrollStart: 'top bottom',
        scrollEnd: 'center center',
        stagger: 0.02
      }
    }
  ];

  // Inicializar ScrollFloat para cada elemento
  scrollFloatElements.forEach(config => {
    const elements = document.querySelectorAll(config.selector);
    elements.forEach(element => {
      // Verificar se o elemento já tem ScrollFloat aplicado
      if (!element.hasAttribute('data-scroll-float')) {
        element.setAttribute('data-scroll-float', 'true');
        new ScrollFloat(element, config.options);
      }
    });
  });
}

// Refresh ScrollTrigger quando necessário
function refreshScrollTrigger() {
  ScrollTrigger.refresh();
}

// Auto-inicializar com delay para garantir que outros scripts carreguem primeiro
waitForGSAP(() => {
  setTimeout(() => {
    initializeScrollFloat();
  }, 800);
});

// Refresh ao redimensionar janela
window.addEventListener('resize', () => {
  setTimeout(refreshScrollTrigger, 300);
});

// Exportar para uso global
window.ScrollFloat = ScrollFloat;
window.initializeScrollFloat = initializeScrollFloat;
window.refreshScrollTrigger = refreshScrollTrigger;
