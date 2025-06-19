class MagnetLines {
    constructor(containerId, options = {}) {
        this.container = typeof containerId === 'string' 
            ? document.getElementById(containerId) 
            : containerId;
        
        if (!this.container) {
            console.error('MagnetLines: Container not found');
            return;
        }

        this.options = {
            rows: options.rows || 10,           // Reduzido de 15 para 10
            columns: options.columns || 10,     // Reduzido de 15 para 10
            lineColor: options.lineColor || '#8b5cf6',
            lineWidth: options.lineWidth || '2px',
            lineHeight: options.lineHeight || '20px',
            baseAngle: options.baseAngle || 0,
            influenceRadius: options.influenceRadius || 300, // Nova opção: raio de influência
            throttleDelay: options.throttleDelay || 30,      // Limitar a 30ms entre updates
            ...options
        };

        // Variáveis para throttling e animação
        this.lastUpdate = 0;
        this.pendingUpdate = false;
        this.pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        this.itemCache = []; // Cache para armazenar elementos e suas posições
        
        this.init();
    }

    init() {
        this.createGrid();
        this.setupEventListeners();
        this.initializeRotations();
    }

    createGrid() {
        this.container.innerHTML = '';
        this.container.className = 'magnetLines-container';
        
        // Configurar o container
        this.container.style.display = 'grid';
        this.container.style.gridTemplateColumns = `repeat(${this.options.columns}, 1fr)`;
        this.container.style.gridTemplateRows = `repeat(${this.options.rows}, 1fr)`;
        this.container.style.width = '100vw';
        this.container.style.height = '100vh';
        this.container.style.position = 'fixed';
        this.container.style.top = '0';
        this.container.style.left = '0';
        this.container.style.zIndex = '-1';
        this.container.style.pointerEvents = 'none';
        this.container.style.justifyItems = 'center';
        this.container.style.alignItems = 'center';

        const total = this.options.rows * this.options.columns;
        this.itemCache = []; // Limpar cache ao criar grid
        
        for (let i = 0; i < total; i++) {
            const span = document.createElement('span');
            span.style.display = 'block';
            span.style.backgroundColor = this.options.lineColor;
            span.style.width = this.options.lineWidth;
            span.style.height = this.options.lineHeight;
            span.style.transformOrigin = 'center';
            span.style.willChange = 'transform';
            span.style.transform = `rotate(${this.options.baseAngle}deg)`;
            span.style.opacity = '0.6';
            
            this.container.appendChild(span);
        }
    }

    setupEventListeners() {
        this.onPointerMove = this.onPointerMove.bind(this);
        window.addEventListener('pointermove', this.onPointerMove);
        window.addEventListener('resize', this.handleResize.bind(this));
    }

    onPointerMove(event) {
        // Atualizar posição do ponteiro
        this.pointer = { x: event.clientX, y: event.clientY };
        
        // Implementar throttling
        const now = Date.now();
        if (now - this.lastUpdate >= this.options.throttleDelay) {
            this.lastUpdate = now;
            this.updateRotations();
        } else if (!this.pendingUpdate) {
            // Agendar uma atualização se ainda não houver uma pendente
            this.pendingUpdate = true;
            requestAnimationFrame(() => {
                this.lastUpdate = Date.now();
                this.updateRotations();
                this.pendingUpdate = false;
            });
        }
    }

    updateRotations() {
        const items = this.container.querySelectorAll('span');
        const influenceRadius = this.options.influenceRadius;
        
        // Inicializar cache de posições se necessário
        if (this.itemCache.length === 0) {
            items.forEach((item) => {
                const rect = item.getBoundingClientRect();
                const centerX = rect.x + rect.width / 2;
                const centerY = rect.y + rect.height / 2;
                
                this.itemCache.push({
                    element: item,
                    centerX,
                    centerY
                });
            });
        }
        
        // Atualizar apenas os itens dentro do raio de influência
        this.itemCache.forEach((item) => {
            const dx = this.pointer.x - item.centerX;
            const dy = this.pointer.y - item.centerY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance <= influenceRadius) {
                // Calcular ângulo apenas para elementos próximos do cursor
                const b = dx;
                const a = dy;
                const c = distance || 1;
                const r = (Math.acos(b / c) * 180) / Math.PI * (this.pointer.y > item.centerY ? 1 : -1);
                
                // Ajuste suave baseado na distância
                const influence = 1 - (distance / influenceRadius);
                const angle = r * influence + this.options.baseAngle * (1 - influence);
                
                item.element.style.transform = `rotate(${angle}deg)`;
            } else if (item.element.style.transform !== `rotate(${this.options.baseAngle}deg)`) {
                // Retornar ao ângulo base para itens fora do raio de influência
                item.element.style.transform = `rotate(${this.options.baseAngle}deg)`;
            }
        });
    }

    initializeRotations() {
        // Inicializar cache de posições
        this.itemCache = [];
        // Definir ângulo base para todos os elementos
        const items = this.container.querySelectorAll('span');
        items.forEach(item => {
            item.style.transform = `rotate(${this.options.baseAngle}deg)`;
        });
    }

    handleResize() {
        // Limpar o cache ao redimensionar
        this.itemCache = [];
        
        // Recriar o grid ao redimensionar
        this.createGrid();
        this.initializeRotations();
    }

    updateColors() {
        const isLightTheme = document.body.classList.contains('light-theme');
        const color = isLightTheme ? '#8b5cf6' : '#06b6d4';
        
        const items = this.container.querySelectorAll('span');
        items.forEach(item => {
            item.style.backgroundColor = color;
        });
    }

    destroy() {
        if (this.onPointerMove) {
            window.removeEventListener('pointermove', this.onPointerMove);
        }
        window.removeEventListener('resize', this.handleResize);
        
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
}

// Inicializar o sistema responsivo
document.addEventListener('DOMContentLoaded', () => {
    let magnetLines = null;
    let particleSystem = null;

    function checkScreenSize() {
        const isMobile = window.innerWidth <= 768;
        
        if (isMobile) {
            // Mobile: usar partículas
            if (magnetLines) {
                magnetLines.destroy();
                magnetLines = null;
            }
            
            // Mostrar canvas de partículas
            const canvas = document.getElementById('particlesCanvas');
            if (canvas) {
                canvas.style.display = 'block';
            }
            
        } else {
            // Desktop: usar MagnetLines
            const canvas = document.getElementById('particlesCanvas');
            if (canvas) {
                canvas.style.display = 'none';
            }
            
            if (!magnetLines) {
                // Criar container para MagnetLines se não existir
                let magnetContainer = document.getElementById('magnetLinesContainer');
                if (!magnetContainer) {
                    magnetContainer = document.createElement('div');
                    magnetContainer.id = 'magnetLinesContainer';
                    document.body.appendChild(magnetContainer);
                }
                
                magnetLines = new MagnetLines(magnetContainer, {
                    rows: 12,                  // Reduzido de 20 para 12
                    columns: 15,               // Reduzido de 25 para 15
                    lineColor: document.body.classList.contains('light-theme') ? '#8b5cf6' : '#06b6d4',
                    lineWidth: '1.5px',
                    lineHeight: '15px',
                    baseAngle: 0,
                    influenceRadius: 300,      // Limitar o raio de influência
                    throttleDelay: 30          // Limitando a frequência das atualizações
                });
            }
        }
    }

    // Verificar tamanho inicial
    checkScreenSize();

    // Verificar redimensionamento com throttling
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(checkScreenSize, 200);
    });

    // Atualizar cores quando o tema mudar
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            setTimeout(() => {
                if (magnetLines) {
                    magnetLines.updateColors();
                }
            }, 100);
        });
    }
});
