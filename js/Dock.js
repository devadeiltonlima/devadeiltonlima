"use strict";

class DockItem {
    constructor(element, options) {
        this.element = element;
        this.options = options;
        this.isHovered = false;
        this.init();
    }

    init() {
        this.element.addEventListener('mouseenter', () => {
            this.isHovered = true;
            this.showLabel();
        });

        this.element.addEventListener('mouseleave', () => {
            this.isHovered = false;
            this.hideLabel();
        });

        this.element.addEventListener('focus', () => {
            this.isHovered = true;
            this.showLabel();
        });

        this.element.addEventListener('blur', () => {
            this.isHovered = false;
            this.hideLabel();
        });

        if (this.options.onClick) {
            this.element.addEventListener('click', this.options.onClick);
        }
    }

    showLabel() {
        const label = this.element.querySelector('.dock-label');
        if (label) {
            label.style.opacity = '1';
            label.style.transform = 'translateX(-50%) translateY(-10px)';
        }
    }

    hideLabel() {
        const label = this.element.querySelector('.dock-label');
        if (label) {
            label.style.opacity = '0';
            label.style.transform = 'translateX(-50%) translateY(0)';
        }
    }
}

class Dock {
    constructor(container, options) {
        this.container = typeof container === 'string' ? document.getElementById(container) : container;
        this.options = {
            items: [],
            panelHeight: 68,
            baseItemSize: 50,
            magnification: 70,
            distance: 200,
            dockHeight: 256,
            spring: { mass: 0.1, stiffness: 150, damping: 12 },
            ...options
        };
        
        this.mouseX = Infinity;
        this.isHovered = false;
        this.dockItems = [];
        
        this.init();
    }

    init() {
        this.createDock();
        this.setupEventListeners();
    }

    createDock() {
        // Create outer container
        const dockOuter = document.createElement('div');
        dockOuter.className = 'dock-outer';
        
        // Create panel
        const dockPanel = document.createElement('div');
        dockPanel.className = 'dock-panel';
        dockPanel.style.height = `${this.options.panelHeight}px`;
        dockPanel.setAttribute('role', 'toolbar');
        dockPanel.setAttribute('aria-label', 'Application dock');

        // Create items
        this.options.items.forEach((item, index) => {
            const dockItem = this.createDockItem(item, index);
            dockPanel.appendChild(dockItem);
        });

        dockOuter.appendChild(dockPanel);
        this.container.appendChild(dockOuter);
        
        this.dockPanel = dockPanel;
        this.dockOuter = dockOuter;
    }

    createDockItem(item, index) {
        const dockItem = document.createElement('div');
        dockItem.className = `dock-item ${item.className || ''}`;
        dockItem.style.width = `${this.options.baseItemSize}px`;
        dockItem.style.height = `${this.options.baseItemSize}px`;
        dockItem.setAttribute('tabindex', '0');
        dockItem.setAttribute('role', 'button');
        dockItem.setAttribute('aria-haspopup', 'true');

        // Create icon container
        const iconContainer = document.createElement('div');
        iconContainer.className = 'dock-icon';
        
        // Create icon element
        const iconElement = document.createElement('i');
        iconElement.setAttribute('data-lucide', item.icon);
        iconElement.style.width = '18px';
        iconElement.style.height = '18px';
        
        iconContainer.appendChild(iconElement);

        // Create label
        const label = document.createElement('div');
        label.className = 'dock-label';
        label.textContent = item.label;
        label.setAttribute('role', 'tooltip');

        dockItem.appendChild(iconContainer);
        dockItem.appendChild(label);

        // Initialize dock item
        const dockItemInstance = new DockItem(dockItem, {
            onClick: item.onClick
        });
        this.dockItems.push(dockItemInstance);

        return dockItem;
    }

    setupEventListeners() {
        this.dockPanel.addEventListener('mousemove', (e) => {
            this.mouseX = e.pageX;
            this.isHovered = true;
            this.updateItemSizes();
            this.updateDockHeight();
        });

        this.dockPanel.addEventListener('mouseleave', () => {
            this.mouseX = Infinity;
            this.isHovered = false;
            this.updateItemSizes();
            this.updateDockHeight();
        });

        // Update sizes on window resize
        window.addEventListener('resize', () => {
            this.updateItemSizes();
        });
    }

    updateItemSizes() {
        // Removido o efeito de magnification para deixar os itens fixos
        // Os tamanhos agora são controlados apenas pelo CSS
    }

    updateDockHeight() {
        // Removido o efeito de mudança de altura para deixar o dock fixo
        // A altura agora é controlada apenas pelo CSS
    }
}

// Global function to create dock
window.createDock = function(container, options) {
    return new Dock(container, options);
};
