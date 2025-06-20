// Variáveis globais
let typingText = '';
let typingIndex = 0;
let isTyping = false;
let currentSubtitleIndex = 0;
let easterEggActive = false;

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
   - Hoje é ${currentDateTime}. Adeilton começará como Engenheiro de Software em **agosto de 2024**.
   - Ele está no início da carreira, construindo projetos aos poucos. Não invente experiências.

3. **Se não souber:** Diga: "Ainda não tenho experiência com isso, mas é algo que quero aprender!".

4. **Destaque:**
   - Seu foco atual é Python e backend.
   - Interesse por IA (mas ainda iniciante).

**Informações sobre Adeilton:**
- Nome completo: Adeilton Corrêa Lima
- Desenvolvedor backend júnior especializado em Python
- Skills: Python (85%), SQL (65%), Git (70%), JavaScript (45%)
- Meta: Tornar-se Engenheiro de Software em agosto de 2024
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
    startTypingAnimation();
    startSubtitleRotation();
    initializeScrollAnimations();
    startCodeTypingAnimation();
    initializeProjectsCarousel();
    
    // Inicializar ícones do Lucide
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
});

// Função principal de inicialização
function initializePortfolio() {
    console.log('🚀 Cosmic Code Portfolio initialized!');
    
    // Adicionar classe de fade-in aos elementos
    const sections = document.querySelectorAll('section');
    sections.forEach((section, index) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            section.style.transition = 'all 0.6s ease-out';
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }, index * 200);
    });
}

// Setup de event listeners
function setupEventListeners() {
    // Navegação suave
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });
    
    // Botão de tema
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    // Botão de menu mobile
    const mobileMenuButton = document.getElementById('mobileMenuButton');
    if (mobileMenuButton) {
        mobileMenuButton.addEventListener('click', toggleMobileMenu);
    }
    
    // Modal de chat com IA
    setupAIChatModal();
    
    // Easter egg - tecla 'A'
    document.addEventListener('keydown', handleEasterEgg);
    
    // Hover effects nos planetas
    setupPlanetHoverEffects();
    
    // Animações de scroll
    window.addEventListener('scroll', handleScrollAnimations);
    
    // Redimensionamento da janela
    window.addEventListener('resize', handleWindowResize);
}

// Função para inicializar o RotatingText
function startTypingAnimation() {
    const typingElement = document.getElementById('typingText');
    if (!typingElement) {
        console.error('❌ Elemento typingText não encontrado!');
        return;
    }
    
    // Primeiro, preenchemos o elemento com o nome para garantir que algo seja exibido
    typingElement.textContent = rotatingTexts[0]; // "Adeilton Lima"
    
    try {
        // Esperar que o DOM esteja totalmente pronto
        setTimeout(() => {
            // Verificar se o RotatingText está disponível
            if (typeof RotatingText === 'undefined') {
                console.error('❌ RotatingText não está disponível!');
                return;
            }
            
            // Remover qualquer instância anterior
            typingElement.innerHTML = '';
            
            // Criar nova instância do RotatingText com rotação simples
            new RotatingText(typingElement, {
                texts: rotatingTexts,
                mainClassName: "typing-effect",
                rotationInterval: 3000,
                simpleRotation: true // Usar o novo modo de rotação simples
            });
            
            console.log('✅ RotatingText inicializado com sucesso!');
        }, 500); // Aumentar o delay para garantir que os scripts estejam carregados
    } catch (error) {
        console.error('❌ Erro ao inicializar RotatingText:', error);
        // Fallback em caso de falha - mostra pelo menos o primeiro texto
        typingElement.textContent = rotatingTexts[0];
    }
}

// Rotação de subtítulos
function startSubtitleRotation() {
    const subtitleElement = document.getElementById('dynamicSubtitle');
    if (!subtitleElement) return;
    
    function rotateSubtitle() {
        subtitleElement.style.opacity = '0';
        subtitleElement.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            currentSubtitleIndex = (currentSubtitleIndex + 1) % subtitles.length;
            subtitleElement.textContent = subtitles[currentSubtitleIndex];
            subtitleElement.style.opacity = '1';
            subtitleElement.style.transform = 'translateY(0)';
        }, 300);
    }
    
    setInterval(rotateSubtitle, 4000);
}

// Navegação suave
function handleNavigation(e) {
    e.preventDefault();
    const targetId = e.target.getAttribute('href').substring(1);
    scrollToSection(targetId);
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
    // Fecha o menu mobile após clicar em um link
    const navMenu = document.getElementById('navMenu');
    if (navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
    }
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

// Toggle do menu mobile
function toggleMobileMenu() {
    const navMenu = document.getElementById('navMenu');
    navMenu.classList.toggle('active');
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
    
    const emojis = ['🐍', '💻', '⚡', '🚀', '⭐', '💎', '🔥', '✨', '🌟', '💜', '🎯', '🧠'];
    
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const emoji = document.createElement('div');
            emoji.className = 'Easter-egg-emoji';
            emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            emoji.style.left = Math.random() * 100 + '%';
            emoji.style.animationDuration = (Math.random() * 2 + 2) + 's';
            emoji.style.animationDelay = Math.random() * 0.5 + 's';
            
            rainContainer.appendChild(emoji);
            
            setTimeout(() => {
                if (emoji.parentNode) {
                    emoji.parentNode.removeChild(emoji);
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
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, observerOptions);
    
    // Observar elementos que precisam de animação
    const elementsToAnimate = document.querySelectorAll('.timeline-item, .project-card, .contact-icon');
    elementsToAnimate.forEach(el => observer.observe(el));
}

// Handle scroll animations
function handleScrollAnimations() {
    const scrolled = window.pageYOffset;
    const rate = scrolled * -0.5;
    
    // Parallax no hero
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.transform = `translateY(${rate}px)`;
    }
    
    // Animação da navbar
    const nav = document.querySelector('.nav');
    if (nav) {
        if (scrolled > 100) {
            nav.style.background = 'rgba(0, 0, 0, 0.95)';
            nav.style.backdropFilter = 'blur(20px)';
        } else {
            nav.style.background = 'rgba(0, 0, 0, 0.9)';
            nav.style.backdropFilter = 'blur(10px)';
        }
    }
}

// Animação de digitação de código
function startCodeTypingAnimation() {
    const codeElements = document.querySelectorAll('.code-typing');
    
    codeElements.forEach((element, index) => {
        const text = element.getAttribute('data-text');
        let charIndex = 0;
        
        const typeCode = () => {
            if (charIndex < text.length) {
                element.textContent = text.substring(0, charIndex + 1);
                charIndex++;
                setTimeout(typeCode, 50);
            }
        };
        
        // Iniciar animação com delay
        setTimeout(() => {
            element.style.opacity = '1';
            typeCode();
        }, index * 500 + 1000);
    });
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

console.log('🌟 Cosmic Code Portfolio fully loaded! Press "A" for a surprise! 🚀');
