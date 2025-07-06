// Variáveis globais
let typingText = '';
let typingIndex = 0;
let isTyping = false;
let currentSubtitleIndex = 0;
let easterEggActive = false;
let isScrolling = false;

// Configuração da API do Gemini
const GEMINI_API_KEY = 'AIzaSyBAlRox30y15REpROHbzVCa-Bl5BSNO200';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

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
- Skills: Python (85%), SQL (65%), Git (70%), JavaScript (45%)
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
    // Navegação suave
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });
    
    // Toggle do menu mobile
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
    
    // Header scroll effect com debounce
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
    
    // Formulário de contato
    const contactForm = document.querySelector('.contato-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Simulação de envio
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            submitBtn.disabled = true;
            submitBtn.textContent = 'Enviando...';
            
            setTimeout(() => {
                alert('Mensagem enviada com sucesso! Entrarei em contato em breve.');
                contactForm.reset();
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }, 1500);
        });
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
}

// Função para fechar o menu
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

// Navegação suave
function handleNavigation(e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    scrollToSection(targetId);
}

function scrollToSection(targetId) {
    if (!targetId) return;
    
    const targetSection = document.querySelector(targetId);
    if (!targetSection) return;
    
    const offsetTop = targetSection.offsetTop;
    const headerHeight = document.querySelector('.header').offsetHeight;
    
    if (isScrolling) return;
    isScrolling = true;
    
    window.scrollTo({
        top: offsetTop - headerHeight, // Ajuste para o header fixo
        behavior: 'smooth'
    });
    
    setTimeout(() => {
        isScrolling = false;
    }, 1000);
}

// Toggle de tema
function toggleTheme() {
    document.body.classList.toggle('light-theme');
    const themeBtn = document.getElementById('themeToggle');
    
    if (document.body.classList.contains('light-theme')) {
        themeBtn.innerHTML = '<i data-lucide="sun"></i>';
    } else {
        themeBtn.innerHTML = '<i data-lucide="moon"></i>';
    }
    
    // Reinicializar ícones do Lucide
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Salvar preferência
    localStorage.setItem('theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
}

// Carregar tema salvo
function loadSavedTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        document.getElementById('themeToggle').innerHTML = '<i data-lucide="sun"></i>';
    }
    
    // Reinicializar ícones do Lucide
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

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
        'JavaScript': 'Desenvolvimento frontend e interatividade web'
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

// Carregar tema salvo na inicialização
document.addEventListener('DOMContentLoaded', loadSavedTheme);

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

    if (!timelineContainer || !timelineItems.length) return;

    // Função para verificar se um elemento está visível na viewport
    function isElementInViewport(el) {
        const rect = el.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }

    // Função para atualizar a timeline
    function updateTimeline() {
        timelineItems.forEach(item => {
            if (isElementInViewport(item)) {
                item.classList.add('active');
            }
        });
    }

    // Inicializar o Intersection Observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.3
    });

    // Observar cada item da timeline
    timelineItems.forEach(item => {
        observer.observe(item);
    });

    // Atualizar no scroll
    window.addEventListener('scroll', () => {
        requestAnimationFrame(updateTimeline);
    });

    // Atualizar no redimensionamento
    window.addEventListener('resize', () => {
        requestAnimationFrame(updateTimeline);
    });

    // Atualização inicial
    updateTimeline();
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
