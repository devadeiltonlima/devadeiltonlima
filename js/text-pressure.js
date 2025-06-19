// TextPressure Component - Efeito de pressão no texto baseado na proximidade do cursor
class TextPressure {
  constructor(element, options = {}) {
    this.element = element;
    this.options = {
      text: element.textContent || 'Text',
      fontFamily: options.fontFamily || 'Orbitron, monospace',
      fontUrl: options.fontUrl || null,
      
      width: options.width !== undefined ? options.width : true,
      weight: options.weight !== undefined ? options.weight : true,
      italic: options.italic !== undefined ? options.italic : false,
      alpha: options.alpha !== undefined ? options.alpha : false,
      
      flex: options.flex !== undefined ? options.flex : true,
      stroke: options.stroke !== undefined ? options.stroke : false,
      scale: options.scale !== undefined ? options.scale : false,
      
      textColor: options.textColor || '#FFFFFF',
      strokeColor: options.strokeColor || '#8b5cf6',
      className: options.className || '',
      
      minFontSize: options.minFontSize || 24,
    };

    this.mouseRef = { x: 0, y: 0 };
    this.cursorRef = { x: 0, y: 0 };
    this.spansRef = [];
    this.chars = this.options.text.split('');
    this.isActive = false;

    this.init();
  }

  init() {
    // Criar estrutura do componente
    this.createStructure();
    this.setupEventListeners();
    this.setInitialPosition();
    this.startAnimation();
  }

  createStructure() {
    // Salvar o texto original
    const originalText = this.element.textContent;
    
    // Limpar o elemento
    this.element.innerHTML = '';
    
    // Adicionar CSS dinâmico se necessário
    this.addDynamicCSS();
    
    // Criar spans para cada caractere
    this.chars.forEach((char, i) => {
      const span = document.createElement('span');
      span.textContent = char;
      span.style.display = 'inline-block';
      span.style.color = this.options.textColor;
      span.style.transition = 'all 0.1s ease-out';
      span.setAttribute('data-char', char);
      
      this.spansRef.push(span);
      this.element.appendChild(span);
    });

    // Aplicar classes e estilos
    this.element.style.fontFamily = this.options.fontFamily;
    this.element.style.userSelect = 'none';
    this.element.style.cursor = 'default';
    
    if (this.options.flex) {
      this.element.style.display = 'flex';
      this.element.style.justifyContent = 'space-between';
    }
  }

  addDynamicCSS() {
    if (this.options.fontUrl && !document.querySelector(`style[data-font="${this.options.fontFamily}"]`)) {
      const style = document.createElement('style');
      style.setAttribute('data-font', this.options.fontFamily);
      style.textContent = `
        @font-face {
          font-family: '${this.options.fontFamily}';
          src: url('${this.options.fontUrl}');
          font-style: normal;
        }
      `;
      document.head.appendChild(style);
    }

    // CSS para stroke effect
    if (this.options.stroke) {
      const strokeCSS = `
        .text-pressure-stroke span {
          position: relative;
        }
        .text-pressure-stroke span::after {
          content: attr(data-char);
          position: absolute;
          left: 0;
          top: 0;
          color: transparent;
          z-index: -1;
          -webkit-text-stroke-width: 2px;
          -webkit-text-stroke-color: ${this.options.strokeColor};
        }
      `;
      
      if (!document.querySelector('style[data-text-pressure-stroke]')) {
        const style = document.createElement('style');
        style.setAttribute('data-text-pressure-stroke', 'true');
        style.textContent = strokeCSS;
        document.head.appendChild(style);
      }
      
      this.element.classList.add('text-pressure-stroke');
    }
  }

  setupEventListeners() {
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleTouchMove = this.handleTouchMove.bind(this);

    // Detectar se é um dispositivo móvel
    this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    // Só adicionar listeners em desktop
    if (!this.isMobile) {
      window.addEventListener('mousemove', this.handleMouseMove);
      window.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    }
  }

  handleMouseMove(e) {
    this.cursorRef.x = e.clientX;
    this.cursorRef.y = e.clientY;
  }

  handleTouchMove(e) {
    const t = e.touches[0];
    this.cursorRef.x = t.clientX;
    this.cursorRef.y = t.clientY;
  }

  setInitialPosition() {
    if (this.element) {
      const rect = this.element.getBoundingClientRect();
      this.mouseRef.x = rect.left + rect.width / 2;
      this.mouseRef.y = rect.top + rect.height / 2;
      this.cursorRef.x = this.mouseRef.x;
      this.cursorRef.y = this.mouseRef.y;
    }
  }

  dist(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  startAnimation() {
    const animate = () => {
      // Só animar em desktop
      if (!this.isMobile) {
        this.mouseRef.x += (this.cursorRef.x - this.mouseRef.x) / 15;
        this.mouseRef.y += (this.cursorRef.y - this.mouseRef.y) / 15;

        if (this.element) {
          const elementRect = this.element.getBoundingClientRect();
          const maxDist = Math.max(elementRect.width / 2, 100);

          this.spansRef.forEach((span) => {
            if (!span) return;

            const rect = span.getBoundingClientRect();
            const charCenter = {
              x: rect.x + rect.width / 2,
              y: rect.y + rect.height / 2,
            };

            const d = this.dist(this.mouseRef, charCenter);

            const getAttr = (distance, minVal, maxVal) => {
              const val = maxVal - Math.abs((maxVal * distance) / maxDist);
              return Math.max(minVal, val + minVal);
            };

            const wdth = this.options.width ? Math.floor(getAttr(d, 5, 200)) : 100;
            const wght = this.options.weight ? Math.floor(getAttr(d, 100, 900)) : 400;
            const italVal = this.options.italic ? getAttr(d, 0, 1).toFixed(2) : 0;
            const alphaVal = this.options.alpha ? getAttr(d, 0, 1).toFixed(2) : 1;

            span.style.opacity = alphaVal;
            span.style.fontVariationSettings = `'wght' ${wght}, 'wdth' ${wdth}, 'ital' ${italVal}`;
            
            // Fallback para fontes que não suportam font-variation-settings
            span.style.fontWeight = wght;
          });
        }
      }

      this.animationId = requestAnimationFrame(animate);
    };

    animate();
  }

  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    
    if (!this.isMobile) {
      window.removeEventListener('mousemove', this.handleMouseMove);
      window.removeEventListener('touchmove', this.handleTouchMove);
    }
  }
}

// Função para inicializar TextPressure em elementos específicos
function initializeTextPressure() {
  // Aguardar que o DOM esteja carregado
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeTextPressure);
    return;
  }

  // Elementos que devem ter o efeito TextPressure (exceto o typing text que é gerenciado separadamente)
  const textPressureElements = [
    // Logo da navegação
    {
      selector: '.logo-text',
      options: {
        fontFamily: 'Orbitron, monospace',
        weight: true,
        width: false,
        italic: false,
        alpha: false,
        textColor: '#8b5cf6',
        minFontSize: 18
      }
    },
    // Títulos das seções
    {
      selector: '.title-gradient',
      options: {
        fontFamily: 'Orbitron, monospace',
        weight: true,
        width: true,
        italic: false,
        alpha: false,
        textColor: 'inherit',
        minFontSize: 24
      }
    }
  ];

  // Inicializar TextPressure para cada elemento
  textPressureElements.forEach(config => {
    const elements = document.querySelectorAll(config.selector);
    elements.forEach(element => {
      // Verificar se o elemento já tem TextPressure aplicado
      if (!element.hasAttribute('data-text-pressure')) {
        element.setAttribute('data-text-pressure', 'true');
        new TextPressure(element, config.options);
      }
    });
  });
}

// Auto-inicializar quando o DOM estiver carregado (com delay para evitar conflitos)
setTimeout(() => {
  initializeTextPressure();
}, 500);

// Também exportar para uso manual
window.TextPressure = TextPressure;
window.initializeTextPressure = initializeTextPressure;
