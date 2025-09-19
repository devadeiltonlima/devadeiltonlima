'use strict';

// Adicionado por Ansh - github.com/ansh-dhanani
// Adaptado para JavaScript puro por Kilo Code

function GradualBlur(options) {
  const DEFAULT_CONFIG = {
    position: 'bottom',
    strength: 2,
    height: '6rem',
    divCount: 5,
    exponential: false,
    zIndex: 1000,
    animated: false,
    duration: '0.3s',
    easing: 'ease-out',
    opacity: 1,
    curve: 'linear',
    responsive: false,
    target: 'parent', // 'parent' or 'page' or a selector
    className: '',
    style: {}
  };

  const PRESETS = {
    top: { position: 'top', height: '6rem' },
    bottom: { position: 'bottom', height: '6rem' },
    left: { position: 'left', height: '6rem' },
    right: { position: 'right', height: '6rem' },
    subtle: { height: '4rem', strength: 1, opacity: 0.8, divCount: 3 },
    intense: { height: '10rem', strength: 4, divCount: 8, exponential: true },
    smooth: { height: '8rem', curve: 'bezier', divCount: 10 },
    sharp: { height: '5rem', curve: 'linear', divCount: 4 },
    header: { position: 'top', height: '8rem', curve: 'ease-out' },
    footer: { position: 'bottom', height: '8rem', curve: 'ease-out' },
    sidebar: { position: 'left', height: '6rem', strength: 2.5 },
    'page-header': { position: 'top', height: '10rem', target: 'page', strength: 3 },
    'page-footer': { position: 'bottom', height: '10rem', target: 'page', strength: 3 }
  };

  const CURVE_FUNCTIONS = {
    linear: p => p,
    bezier: p => p * p * (3 - 2 * p),
    'ease-in': p => p * p,
    'ease-out': p => 1 - Math.pow(1 - p, 2),
    'ease-in-out': p => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2)
  };

  const mergeConfigs = (...configs) => configs.reduce((acc, c) => ({ ...acc, ...c }), {});

  const getGradientDirection = position =>
    ({
      top: 'to top',
      bottom: 'to bottom',
      left: 'to left',
      right: 'to right'
    })[position] || 'to bottom';

  const debounce = (fn, wait) => {
    let t;
    return (...a) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), wait);
    };
  };

  // --- Início da Lógica do Componente ---

  const container = document.createElement('div');
  let isHovered = false;

  const presetConfig = options.preset && PRESETS[options.preset] ? PRESETS[options.preset] : {};
  const config = mergeConfigs(DEFAULT_CONFIG, presetConfig, options);

  const targetElement = options.element
    ? options.element
    : (config.target === 'page' ? document.body : document.querySelector(config.target));

  if (!targetElement) {
    console.error('GradualBlur: Target element not found.');
    return;
  }
  
  if (config.target !== 'page' && getComputedStyle(targetElement).position === 'static') {
      targetElement.style.position = 'relative';
  }


  function updateBlurDivs() {
    const divs = [];
    const increment = 100 / config.divCount;
    const currentStrength =
      isHovered && config.hoverIntensity ? config.strength * config.hoverIntensity : config.strength;

    const curveFunc = CURVE_FUNCTIONS[config.curve] || CURVE_FUNCTIONS.linear;

    for (let i = 1; i <= config.divCount; i++) {
      let progress = i / config.divCount;
      progress = curveFunc(progress);

      let blurValue;
      if (config.exponential) {
        blurValue = Math.pow(2, progress * 4) * 0.0625 * currentStrength;
      } else {
        blurValue = 0.0625 * (progress * config.divCount + 1) * currentStrength;
      }

      const p1 = Math.round((increment * i - increment) * 10) / 10;
      const p2 = Math.round(increment * i * 10) / 10;
      const p3 = Math.round((increment * i + increment) * 10) / 10;
      const p4 = Math.round((increment * i + increment * 2) * 10) / 10;

      let gradient = `transparent ${p1}%, black ${p2}%`;
      if (p3 <= 100) gradient += `, black ${p3}%`;
      if (p4 <= 100) gradient += `, transparent ${p4}%`;

      const direction = getGradientDirection(config.position);

      const div = document.createElement('div');
      div.style.position = 'absolute';
      div.style.inset = '0';
      div.style.maskImage = `linear-gradient(${direction}, ${gradient})`;
      div.style.webkitMaskImage = `linear-gradient(${direction}, ${gradient})`;
      div.style.backdropFilter = `blur(${blurValue.toFixed(3)}rem)`;
      div.style.webkitBackdropFilter = `blur(${blurValue.toFixed(3)}rem)`;
      div.style.opacity = config.opacity;
      if (config.animated && config.animated !== 'scroll') {
          div.style.transition = `backdrop-filter ${config.duration} ${config.easing}`;
      }
      
      divs.push(div);
    }
    
    const innerContainer = container.querySelector('.gradual-blur-inner');
    if(innerContainer) {
        innerContainer.innerHTML = '';
        divs.forEach(div => innerContainer.appendChild(div));
    }
  }

  function updateContainerStyle() {
    const isVertical = ['top', 'bottom'].includes(config.position);
    const isHorizontal = ['left', 'right'].includes(config.position);
    const isPageTarget = config.target === 'page';

    const baseStyle = {
      position: isPageTarget ? 'fixed' : 'absolute',
      pointerEvents: config.hoverIntensity ? 'auto' : 'none',
      opacity: 1, // Will be handled by IntersectionObserver if animated
      transition: config.animated ? `opacity ${config.duration} ${config.easing}` : undefined,
      zIndex: isPageTarget ? config.zIndex + 100 : config.zIndex,
      ...config.style
    };

    if (isVertical) {
      baseStyle.height = config.height; // Responsive logic can be added here if needed
      baseStyle.width = config.width || '100%';
      baseStyle[config.position] = 0;
      baseStyle.left = 0;
      baseStyle.right = 0;
    } else if (isHorizontal) {
      baseStyle.width = config.width || config.height;
      baseStyle.height = '100%';
      baseStyle[config.position] = 0;
      baseStyle.top = 0;
      baseStyle.bottom = 0;
    }
    
    Object.assign(container.style, baseStyle);
  }

  function setupEventListeners() {
    if (config.hoverIntensity) {
      container.addEventListener('mouseenter', () => {
        isHovered = true;
        updateBlurDivs();
      });
      container.addEventListener('mouseleave', () => {
        isHovered = false;
        updateBlurDivs();
      });
    }
  }
  
  function init() {
    container.className = `gradual-blur ${config.target === 'page' ? 'gradual-blur-page' : 'gradual-blur-parent'} ${config.className}`;
    
    const innerContainer = document.createElement('div');
    innerContainer.className = 'gradual-blur-inner';
    innerContainer.style.position = 'relative';
    innerContainer.style.width = '100%';
    innerContainer.style.height = '100%';
    container.appendChild(innerContainer);

    updateContainerStyle();
    updateBlurDivs();
    setupEventListeners();
    
    targetElement.appendChild(container);

    // Intersection Observer for animations
    if (config.animated === 'scroll') {
      container.style.opacity = 0;
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          container.style.opacity = 1;
          if (config.onAnimationComplete) {
            const ms = parseFloat(config.duration) * 1000;
            setTimeout(() => config.onAnimationComplete(), ms);
          }
          // Optional: disconnect observer after first intersection
          // observer.disconnect(); 
        }
      }, { threshold: 0.1 });
      observer.observe(container);
    }
  }

  // Auto-initialize
  init();

  // Return a control object if needed
  return {
    destroy: () => {
      container.remove();
    },
    update: (newOptions) => {
        Object.assign(config, newOptions);
        updateContainerStyle();
        updateBlurDivs();
    }
  };
}

// Inject global styles
(function injectStyles() {
  if (typeof document === 'undefined') return;

  const styleId = 'gradual-blur-styles';
  if (document.getElementById(styleId)) return;

  const styleElement = document.createElement('style');
  styleElement.id = styleId;
  styleElement.textContent = `
  .gradual-blur { pointer-events: none; transition: opacity 0.3s ease-out; }
  .gradual-blur-parent { /* overflow: hidden; // This can hide content, be careful */ }
  .gradual-blur-inner { pointer-events: none; }`;

  document.head.appendChild(styleElement);
})();