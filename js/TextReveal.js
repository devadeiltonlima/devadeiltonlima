// TextReveal implementation using vanilla JavaScript and GSAP
class TextReveal {
    constructor(element, options = {}) {
        this.element = element;
        this.options = {
            height: '60vh',
            className: '',
            ...options
        };
        this.init();
    }

    init() {
        const text = this.element.textContent;
        if (!text) return;

        const words = text.split(' ');
        
        // Create container structure
        const container = document.createElement('div');
        container.className = `text-reveal-container ${this.options.className}`;
        container.style.cssText = `
            position: relative;
            z-index: 0;
            height: ${this.options.height};
        `;

        const stickyContainer = document.createElement('div');
        stickyContainer.className = 'text-reveal-sticky';
        stickyContainer.style.cssText = `
            position: sticky;
            top: 0;
            margin: 0 auto;
            display: flex;
            height: 20vh;
            max-width: 1024px;
            align-items: center;
            background: transparent;
            padding: 0.5rem;
            justify-content: center;
        `;

        const textContainer = document.createElement('span');
        textContainer.className = 'text-reveal-text';
        textContainer.style.cssText = `
            display: flex;
            flex-wrap: wrap;
            padding: 1.25rem;
            font-size: clamp(3rem, 8vw, 5rem);
            font-weight: bold;
            color: rgba(0, 0, 0, 0.2);
            line-height: 1.2;
            text-align: center;
            justify-content: center;
            font-family: 'Orbitron', monospace;
        `;

        // Check for dark mode
        if (document.body.classList.contains('dark-theme')) {
            textContainer.style.color = 'rgba(255, 255, 255, 0.2)';
        }

        // Create word elements
        words.forEach((word, i) => {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'text-reveal-word';
            wordSpan.style.cssText = `
                position: relative;
                margin: 0 0.25rem;
            `;

            const baseWordSpan = document.createElement('span');
            baseWordSpan.className = 'text-reveal-word-base';
            baseWordSpan.textContent = word;
            baseWordSpan.style.cssText = `
                position: absolute;
                opacity: 0.3;
            `;

            const animatedWordSpan = document.createElement('span');
            animatedWordSpan.className = 'text-reveal-word-animated';
            animatedWordSpan.textContent = word;
            animatedWordSpan.style.cssText = `
                opacity: 0;
                color: var(--text-primary, #000);
            `;

            // Check for dark mode
            if (document.body.classList.contains('dark-theme')) {
                animatedWordSpan.style.color = 'var(--text-primary, #fff)';
            }

            wordSpan.appendChild(baseWordSpan);
            wordSpan.appendChild(animatedWordSpan);
            textContainer.appendChild(wordSpan);
        });

        stickyContainer.appendChild(textContainer);
        container.appendChild(stickyContainer);

        // Replace original element
        this.element.parentNode.replaceChild(container, this.element);

        // Setup GSAP animation
        this.setupAnimation(textContainer);
    }

    setupAnimation(textContainer) {
        const words = textContainer.querySelectorAll('.text-reveal-word-animated');
        
        // Create timeline
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: textContainer.closest('.text-reveal-container'),
                start: 'top 80%',
                end: 'top 20%',
                scrub: 1,
                onUpdate: (self) => {
                    const progress = self.progress;
                    words.forEach((word, i) => {
                        const start = i / words.length;
                        const end = start + (1 / words.length);
                        const wordProgress = gsap.utils.clamp(0, 1, (progress - start) / (end - start));
                        gsap.set(word, { opacity: wordProgress });
                    });
                },
                onComplete: () => {
                    // Manter todas as palavras visíveis após completar a animação
                    words.forEach(word => {
                        gsap.set(word, { opacity: 1 });
                    });
                }
            }
        });
    }

    // Static method to initialize all text reveals
    static initAll(selector = '.text-reveal') {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => new TextReveal(element));
    }
}

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    TextReveal.initAll();
});

// Export for manual use
window.TextReveal = TextReveal;
