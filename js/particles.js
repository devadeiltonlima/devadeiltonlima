// Sistema de partículas simplificado e funcional usando Canvas 2D
class SimpleParticleSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.connections = [];
        this.mouse = { x: 0, y: 0 };
        this.maxParticles = 200;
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
        
        // Criar partículas principais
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
    
    animate() {
        // Limpar canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Atualizar e desenhar
        this.updateParticles();
        this.findConnections();
        this.drawConnections();
        this.drawParticles();
        
        // Próximo frame
        requestAnimationFrame(() => this.animate());
    }
    
    destroy() {
        // Cleanup se necessário
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
    }
}

// Inicializar sistema de partículas quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Iniciando sistema de partículas...');
    
    setTimeout(() => {
        // Esconder/remover sistemas antigos
        const oldCanvas = document.getElementById('particlesCanvas');
        const auroraContainer = document.getElementById('auroraContainer');
        const magnetContainer = document.getElementById('magnetLinesContainer');
        const newParticlesContainer = document.getElementById('newParticlesContainer');
        
        if (oldCanvas) oldCanvas.style.display = 'none';
        if (auroraContainer) auroraContainer.style.display = 'none';
        if (magnetContainer) magnetContainer.style.display = 'none';
        if (newParticlesContainer) newParticlesContainer.style.display = 'none';
        
        // Usar o canvas existente ou criar um novo
        let canvas = oldCanvas;
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.id = 'particlesCanvas';
            document.body.appendChild(canvas);
        } else {
            canvas.style.display = 'block';
        }
        
        // Inicializar o novo sistema
        window.particleSystem = new SimpleParticleSystem(canvas);
        console.log('✅ Sistema de partículas inicializado com sucesso!');
        
    }, 100);
});

// Cleanup no unload
window.addEventListener('beforeunload', () => {
    if (window.particleSystem && typeof window.particleSystem.destroy === 'function') {
        window.particleSystem.destroy();
    }
});
