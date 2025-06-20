"use strict";

// Função utilitária para classes CSS
function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

class RotatingText {
  constructor(element, props) {
    this.element = element;
    this.props = {
      texts: ['React', 'Bits', 'Is', 'Cool!'],
      transition: { type: "spring", damping: 25, stiffness: 300 },
      initial: { y: "100%", opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: { y: "-120%", opacity: 0 },
      animatePresenceMode: "wait",
      animatePresenceInitial: false,
      rotationInterval: 2000,
      staggerDuration: 0,
      staggerFrom: "first",
      loop: true,
      auto: true,
      splitBy: "characters",
      simpleRotation: false, // Nova opção para rotação simples
      onNext: null,
      mainClassName: "",
      splitLevelClassName: "",
      elementLevelClassName: "",
      ...props
    };

    this.currentTextIndex = 0;
    this.intervalId = null;
    
    this.init();
  }

  splitIntoCharacters(text) {
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
      return Array.from(segmenter.segment(text), (segment) => segment.segment);
    }
    return Array.from(text);
  }

  getElements() {
    const currentText = this.props.texts[this.currentTextIndex];
    if (this.props.splitBy === "characters") {
      const words = currentText.split(" ");
      return words.map((word, i) => ({
        characters: this.splitIntoCharacters(word),
        needsSpace: i !== words.length - 1,
      }));
    }
    if (this.props.splitBy === "words") {
      return currentText.split(" ").map((word, i, arr) => ({
        characters: [word],
        needsSpace: i !== arr.length - 1,
      }));
    }
    if (this.props.splitBy === "lines") {
      return currentText.split("\n").map((line, i, arr) => ({
        characters: [line],
        needsSpace: i !== arr.length - 1,
      }));
    }

    return currentText.split(this.props.splitBy).map((part, i, arr) => ({
      characters: [part],
      needsSpace: i !== arr.length - 1,
    }));
  }

  getStaggerDelay(index, totalChars) {
    const total = totalChars;
    if (this.props.staggerFrom === "first") return index * this.props.staggerDuration;
    if (this.props.staggerFrom === "last") return (total - 1 - index) * this.props.staggerDuration;
    if (this.props.staggerFrom === "center") {
      const center = Math.floor(total / 2);
      return Math.abs(center - index) * this.props.staggerDuration;
    }
    if (this.props.staggerFrom === "random") {
      const randomIndex = Math.floor(Math.random() * total);
      return Math.abs(randomIndex - index) * this.props.staggerDuration;
    }
    return Math.abs(this.props.staggerFrom - index) * this.props.staggerDuration;
  }

  handleIndexChange(newIndex) {
    this.currentTextIndex = newIndex;
    if (this.props.onNext) this.props.onNext(newIndex);
    this.render();
  }

  next() {
    const nextIndex =
      this.currentTextIndex === this.props.texts.length - 1
        ? this.props.loop
          ? 0
          : this.currentTextIndex
        : this.currentTextIndex + 1;
    if (nextIndex !== this.currentTextIndex) {
      this.handleIndexChange(nextIndex);
    }
  }

  previous() {
    const prevIndex =
      this.currentTextIndex === 0
        ? this.props.loop
          ? this.props.texts.length - 1
          : this.currentTextIndex
        : this.currentTextIndex - 1;
    if (prevIndex !== this.currentTextIndex) {
      this.handleIndexChange(prevIndex);
    }
  }

  jumpTo(index) {
    const validIndex = Math.max(0, Math.min(index, this.props.texts.length - 1));
    if (validIndex !== this.currentTextIndex) {
      this.handleIndexChange(validIndex);
    }
  }

  reset() {
    if (this.currentTextIndex !== 0) {
      this.handleIndexChange(0);
    }
  }

  createCharacterElement(char, delay) {
    const span = document.createElement('span');
    span.className = cn("text-rotate-element", this.props.elementLevelClassName);
    span.textContent = char;
    span.style.cssText = `
      display: inline-block;
      transform: translateY(100%);
      opacity: 0;
      transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
      transition-delay: ${delay}ms;
    `;
    
    // Trigger animation
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        span.style.transform = 'translateY(0)';
        span.style.opacity = '1';
      });
    });
    
    return span;
  }

  render() {
    // Limpar conteúdo anterior
    this.element.innerHTML = '';
    
    // Adicionar texto para screen readers
    const srText = document.createElement('span');
    srText.className = 'text-rotate-sr-only';
    srText.textContent = this.props.texts[this.currentTextIndex];
    this.element.appendChild(srText);

    // Modo de rotação simples - sem animação por caracteres
    if (this.props.simpleRotation) {
      const textElement = document.createElement('div');
      textElement.className = cn("text-rotate", this.props.mainClassName);
      textElement.textContent = this.props.texts[this.currentTextIndex];
      textElement.style.opacity = '0';
      
      this.element.appendChild(textElement);
      
      // Fade in animation
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          textElement.style.transition = 'opacity 0.5s ease';
          textElement.style.opacity = '1';
        });
      });
      
      return;
    }

    // Criar container principal para o modo de animação padrão
    const container = document.createElement('div');
    container.className = cn(
      this.props.splitBy === "lines" ? "text-rotate-lines" : "text-rotate"
    );
    container.setAttribute('aria-hidden', 'true');

    const elements = this.getElements();
    
    elements.forEach((wordObj, wordIndex, array) => {
      const previousCharsCount = array
        .slice(0, wordIndex)
        .reduce((sum, word) => sum + word.characters.length, 0);
      
      const wordSpan = document.createElement('span');
      wordSpan.className = cn("text-rotate-word", this.props.splitLevelClassName);
      
      wordObj.characters.forEach((char, charIndex) => {
        const totalChars = array.reduce(
          (sum, word) => sum + word.characters.length,
          0
        );
        
        const delay = this.getStaggerDelay(
          previousCharsCount + charIndex,
          totalChars
        );
        
        const charElement = this.createCharacterElement(char, delay);
        wordSpan.appendChild(charElement);
      });
      
      if (wordObj.needsSpace) {
        const space = document.createElement('span');
        space.className = 'text-rotate-space';
        space.textContent = ' ';
        wordSpan.appendChild(space);
      }
      
      container.appendChild(wordSpan);
    });

    this.element.appendChild(container);
  }

  init() {
    // Configurar classes CSS
    this.element.className = cn("text-rotate", this.props.mainClassName);
    
    // Renderizar inicial
    this.render();
    
    // Iniciar rotação automática
    if (this.props.auto) {
      this.intervalId = setInterval(() => {
        this.next();
      }, this.props.rotationInterval);
    }
  }

  destroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    this.element.innerHTML = '';
  }
}

// Exportar para uso global
window.RotatingText = RotatingText;
