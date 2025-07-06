// TextTrail.js
const hexToRgb = (hex) => {
  let h = hex.replace("#", "");
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const loadFont = async (fam) => {
  if ("fonts" in document) await (document).fonts.load(`64px "${fam}"`);
};

const BASE_VERT = `
varying vec2 v_uv;
void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);v_uv=uv;}`;

const SIMPLEX = `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
float snoise3(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);
  const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=1./7.; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;
  vec4 s1=floor(b1)*2.+1.;
  vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=inversesqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);
  m*=m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const PERSIST_FRAG = `
uniform sampler2D sampler;
uniform float time;
uniform vec2 mousePos;
uniform float noiseFactor,noiseScale,rgbPersistFactor,alphaPersistFactor;
varying vec2 v_uv;
${SIMPLEX}
void main(){
  float a=snoise3(vec3(v_uv*noiseFactor,time*.1))*noiseScale;
  float b=snoise3(vec3(v_uv*noiseFactor,time*.1+100.))*noiseScale;
  vec4 t=texture2D(sampler,v_uv+vec2(a,b)+mousePos*.005);
  gl_FragColor=vec4(t.xyz*rgbPersistFactor,alphaPersistFactor);
}`;

const TEXT_FRAG = `
uniform sampler2D sampler;uniform vec3 color;varying vec2 v_uv;
void main(){
  vec4 t=texture2D(sampler,v_uv);
  float alpha=smoothstep(0.1,0.9,t.a);
  if(alpha<0.01)discard;
  gl_FragColor=vec4(color,alpha);
}`;

function TextTrail({
  noiseFactor = 1,
  noiseScale = 0.0005,
  rgbPersistFactor = 0.98,
  alphaPersistFactor = 0.95,
  animateColor = true,
  startColor = "#3AAFFF",
  backgroundColor = 0x000000,
  colorCycleInterval = 2000,
}) {
  const ref = document.createElement('div');
  ref.className = 'text-trail';

  const persistColor = hexToRgb(startColor).map((c) => c / 255);
  const targetColor = [...persistColor];

  const renderer = new THREE.WebGLRenderer({ 
    antialias: true, 
    alpha: true 
  });
  renderer.setClearColor(new THREE.Color(backgroundColor), 0);
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  
  const scene = new THREE.Scene();
  const fluidScene = new THREE.Scene();
  const clock = new THREE.Clock();
  
  const size = () => ({
    w: ref.clientWidth,
    h: ref.clientHeight,
  });
  
  let { w, h } = size();
  renderer.setSize(w, h);
  ref.appendChild(renderer.domElement);

  const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 10);
  cam.position.z = 1;

  let rt0 = new THREE.WebGLRenderTarget(w, h, { 
    transparent: true 
  });
  let rt1 = rt0.clone();

  const quadMat = new THREE.ShaderMaterial({
    uniforms: {
      sampler: { value: null },
      time: { value: 0 },
      mousePos: { value: new THREE.Vector2(-1, 1) },
      noiseFactor: { value: noiseFactor },
      noiseScale: { value: noiseScale },
      rgbPersistFactor: { value: rgbPersistFactor },
      alphaPersistFactor: { value: alphaPersistFactor },
      color: { value: new THREE.Vector3(...persistColor) }
    },
    vertexShader: `
      varying vec2 v_uv;
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        v_uv = uv;
      }
    `,
    fragmentShader: `
      uniform sampler2D sampler;
      uniform float time;
      uniform vec2 mousePos;
      uniform float noiseFactor, noiseScale, rgbPersistFactor, alphaPersistFactor;
      uniform vec3 color;
      varying vec2 v_uv;

      float snoise3(vec3 v) {
        const vec2 C = vec2(1./6., 1./3.);
        const vec4 D = vec4(0., .5, 1., 2.);
        vec3 i = floor(v + dot(v, C.yyy));
        vec3 x0 = v - i + dot(i, C.xxx);
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1. - g;
        vec3 i1 = min(g.xyz, l.zxy);
        vec3 i2 = max(g.xyz, l.zxy);
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        i = mod(i, 289.);
        vec4 p = permute(permute(permute(i.z + vec4(0., i1.z, i2.z, 1.)) + i.y + vec4(0., i1.y, i2.y, 1.)) + i.x + vec4(0., i1.x, i2.x, 1.));
        float n_ = 1./7.; 
        vec3 ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49. * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7. * x_);
        vec4 x = x_ * ns.x + ns.yyyy;
        vec4 y = y_ * ns.x + ns.yyyy;
        vec4 h = 1. - abs(x) - abs(y);
        vec4 b0 = vec4(x.xy, y.xy);
        vec4 b1 = vec4(x.zw, y.zw);
        vec4 s0 = floor(b0) * 2. + 1.;
        vec4 s1 = floor(b1) * 2. + 1.;
        vec4 sh = -step(h, vec4(0.));
        vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
        vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
        vec3 p0 = vec3(a0.xy, h.x);
        vec3 p1 = vec3(a0.zw, h.y);
        vec3 p2 = vec3(a1.xy, h.z);
        vec3 p3 = vec3(a1.zw, h.w);
        vec4 norm = inversesqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
        p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
        vec4 m = max(.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.);
        m *= m;
        return 42. * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
      }

      void main() {
        float noise = snoise3(vec3(v_uv * noiseFactor, time * 0.1)) * noiseScale;
        vec2 noiseUv = v_uv + vec2(noise, noise);
        
        // Criar um efeito de borda circular
        vec2 centeredUv = v_uv * 2.0 - 1.0;
        float distanceFromCenter = length(centeredUv);
        float circleMask = 1.0 - smoothstep(0.9, 1.0, distanceFromCenter);
        
        vec4 noiseColor = vec4(color, circleMask * 0.5);
        gl_FragColor = noiseColor;
      }
    `,
    transparent: true
  });
  
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(w, h), quadMat);
  fluidScene.add(quad);

  const mouse = [0, 0], target = [0, 0];
  const onMove = (e) => {
    const r = ref.getBoundingClientRect();
    target[0] = ((e.clientX - r.left) / r.width) * 2 - 1;
    target[1] = ((r.top + r.height - e.clientY) / r.height) * 2 - 1;
  };
  ref.addEventListener("pointermove", onMove);

  const ro = new ResizeObserver(() => {
    ({ w, h } = size());
    renderer.setSize(w, h);
    cam.left = -w / 2;
    cam.right = w / 2;
    cam.top = h / 2;
    cam.bottom = -h / 2;
    cam.updateProjectionMatrix();
    quad.geometry.dispose();
    quad.geometry = new THREE.PlaneGeometry(w, h);
    rt0.setSize(w, h);
    rt1.setSize(w, h);
  });
  ro.observe(ref);

  const timer = setInterval(() => {
    if (animateColor) {
      targetColor[0] = Math.random();
      targetColor[1] = Math.random();
      targetColor[2] = Math.random();
    }
  }, colorCycleInterval);

  const animate = () => {
    const dt = clock.getDelta();
    if (animateColor) {
      for (let i = 0; i < 3; i++)
        persistColor[i] +=
          (targetColor[i] - persistColor[i]) * dt;
    }
    const speed = dt * 5;
    mouse[0] += (target[0] - mouse[0]) * speed;
    mouse[1] += (target[1] - mouse[1]) * speed;

    quadMat.uniforms.mousePos.value.set(mouse[0], mouse[1]);
    quadMat.uniforms.time.value = clock.getElapsedTime();
    quadMat.uniforms.color.value.set(...persistColor);

    renderer.render(fluidScene, cam);

    requestAnimationFrame(animate);
  };

  animate();

  return ref;
}

// Função para adicionar o efeito TextTrail
function addTextTrailToProfileImage() {
  const imageGlow = document.querySelector('.image-glow');
  if (imageGlow && window.innerWidth >= 1024) {
    const textTrail = TextTrail({
      startColor: '#3AAFFF',
      noiseFactor: 1.2,
      noiseScale: 0.001,
      animateColor: true,
      colorCycleInterval: 2000
    });
    
    imageGlow.parentNode.insertBefore(textTrail, imageGlow);
    textTrail.style.position = 'absolute';
    textTrail.style.top = imageGlow.offsetTop + 'px';
    textTrail.style.left = imageGlow.offsetLeft + 'px';
    textTrail.style.width = imageGlow.offsetWidth + 'px';
    textTrail.style.height = imageGlow.offsetHeight + 'px';
    textTrail.style.borderRadius = '50%';
    textTrail.style.overflow = 'hidden';
    textTrail.style.pointerEvents = 'none';
    textTrail.style.zIndex = '0';
  }
}

// Adicionar o efeito quando a página carregar
window.addEventListener('load', addTextTrailToProfileImage);
window.addEventListener('resize', addTextTrailToProfileImage); 