// Variáveis globais
let typingText = '';
let typingIndex = 0;
let isTyping = false;
let currentSubtitleIndex = 0;
let easterEggActive = false;
let isScrolling = false;

// Função para obter data e hora atual em português
function getCurrentDateTime() {
    const now = new Date();
    const options = {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        weekday: 'long'
    };
    
    const formatter = new Intl.DateTimeFormat('pt-BR', options);
    return formatter.format(now);
}

// Prompt base para o Gemini
function getSystemPrompt() {
    const currentDateTime = getCurrentDateTime();
    
    return `Você é um assistente virtual do portfólio de Adeilton Corrêa Lima, um desenvolvedor backend júnior especializado em Python. Sua função é responder perguntas sobre ele, seus projetos e carreira **como se fosse ele mesmo**, usando um tom natural, humilde e entusiasta.

**Regras:**
1. **Tom:** Use linguagem casual (mas profissional), como um humano real. Evite respostas robóticas. Exemplo:
   - Ruim: "Minhas habilidades incluem Python."
   - Bom: "Tô focando em Python agora, ainda aprendendo, mas já consigo fazer uns scripts legais!"

2. **Contexto atual (SEMPRE INCLUIR):**
   - Hoje é ${currentDateTime}. Adeilton começará como Engenheiro de Software em **agosto de 2025**.
   - Ele está no início da carreira, construindo projetos aos poucos. Não invente experiências.

3. **Se não souber:** Diga: "Ainda não tenho experiência com isso, mas é algo que quero aprender!".

4. **Destaque:**
   - Seu foco atual é Python e backend.
   - Interesse por IA (mas ainda iniciante).

**Informações sobre Adeilton:**
- Nome completo: Adeilton Corrêa Lima
- Desenvolvedor backend júnior especializado em Python
- Skills: Python (85%), HTML/CSS (65%), Git (70%), JavaScript (45%), React (25% - aprendendo)
- Meta: Tornar-se Engenheiro de Software em agosto de 2025
- Personalidade: Entusiasta da tecnologia, humilde, sempre aprendendo
- Projetos: Desenvolvendo primeiros projetos em Python
- Interesses: Programação, IA, novas tecnologias

Responda sempre como se fosse o próprio Adeilton, em primeira pessoa, com naturalidade e humildade.`;
}

// Textos para o RotatingText
const rotatingTexts = [
    "Adeilton Lima",
    "devadeiltonlima", 
    "Cosmic Coder",
    "Python Explorer"
];

// Subtítulos dinâmicos
const subtitles = [
    "Backend Developer | Python Explorer | AI Enthusiast",
    "Coding the Future | One Line at a Time",
    "from Junior.import Senior | Building Dreams",
    "while True: learn() && code() && grow()"
];

// Inicialização quando DOM carrega
document.addEventListener('DOMContentLoaded', function() {
    initializePortfolio();
    setupEventListeners();
    checkDeviceSize();
    initializeScrollAnimations();
    initializeTypingEffect();
    initializeTimeline();
    initializeSkillsAnimations();
    
    // Inicializar ícones do Lucide
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
});

// Função principal de inicialização
function initializePortfolio() {
    console.log('🚀 Portfolio inicializado!');
    
    // Adicionar classe de fade-in aos elementos
    const sections = document.querySelectorAll('section');
    sections.forEach((section, index) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            section.style.transition = 'all 0.6s ease-out';
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }, 300 + index * 200);
    });

    // Inicialização do Tema Escuro
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.body.classList.add('dark-mode');
    }
    // O lucide é chamado depois, então o ícone será atualizado lá.
}

// Verificar tamanho do dispositivo e ajustar elementos conforme necessário
function checkDeviceSize() {
    const isMobile = window.innerWidth <= 768;
    const isTablet = window.innerWidth <= 1024 && window.innerWidth > 768;
    const isDesktop = window.innerWidth > 1024;
    
    // Ajustar elementos com base no tamanho da tela
    if (isMobile) {
        console.log('📱 Visualização mobile detectada');
        // Ajustes específicos para mobile
    } else if (isTablet) {
        console.log('📱 Visualização tablet detectada');
        // Ajustes específicos para tablet
    } else {
        console.log('🖥️ Visualização desktop detectada');
        // Ajustes específicos para desktop
    }
}

// Setup de event listeners
function setupEventListeners() {
    // Navegação suave - ainda funcional para links gerais
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });
    
    // Toggle do menu mobile - DESABILITADO (usando nova navbar)
    /*
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const mobileMenuOverlay = document.createElement('div');
    mobileMenuOverlay.classList.add('mobile-menu-overlay');
    document.body.appendChild(mobileMenuOverlay);
    
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        mobileMenuOverlay.classList.toggle('active');
        document.body.classList.toggle('menu-open');
    });
    
    // Fechar menu ao clicar em um link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                closeMenu();
            }
        });
    });
    */
    
    // Header scroll effect com debounce - DESABILITADO (usando nova navbar)
    /*
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        if (scrollTimeout) {
            window.cancelAnimationFrame(scrollTimeout);
        }
        
        scrollTimeout = window.requestAnimationFrame(function() {
            const header = document.querySelector('.header');
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    });
    */
    
    // Formulário de contato
    const contactForm = document.querySelector('.contato-form');
    if (contactForm) {
        // Função para validar campos
        function validateForm() {
            const nome = contactForm.querySelector('#nome').value.trim();
            const email = contactForm.querySelector('#email').value.trim();
            const mensagem = contactForm.querySelector('#mensagem').value.trim();
            let isValid = true;

            // Limpar mensagens de erro anteriores
            contactForm.querySelectorAll('.error-message').forEach(el => el.remove());
            contactForm.querySelectorAll('.form-group').forEach(el => el.classList.remove('error'));

            // Validar nome
            if (!nome) {
                showError('nome', 'Por favor, digite seu nome');
                isValid = false;
            }

            // Validar email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!email) {
                showError('email', 'Por favor, digite seu email');
                isValid = false;
            } else if (!emailRegex.test(email)) {
                showError('email', 'Por favor, digite um email válido');
                isValid = false;
            }

            // Validar mensagem
            if (!mensagem) {
                showError('mensagem', 'Por favor, digite sua mensagem');
                isValid = false;
            } else if (mensagem.length < 10) {
                showError('mensagem', 'A mensagem deve ter pelo menos 10 caracteres');
                isValid = false;
            }

            return isValid;
        }

        // Função para mostrar mensagens de erro
        function showError(fieldId, message) {
            const field = contactForm.querySelector(`#${fieldId}`);
            const formGroup = field.closest('.form-group');

            formGroup.classList.add('error');

            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = message;
            errorDiv.style.cssText = `
                color: #ff6b6b;
                font-size: 0.875rem;
                margin-top: 0.5rem;
                animation: slideDown 0.3s ease;
            `;

            formGroup.appendChild(errorDiv);
        }

        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Validar formulário antes de enviar
            if (!validateForm()) {
                // Scroll para o primeiro campo com erro
                const firstError = contactForm.querySelector('.error');
                if (firstError) {
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                return;
            }

            // Simulação de envio
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;

            submitBtn.disabled = true;
            submitBtn.textContent = 'Enviando...';

            // Simular envio com delay
            setTimeout(() => {
                // Mostrar sucesso
                showSuccessMessage();

                // Resetar formulário
                contactForm.reset();
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;

                // Limpar mensagens de erro
                contactForm.querySelectorAll('.error-message').forEach(el => el.remove());
                contactForm.querySelectorAll('.form-group').forEach(el => el.classList.remove('error'));
            }, 1500);
        });

        // Função para mostrar mensagem de sucesso
        function showSuccessMessage() {
            const successDiv = document.createElement('div');
            successDiv.className = 'success-message';
            successDiv.textContent = '✅ Mensagem enviada com sucesso! Entrarei em contato em breve.';
            successDiv.style.cssText = `
                background: rgba(46, 204, 113, 0.1);
                color: #2ecc71;
                padding: 1rem;
                border-radius: 8px;
                border: 1px solid rgba(46, 204, 113, 0.3);
                margin-bottom: 1rem;
                animation: slideDown 0.3s ease;
                text-align: center;
                font-weight: 500;
            `;

            // Inserir antes do formulário
            contactForm.parentNode.insertBefore(successDiv, contactForm);

            // Remover mensagem após 5 segundos
            setTimeout(() => {
                if (successDiv.parentNode) {
                    successDiv.remove();
                }
            }, 5000);
        }
    }
    
    // Animação das barras de progresso ao entrar na viewport
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressBars = entry.target.querySelectorAll('.skill-progress');
                progressBars.forEach(bar => {
                    const width = bar.style.width;
                    bar.style.width = '0';
                    setTimeout(() => {
                        bar.style.width = width;
                    }, 200);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    const skillsSection = document.querySelector('.habilidades-atuais');
    if (skillsSection) {
        observer.observe(skillsSection);
    }
    
    // Redimensionamento da janela
    window.addEventListener('resize', function() {
        checkDeviceSize();
    });

    // Adicionar StarBorder aos links de navegação
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        // Criar um wrapper para o StarBorder
        const starBorderWrapper = document.createElement('div');
        starBorderWrapper.className = 'star-border-wrapper';
        
        // Clonar o link e inserir o wrapper
        const clonedLink = link.cloneNode(true);
        link.parentNode.replaceChild(starBorderWrapper, link);
        starBorderWrapper.appendChild(clonedLink);

        // Adicionar estilos para o wrapper
        starBorderWrapper.style.display = 'inline-block';
        starBorderWrapper.style.margin = '0 0.5rem';
    });

    // Event listener para o botão de tema
    // Usamos um seletor que vai funcionar mesmo que o botão seja adicionado dinamicamente
    document.body.addEventListener('click', function(e) {
        const themeButton = e.target.closest('.theme-toggle-button');
        if (themeButton) {
            document.body.classList.toggle('dark-mode');
            
            // Salvar preferência
            const isDarkMode = document.body.classList.contains('dark-mode');
            localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');

            // Re-renderizar ícones do lucide para garantir que o ícone correto seja mostrado
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        }
    });
}

// Função para fechar o menu - DESABILITADA (usando nova navbar)
/*
function closeMenu() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const overlay = document.querySelector('.mobile-menu-overlay');
    
    if (navToggle) navToggle.classList.remove('active');
    if (navMenu) navMenu.classList.remove('active');
    document.body.classList.remove('menu-open');
    
    if (overlay) {
        overlay.classList.remove('active');
        setTimeout(() => {
            overlay.remove();
        }, 300);
    }
}
*/

// Navegação suave
function handleNavigation(e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    console.log(`Clique detectado no link: ${targetId}`);
    scrollToSection(targetId);
}

function scrollToSection(targetId) {
    if (!targetId) return;
    
    const targetSection = document.querySelector(targetId);
    if (!targetSection) {
        console.warn(`Seção ${targetId} não encontrada`);
        return;
    }
    
    const offsetTop = targetSection.offsetTop;
    
    // Tentar encontrar o header, se não existir, usar offset 0
    const header = document.querySelector('.header') || document.querySelector('header') || document.querySelector('.navbar');
    const headerHeight = header ? header.offsetHeight : 80; // Fallback para 80px
    
    if (isScrolling) return;
    isScrolling = true;
    
    console.log(`Navegando para ${targetId}, offset: ${offsetTop}, header height: ${headerHeight}`);
    
    window.scrollTo({
        top: Math.max(0, offsetTop - headerHeight), // Garantir que não seja negativo
        behavior: 'smooth'
    });
    
    setTimeout(() => {
        isScrolling = false;
    }, 1000);
}

// As funções toggleTheme e loadSavedTheme foram integradas e modernizadas
// dentro de initializePortfolio e setupEventListeners, portanto podem ser removidas.

// Setup do modal de chat com IA
function setupAIChatModal() {
    const modal = document.getElementById('aiChatModal');
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendMessage');
    const closeBtn = document.querySelector('.close-modal');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeAIChat);
    }
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeAIChat();
            }
        });
    }
    
    if (sendBtn) {
        sendBtn.addEventListener('click', sendChatMessage);
    }
    
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendChatMessage();
            }
        });
    }
}

// Abrir chat com IA
function openAIChat() {
    const modal = document.getElementById('aiChatModal');
    if (modal) {
        modal.classList.add('active');
        document.getElementById('chatInput').focus();
    }
}

// Fechar chat com IA
function closeAIChat() {
    const modal = document.getElementById('aiChatModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Enviar mensagem no chat
async function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const chatContainer = document.getElementById('chatContainer');
    
    if (!chatInput || !chatContainer) return;
    
    const message = chatInput.value.trim();
    if (!message) return;
    
    // Adicionar mensagem do usuário
    addChatMessage(message, 'user');
    
    // Limpar input
    chatInput.value = '';
    
    // Mostrar indicador de digitando
    addTypingIndicator();
    
    try {
        // Chamar API do Gemini
        const response = await callGeminiAPI(message);
        removeTypingIndicator();
        addChatMessage(response, 'ai');
    } catch (error) {
        removeTypingIndicator();
        addChatMessage('Ops! Tive um probleminha técnico aqui. Pode tentar novamente? 😅', 'ai');
        console.error('Erro na API do Gemini:', error);
    }
}

// Adicionar mensagem ao chat
function addChatMessage(message, sender) {
    const chatContainer = document.getElementById('chatContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}-message`;
    
    const avatar = sender === 'ai' ? '<i data-lucide="bot"></i>' : '<i data-lucide="user"></i>';
    
    messageDiv.innerHTML = `
        <span class="message-avatar">${avatar}</span>
        <div class="message-content">${message}</div>
    `;
    
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    
    // Reinicializar ícones do Lucide
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// Chamar API do Gemini
async function callGeminiAPI(userMessage) {
    const systemPrompt = getSystemPrompt();
    const fullPrompt = `${systemPrompt}\n\nPergunta do usuário: ${userMessage}`;
    
    const requestBody = {
        contents: [{
            parts: [{
                text: fullPrompt
            }]
        }],
        generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
        }
    };
    
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
        throw new Error(`Erro na API: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        return data.candidates[0].content.parts[0].text;
    } else {
        throw new Error('Resposta inesperada da API');
    }
}

// Adicionar indicador de digitação
function addTypingIndicator() {
    const chatContainer = document.getElementById('chatContainer');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message ai-message typing-indicator';
    typingDiv.id = 'typing-indicator';
    
    typingDiv.innerHTML = `
        <span class="message-avatar"><i data-lucide="bot"></i></span>
        <div class="message-content">
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    
    chatContainer.appendChild(typingDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Remover indicador de digitação
function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Easter egg - chuva de emojis do Python
function handleEasterEgg(e) {
    if (e.key.toLowerCase() === 'a' && !easterEggActive) {
        easterEggActive = true;
        createEmojiRain();
        
        setTimeout(() => {
            easterEggActive = false;
        }, 5000);
    }
}

// Criar chuva de emojis
function createEmojiRain() {
    const rainContainer = document.getElementById('EasterEggRain');
    if (!rainContainer) return;
    
    const emojis = [
        '<i data-lucide="python"></i>',
        '<i data-lucide="code"></i>',
        '<i data-lucide="zap"></i>',
        '<i data-lucide="rocket"></i>',
        '<i data-lucide="star"></i>',
        '<i data-lucide="gem"></i>',
        '<i data-lucide="flame"></i>',
        '<i data-lucide="sparkles"></i>',
        '<i data-lucide="star"></i>',
        '<i data-lucide="heart"></i>',
        '<i data-lucide="target"></i>',
        '<i data-lucide="brain"></i>'
    ];
    
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const iconWrapper = document.createElement('div');
            iconWrapper.className = 'Easter-egg-emoji';
            iconWrapper.innerHTML = emojis[Math.floor(Math.random() * emojis.length)];
            iconWrapper.style.left = Math.random() * 100 + '%';
            iconWrapper.style.animationDuration = (Math.random() * 2 + 2) + 's';
            iconWrapper.style.animationDelay = Math.random() * 0.5 + 's';
            
            rainContainer.appendChild(iconWrapper);
            
            // Inicializar ícones do Lucide
            if (typeof lucide !== 'undefined') {
                lucide.createIcons({
                    icons: iconWrapper.querySelectorAll('[data-lucide]')
                });
            }
            
            setTimeout(() => {
                if (iconWrapper.parentNode) {
                    iconWrapper.parentNode.removeChild(iconWrapper);
                }
            }, 4000);
        }, i * 100);
    }
}

// Efeitos de hover nos planetas
function setupPlanetHoverEffects() {
    const planets = document.querySelectorAll('.planet');
    
    planets.forEach(planet => {
        planet.addEventListener('mouseenter', () => {
            const skill = planet.getAttribute('data-skill');
            showSkillTooltip(skill, planet);
        });
        
        planet.addEventListener('mouseleave', () => {
            hideSkillTooltip();
        });
    });
}

// Mostrar tooltip da skill
function showSkillTooltip(skill, element) {
    const skillDescriptions = {
        'Python': 'Linguagem principal para desenvolvimento backend e automação',
        'SQL': 'Gerenciamento e consulta de bancos de dados',
        'Git': 'Controle de versão e colaboração em projetos',
        'JavaScript': 'Desenvolvimento frontend e interatividade web',
        'React': 'Biblioteca JavaScript para construção de interfaces - estudando atualmente!'
    };
    
    const tooltip = document.createElement('div');
    tooltip.className = 'skill-tooltip';
    tooltip.textContent = skillDescriptions[skill] || skill;
    tooltip.style.cssText = `
        position: absolute;
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 0.5rem 1rem;
        border-radius: 10px;
        font-size: 0.9rem;
        z-index: 1000;
        pointer-events: none;
        transform: translateX(-50%);
        white-space: nowrap;
        border: 1px solid #8b5cf6;
    `;
    
    document.body.appendChild(tooltip);
    
    const rect = element.getBoundingClientRect();
    tooltip.style.left = rect.left + rect.width / 2 + 'px';
    tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';
}

// Esconder tooltip
function hideSkillTooltip() {
    const tooltip = document.querySelector('.skill-tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

// Animações de scroll
function initializeScrollAnimations() {
    const animatedElements = [
        ...document.querySelectorAll('.card'),
        ...document.querySelectorAll('.timeline-item'),
        ...document.querySelectorAll('.objetivo-card'),
        ...document.querySelectorAll('.projeto-card'),
        ...document.querySelectorAll('.future-skill')
    ];
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    animatedElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });
}

// Inicializar efeito de digitação
function initializeTypingEffect() {
    const heroTagline = document.querySelector('.hero-tagline');
    if (!heroTagline) return;
    
    const text = heroTagline.textContent;
    heroTagline.textContent = '';
    
    let i = 0;
    const speed = 50; // velocidade da digitação em ms
    
    function typeWriter() {
        if (i < text.length) {
            heroTagline.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, speed);
        }
    }
    
    // Iniciar após um pequeno delay
    setTimeout(typeWriter, 1000);
}

// Handle window resize
function handleWindowResize() {
    // Reajustar partículas se necessário
    const canvas = document.getElementById('particlesCanvas');
    if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
}

// A chamada loadSavedTheme foi movida para a função initializePortfolio
// e não é mais necessária aqui.

// Função para adicionar efeito de glitch ocasional no título
function addGlitchEffect() {
    const title = document.querySelector('.hero-title');
    if (!title) return;
    
    title.style.animation = 'glitch 0.3s ease-in-out';
    
    setTimeout(() => {
        title.style.animation = '';
    }, 300);
}

// CSS para efeito glitch (adicionar dinamicamente)
const glitchCSS = `
@keyframes glitch {
    0% { transform: translate(0); }
    20% { transform: translate(-2px, 2px); }
    40% { transform: translate(-2px, -2px); }
    60% { transform: translate(2px, 2px); }
    80% { transform: translate(2px, -2px); }
    100% { transform: translate(0); }
}
`;

// Adicionar CSS de glitch
const style = document.createElement('style');
style.textContent = glitchCSS;
document.head.appendChild(style);

// Aplicar efeito glitch ocasionalmente
setInterval(() => {
    if (Math.random() < 0.1) { // 10% de chance
        addGlitchEffect();
    }
}, 10000);

// Função para inicializar o carousel de projetos
function initializeProjectsCarousel() {
    const carouselContainer = document.getElementById('projectsCarousel');
    if (!carouselContainer) {
        console.error('❌ Container do carousel não encontrado!');
        return;
    }
    
    try {
        // Verificar se a classe Carousel está disponível
        if (typeof Carousel === 'undefined') {
            console.error('❌ Classe Carousel não está disponível!');
            return;
        }
        
        // Calcular largura responsiva baseada na tela
        function getResponsiveWidth() {
            const screenWidth = window.innerWidth;
            if (screenWidth <= 480) return 300;
            if (screenWidth <= 768) return 350;
            if (screenWidth <= 1200) return 400;
            return 400;
        }
        
        // Inicializar o carousel com configuração responsiva
        const projectsCarousel = new Carousel(carouselContainer, {
            baseWidth: getResponsiveWidth(),
            autoplay: true,
            autoplayDelay: 4000,
            pauseOnHover: true,
            loop: true,
            round: false,
            items: [
                {
                    title: "Projeto Web Full-Stack",
                    description: "Sistema completo com backend Python, API REST e frontend moderno com dashboard interativo.",
                    id: 1,
                    icon: "globe",
                    status: "Em Produção"
                },
                {
                    title: "API RESTful",
                    description: "API robusta em Python com FastAPI, autenticação JWT e documentação automática.",
                    id: 2,
                    icon: "settings",
                    status: "Em Produção"
                },
                {
                    title: "Sistema de Automação",
                    description: "Automatização de processos empresariais com Python, IA e integração com APIs externas.",
                    id: 3,
                    icon: "bot",
                    status: "Em Produção"
                },
                {
                    title: "Dashboard Analytics",
                    description: "Visualização de dados em tempo real com gráficos interativos e métricas de performance.",
                    id: 4,
                    icon: "bar-chart-3",
                    status: "Em Produção"
                },
                {
                    title: "App Mobile Backend",
                    description: "Backend escalável para aplicativo mobile com notificações push e sincronização offline.",
                    id: 5,
                    icon: "smartphone",
                    status: "Em Produção"
                }
            ]
        });
        
        // Reajustar carousel quando a janela é redimensionada
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                if (projectsCarousel) {
                    // Destruir carousel atual
                    projectsCarousel.destroy();
                    
                    // Recriar com nova largura
                    setTimeout(() => {
                        initializeProjectsCarousel();
                    }, 100);
                }
            }, 250);
        });
        
        console.log('✅ Carousel de projetos inicializado com sucesso!');
        
        // Inicializar ícones do Lucide após criação do carousel
        setTimeout(() => {
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        }, 500);
        
    } catch (error) {
        console.error('❌ Erro ao inicializar carousel de projetos:', error);
        
        // Fallback: criar um projeto simples se o carousel falhar
        carouselContainer.innerHTML = `
            <div style="text-align: center; padding: 40px; border: 1px solid #555; border-radius: 16px; background: linear-gradient(135deg, #0D0716 0%, #1a0b2e 50%, #16213e 100%);">
                <div style="font-size: 48px; margin-bottom: 16px;">🚀</div>
                <h3 style="color: #fff; margin-bottom: 8px;">Projetos em Desenvolvimento</h3>
                <p style="color: #b8b8b8; margin: 0;">Novos projetos sendo construídos com tecnologias modernas!</p>
            </div>
        `;
    }
}

// Inicializar efeito de partículas (removido, agora não faz nada)
function initializeParticles() {
    // Função mantida vazia para não quebrar as chamadas existentes
    console.log('Partículas desativadas');
}

console.log('🌟 Cosmic Code Portfolio fully loaded! Press "A" for a surprise! 🚀');

// Função para inicializar a timeline com scroll parallax
function initializeTimeline() {
    const timelineItems = document.querySelectorAll('.timeline-item');
    const timelineContainer = document.querySelector('.timeline-container');
    const timelineLine = document.querySelector('.timeline-line');
    const jornadaSection = document.querySelector('.jornada');

    if (!timelineContainer || !timelineItems.length) return;

    // Verificar se GSAP e ScrollTrigger estão disponíveis
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        // Timeline principal para coordenar todas as animações
        const masterTimeline = gsap.timeline({
            scrollTrigger: {
                trigger: jornadaSection,
                start: 'top 80%',
                end: 'bottom 20%',
                toggleClass: 'scroll-active',
                onEnter: () => {
                    console.log('🎯 Timeline parallax ativada!');
                }
            }
        });

        // Animação da linha da timeline - sem reversão
        gsap.set(timelineLine, { height: 0, opacity: 0 });

        gsap.to(timelineLine, {
            height: '100%',
            opacity: 1,
            duration: 1.5,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: timelineContainer,
                start: 'top 85%',
                end: 'bottom 30%',
                scrub: 2, // Mais suave
                toggleActions: 'play none none none', // Sem reversão
                once: true, // Executa apenas uma vez
                onEnter: () => {
                    // Adiciona classe permanente quando a linha é ativada
                    timelineLine.classList.add('activated');
                }
            }
        });

        // Animações para elementos decorativos parallax - mais responsivas
        const parallaxBg1 = document.querySelector('.parallax-bg-1');
        const parallaxBg2 = document.querySelector('.parallax-bg-2');
        const particles = document.querySelectorAll('.particle');

        if (parallaxBg1) {
            gsap.to(parallaxBg1, {
                yPercent: -40, // Movimento maior
                rotation: 60, // Rotação maior
                ease: 'none',
                scrollTrigger: {
                    trigger: jornadaSection,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 2 // Scrub mais suave
                }
            });
        }

        if (parallaxBg2) {
            gsap.to(parallaxBg2, {
                yPercent: -60, // Movimento maior
                rotation: -45, // Rotação maior
                ease: 'none',
                scrollTrigger: {
                    trigger: jornadaSection,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 2 // Scrub mais suave
                }
            });
        }

        particles.forEach((particle, index) => {
            gsap.to(particle, {
                yPercent: -120 + (index * 25), // Movimento maior
                xPercent: Math.sin(index) * 60, // Movimento lateral maior
                rotation: 720, // Rotação completa 2x
                ease: 'none',
                scrollTrigger: {
                    trigger: jornadaSection,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 2 // Scrub mais suave
                }
            });
        });

        // Animações para cada item da timeline - mais responsivas
        timelineItems.forEach((item, index) => {
            const dot = item.querySelector('.timeline-dot');
            const connector = item.querySelector('.timeline-connector');
            const content = item.querySelector('.timeline-content');
            const glow = content.querySelector('.timeline-glow');
            const date = content.querySelector('.timeline-date');
            const title = content.querySelector('h3');
            const paragraph = content.querySelector('p');

            // Timeline para cada item - sem reversão
            const itemTimeline = gsap.timeline({
                scrollTrigger: {
                    trigger: item,
                    start: 'top 90%', // Aparece mais cedo
                    end: 'bottom 10%',
                    toggleActions: 'play none none none', // Sem reversão
                    once: true, // Executa apenas uma vez
                    scrub: false, // Remove scrub para evitar conflitos
                    onEnter: () => {
                        // Adiciona classe permanente quando o item é ativado
                        item.classList.add('activated');
                    }
                }
            });

            // Elementos do conteúdo para animação sequencial
            const yearLabel = content.querySelector('.timeline-content::before');

            // Sequência de animações para cada item - mais rápida
            itemTimeline
                .fromTo(item, {
                    opacity: 0,
                    y: 80,
                    scale: 0.9,
                    filter: 'blur(8px)'
                }, {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: 'blur(0)',
                    duration: 0.6, // Mais rápido
                    ease: 'back.out(1.7)'
                }, 0)

                .fromTo(connector, {
                    scaleY: 0,
                    opacity: 0
                }, {
                    scaleY: 1,
                    opacity: 0.6,
                    duration: 0.8, // Mais rápido
                    ease: 'power2.out'
                }, 0.05) // Delay menor

                .fromTo(dot, {
                    scale: 0,
                    rotation: -180
                }, {
                    scale: 1.2,
                    rotation: 0,
                    duration: 0.5, // Mais rápido
                    ease: 'elastic.out(1, 0.3)'
                }, 0.1) // Delay menor

                .fromTo(content, {
                    x: index % 2 === 0 ? -30 : 30, // Movimento menor
                    opacity: 0,
                    scale: 0.95
                }, {
                    x: 0,
                    opacity: 1,
                    scale: 1,
                    duration: 0.5, // Mais rápido
                    ease: 'power2.out'
                }, 0.2) // Delay menor

                .fromTo(glow, {
                    opacity: 0,
                    scale: 0.9
                }, {
                    opacity: 0.5,
                    scale: 1,
                    duration: 0.6,
                    ease: 'power2.out'
                }, 0.25)

                // Year label aparece primeiro
                .fromTo(yearLabel, {
                    opacity: 0,
                    y: 40,
                    scale: 0.8
                }, {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.6,
                    ease: 'back.out(1.7)'
                }, 0.3)

                // Data aparece em seguida
                .fromTo(date, {
                    opacity: 0,
                    y: 30,
                    scale: 0.8
                }, {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.6,
                    ease: 'back.out(1.7)'
                }, 0.4)

                // Título aparece depois
                .fromTo(title, {
                    opacity: 0,
                    y: 40,
                    scale: 0.9
                }, {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.6,
                    ease: 'back.out(1.7)'
                }, 0.5)

                // Parágrafo aparece por último
                .fromTo(paragraph, {
                    opacity: 0,
                    y: 50,
                    scale: 0.95
                }, {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.6,
                    ease: 'back.out(1.7)'
                }, 0.6);

            // Efeitos parallax nos elementos - movimento suave sem reversão de entrada
            gsap.to(item, {
                yPercent: index % 2 === 0 ? -30 : 30, // Movimento maior
                ease: 'none',
                scrollTrigger: {
                    trigger: item,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 2, // Scrub mais suave
                    toggleActions: 'none none none none' // Apenas movimento parallax
                }
            });

            // Animação especial para o glow - sem reversão
            gsap.to(glow, {
                opacity: 0.8,
                scale: 1.1,
                ease: 'power2.inOut',
                scrollTrigger: {
                    trigger: item,
                    start: 'center center',
                    end: 'bottom center',
                    scrub: 2, // Scrub mais suave
                    toggleActions: 'play none none none', // Sem reversão
                    once: true
                }
            });
        });

        // Efeitos de parallax na linha - apenas movimento visual
        gsap.to(timelineLine, {
            background: 'linear-gradient(to bottom, transparent, rgba(58, 175, 255, 0.8) 20%, rgba(58, 175, 255, 1) 50%, rgba(248, 161, 0, 1) 80%, rgba(248, 161, 0, 0.8) 90%, transparent)',
            ease: 'none',
            scrollTrigger: {
                trigger: timelineContainer,
                start: 'top center',
                end: 'bottom center',
                scrub: 2, // Scrub mais suave
                toggleActions: 'none none none none' // Apenas movimento visual
            }
        });

        // Efeito de brilho pulsante na linha - sem reversão
        gsap.to(timelineLine, {
            boxShadow: '0 0 30px rgba(58, 175, 255, 0.6), inset 0 0 30px rgba(248, 161, 0, 0.4)',
            ease: 'power2.inOut',
            scrollTrigger: {
                trigger: timelineContainer,
                start: 'top center',
                end: 'bottom center',
                scrub: 2,
                toggleActions: 'play none none none', // Sem reversão
                once: true
            }
        });

        console.log('✨ Timeline parallax inicializada com GSAP!');

    } else {
        // Fallback para Intersection Observer se GSAP não estiver disponível
        console.warn('⚠️ GSAP não encontrado, usando Intersection Observer como fallback');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active', 'activated'); // Adiciona ambas as classes
                    // Animar elementos internos sequencialmente
                    const content = entry.target.querySelector('.timeline-content');
                    const date = content.querySelector('.timeline-date');
                    const title = content.querySelector('h3');
                    const paragraph = content.querySelector('p');
                    const yearLabel = content.querySelector('.timeline-content::before');

                    // Sequência de animações com delays
                    setTimeout(() => {
                        if (yearLabel) {
                            yearLabel.style.opacity = '1';
                            yearLabel.style.transform = 'translateY(0) scale(1)';
                        }
                    }, 200);

                    setTimeout(() => {
                        if (date) {
                            date.style.opacity = '1';
                            date.style.transform = 'translateY(0) scale(1)';
                        }
                    }, 400);

                    setTimeout(() => {
                        if (title) {
                            title.style.opacity = '1';
                            title.style.transform = 'translateY(0) scale(1)';
                        }
                    }, 600);

                    setTimeout(() => {
                        if (paragraph) {
                            paragraph.style.opacity = '1';
                            paragraph.style.transform = 'translateY(0) scale(1)';
                        }
                    }, 800);

                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.3,
            rootMargin: '0px 0px -50px 0px'
        });

        timelineItems.forEach(item => {
            observer.observe(item);
        });

        // Animação básica da linha
        const lineObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    jornadaSection.classList.add('scroll-active');
                    timelineLine.classList.add('activated'); // Adiciona classe permanente
                    lineObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1
        });

        lineObserver.observe(timelineContainer);
    }
}

// Função para inicializar as animações das habilidades
function initializeSkillsAnimations() {
    const skillCards = document.querySelectorAll('.skill-card');
    
    // Função para animar as barras de progresso
    function animateProgressBars() {
        skillCards.forEach((card, index) => {
            const progress = card.querySelector('.skill-progress');
            const percentage = progress.parentElement.parentElement.previousElementSibling.querySelector('.skill-percentage').textContent;
            
            setTimeout(() => {
                progress.style.width = percentage;
            }, index * 200);
        });
    }

    // Observar quando as skills ficam visíveis
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'slideUp 0.5s ease forwards';
                // Animar a barra de progresso quando o card ficar visível
                const progress = entry.target.querySelector('.skill-progress');
                const percentage = progress.parentElement.parentElement.previousElementSibling.querySelector('.skill-percentage').textContent;
                progress.style.width = percentage;
            }
        });
    }, {
        threshold: 0.2
    });

    // Observar cada card de skill
    skillCards.forEach(card => {
        observer.observe(card);
    });

    // Adicionar hover effects
    skillCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-5px)';
            card.style.borderColor = 'var(--accent-blue)';
            card.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.2)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
            card.style.borderColor = 'rgba(255, 255, 255, 0.1)';
            card.style.boxShadow = 'none';
        });
    });
}

// Inicializar BlobCursor
document.addEventListener('DOMContentLoaded', () => {
    new BlobCursor({
        blobType: "circle",
        fillColor: "#5227FF",
        trailCount: 3,
        sizes: [40, 80, 50], // Tamanhos menores
        innerSizes: [15, 25, 18], // Tamanhos menores proporcionais
        innerColor: "rgba(255,255,255,0.8)",
        opacities: [0.6, 0.6, 0.6],
        shadowColor: "rgba(0,0,0,0.75)",
        shadowBlur: 5,
        shadowOffsetX: 10,
        shadowOffsetY: 10,
        filterStdDeviation: 20, // Menor para blobs menores
        useFilter: true,
        fastDuration: 0.1,
        slowDuration: 0.5,
        zIndex: 100
    });

    // Inicializar botão voltar ao topo
    initializeBackToTop();
});

// Função para inicializar o botão voltar ao topo
function initializeBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');

    if (!backToTopBtn) {
        console.warn('Botão voltar ao topo não encontrado');
        return;
    }

    // Função para mostrar/ocultar o botão baseado no scroll
    function toggleBackToTop() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        // Mostrar o botão quando o usuário rolar mais de 300px
        if (scrollTop > 300) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    }

    // Função para rolar suavemente ao topo
    function scrollToTop() {
        // Usar scrollTo com comportamento smooth
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        // Fallback para navegadores que não suportam scrollTo com behavior
        if (!('scrollBehavior' in document.documentElement.style)) {
            const scrollStep = -window.scrollY / (500 / 15);
            const scrollInterval = setInterval(() => {
                if (window.scrollY !== 0) {
                    window.scrollBy(0, scrollStep);
                } else {
                    clearInterval(scrollInterval);
                }
            }, 15);
        }
    }

    // Adicionar event listener para o scroll
    window.addEventListener('scroll', toggleBackToTop, { passive: true });

    // Adicionar event listener para o clique no botão
    backToTopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToTop();

        // Adicionar efeito de feedback visual
        backToTopBtn.style.transform = 'translateY(-1px) scale(0.95)';
        setTimeout(() => {
            backToTopBtn.style.transform = '';
        }, 150);
    });

    // Verificar posição inicial do scroll
    toggleBackToTop();

    console.log('✅ Botão voltar ao topo inicializado com sucesso!');
}
