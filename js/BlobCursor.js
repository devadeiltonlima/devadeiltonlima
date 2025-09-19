class BlobCursor {
  constructor(options = {}) {
    this.blobType = options.blobType || "circle";
    this.fillColor = options.fillColor || "#5227FF";
    this.trailCount = options.trailCount || 3;
    // Tamanhos menores e responsivos
    this.baseSizes = options.sizes || [40, 80, 50];
    this.baseInnerSizes = options.innerSizes || [15, 25, 18];
    this.innerColor = options.innerColor || "rgba(255,255,255,0.8)";
    this.opacities = options.opacities || [0.6, 0.6, 0.6];
    this.shadowColor = options.shadowColor || "rgba(0,0,0,0.75)";
    this.shadowBlur = options.shadowBlur || 5;
    this.shadowOffsetX = options.shadowOffsetX || 10;
    this.shadowOffsetY = options.shadowOffsetY || 10;
    this.filterId = options.filterId || "blob";
    this.filterStdDeviation = options.filterStdDeviation || 20;
    this.filterColorMatrixValues = options.filterColorMatrixValues || "1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 35 -10";
    this.useFilter = options.useFilter !== false;
    this.fastDuration = options.fastDuration || 0.1;
    this.slowDuration = options.slowDuration || 0.5;
    this.fastEase = options.fastEase || "power3.out";
    this.slowEase = options.slowEase || "power1.out";
    this.zIndex = options.zIndex || 100;

    this.container = null;
    this.blobs = [];
    this.offset = { left: 0, top: 0 };
    this.isVisible = true; // Controla a visibilidade dos blobs
    this.hideTimeout = null; // Timeout para atraso no desaparecimento

    // Calcular tamanhos responsivos iniciais
    this.updateResponsiveSizes();
    this.init();
  }

  // Função para calcular tamanhos responsivos
  updateResponsiveSizes() {
    const screenWidth = window.innerWidth;
    let scaleFactor = 1;

    if (screenWidth <= 768) {
      // Mobile: reduzir para 70%
      scaleFactor = 0.7;
    } else if (screenWidth <= 1024) {
      // Tablet: reduzir para 85%
      scaleFactor = 0.85;
    }
    // Desktop: manter tamanho original (scaleFactor = 1)

    this.sizes = this.baseSizes.map(size => Math.round(size * scaleFactor));
    this.innerSizes = this.baseInnerSizes.map(size => Math.round(size * scaleFactor));
  }

  init() {
    // Desativa o efeito em telas menores que 768px (tablets e celulares)
    if (window.innerWidth <= 768) {
      return;
    }

    this.createContainer();
    this.createFilter();
    this.createBlobs();
    this.bindEvents();
  }

  createContainer() {
    this.container = document.createElement('div');
    this.container.className = 'blob-container';
    this.container.style.position = 'fixed';
    this.container.style.top = '0';
    this.container.style.left = '0';
    this.container.style.width = '100%';
    this.container.style.height = '100%';
    this.container.style.zIndex = this.zIndex;
    this.container.style.pointerEvents = 'none';
    document.body.appendChild(this.container);
  }

  createFilter() {
    if (!this.useFilter) return;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.position = 'absolute';
    svg.style.width = '0';
    svg.style.height = '0';

    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.id = this.filterId;

    const blur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
    blur.setAttribute('in', 'SourceGraphic');
    blur.setAttribute('result', 'blur');
    blur.setAttribute('stdDeviation', this.filterStdDeviation);

    const colorMatrix = document.createElementNS('http://www.w3.org/2000/svg', 'feColorMatrix');
    colorMatrix.setAttribute('in', 'blur');
    colorMatrix.setAttribute('values', this.filterColorMatrixValues);

    filter.appendChild(blur);
    filter.appendChild(colorMatrix);
    svg.appendChild(filter);
    this.container.appendChild(svg);
  }

  createBlobs() {
    const blobMain = document.createElement('div');
    blobMain.className = 'blob-main';
    if (this.useFilter) {
      blobMain.style.filter = `url(#${this.filterId})`;
    }

    for (let i = 0; i < this.trailCount; i++) {
      const blob = document.createElement('div');
      blob.className = 'blob';
      blob.style.width = `${this.sizes[i]}px`;
      blob.style.height = `${this.sizes[i]}px`;
      blob.style.borderRadius = this.blobType === "circle" ? "50%" : "0%";
      blob.style.backgroundColor = this.fillColor;
      blob.style.opacity = this.opacities[i];
      blob.style.boxShadow = `${this.shadowOffsetX}px ${this.shadowOffsetY}px ${this.shadowBlur}px 0 ${this.shadowColor}`;
      // Definir escala inicial
      blob.style.transform = 'translate(-50%, -50%) scale(1)';

      const innerDot = document.createElement('div');
      innerDot.className = 'inner-dot';
      innerDot.style.width = `${this.innerSizes[i]}px`;
      innerDot.style.height = `${this.innerSizes[i]}px`;
      innerDot.style.top = `${(this.sizes[i] - this.innerSizes[i]) / 2}px`;
      innerDot.style.left = `${(this.sizes[i] - this.innerSizes[i]) / 2}px`;
      innerDot.style.backgroundColor = this.innerColor;
      innerDot.style.borderRadius = this.blobType === "circle" ? "50%" : "0%";

      blob.appendChild(innerDot);
      blobMain.appendChild(blob);
      this.blobs.push(blob);
    }

    this.container.appendChild(blobMain);
  }

  updateOffset() {
    if (!this.container) return { left: 0, top: 0 };
    const rect = this.container.getBoundingClientRect();
    this.offset = { left: rect.left, top: rect.top };
    return this.offset;
  }

  handleMove = (e) => {
    this.updateOffset();
    const x = e.clientX || (e.touches && e.touches[0].clientX);
    const y = e.clientY || (e.touches && e.touches[0].clientY);

    // Verificar se está sobre elemento clicável
    const elementAtPoint = document.elementFromPoint(x, y);
    const isClickable = this.isElementClickable(elementAtPoint);

    if (isClickable && this.isVisible) {
      this.hideBlobs();
    } else if (!isClickable && !this.isVisible) {
      this.showBlobs();
    }

    // Só animar se estiver visível
    if (this.isVisible) {
      this.blobs.forEach((blob, i) => {
        if (!blob) return;
        const isLead = i === 0;
        gsap.to(blob, {
          x: x - this.offset.left,
          y: y - this.offset.top,
          duration: isLead ? this.fastDuration : this.slowDuration,
          ease: isLead ? this.fastEase : this.slowEase,
        });
      });
    }
  };

  // Verificar se um elemento é clicável
  isElementClickable(element) {
    if (!element) return false;

    const computedStyle = window.getComputedStyle(element);
    const cursor = computedStyle.cursor;

    // Verificar se o cursor é pointer ou se o elemento tem event listeners de clique
    if (cursor === 'pointer') return true;

    // Verificar se é um link, botão ou elemento com onclick
    if (element.tagName === 'A' ||
        element.tagName === 'BUTTON' ||
        element.onclick ||
        element.getAttribute('role') === 'button' ||
        element.classList.contains('clickable')) {
      return true;
    }

    // Verificar se tem data attributes que indicam interatividade
    if (element.hasAttribute('data-clickable') ||
        element.hasAttribute('onclick') ||
        element.hasAttribute('href')) {
      return true;
    }

    return false;
  }

  // Ocultar os blobs com animação suave
  hideBlobs() {
    this.isVisible = false;

    // Limpar timeout anterior se existir
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
    }

    // Adicionar delay pequeno antes de ocultar para evitar flickering
    this.hideTimeout = setTimeout(() => {
      this.blobs.forEach((blob, i) => {
        if (!blob) return;
        gsap.to(blob, {
          scale: 0,
          opacity: 0,
          duration: 0.2,
          ease: "power2.out",
        });
      });
    }, 50);
  }

  // Mostrar os blobs com animação suave
  showBlobs() {
    this.isVisible = true;

    // Limpar timeout se existir
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }

    this.blobs.forEach((blob, i) => {
      if (!blob) return;
      gsap.to(blob, {
        scale: 1,
        opacity: this.opacities[i],
        duration: 0.3,
        ease: "power2.out",
      });
    });
  }

  bindEvents() {
    document.addEventListener('mousemove', this.handleMove);
    document.addEventListener('touchmove', this.handleMove);
    window.addEventListener('resize', () => {
      this.updateOffset();
      this.updateResponsiveSizes();
      this.updateBlobSizes();
    });
  }

  // Função para atualizar tamanhos dos blobs quando a tela for redimensionada
  updateBlobSizes() {
    this.blobs.forEach((blob, i) => {
      if (!blob) return;

      // Atualizar tamanho do blob principal
      blob.style.width = `${this.sizes[i]}px`;
      blob.style.height = `${this.sizes[i]}px`;

      // Atualizar tamanho do inner dot
      const innerDot = blob.querySelector('.inner-dot');
      if (innerDot) {
        innerDot.style.width = `${this.innerSizes[i]}px`;
        innerDot.style.height = `${this.innerSizes[i]}px`;
        innerDot.style.top = `${(this.sizes[i] - this.innerSizes[i]) / 2}px`;
        innerDot.style.left = `${(this.sizes[i] - this.innerSizes[i]) / 2}px`;
      }
    });
  }

  destroy() {
    // Limpar timeout se existir
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }

    if (this.container) {
      document.body.removeChild(this.container);
    }
    document.removeEventListener('mousemove', this.handleMove);
    document.removeEventListener('touchmove', this.touchMove);
    window.removeEventListener('resize', () => {
      this.updateOffset();
      this.updateResponsiveSizes();
      this.updateBlobSizes();
    });
  }
}

// Para usar: new BlobCursor({ /* opções */ });
