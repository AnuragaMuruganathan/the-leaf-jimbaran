import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer } from "three";

/* The villa photo, with its pool surface simulated on a perspective-correct water plane. */
const frag = /* glsl */ `
precision highp float;
uniform sampler2D uMap; uniform vec2 uRes, uImg, uLook; uniform float uTime; uniform vec3 uDrops[10];
varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec2 plane(vec2 p){float d=max(p.y-.44,.04);return vec2((p.x-.55)/d,1./d)*1.7;}
float height(vec2 w){
  float t=uTime;
  float a=n(w*1.6+vec2(t*.22,t*.16))*.6+n(w*3.4-vec2(t*.3,-t*.2))*.28+n(w*7.+vec2(-t*.4,t*.5))*.1;
  for(int i=0;i<10;i++){float age=t-uDrops[i].z;if(age<0.||age>4.5)continue;
    float d=distance(w,uDrops[i].xy);float front=age*1.15;
    a+=sin((d-front)*15.)*exp(-pow((d-front)*2.6,2.))*exp(-age*1.1)*.5;}
  return a;}
void main(){
  float rs=uRes.x/uRes.y, ri=uImg.x/uImg.y;
  vec2 s=rs<ri?vec2(rs/ri,1.):vec2(1.,ri/rs);
  vec2 p=vec2(vUv.x,1.-vUv.y);
  p=(p-.5)*s*.965+vec2(.5)+vec2((1.-s.x)*.0,0.)+uLook*.012;
  // pool outline in photo space
  float e1=p.y-mix(.935,.672,clamp(p.x/.53,0.,1.));
  float e2=p.y-mix(.672,.765,clamp((p.x-.53)/.455,0.,1.));
  float edge=p.x<.53?e1:e2;
  float m=smoothstep(.012,.06,edge)*smoothstep(.0,.03,.972-p.x);
  vec2 uv=p; vec3 glint=vec3(0.);
  if(m>0.){
    vec2 w=plane(p); float q=.035; float c=height(w);
    vec2 g=vec2(height(w+vec2(q,0.))-c,height(w+vec2(0.,q))-c)/q;
    uv+=vec2(g.x*.0075,g.y*.013)*m;
    float sp=pow(max(0.,dot(normalize(vec3(-g*.55,1.)),normalize(vec3(.35,.5,.8)))),42.);
    glint=vec3(1.,.86,.6)*sp*.16*m;
  }
  vec3 col=texture2D(uMap,vec2(uv.x,1.-uv.y)).rgb+glint;
  gl_FragColor=vec4(col,1.);
}`;

export function mountWater(canvas: HTMLCanvasElement, onReady: () => void) {
  const host = canvas.parentElement!;
  const r = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  const drops = Array.from({ length: 10 }, () => new Vector3(0, 0, -99));
  const u = { uMap: { value: null as unknown }, uRes: { value: new Vector2(1, 1) }, uImg: { value: new Vector2(1920, 1080) },
    uLook: { value: new Vector2() }, uTime: { value: 0 }, uDrops: { value: drops } };
  const mat = new ShaderMaterial({ uniforms: u, fragmentShader: frag, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}" });
  const scene = new Scene();
  const geo = new PlaneGeometry(2, 2);
  scene.add(new Mesh(geo, mat));
  const cam = new OrthographicCamera();
  const look = new Vector2();
  let raf = 0, on = false, ready = false, k = 0, last = 0, dead = false;
  const t0 = performance.now();

  const size = () => { const b = host.getBoundingClientRect(); r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(host.clientWidth || b.width, host.clientHeight || b.height, false); u.uRes.value.set(host.clientWidth, host.clientHeight); };
  const loop = () => { if (!on || dead) return; raf = requestAnimationFrame(loop); u.uTime.value = (performance.now() - t0) / 1000; u.uLook.value.lerp(look, 0.05); r.render(scene, cam); };
  const start = (v: boolean) => { if (v === on) return; on = v; if (on && ready) loop(); else cancelAnimationFrame(raf); };

  const tex = new TextureLoader().load("/img/hero.webp", (t) => { if (dead) return; ready = true; size(); u.uTime.value = 0; r.render(scene, cam); onReady(); if (on) loop(); });
  tex.colorSpace = SRGBColorSpace; tex.colorSpace = "" as never; // the photo is passed through untouched
  u.uMap.value = tex;

  const drop = (e: PointerEvent) => {
    const b = host.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    look.set(x - 0.5, y - 0.5);
    const now = performance.now();
    if (e.type === "pointermove" && now - last < 130) return;
    last = now;
    const rs = b.width / b.height, ri = 1920 / 1080;
    const px = (x - 0.5) * (rs < ri ? rs / ri : 1) * 0.965 + 0.5, py = (y - 0.5) * (rs < ri ? 1 : ri / rs) * 0.965 + 0.5;
    const d = Math.max(py - 0.44, 0.04);
    drops[k++ % 10].set(((px - 0.55) / d) * 1.7, (1 / d) * 1.7, u.uTime.value);
  };
  host.addEventListener("pointermove", drop);
  host.addEventListener("pointerdown", drop);
  const ro = new ResizeObserver(size); ro.observe(host);
  const io = new IntersectionObserver(([e]) => start(e.isIntersecting)); io.observe(host);
  return () => { dead = true; start(false); ro.disconnect(); io.disconnect(); host.removeEventListener("pointermove", drop); host.removeEventListener("pointerdown", drop); geo.dispose(); mat.dispose(); tex.dispose(); r.dispose(); };
}
