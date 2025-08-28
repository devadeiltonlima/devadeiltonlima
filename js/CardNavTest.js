// Navbar funcional com menu expansível
document.addEventListener('DOMContentLoaded', function() {
  console.log('Navbar funcional iniciada...');
  
  let isMenuOpen = false;
  
  // Criar container principal
  const navContainer = document.createElement('div');
  navContainer.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    width: 90%;
    max-width: 800px;
    z-index: 9999;
    font-family: 'Inter', Arial, sans-serif;
  `;
  
  // Criar estrutura da navbar
  navContainer.innerHTML = `
    <nav id="cardNav" style="
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(15px);
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      border: 1px solid rgba(37, 99, 235, 0.1);
      overflow: hidden;
      height: 60px;
      transition: all 0.3s ease;
    ">
      <!-- Top bar -->
      <div style="
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 20px;
        height: 60px;
        position: relative;
        z-index: 2;
      ">
        <!-- Menu hamburger -->
        <button id="menuToggle" style="
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          transition: all 0.3s ease;
        " aria-label="Toggle menu">
          <div class="hamburger-line" style="
            width: 24px;
            height: 2px;
            background: #333;
            transition: all 0.3s ease;
          "></div>
          <div class="hamburger-line" style="
            width: 24px;
            height: 2px;
            background: #333;
            transition: all 0.3s ease;
          "></div>
        </button>
        
        <!-- Logo -->
        <div style="
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          font-weight: bold;
          font-size: 18px;
          color: #2563EB;
        ">AL</div>
        
        <!-- CTA Button -->
        <button id="ctaButton" style="
          background: #2563EB;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.3s ease;
        ">Contato</button>
      </div>
      
      <!-- Menu expandido -->
      <div id="menuContent" style="
        position: absolute;
        top: 60px;
        left: 0;
        right: 0;
        background: white;
        padding: 16px;
        display: flex;
        gap: 12px;
        opacity: 0;
        visibility: hidden;
        transform: translateY(-20px);
        transition: all 0.3s ease;
      ">
        <!-- Cards do menu -->
        <div class="menu-card" data-section="sobre" style="
          flex: 1;
          background: #0D0716;
          color: white;
          padding: 16px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
        ">
          <h3 style="margin: 0 0 8px 0; font-size: 18px;">Sobre</h3>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <a href="#sobre" style="color: rgba(255,255,255,0.8); text-decoration: none; font-size: 14px;">→ Quem sou</a>
            <a href="#habilidades" style="color: rgba(255,255,255,0.8); text-decoration: none; font-size: 14px;">→ Habilidades</a>
          </div>
        </div>
        
        <div class="menu-card" data-section="projetos" style="
          flex: 1;
          background: #170D27;
          color: white;
          padding: 16px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
        ">
          <h3 style="margin: 0 0 8px 0; font-size: 18px;">Projetos</h3>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <a href="#projetos" style="color: rgba(255,255,255,0.8); text-decoration: none; font-size: 14px;">→ Portfolio</a>
            <a href="#jornada" style="color: rgba(255,255,255,0.8); text-decoration: none; font-size: 14px;">→ Jornada</a>
          </div>
        </div>
        
        <div class="menu-card" data-section="contato" style="
          flex: 1;
          background: #271E37;
          color: white;
          padding: 16px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
        ">
          <h3 style="margin: 0 0 8px 0; font-size: 18px;">Contato</h3>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <a href="#contato" style="color: rgba(255,255,255,0.8); text-decoration: none; font-size: 14px;">→ Email</a>
            <a href="https://github.com" style="color: rgba(255,255,255,0.8); text-decoration: none; font-size: 14px;">→ GitHub</a>
          </div>
        </div>
      </div>
    </nav>
  `;
  
  // Remover header antigo
  const oldHeader = document.querySelector('.header');
  if (oldHeader) {
    oldHeader.style.display = 'none';
  }
  
  // Adicionar ao body
  document.body.insertBefore(navContainer, document.body.firstChild);
  
  // Elementos
  const nav = document.getElementById('cardNav');
  const menuToggle = document.getElementById('menuToggle');
  const menuContent = document.getElementById('menuContent');
  const ctaButton = document.getElementById('ctaButton');
  const hamburgerLines = menuToggle.querySelectorAll('.hamburger-line');
  
  // Função para toggle do menu
  function toggleMenu() {
    isMenuOpen = !isMenuOpen;
    
    if (isMenuOpen) {
      // Abrir menu
      nav.style.height = '220px';
      menuContent.style.opacity = '1';
      menuContent.style.visibility = 'visible';
      menuContent.style.transform = 'translateY(0)';
      
      // Animar hamburger para X
      hamburgerLines[0].style.transform = 'rotate(45deg) translateY(6px)';
      hamburgerLines[1].style.transform = 'rotate(-45deg) translateY(-6px)';
      
      menuToggle.setAttribute('aria-label', 'Close menu');
    } else {
      // Fechar menu
      nav.style.height = '60px';
      menuContent.style.opacity = '0';
      menuContent.style.visibility = 'hidden';
      menuContent.style.transform = 'translateY(-20px)';
      
      // Voltar hamburger ao normal
      hamburgerLines[0].style.transform = 'rotate(0) translateY(0)';
      hamburgerLines[1].style.transform = 'rotate(0) translateY(0)';
      
      menuToggle.setAttribute('aria-label', 'Open menu');
    }
  }
  
  // Event listeners
  menuToggle.addEventListener('click', toggleMenu);
  
  // CTA button
  ctaButton.addEventListener('click', () => {
    const contactSection = document.querySelector('#contato');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
    if (isMenuOpen) toggleMenu();
  });
  
  // Smooth scroll para links
  navContainer.addEventListener('click', (e) => {
    if (e.target.tagName === 'A' && e.target.href.includes('#')) {
      e.preventDefault();
      const targetId = e.target.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth' });
        if (isMenuOpen) toggleMenu();
      }
    }
  });
  
  // Fechar menu ao clicar fora
  document.addEventListener('click', (e) => {
    if (isMenuOpen && !navContainer.contains(e.target)) {
      toggleMenu();
    }
  });
  
  // Efeitos hover nos cards
  const menuCards = navContainer.querySelectorAll('.menu-card');
  menuCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'scale(1.02)';
      card.style.boxShadow = '0 8px 20px rgba(0,0,0,0.15)';
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'scale(1)';
      card.style.boxShadow = 'none';
    });
  });
  
  // Hover no CTA button
  ctaButton.addEventListener('mouseenter', () => {
    ctaButton.style.background = '#1E40AF';
    ctaButton.style.transform = 'translateY(-1px)';
  });
  
  ctaButton.addEventListener('mouseleave', () => {
    ctaButton.style.background = '#2563EB';
    ctaButton.style.transform = 'translateY(0)';
  });
  
  console.log('Navbar funcional criada com sucesso!');
});
