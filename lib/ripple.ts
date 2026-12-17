import { Mesh, NoBlending, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector2, Vector3, WebGLRenderer } from "three";

/* Drops falling on the lap pool. The canvas lies exactly over the photo, is transparent
   outside the pool, and bends the photo's own pixels so the rings look like real water. */
const DROPS = 16, LIFE = 4.6;
const TOP = 0.59, HORIZON = 0.484, MID = 0.47, POS_Y = 0.62; // pool geometry in the full photo; POS_Y matches object-position

const frag = /* glsl */ `
precision highp float;
uniform sampler2D uMap; uniform vec2 uOrigin, uSpan, uCrop; uniform float uTime; uniform vec3 uDrops[${DROPS}];
varying vec2 vUv;
void main(){
  vec2 t=uOrigin+vec2(vUv.x,1.-vUv.y)*uSpan;            // texture space
  vec2 p=vec2(uCrop.x+t.x*uCrop.y,t.y);                 // full photo space
  float k=(p.y-${TOP})/.41;
  float l=mix(.4167,.2057,k), r=mix(.525,.7328,k), soft=.004+.012*k;
  float m=smoothstep(0.,.014,p.y-${TOP})*smoothstep(0.,soft,p.x-l)*smoothstep(0.,soft,r-p.x);
  if(m<=0.){gl_FragColor=vec4(0.);return;}
  float dy=p.y-${HORIZON};
  vec2 w=vec2((p.x-${MID})*1.5/dy,1./dy);               // metres-like coordinates on the water
  vec2 g=vec2(sin(w.y*7.+w.x*3.+uTime*1.1)+sin(w.x*9.-uTime*.8),sin(w.y*5.-w.x*4.+uTime*.9)+sin(w.y*11.+uTime*1.3))*.035;
  float hit=0.;
  for(int i=0;i<${DROPS};i++){
    float age=uTime-uDrops[i].z; if(age<0.||age>${LIFE})continue;
    vec2 v=w-uDrops[i].xy; float d=length(v)+1e-4, f=d-age*.34;
    float env=exp(-pow(f/(.09+age*.04),2.))*exp(-age*.55)*smoothstep(${LIFE},${LIFE}-1.2,age);
    g+=v/d*cos(f*50.)*env*1.35;
    hit+=exp(-d*d*500.)*exp(-age*7.);
  }
  vec2 uv=t+vec2(g.x/uCrop.y*.67,g.y)*dy*.05*m;
  vec3 col=texture2D(uMap,vec2(uv.x,1.-uv.y)).rgb;
  float lit=dot(g,vec2(.35,.94));
  col*=1.+clamp(lit,-1.,1.)*.5;
  col+=vec3(.95,1.,1.)*(pow(clamp(lit,0.,1.2),3.)*.6+hit*.9);
  gl_FragColor=vec4(clamp(col,0.,1.)*m,m);
}`;

export function mountRipple(canvas: HTMLCanvasElement, img: HTMLImageElement, area: HTMLElement) {
  const r = new WebGLRenderer({ canvas, alpha: true, antialias: false });
  r.setClearColor(0, 0);
  const tex = new Texture(img);
  const drops = Array.from({ length: DROPS }, () => new Vector3(0, 0, -99));
  const origin = new Vector2(), span = new Vector2(1, 1), crop = new Vector2(0, 1);
  const u = { uMap: { value: tex }, uOrigin: { value: origin }, uSpan: { value: span }, uCrop: { value: crop }, uTime: { value: 0 }, uDrops: { value: drops } };
  const mat = new ShaderMaterial({ uniforms: u, fragmentShader: frag, blending: NoBlending, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}" });
  const geo = new PlaneGeometry(2, 2), scene = new Scene(), cam = new OrthographicCamera();
  scene.add(new Mesh(geo, mat));
  const t0 = performance.now();
  const now = () => (performance.now() - t0) / 1000;
  let raf = 0, on = false, k = 0, due = 0, last = -1;

  // Same maths as object-fit: cover with object-position 50% 62%
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !img.naturalWidth) return;
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    r.setSize(w, h, false);
    const rs = w / h, ri = img.naturalWidth / img.naturalHeight;
    span.set(Math.min(1, rs / ri), Math.min(1, ri / rs));
    origin.set((1 - span.x) * 0.5, (1 - span.y) * POS_Y);
    if (ri < 1) crop.set(430 / 1920, 0.5); else crop.set(0, 1); // the tall file is a crop of the wide one
  };
  const load = () => { if (!img.complete || !img.naturalWidth) return; fit(); tex.dispose(); tex.needsUpdate = true; };

  // x, y in full photo space; ignored when they miss the pool
  const drop = (x: number, y: number) => {
    const f = (y - TOP) / 0.41;
    if (f < 0.02 || x < 0.4167 - 0.211 * f || x > 0.525 + 0.2078 * f) return;
    const dy = y - HORIZON;
    drops[k++ % DROPS].set(((x - MID) * 1.5) / dy, 1 / dy, now());
  };
  const loop = () => {
    raf = requestAnimationFrame(loop);
    const t = (u.uTime.value = now());
    if (t > due) {
      due = t + 0.5 + Math.random() * 0.6;
      const end = Math.min(origin.y + span.y, crop.x ? 0.8 : 0.96);
      const y = TOP + 0.03 + Math.random() * (end - TOP - 0.05), f = (y - TOP) / 0.41;
      drop(MID + (Math.random() - 0.5) * (0.09 + 0.38 * f), y);
    }
    r.render(scene, cam);
  };
  const point = (e: PointerEvent) => {
    const t = now();
    if (e.type === "pointermove" && t - last < 0.16) return;
    last = t;
    const b = canvas.getBoundingClientRect();
    drop(crop.x + (origin.x + ((e.clientX - b.left) / b.width) * span.x) * crop.y, origin.y + ((e.clientY - b.top) / b.height) * span.y);
  };

  load();
  img.addEventListener("load", load);
  area.addEventListener("pointermove", point);
  area.addEventListener("pointerdown", point);
  const ro = new ResizeObserver(fit); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting === on) return; on = e.isIntersecting; if (on) loop(); else cancelAnimationFrame(raf); });
  io.observe(area);
  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
    img.removeEventListener("load", load);
    area.removeEventListener("pointermove", point); area.removeEventListener("pointerdown", point);
    geo.dispose(); mat.dispose(); tex.dispose(); r.dispose();
  };
}
