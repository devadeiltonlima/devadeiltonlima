class Carousel {
  constructor(container, options = {}) {
    // Configurações padrão
    this.defaults = {
      baseWidth: 300,
      autoplay: true,
      autoplayDelay: 3000,
      pauseOnHover: true,
      loop: true,
      round: false,
      items: [
        {
          title: "Projeto Web Full-Stack",
          description: "Sistema completo com backend Python e frontend moderno.",
          id: 1,
          icon: "🌐",
          status: "Em Produção"
        },
        {
          title: "API RESTful",
          description: "API robusta para aplicações móveis e web.",
          id: 2,
          icon: "🔧",
          status: "Em Produção"
        },
        {
          title: "Sistema de Automação",
          description: "Automatização de processos com Python e IA.",
          id: 3,
          icon: "🤖",
          status: "Em Produção"
        },
        {
          title: "Dashboard Analytics",
          description: "Visualização de dados em tempo real.",
          id: 4,
          icon: "📊",
          status: "Em Produção"
        },
        {
          title: "App Mobile",
          description: "Aplicativo mobile com interface moderna.",
          id: 5,
          icon: "📱",
          status: "Em Produção"
        }
      ]
    };

    this.options = { ...this.defaults, ...options };
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    
    if (!this.container) {
      console.error('Carousel container not found');
      return;
    }

    this.currentIndex = 0;
    this.isHovered = false;
    this.autoplayTimer = null;
    this.dragState = {
      isDragging: false,
      startX: 0,
      currentX: 0,
      startTime: 0
    };

    this.init();
  }

  init() {
    this.createStructure();
    this.bindEvents();
    if (this.options.autoplay) {
      this.startAutoplay();
    }
    this.updateCarousel();
  }

  createStructure() {
    const containerPadding = 16;
    const itemWidth = this.options.baseWidth - containerPadding * 2;
    
    this.container.className = `carousel-container ${this.options.round ? 'round' : ''}`;
    this.container.style.width = `${this.options.baseWidth}px`;
    
    if (this.options.round) {
      this.container.style.height = `${this.options.baseWidth}px`;
      this.container.style.borderRadius = '50%';
    }

    // Criar track
    const track = document.createElement('div');
    track.className = 'carousel-track';
    track.style.width = `${itemWidth}px`;
    track.style.gap = '16px';

    // Adicionar itens
    this.options.items.forEach((item, index) => {
      const itemElement = this.createItem(item, itemWidth);
      track.appendChild(itemElement);
    });

    // Criar indicadores
    const indicatorsContainer = document.createElement('div');
    indicatorsContainer.className = `carousel-indicators-container ${this.options.round ? 'round' : ''}`;
    
    const indicators = document.createElement('div');
    indicators.className = 'carousel-indicators';
    
    this.options.items.forEach((_, index) => {
      const indicator = document.createElement('div');
      indicator.className = `carousel-indicator ${index === 0 ? 'active' : 'inactive'}`;
      indicator.addEventListener('click', () => this.goToSlide(index));
      indicators.appendChild(indicator);
    });

    indicatorsContainer.appendChild(indicators);

    this.container.innerHTML = '';
    this.container.appendChild(track);
    this.container.appendChild(indicatorsContainer);

    this.track = track;
    this.indicators = indicators.querySelectorAll('.carousel-indicator');
  }

  createItem(item, width) {
    const itemElement = document.createElement('div');
    itemElement.className = `carousel-item ${this.options.round ? 'round' : ''}`;
    itemElement.style.width = `${width}px`;
    
    if (this.options.round) {
      itemElement.style.height = `${width}px`;
      itemElement.style.borderRadius = '50%';
    } else {
      itemElement.style.height = '100%';
    }

    itemElement.innerHTML = `
      <div class="carousel-item-header ${this.options.round ? 'round' : ''}">
        <span class="carousel-icon-container">
          <i data-lucide="${item.icon}" class="carousel-icon"></i>
        </span>
        ${!this.options.round ? `<div class="project-status">${item.status}</div>` : ''}
      </div>
      <div class="carousel-item-content">
        <div class="carousel-item-title">${item.title}</div>
        <p class="carousel-item-description">${item.description}</p>
      </div>
    `;


    return itemElement;
  }

  bindEvents() {
    if (this.options.pauseOnHover) {
      this.container.addEventListener('mouseenter', () => {
        this.isHovered = true;
        this.stopAutoplay();
      });

      this.container.addEventListener('mouseleave', () => {
        this.isHovered = false;
        if (this.options.autoplay) {
          this.startAutoplay();
        }
      });
    }

    // Touch/Mouse events para drag
    this.track.addEventListener('mousedown', this.handleStart.bind(this));
    this.track.addEventListener('touchstart', this.handleStart.bind(this));
    
    document.addEventListener('mousemove', this.handleMove.bind(this));
    document.addEventListener('touchmove', this.handleMove.bind(this));
    
    document.addEventListener('mouseup', this.handleEnd.bind(this));
    document.addEventListener('touchend', this.handleEnd.bind(this));

    // Prevent default drag behavior
    this.track.addEventListener('dragstart', e => e.preventDefault());
  }

  handleStart(e) {
    this.dragState.isDragging = true;
    this.dragState.startX = e.type === 'mousedown' ? e.clientX : e.touches[0].clientX;
    this.dragState.startTime = Date.now();
    this.track.style.cursor = 'grabbing';
    this.stopAutoplay();
  }

  handleMove(e) {
    if (!this.dragState.isDragging) return;
    
    e.preventDefault();
    this.dragState.currentX = e.type === 'mousemove' ? e.clientX : e.touches[0].clientX;
    const diff = this.dragState.currentX - this.dragState.startX;
    
    // Aplicar transformação visual durante o drag
    const itemWidth = this.options.baseWidth - 32;
    const offset = -(this.currentIndex * (itemWidth + 16)) + diff;
    this.track.style.transform = `translateX(${offset}px)`;
  }

  handleEnd(e) {
    if (!this.dragState.isDragging) return;
    
    this.dragState.isDragging = false;
    this.track.style.cursor = 'grab';
    
    const offset = this.dragState.currentX - this.dragState.startX;
    const velocity = Math.abs(offset) / (Date.now() - this.dragState.startTime);
    
    if (offset < -50 || velocity > 0.5) {
      this.next();
    } else if (offset > 50 || velocity > 0.5) {
      this.prev();
    } else {
      this.updateCarousel();
    }

    if (this.options.autoplay && !this.isHovered) {
      this.startAutoplay();
    }
  }

  updateCarousel() {
    const itemWidth = this.options.baseWidth - 32;
    const offset = -(this.currentIndex * (itemWidth + 16));
    
    this.track.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    this.track.style.transform = `translateX(${offset}px)`;

    // Atualizar indicadores
    this.indicators.forEach((indicator, index) => {
      indicator.className = `carousel-indicator ${index === this.currentIndex ? 'active' : 'inactive'}`;
    });

    // Remover transição após animação
    setTimeout(() => {
      this.track.style.transition = '';
    }, 300);
  }

  next() {
    if (this.options.loop) {
      this.currentIndex = (this.currentIndex + 1) % this.options.items.length;
    } else {
      this.currentIndex = Math.min(this.currentIndex + 1, this.options.items.length - 1);
    }
    this.updateCarousel();
  }

  prev() {
    if (this.options.loop) {
      this.currentIndex = this.currentIndex === 0 ? this.options.items.length - 1 : this.currentIndex - 1;
    } else {
      this.currentIndex = Math.max(this.currentIndex - 1, 0);
    }
    this.updateCarousel();
  }

  goToSlide(index) {
    this.currentIndex = index;
    this.updateCarousel();
  }

  startAutoplay() {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
    }
    
    this.autoplayTimer = setInterval(() => {
      if (!this.isHovered && !this.dragState.isDragging) {
        this.next();
      }
    }, this.options.autoplayDelay);
  }

  stopAutoplay() {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
      this.autoplayTimer = null;
    }
  }

  destroy() {
    this.stopAutoplay();
    this.container.innerHTML = '';
  }
}

// Export para uso global
window.Carousel = Carousel;
