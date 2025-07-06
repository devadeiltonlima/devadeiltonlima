// Sistema de partículas moderno para o novo design
class ParticleSystem {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error('Container de partículas não encontrado:', containerId);
            return;
        }
        
        this.canvas = document.createElement('canvas');
        this.container.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        
        this.particles = [];
        this.mouse = { x: null, y: null, radius: 180 };
        this.isMobile = window.innerWidth <= 768;
        
        this.setupCanvas();
        this.createParticles();
        this.setupEventListeners();
        this.animate();
    }
    
    setupCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        this.canvas.style.position = 'absolute';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.pointerEvents = 'none';
    }
    
    createParticles() {
        // Reduzindo quantidade de partículas para um visual mais limpo
        const particleCount = this.isMobile 
            ? Math.min(30, Math.floor((this.canvas.width * this.canvas.height) / 30000))
            : Math.min(60, Math.floor((this.canvas.width * this.canvas.height) / 25000));
            
        this.particles = [];
        
        // Cores do tema atualizadas
        const colors = ['#3AAFFF', '#F8A100', '#ffffff'];
        
        for (let i = 0; i < particleCount; i++) {
            // Partículas menores para visual mais suave
            const size = Math.random() * (this.isMobile ? 1.5 : 2) + 0.5;
            const x = Math.random() * (this.canvas.width - size * 2) + size;
            const y = Math.random() * (this.canvas.height - size * 2) + size;
            // Movimento mais lento e suave
            const directionX = Math.random() * 0.3 - 0.15;
            const directionY = Math.random() * 0.3 - 0.15;
            const color = colors[Math.floor(Math.random() * colors.length)];
            // Opacidade mais baixa para efeito mais sutil
            const opacity = Math.random() * 0.3 + 0.15;
            
            this.particles.push({
                x,
                y,
                size,
                directionX,
                directionY,
                color,
                opacity,
                originalOpacity: opacity,
                pulsate: Math.random() > 0.7, // Algumas partículas pulsam
                pulseSpeed: 0.01 + Math.random() * 0.02,
                pulseAmount: 0,
                pulseDirection: 1
            });
        }
    }
    
    setupEventListeners() {
        window.addEventListener('resize', () => {
            this.isMobile = window.innerWidth <= 768;
            this.setupCanvas();
            this.createParticles();
        });
        
        // Eventos de mouse/touch
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = event.clientX;
            this.mouse.y = event.clientY;
        });
        
        document.addEventListener('mouseout', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
        
        // Suporte para dispositivos touch
        document.addEventListener('touchmove', (event) => {
            if (event.touches[0]) {
                this.mouse.x = event.touches[0].clientX;
                this.mouse.y = event.touches[0].clientY;
            }
        }, { passive: true });
        
        document.addEventListener('touchend', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            
            // Efeito de pulsação suave para algumas partículas
            if (p.pulsate) {
                p.pulseAmount += p.pulseSpeed * p.pulseDirection;
                if (p.pulseAmount > 0.5) p.pulseDirection = -1;
                if (p.pulseAmount < 0) p.pulseDirection = 1;
                
                p.opacity = p.originalOpacity + p.pulseAmount * 0.1;
                p.size = p.size + p.pulseAmount * 0.3;
            }
            
            // Desenhar partícula com brilho sutil
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.opacity;
            this.ctx.fill();
            
            // Adicionar brilho sutil (glow)
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.opacity * 0.2;
            this.ctx.fill();
            
            // Atualizar posição com movimento mais suave
            p.x += p.directionX;
            p.y += p.directionY;
            
            // Verificar limites da tela com transição suave
            if (p.x < 0) {
                p.x = 0;
                p.directionX = Math.abs(p.directionX) * 0.7;
            } else if (p.x > this.canvas.width) {
                p.x = this.canvas.width;
                p.directionX = -Math.abs(p.directionX) * 0.7;
            }
            
            if (p.y < 0) {
                p.y = 0;
                p.directionY = Math.abs(p.directionY) * 0.7;
            } else if (p.y > this.canvas.height) {
                p.y = this.canvas.height;
                p.directionY = -Math.abs(p.directionY) * 0.7;
            }
            
            // Interação com o mouse mais suave
            if (this.mouse.x !== null && this.mouse.y !== null) {
                const dx = p.x - this.mouse.x;
                const dy = p.y - this.mouse.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const mouseRadius = this.isMobile ? 120 : 180;
                
                if (distance < mouseRadius) {
                    // Interação mais suave, mais natural
                    const force = (mouseRadius - distance) / mouseRadius;
                    const directionX = dx / distance;
                    const directionY = dy / distance;
                    
                    // Movimento mais suave e gradual
                    p.x += directionX * force * 1.2;
                    p.y += directionY * force * 1.2;
                    p.opacity = Math.min(p.originalOpacity * 1.5, 0.7); // Limite de opacidade
                } else if (distance < mouseRadius * 1.5) {
                    // Transição suave de volta ao normal
                    const normalizeFactor = 1 - ((distance - mouseRadius) / mouseRadius);
                    p.opacity = p.originalOpacity + (normalizeFactor * 0.3);
                } else {
                    p.opacity = p.pulsate ? p.opacity : p.originalOpacity;
                }
            } else {
                p.opacity = p.pulsate ? p.opacity : p.originalOpacity;
            }
            
            // Conectar partículas próximas de forma mais suave (menos conexões)
            if ((!this.isMobile && i % 3 === 0) || (this.isMobile && i % 4 === 0)) {
                this.connectParticles(p, i);
            }
        }
    }
    
    connectParticles(particle, index) {
        // Distâncias maiores para conexões mais espaçadas e elegantes
        const connectionDistance = this.isMobile ? 120 : 200;
        
        for (let j = index + 1; j < this.particles.length; j++) {
            const p2 = this.particles[j];
            
            const dx = particle.x - p2.x;
            const dy = particle.y - p2.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < connectionDistance) {
                // Opacidade muito baixa para as conexões - efeito sutil
                const opacity = (1 - (distance / connectionDistance)) * 0.1;
                
                // Desenhar linha de conexão muito fina e sutil
                this.ctx.beginPath();
                
                // Usar gradiente para linhas
                const gradient = this.ctx.createLinearGradient(
                    particle.x, particle.y, p2.x, p2.y
                );
                gradient.addColorStop(0, particle.color);
                gradient.addColorStop(1, p2.color);
                
                this.ctx.strokeStyle = gradient;
                this.ctx.globalAlpha = opacity;
                this.ctx.lineWidth = 0.5;
                this.ctx.moveTo(particle.x, particle.y);
                this.ctx.lineTo(p2.x, p2.y);
                this.ctx.stroke();
            }
        }
    }
}

// Inicializar sistema de partículas quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Iniciando sistema de partículas...');
    
    setTimeout(() => {
        new ParticleSystem('particles-background');
        console.log('✅ Sistema de partículas inicializado com sucesso!');
    }, 100);
});
