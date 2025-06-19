class ParticleSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.connections = [];
        this.mouse = { x: 0, y: 0 };
        this.maxParticles = 100;
        this.connectionDistance = 120;
        this.mouseRadius = 150;
        
        this.setupCanvas();
        this.createParticles();
        this.setupEventListeners();
        this.animate();
    }
    
    setupCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        // Estilo do canvas
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.zIndex = '-1';
        this.canvas.style.pointerEvents = 'none';
    }
    
    createParticles() {
        this.particles = [];
        
        // Criar partículas principais (estrelas)
        for (let i = 0; i < this.maxParticles; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 3 + 1,
                brightness: Math.random() * 0.8 + 0.2,
                twinkle: Math.random() * Math.PI * 2,
                twinkleSpeed: Math.random() * 0.02 + 0.01,
                type: 'star'
            });
        }
        
        // Adicionar algumas partículas especiais (nebulosas)
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.2,
                vy: (Math.random() - 0.5) * 0.2,
                size: Math.random() * 20 + 10,
                brightness: Math.random() * 0.3 + 0.1,
                twinkle: Math.random() * Math.PI * 2,
                twinkleSpeed: Math.random() * 0.01 + 0.005,
                type: 'nebula'
            });
        }
    }
    
    setupEventListeners() {
        window.addEventListener('resize', () => {
            this.setupCanvas();
            this.createParticles();
        });
        
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
    }
    
    updateParticles() {
        this.particles.forEach(particle => {
            // Movimento básico
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Efeito de cintilação
            particle.twinkle += particle.twinkleSpeed;
            
            // Interação com mouse
            const dx = this.mouse.x - particle.x;
            const dy = this.mouse.y - particle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < this.mouseRadius) {
                const force = (this.mouseRadius - distance) / this.mouseRadius;
                const angle = Math.atan2(dy, dx);
                particle.vx += Math.cos(angle) * force * 0.01;
                particle.vy += Math.sin(angle) * force * 0.01;
            }
            
            // Aplicar atrito
            particle.vx *= 0.99;
            particle.vy *= 0.99;
            
            // Limites da tela (wraparound)
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;
        });
    }
    
    findConnections() {
        this.connections = [];
        
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const particleA = this.particles[i];
                const particleB = this.particles[j];
                
                // Só conectar estrelas (não nebulosas)
                if (particleA.type !== 'star' || particleB.type !== 'star') continue;
                
                const dx = particleA.x - particleB.x;
                const dy = particleA.y - particleB.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < this.connectionDistance) {
                    this.connections.push({
                        particleA,
                        particleB,
                        distance,
                        opacity: 1 - (distance / this.connectionDistance)
                    });
                }
            }
        }
    }
    
    drawParticles() {
        this.particles.forEach(particle => {
            const twinkleAlpha = Math.sin(particle.twinkle) * 0.3 + 0.7;
            const alpha = particle.brightness * twinkleAlpha;
            
            this.ctx.save();
            
            if (particle.type === 'star') {
                // Desenhar estrela com brilho
                const gradient = this.ctx.createRadialGradient(
                    particle.x, particle.y, 0,
                    particle.x, particle.y, particle.size * 3
                );
                
                // Cores baseadas no tema
                const isLightTheme = document.body.classList.contains('light-theme');
                if (isLightTheme) {
                    gradient.addColorStop(0, `rgba(139, 92, 246, ${alpha})`);
                    gradient.addColorStop(0.5, `rgba(139, 92, 246, ${alpha * 0.5})`);
                    gradient.addColorStop(1, `rgba(139, 92, 246, 0)`);
                } else {
                    gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
                    gradient.addColorStop(0.5, `rgba(6, 182, 212, ${alpha * 0.5})`);
                    gradient.addColorStop(1, `rgba(6, 182, 212, 0)`);
                }
                
                this.ctx.fillStyle = gradient;
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, particle.size * 3, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Núcleo da estrela
                this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                this.ctx.fill();
                
            } else if (particle.type === 'nebula') {
                // Desenhar nebulosa
                const gradient = this.ctx.createRadialGradient(
                    particle.x, particle.y, 0,
                    particle.x, particle.y, particle.size
                );
                
                gradient.addColorStop(0, `rgba(139, 92, 246, ${alpha * 0.3})`);
                gradient.addColorStop(0.5, `rgba(6, 182, 212, ${alpha * 0.2})`);
                gradient.addColorStop(1, `rgba(139, 92, 246, 0)`);
                
                this.ctx.fillStyle = gradient;
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            this.ctx.restore();
        });
    }
    
    drawConnections() {
        this.connections.forEach(connection => {
            const isLightTheme = document.body.classList.contains('light-theme');
            const color = isLightTheme ? '139, 92, 246' : '6, 182, 212';
            
            this.ctx.strokeStyle = `rgba(${color}, ${connection.opacity * 0.3})`;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(connection.particleA.x, connection.particleA.y);
            this.ctx.lineTo(connection.particleB.x, connection.particleB.y);
            this.ctx.stroke();
        });
    }
    
    drawConstellations() {
        // Desenhar algumas constelações predefinidas
        const constellations = [
            // Constelação pequena no canto superior direito
            [
                { x: this.canvas.width * 0.8, y: this.canvas.height * 0.15 },
                { x: this.canvas.width * 0.85, y: this.canvas.height * 0.12 },
                { x: this.canvas.width * 0.9, y: this.canvas.height * 0.18 },
                { x: this.canvas.width * 0.87, y: this.canvas.height * 0.22 }
            ],
            // Constelação no meio-esquerda
            [
                { x: this.canvas.width * 0.1, y: this.canvas.height * 0.4 },
                { x: this.canvas.width * 0.15, y: this.canvas.height * 0.35 },
                { x: this.canvas.width * 0.12, y: this.canvas.height * 0.45 },
                { x: this.canvas.width * 0.18, y: this.canvas.height * 0.42 }
            ]
        ];
        
        const isLightTheme = document.body.classList.contains('light-theme');
        const color = isLightTheme ? '139, 92, 246' : '6, 182, 212';
        
        constellations.forEach(constellation => {
            this.ctx.strokeStyle = `rgba(${color}, 0.4)`;
            this.ctx.lineWidth = 1;
            this.ctx.setLineDash([2, 3]);
            
            this.ctx.beginPath();
            constellation.forEach((point, index) => {
                if (index === 0) {
                    this.ctx.moveTo(point.x, point.y);
                } else {
                    this.ctx.lineTo(point.x, point.y);
                }
            });
            this.ctx.stroke();
            this.ctx.setLineDash([]);
            
            // Desenhar estrelas da constelação
            constellation.forEach(point => {
                this.ctx.fillStyle = `rgba(255, 255, 255, 0.8)`;
                this.ctx.beginPath();
                this.ctx.arc(point.x, point.y, 2, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Brilho ao redor
                const gradient = this.ctx.createRadialGradient(
                    point.x, point.y, 0,
                    point.x, point.y, 8
                );
                gradient.addColorStop(0, `rgba(${color}, 0.5)`);
                gradient.addColorStop(1, `rgba(${color}, 0)`);
                
                this.ctx.fillStyle = gradient;
                this.ctx.beginPath();
                this.ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
                this.ctx.fill();
            });
        });
    }
    
    animate() {
        // Limpar canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Atualizar e desenhar
        this.updateParticles();
        this.findConnections();
        this.drawConnections();
        this.drawParticles();
        this.drawConstellations();
        
        // Próximo frame
        requestAnimationFrame(() => this.animate());
    }
}

// Inicializar sistema de partículas quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('particlesCanvas');
    if (canvas) {
        new ParticleSystem(canvas);
    }
});

// Função para criar efeito de meteoro ocasional
function createMeteor() {
    const canvas = document.getElementById('particlesCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const startX = Math.random() * canvas.width;
    const startY = -10;
    const endX = startX + (Math.random() * 200 + 100);
    const endY = Math.random() * canvas.height * 0.5;
    
    let progress = 0;
    const speed = 0.02;
    
    function animateMeteor() {
        if (progress >= 1) return;
        
        progress += speed;
        const currentX = startX + (endX - startX) * progress;
        const currentY = startY + (endY - startY) * progress;
        
        // Rastro do meteoro
        const gradient = ctx.createLinearGradient(
            currentX - 20, currentY - 20,
            currentX + 20, currentY + 20
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
        gradient.addColorStop(0.5, 'rgba(6, 182, 212, 0.8)');
        gradient.addColorStop(1, 'rgba(139, 92, 246, 0.4)');
        
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(currentX - 15, currentY - 15);
        ctx.lineTo(currentX + 5, currentY + 5);
        ctx.stroke();
        
        // Núcleo do meteoro
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(currentX, currentY, 2, 0, Math.PI * 2);
        ctx.fill();
        
        setTimeout(() => animateMeteor(), 16);
    }
    
    animateMeteor();
}

// Criar meteoro aleatoriamente
setInterval(() => {
    if (Math.random() < 0.1) { // 10% de chance a cada 5 segundos
        createMeteor();
    }
}, 5000);
