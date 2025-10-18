class TrueFocus {
    constructor(elemento, opcoes = {}) {
        this.elemento = elemento;
        this.configuracoes = {
            frase: opcoes.frase || 'ADEILTON LIMA',
            modoManual: opcoes.modoManual || false,
            quantidadeBlur: opcoes.quantidadeBlur || 5,
            corBorda: opcoes.corBorda || '#fff',
            corBrilho: opcoes.corBrilho || 'rgba(255, 255, 255, 0.6)',
            duracaoAnimacao: opcoes.duracaoAnimacao || 0.5,
            pausaEntreAnimacoes: opcoes.pausaEntreAnimacoes || 1
        };

        this.palavras = this.configuracoes.frase.split(' ');
        this.indiceAtual = 0;
        this.ultimoIndiceAtivo = null;
        this.intervaloAnimacao = null;
        this.elementosPalavras = [];
        this.molduraFoco = null;

        this.inicializar();
    }

    inicializar() {
        this.elemento.classList.add('focus-container');
        this.elemento.style.setProperty('--focus-border-color', this.configuracoes.corBorda);
        this.elemento.style.setProperty('--focus-glow-color', this.configuracoes.corBrilho);

        this.criarPalavras();
        this.criarMolduraFoco();
        
        if (!this.configuracoes.modoManual) {
            this.iniciarAnimacaoAutomatica();
        }

        this.atualizarFoco();
    }

    criarPalavras() {
        this.elemento.innerHTML = '';
        
        this.palavras.forEach((palavra, indice) => {
            const span = document.createElement('span');
            span.textContent = palavra;
            span.classList.add('focus-word');
            
            if (this.configuracoes.modoManual || indice !== 0) {
                span.classList.add('blur');
            }

            span.dataset.indice = indice;

            if (this.configuracoes.modoManual) {
                span.addEventListener('mouseenter', () => this.aoEntrarMouse(indice));
                span.addEventListener('mouseleave', () => this.aoSairMouse());
            }

            this.elementosPalavras.push(span);
            this.elemento.appendChild(span);
        });
    }

    criarMolduraFoco() {
        this.molduraFoco = document.createElement('div');
        this.molduraFoco.classList.add('focus-frame');
        
        const cantos = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
        cantos.forEach(canto => {
            const span = document.createElement('span');
            span.classList.add('corner', canto);
            this.molduraFoco.appendChild(span);
        });

        this.elemento.appendChild(this.molduraFoco);
    }

    aoEntrarMouse(indice) {
        if (this.configuracoes.modoManual) {
            this.ultimoIndiceAtivo = indice;
            this.indiceAtual = indice;
            this.atualizarFoco();
        }
    }

    aoSairMouse() {
        if (this.configuracoes.modoManual) {
            this.indiceAtual = this.ultimoIndiceAtivo;
            this.atualizarFoco();
        }
    }

    iniciarAnimacaoAutomatica() {
        const intervalo = (this.configuracoes.duracaoAnimacao + this.configuracoes.pausaEntreAnimacoes) * 1000;
        
        this.intervaloAnimacao = setInterval(() => {
            this.indiceAtual = (this.indiceAtual + 1) % this.palavras.length;
            this.atualizarFoco();
        }, intervalo);
    }

    pararAnimacaoAutomatica() {
        if (this.intervaloAnimacao) {
            clearInterval(this.intervaloAnimacao);
            this.intervaloAnimacao = null;
        }
    }

    atualizarFoco() {
        this.elementosPalavras.forEach((palavra, indice) => {
            if (indice === this.indiceAtual) {
                palavra.classList.remove('blur');
                palavra.classList.add('active');
            } else {
                palavra.classList.add('blur');
                palavra.classList.remove('active');
            }
        });

        this.atualizarPosicaoMoldura();
    }

    atualizarPosicaoMoldura() {
        if (this.indiceAtual < 0 || this.indiceAtual >= this.elementosPalavras.length) {
            this.molduraFoco.classList.remove('visible');
            return;
        }

        const palavraAtiva = this.elementosPalavras[this.indiceAtual];
        const retanguloPai = this.elemento.getBoundingClientRect();
        const retanguloAtivo = palavraAtiva.getBoundingClientRect();

        const x = retanguloAtivo.left - retanguloPai.left;
        const y = retanguloAtivo.top - retanguloPai.top;
        const largura = retanguloAtivo.width;
        const altura = retanguloAtivo.height;

        this.molduraFoco.style.transform = `translate(${x}px, ${y}px)`;
        this.molduraFoco.style.width = `${largura}px`;
        this.molduraFoco.style.height = `${altura}px`;
        this.molduraFoco.classList.add('visible');
    }

    destruir() {
        this.pararAnimacaoAutomatica();
        
        this.elementosPalavras.forEach(palavra => {
            palavra.removeEventListener('mouseenter', this.aoEntrarMouse);
            palavra.removeEventListener('mouseleave', this.aoSairMouse);
        });

        this.elemento.innerHTML = '';
    }

    alterarModo(modoManual) {
        this.configuracoes.modoManual = modoManual;
        
        if (modoManual) {
            this.pararAnimacaoAutomatica();
        } else {
            this.iniciarAnimacaoAutomatica();
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = TrueFocus;
}