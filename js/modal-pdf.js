/**
 * Modal de Visualização de PDF
 * Controla a abertura, fechamento e interações do modal de visualização de PDF
 */

(() => {
    'use strict';

    let modalOverlay = null;
    let modalContainer = null;
    let btnFechar = null;
    let btnBaixar = null;
    let iframe = null;
    let loading = null;
    let caminhoPdf = '';

    /**
     * Inicializa o modal de PDF
     */
    function inicializarModalPdf() {
        // Cria a estrutura do modal
        criarEstruturaModal();

        // Seleciona os elementos do modal
        modalOverlay = document.getElementById('modal-pdf-overlay');
        modalContainer = document.querySelector('.modal-pdf-container');
        btnFechar = document.getElementById('btn-fechar-modal-pdf');
        btnBaixar = document.getElementById('btn-baixar-pdf');
        iframe = document.getElementById('iframe-pdf');
        loading = document.querySelector('.modal-pdf-loading');

        // Adiciona event listeners
        configurarEventListeners();
    }

    /**
     * Cria a estrutura HTML do modal
     */
    function criarEstruturaModal() {
        const modalHtml = `
            <div id="modal-pdf-overlay" class="modal-pdf-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-pdf-titulo">
                <div class="modal-pdf-container">
                    <header class="modal-pdf-header">
                        <h2 id="modal-pdf-titulo" class="modal-pdf-titulo">
                            <i data-lucide="file-text"></i>
                            <span>Visualizar Currículo</span>
                        </h2>
                        <div class="modal-pdf-acoes">
                            <button id="btn-baixar-pdf" class="btn-modal-pdf" type="button" aria-label="Baixar currículo em PDF">
                                <i data-lucide="download"></i>
                                <span>Baixar CV</span>
                            </button>
                            <button id="btn-fechar-modal-pdf" class="btn-fechar-modal" type="button" aria-label="Fechar modal">
                                <i data-lucide="x"></i>
                            </button>
                        </div>
                    </header>
                    <div class="modal-pdf-conteudo">
                        <div class="modal-pdf-loading">
                            <div class="modal-pdf-spinner"></div>
                            <p>Carregando currículo...</p>
                        </div>
                        <iframe id="iframe-pdf" class="modal-pdf-iframe" title="Visualização do currículo em PDF"></iframe>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    /**
     * Configura todos os event listeners do modal
     */
    function configurarEventListeners() {
        // Fechar modal
        btnFechar.addEventListener('click', fecharModal);

        // Fechar ao clicar fora do container
        modalOverlay.addEventListener('click', (event) => {
            if (event.target === modalOverlay) {
                fecharModal();
            }
        });

        // Fechar com tecla ESC
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && modalOverlay.classList.contains('ativo')) {
                fecharModal();
            }
        });

        // Download do PDF
        btnBaixar.addEventListener('click', baixarPdf);

        // Quando o iframe carregar, esconde o loading
        iframe.addEventListener('load', () => {
            setTimeout(() => {
                if (loading) {
                    loading.classList.add('oculto');
                }
            }, 300);
        });

        // Configura os botões de visualização
        configurarBotoesVisualizacao();
    }

    /**
     * Configura os botões de visualização nos links de CV
     */
    function configurarBotoesVisualizacao() {
        // Seleciona todos os links de download do CV
        const linksCV = document.querySelectorAll('a[href*="meucurriculo"][download]');

        linksCV.forEach(link => {
            // Verifica se o link está na seção hero
            const isHeroButton = link.closest('.hero-cta') !== null;

            if (isHeroButton) {
                // Para o botão na hero, adiciona o ícone de olho DENTRO do botão
                const iconeDownload = link.querySelector('i[data-lucide="download"]');
                
                if (iconeDownload) {
                    // Cria o ícone de olho
                    const iconeOlho = document.createElement('i');
                    iconeOlho.setAttribute('data-lucide', 'eye');
                    iconeOlho.className = 'icone-olho-inline';
                    
                    // Insere o ícone de olho antes do ícone de download
                    iconeDownload.parentNode.insertBefore(iconeOlho, iconeDownload);
                    
                    // Adiciona evento de click no ícone de olho
                    iconeOlho.addEventListener('click', (event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        const pdfPath = link.getAttribute('href');
                        abrirModal(pdfPath);
                    });

                    // Reinicializa os ícones do Lucide
                    if (window.lucide) {
                        window.lucide.createIcons();
                    }
                }
            } else {
                // Para outros links, cria botão separado como antes
                const btnVisualizar = document.createElement('button');
                btnVisualizar.className = 'icone-visualizar';
                btnVisualizar.type = 'button';
                btnVisualizar.setAttribute('aria-label', 'Visualizar currículo');
                btnVisualizar.innerHTML = '<i data-lucide="eye"></i>';

                // Adiciona o botão antes do link
                link.parentNode.insertBefore(btnVisualizar, link);

                // Evento de click no botão de visualização
                btnVisualizar.addEventListener('click', (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    const pdfPath = link.getAttribute('href');
                    abrirModal(pdfPath);
                });

                // Reinicializa os ícones do Lucide
                if (window.lucide) {
                    window.lucide.createIcons();
                }
            }
        });
    }

    /**
     * Abre o modal de visualização do PDF
     * @param {string} caminho - Caminho do arquivo PDF
     */
    function abrirModal(caminho) {
        if (!caminho) {
            console.error('Caminho do PDF não fornecido');
            return;
        }

        caminhoPdf = caminho;

        // Mostra o loading
        if (loading) {
            loading.classList.remove('oculto');
        }

        // Define o src do iframe
        iframe.src = caminho;

        // Mostra o modal
        modalOverlay.classList.add('ativo');

        // Previne scroll do body
        document.body.style.overflow = 'hidden';

        // Foca no botão de fechar para acessibilidade
        setTimeout(() => {
            btnFechar.focus();
        }, 100);
    }

    /**
     * Fecha o modal de visualização do PDF
     */
    function fecharModal() {
        // Remove a classe ativo
        modalOverlay.classList.remove('ativo');

        // Restaura o scroll do body
        document.body.style.overflow = '';

        // Limpa o iframe após a transição
        setTimeout(() => {
            iframe.src = '';
            if (loading) {
                loading.classList.remove('oculto');
            }
        }, 400);
    }

    /**
     * Inicia o download do PDF
     */
    function baixarPdf() {
        if (!caminhoPdf) {
            console.error('Caminho do PDF não disponível');
            return;
        }

        // Cria um link temporário para download
        const linkDownload = document.createElement('a');
        linkDownload.href = caminhoPdf;
        linkDownload.download = 'Adeilton_Lima_Curriculo.pdf';
        linkDownload.style.display = 'none';
        
        document.body.appendChild(linkDownload);
        linkDownload.click();
        document.body.removeChild(linkDownload);

        // Feedback visual
        const textoOriginal = btnBaixar.querySelector('span').textContent;
        btnBaixar.querySelector('span').textContent = 'Baixando...';
        
        setTimeout(() => {
            btnBaixar.querySelector('span').textContent = 'Baixado!';
            
            setTimeout(() => {
                btnBaixar.querySelector('span').textContent = textoOriginal;
            }, 2000);
        }, 500);
    }

    /**
     * Inicializa quando o DOM estiver pronto
     */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', inicializarModalPdf);
    } else {
        inicializarModalPdf();
    }
})();