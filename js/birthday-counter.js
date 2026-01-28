// Contador de Aniversário
class BirthdayCounter {
    constructor() {
        this.targetDate = new Date(2026, 9, 22, 0, 0, 0); // 22/10/2026 (meses são 0-indexados)
        this.daysEl = document.getElementById('days-counter');
        this.hoursEl = document.getElementById('hours-counter');
        this.minutesEl = document.getElementById('minutes-counter');
        this.secondsEl = document.getElementById('seconds-counter');
        
        this.lastValues = {
            days: -1,
            hours: -1,
            minutes: -1,
            seconds: -1
        };
        
        this.init();
    }
    
    init() {
        if (!this.daysEl || !this.hoursEl || !this.minutesEl || !this.secondsEl) {
            console.warn('Birthday counter elements not found');
            return;
        }
        
        // Inicializa com valores atuais
        this.updateCounter();
        
        // Atualiza a cada segundo
        setInterval(() => {
            this.updateCounter();
        }, 1000);
    }
    
    // Obtém a data atual em Cuiabá (GMT-4)
    getCurrentTimeInCuiaba() {
        const now = new Date();
        // Cuiabá está no fuso GMT-4 (horário padrão)
        const offset = -4 * 60; // -4 horas em minutos
        const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
        return new Date(utc + (offset * 60000));
    }
    
    updateCounter() {
        const now = this.getCurrentTimeInCuiaba();
        const diff = this.targetDate - now;
        
        if (diff <= 0) {
            // Aniversário já passou, calcula para o próximo ano
            this.targetDate.setFullYear(this.targetDate.getFullYear() + 1);
            return this.updateCounter();
        }
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        // Atualiza cada elemento com animação se o valor mudou
        this.updateElement(this.daysEl, days, this.lastValues.days);
        this.updateElement(this.hoursEl, hours, this.lastValues.hours);
        this.updateElement(this.minutesEl, minutes, this.lastValues.minutes);
        this.updateElement(this.secondsEl, seconds, this.lastValues.seconds);
        
        // Atualiza valores anteriores
        this.lastValues = { days, hours, minutes, seconds };
    }
    
    updateElement(element, newValue, oldValue) {
        if (oldValue !== newValue) {
            // Adiciona classe de animação
            element.classList.add('digit-changing');
            
            // Remove a classe após a animação
            setTimeout(() => {
                element.classList.remove('digit-changing');
            }, 600);
            
            // Atualiza o valor
            element.textContent = newValue.toString().padStart(2, '0');
        }
    }
}

// Inicializa o contador quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    new BirthdayCounter();
});