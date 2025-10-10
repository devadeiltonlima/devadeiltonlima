class AgeCounter {
    constructor() {
        this.birthDate = new Date('2006-10-22T00:00:00');
        this.container = null;
        this.ageDisplay = null;
        this.timeUnits = null;
        this.birthdayCountdownDisplay = null;
        this.normalDisplay = null;

        this.init();
    }

    init() {
        this.createCounterElement();
        this.placeCounter(); // Posiciona o contador com base no tamanho da tela
        this.updateCounter();
        this.startTimer();

        // Reposiciona o contador se a janela for redimensionada
        window.addEventListener('resize', () => this.placeCounter());
    }

    createCounterElement() {
        const counterContainer = document.createElement('div');
        counterContainer.className = 'age-counter';
        counterContainer.innerHTML = `
            <div id="normal-display">
                <div class="age-counter-header">
                    <h3 class="age-counter-title">Idade</h3>
                </div>
                <div class="age-display" id="age-display">0</div>
                <div class="time-units" id="time-units">
                    <div class="time-unit">
                        <div class="time-unit-value" id="months">0</div>
                        <div class="time-unit-label">Meses</div>
                    </div>
                    <div class="time-unit">
                        <div class="time-unit-value" id="days">0</div>
                        <div class="time-unit-label">Dias</div>
                    </div>
                    <div class="time-unit">
                        <div class="time-unit-value" id="hours">0</div>
                        <div class="time-unit-label">Horas</div>
                    </div>
                </div>
            </div>
            <div id="birthday-countdown-display" style="display: none;">
                <div class="age-counter-header">
                    <h3 class="age-counter-title">Contagem para o Aniversário</h3>
                </div>
                <div class="birthday-countdown"></div>
            </div>
        `;

        this.container = counterContainer;
        this.ageDisplay = this.container.querySelector('#age-display');
        this.timeUnits = {
            months: this.container.querySelector('#months'),
            days: this.container.querySelector('#days'),
            hours: this.container.querySelector('#hours')
        };
        this.birthdayCountdownDisplay = this.container.querySelector('#birthday-countdown-display');
        this.normalDisplay = this.container.querySelector('#normal-display');
    }

    placeCounter() {
        const isMobile = window.innerWidth <= 768;
        const heroImage = document.querySelector('.hero-image');
        const heroContent = document.querySelector('.hero-content');

        // Garante que o elemento não esteja duplicado
        if (this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }

        if (isMobile) {
            // Em mobile, insere após o hero-content (comportamento original)
            if (heroContent && heroContent.parentNode) {
                heroContent.parentNode.insertBefore(this.container, heroContent.nextSibling);
            }
        } else {
            // Em desktop, anexa à imagem
            if (heroImage) {
                heroImage.appendChild(this.container);
            }
        }
    }

    calculateAge() {
        const now = new Date();
        let age = now.getFullYear() - this.birthDate.getFullYear();
        const monthDiff = now.getMonth() - this.birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < this.birthDate.getDate())) {
            age--;
        }
        return age;
    }

    calculateTimeSinceLastBirthday() {
        const now = new Date();
        const age = this.calculateAge();
        const lastBirthday = new Date(this.birthDate);
        lastBirthday.setFullYear(this.birthDate.getFullYear() + age);

        let months = now.getMonth() - lastBirthday.getMonth();
        let days = now.getDate() - lastBirthday.getDate();
        let hours = now.getHours() - lastBirthday.getHours();

        if (hours < 0) {
            days--;
            hours += 24;
        }
        if (days < 0) {
            months--;
            const daysInLastMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
            days += daysInLastMonth;
        }
        if (months < 0) {
            months += 12;
        }

        return { months, days, hours };
    }

    calculateTimeUntilNextBirthday() {
        const now = new Date();
        let nextBirthday = new Date(now.getFullYear(), this.birthDate.getMonth(), this.birthDate.getDate());
        if (now > nextBirthday) {
            nextBirthday.setFullYear(now.getFullYear() + 1);
        }
        return nextBirthday - now;
    }

    updateCounter() {
        const timeUntilBirthday = this.calculateTimeUntilNextBirthday();
        const hoursUntilBirthday = Math.floor(timeUntilBirthday / (1000 * 60 * 60));

        if (hoursUntilBirthday < 24 && timeUntilBirthday > 0) {
            this.normalDisplay.style.display = 'none';
            this.birthdayCountdownDisplay.style.display = 'block';
            const countdownH = Math.floor(timeUntilBirthday / (1000 * 60 * 60));
            const countdownM = Math.floor((timeUntilBirthday % (1000 * 60 * 60)) / (1000 * 60));
            const countdownS = Math.floor((timeUntilBirthday % (1000 * 60)) / 1000);
            this.birthdayCountdownDisplay.querySelector('.birthday-countdown').textContent = 
                `${String(countdownH).padStart(2, '0')}:${String(countdownM).padStart(2, '0')}:${String(countdownS).padStart(2, '0')}`;
            this.container.classList.add('birthday-soon');

        } else {
            this.normalDisplay.style.display = 'block';
            this.birthdayCountdownDisplay.style.display = 'none';
            
            const age = this.calculateAge();
            this.ageDisplay.textContent = `${age} anos`;

            const { months, days, hours } = this.calculateTimeSinceLastBirthday();
            this.timeUnits.months.textContent = months;
            this.timeUnits.days.textContent = days;
            this.timeUnits.hours.textContent = hours;
            
            this.container.classList.remove('birthday-soon');
        }
    }

    startTimer() {
        this.updateCounter();
        setInterval(() => {
            this.updateCounter();
        }, 1000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AgeCounter();
});
