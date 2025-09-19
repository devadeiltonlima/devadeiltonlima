document.addEventListener('DOMContentLoaded', () => {
  const electricBorderElements = document.querySelectorAll('.electric-border');

  electricBorderElements.forEach(element => {
    const uniqueId = `turbulent-displace-${Math.random().toString(36).substr(2, 9)}`;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'eb-svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.id = uniqueId;
    filter.setAttribute('color-interpolation-filters', 'sRGB');
    filter.setAttribute('x', '-200%');
    filter.setAttribute('y', '-200%');
    filter.setAttribute('width', '500%');
    filter.setAttribute('height', '500%');

    // FeTurbulence 1
    const feTurbulence1 = document.createElementNS('http://www.w3.org/2000/svg', 'feTurbulence');
    feTurbulence1.setAttribute('type', 'turbulence');
    feTurbulence1.setAttribute('baseFrequency', '0.02');
    feTurbulence1.setAttribute('numOctaves', '10');
    feTurbulence1.setAttribute('result', 'noise1');
    feTurbulence1.setAttribute('seed', '1');
    filter.appendChild(feTurbulence1);
    
    // FeOffset 1
    const feOffset1 = document.createElementNS('http://www.w3.org/2000/svg', 'feOffset');
    feOffset1.setAttribute('in', 'noise1');
    feOffset1.setAttribute('dx', '0');
    feOffset1.setAttribute('dy', '0');
    feOffset1.setAttribute('result', 'offsetNoise1');
    const animate1 = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
    animate1.setAttribute('attributeName', 'dy');
    animate1.setAttribute('values', '700; 0');
    animate1.setAttribute('dur', '6s');
    animate1.setAttribute('repeatCount', 'indefinite');
    animate1.setAttribute('calcMode', 'linear');
    feOffset1.appendChild(animate1);
    filter.appendChild(feOffset1);

    // FeTurbulence 2
    const feTurbulence2 = document.createElementNS('http://www.w3.org/2000/svg', 'feTurbulence');
    feTurbulence2.setAttribute('type', 'turbulence');
    feTurbulence2.setAttribute('baseFrequency', '0.02');
    feTurbulence2.setAttribute('numOctaves', '10');
    feTurbulence2.setAttribute('result', 'noise2');
    feTurbulence2.setAttribute('seed', '1');
    filter.appendChild(feTurbulence2);

    // FeOffset 2
    const feOffset2 = document.createElementNS('http://www.w3.org/2000/svg', 'feOffset');
    feOffset2.setAttribute('in', 'noise2');
    feOffset2.setAttribute('dx', '0');
    feOffset2.setAttribute('dy', '0');
    feOffset2.setAttribute('result', 'offsetNoise2');
    const animate2 = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
    animate2.setAttribute('attributeName', 'dy');
    animate2.setAttribute('values', '0; -700');
    animate2.setAttribute('dur', '6s');
    animate2.setAttribute('repeatCount', 'indefinite');
    animate2.setAttribute('calcMode', 'linear');
    feOffset2.appendChild(animate2);
    filter.appendChild(feOffset2);

    // FeTurbulence 3
    const feTurbulence3 = document.createElementNS('http://www.w3.org/2000/svg', 'feTurbulence');
    feTurbulence3.setAttribute('type', 'turbulence');
    feTurbulence3.setAttribute('baseFrequency', '0.02');
    feTurbulence3.setAttribute('numOctaves', '10');
    feTurbulence3.setAttribute('result', 'noise1');
    feTurbulence3.setAttribute('seed', '2');
    filter.appendChild(feTurbulence3);
    
    // FeOffset 3
    const feOffset3 = document.createElementNS('http://www.w3.org/2000/svg', 'feOffset');
    feOffset3.setAttribute('in', 'noise1');
    feOffset3.setAttribute('dx', '0');
    feOffset3.setAttribute('dy', '0');
    feOffset3.setAttribute('result', 'offsetNoise3');
    const animate3 = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
    animate3.setAttribute('attributeName', 'dx');
    animate3.setAttribute('values', '490; 0');
    animate3.setAttribute('dur', '6s');
    animate3.setAttribute('repeatCount', 'indefinite');
    animate3.setAttribute('calcMode', 'linear');
    feOffset3.appendChild(animate3);
    filter.appendChild(feOffset3);
    
    // FeTurbulence 4
    const feTurbulence4 = document.createElementNS('http://www.w3.org/2000/svg', 'feTurbulence');
    feTurbulence4.setAttribute('type', 'turbulence');
    feTurbulence4.setAttribute('baseFrequency', '0.02');
    feTurbulence4.setAttribute('numOctaves', '10');
    feTurbulence4.setAttribute('result', 'noise2');
    feTurbulence4.setAttribute('seed', '2');
    filter.appendChild(feTurbulence4);

    // FeOffset 4
    const feOffset4 = document.createElementNS('http://www.w3.org/2000/svg', 'feOffset');
    feOffset4.setAttribute('in', 'noise2');
    feOffset4.setAttribute('dx', '0');
    feOffset4.setAttribute('dy', '0');
    feOffset4.setAttribute('result', 'offsetNoise4');
    const animate4 = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
    animate4.setAttribute('attributeName', 'dx');
    animate4.setAttribute('values', '0; -490');
    animate4.setAttribute('dur', '6s');
    animate4.setAttribute('repeatCount', 'indefinite');
    animate4.setAttribute('calcMode', 'linear');
    feOffset4.appendChild(animate4);
    filter.appendChild(feOffset4);

    // Composites and Displacement
    const feComposite1 = document.createElementNS('http://www.w3.org/2000/svg', 'feComposite');
    feComposite1.setAttribute('in', 'offsetNoise1');
    feComposite1.setAttribute('in2', 'offsetNoise2');
    feComposite1.setAttribute('result', 'part1');
    filter.appendChild(feComposite1);

    const feComposite2 = document.createElementNS('http://www.w3.org/2000/svg', 'feComposite');
    feComposite2.setAttribute('in', 'offsetNoise3');
    feComposite2.setAttribute('in2', 'offsetNoise4');
    feComposite2.setAttribute('result', 'part2');
    filter.appendChild(feComposite2);

    const feBlend = document.createElementNS('http://www.w3.org/2000/svg', 'feBlend');
    feBlend.setAttribute('in', 'part1');
    feBlend.setAttribute('in2', 'part2');
    feBlend.setAttribute('mode', 'color-dodge');
    feBlend.setAttribute('result', 'combinedNoise');
    filter.appendChild(feBlend);

    const feDisplacementMap = document.createElementNS('http://www.w3.org/2000/svg', 'feDisplacementMap');
    feDisplacementMap.setAttribute('in', 'SourceGraphic');
    feDisplacementMap.setAttribute('in2', 'combinedNoise');
    feDisplacementMap.setAttribute('scale', '30');
    feDisplacementMap.setAttribute('xChannelSelector', 'R');
    feDisplacementMap.setAttribute('yChannelSelector', 'B');
    filter.appendChild(feDisplacementMap);
    
    defs.appendChild(filter);
    svg.appendChild(defs);
    document.body.appendChild(svg);

    const stroke = element.querySelector('.eb-stroke');
    if (stroke) {
      stroke.style.filter = `url(#${uniqueId})`;
    }

    const updateAnim = () => {
      const width = Math.max(1, Math.round(element.clientWidth || 0));
      const height = Math.max(1, Math.round(element.clientHeight || 0));
      const speed = parseFloat(element.dataset.speed) || 1;
      const chaos = parseFloat(element.dataset.chaos) || 1;

      const dyAnims = [animate1, animate2];
      dyAnims[0].setAttribute('values', `${height}; 0`);
      dyAnims[1].setAttribute('values', `0; -${height}`);

      const dxAnims = [animate3, animate4];
      dxAnims[0].setAttribute('values', `${width}; 0`);
      dxAnims[1].setAttribute('values', `0; -${width}`);

      const baseDur = 6;
      const dur = Math.max(0.001, baseDur / speed);
      [...dyAnims, ...dxAnims].forEach(a => a.setAttribute('dur', `${dur}s`));

      feDisplacementMap.setAttribute('scale', String(30 * chaos));

      // Restart animation
      [...dyAnims, ...dxAnims].forEach(a => {
        if (typeof a.beginElement === 'function') {
          try {
            a.beginElement();
          } catch {
             console.warn('ElectricBorder: beginElement failed.');
          }
        }
      });
    };

    const ro = new ResizeObserver(() => updateAnim());
    ro.observe(element);
    updateAnim();
  });
});