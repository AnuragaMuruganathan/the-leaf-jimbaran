import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DirectionalLight, DoubleSide, DynamicDrawUsage,
  HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PMREMGenerator, RepeatWrapping,
  Group, Scene, SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* One sprig, four plants. Every plant shares the same leaf topology and the same
   64 leaf slots, so geometry, arrangement and colour can all be interpolated. */
const U = 14, V = 110, COUNT = 64;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rnd = (i: number) => { const s = Math.sin(i * 91.17 + 4.3) * 43758.5453; return s - Math.floor(s); };

type Slot = { y: number; az: number; tilt: number; s: number; roll: number };
type Plant = { len: number; width: (v: number) => number; serr: number; cup: number; bend: number; quilt: number; veins: number;
  color: string; stem: string; stemR: number; bump: number; rough: number; sheen: number; glow: number; slots: Slot[] };

const off = (i: number): Slot => ({ y: mix(-1.3, 1.5, rnd(i)), az: i * 2.4, tilt: 1, s: 0.0001, roll: 0 });
const fill = (a: Slot[]) => Array.from({ length: COUNT }, (_, i) => a[i] ?? off(i));
const pairs = (n: number, y0: number, y1: number, size: (k: number) => number, tilt: (k: number) => number) =>
  fill(Array.from({ length: n }, (_, i) => {
    const p = Math.floor(i / 2), k = p / (n / 2 - 1);
    return { y: mix(y0, y1, Math.pow(k, 0.82)), az: p * (Math.PI / 2) + (i % 2) * Math.PI + 0.5 + (rnd(i) - 0.5) * 0.45, tilt: tilt(k) + (rnd(i + 9) - 0.5) * 0.24, s: size(k) * mix(0.9, 1.08, rnd(i + 3)), roll: (rnd(i + 5) - 0.5) * 0.4 };
  }));

const PLANTS: Plant[] = [
  { // broad garden leaf, as in the logo
    len: 1.5, width: (v) => 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.62)), 0.9) * (1 - 0.35 * Math.pow(v, 5)), serr: 0, cup: 0.5, bend: -0.42, quilt: 0.016, veins: 8,
    color: "#3d7d48", stem: "#5d7a3c", stemR: 0.034, bump: 2.2, rough: 0.36, sheen: 0, glow: 0.55, slots: pairs(8, -0.95, 1.05, (k) => mix(1, 0.62, k), (k) => mix(1.25, 0.35, k)) },
  { // spearmint
    len: 0.95, width: (v) => 0.3 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.66)), 0.75), serr: 0.15, cup: 0.5, bend: -0.34, quilt: 0.034, veins: 9,
    color: "#558f45", stem: "#6d6a3f", stemR: 0.032, bump: 2.6, rough: 0.5, sheen: 0.15, glow: 0.6, slots: pairs(20, -1.2, 1.42, (k) => mix(1.02, 0.26, Math.pow(k, 1.5)), (k) => mix(1.22, 0.4, k)) },
  { // sage
    len: 1.12, width: (v) => 0.205 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(v * 0.985), 0.8)), 0.5) * clamp((v + 0.02) * 4.5, 0.12, 1), serr: 0.02, cup: 1.0, bend: -0.2, quilt: 0.012, veins: 14,
    color: "#8fa88a", stem: "#8d9077", stemR: 0.034, bump: 4, rough: 0.92, sheen: 0.8, glow: 0.22, slots: pairs(18, -1.2, 1.32, (k) => mix(1.05, 0.42, k), (k) => mix(1.15, 0.28, k)) },
  { // rosemary
    len: 0.56, width: (v) => 0.03 * Math.pow(Math.sin(Math.PI * clamp(v * 0.96 + 0.03)), 0.35), serr: 0, cup: -9, bend: 0.1, quilt: 0, veins: 2,
    color: "#54764f", stem: "#77583e", stemR: 0.042, bump: 0.8, rough: 0.5, sheen: 0.2, glow: 0.15,
    slots: Array.from({ length: COUNT }, (_, i) => { const k = i / (COUNT - 1); return { y: mix(-1.3, 1.5, k), az: i * 2.39996, tilt: mix(0.95, 0.3, Math.pow(k, 2)) + (rnd(i) - 0.5) * 0.3, s: mix(1.12, 0.62, Math.pow(k, 3)) * mix(0.85, 1.12, rnd(i + 7)), roll: 0 }; }) },
];

function shape(p: Plant) {
  const a = new Float32Array((U + 1) * (V + 1) * 3);
  let k = 0;
  for (let j = 0; j <= V; j++) {
    const v = j / V;
    const saw = (v * 17) % 1;
    const w = Math.max(0.0035, p.width(v) * (1 + p.serr * (0.5 - saw) * clamp(v * 6)));
    for (let i = 0; i <= U; i++) {
      const s = (i / U) * 2 - 1, as = Math.abs(s);
      const x = s * w;
      const lateral = Math.cos((v * p.veins - as * 1.15) * Math.PI * 2);
      const z = p.cup * x * x + p.bend * v * v * p.len - p.quilt * lateral * as * (1.25 - as) * 1.6 + Math.sin(v * 9 + s * 2.2) * 0.012 * as * (p.len > 0.8 ? 1 : 0) - 0.03 * Math.exp(-as * 16) * w * 4;
      a[k++] = x; a[k++] = v * p.len; a[k++] = z;
    }
  }
  return a;
}

function textures() {
  const W = 512, H = 1024;
  const mk = (bg: string) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!; g.fillStyle = bg; g.fillRect(0, 0, W, H); return [c, g] as const; };
  const [cc, cg] = mk("#d9dcd0"); const [bc, bg] = mk("#8a8a8a");
  for (let i = 0; i < 15000; i++) { // leaf cells
    const x = Math.random() * W, y = Math.random() * H, r = 2 + Math.random() * 6, l = Math.random();
    bg.fillStyle = `rgba(${l > 0.45 ? "215,215,215" : "60,60,60"},.16)`; bg.beginPath(); bg.arc(x, y, r, 0, 7); bg.fill();
    cg.fillStyle = l > 0.5 ? "rgba(255,255,236,.07)" : "rgba(90,110,80,.07)"; cg.beginPath(); cg.arc(x, y, r * 1.6, 0, 7); cg.fill();
  }
  const vein = (g: CanvasRenderingContext2D, col: string, w: number, side: number, y: number) => {
    g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(W / 2, y); g.quadraticCurveTo(W / 2 + side * W * 0.28, y - 60, W / 2 + side * W * 0.52, y - 165); g.stroke();
  };
  for (let i = 0; i < 11; i++) for (const s of [-1, 1]) {
    const y = H - 30 - i * 92 - (s > 0 ? 22 : 0);
    vein(bg, "rgba(20,20,20,.5)", 9, s, y); vein(bg, "rgba(10,10,10,.6)", 3, s, y); vein(cg, "rgba(250,255,215,.4)", 4, s, y); vein(cg, "rgba(70,95,60,.16)", 18, s, y + 9);
    for (let b = 1; b < 6; b++) { const bx = W / 2 + s * b * 44, by = y - b * 24; for (const [g, c] of [[bg, "rgba(25,25,25,.4)"], [cg, "rgba(245,255,215,.2)"]] as const) { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + s * 22 + Math.random() * 16, by - 50); g.lineTo(bx + s * 4, by - 92); g.stroke(); } }
  }
  bg.fillStyle = "rgba(10,10,10,.65)"; bg.fillRect(W / 2 - 6, 0, 12, H); cg.fillStyle = "rgba(246,252,212,.6)"; cg.fillRect(W / 2 - 4, 0, 8, H);
  const map = new CanvasTexture(cc); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
  const bump = new CanvasTexture(bc); bump.anisotropy = 8; bump.wrapS = bump.wrapT = RepeatWrapping;
  return [map, bump] as const;
}

export function mountHerb(canvas: HTMLCanvasElement) {
  const host = canvas.parentElement!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const r = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const cam = new PerspectiveCamera(28, 1, 0.1, 40);
  const pm = new PMREMGenerator(r); const env = pm.fromScene(new RoomEnvironment(), 0.04); scene.environment = env.texture; scene.environmentIntensity = 0.42;
  const sun = new DirectionalLight("#fff2d8", 3.4); sun.position.set(-3.2, 4.6, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 4; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.015;
  Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 1, far: 12 });
  const back = new DirectionalLight("#d8fff2", 1.6); back.position.set(3, 1.5, -4);
  scene.add(sun, back, new HemisphereLight("#eafcff", "#6b5a3a", 0.55));

  const shapes = PLANTS.map(shape);
  const geo = new BufferGeometry();
  const pos = new BufferAttribute(new Float32Array(shapes[0]), 3).setUsage(DynamicDrawUsage); geo.setAttribute("position", pos);
  const uv = new Float32Array((U + 1) * (V + 1) * 2); const idx: number[] = []; let q = 0;
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { uv[q++] = i / U; uv[q++] = j / V; if (i < U && j < V) { const a = j * (U + 1) + i, b = a + U + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
  geo.setAttribute("uv", new BufferAttribute(uv, 2)); geo.setIndex(idx);

  const [map, bump] = textures();
  const glow = { value: 0.5 }, sunV = { value: new Vector3() };
  const mat = new MeshPhysicalMaterial({ map, bumpMap: bump, side: DoubleSide, sheenColor: new Color("#dfe9d8"), sheenRoughness: 0.6, specularIntensity: 0.6 });
  mat.onBeforeCompile = (s) => { // light passing through the blade
    s.uniforms.uGlow = glow; s.uniforms.uSun = sunV;
    s.fragmentShader = "uniform float uGlow; uniform vec3 uSun;\n" + s.fragmentShader.replace("#include <opaque_fragment>",
      "float thru=max(dot(-normal,uSun),0.); outgoingLight+=diffuseColor.rgb*vec3(1.45,1.5,.5)*thru*uGlow*(.45+.55*reflectedLight.directDiffuse.g/(diffuseColor.g+.05));\n#include <opaque_fragment>");
  };
  const leaves = new InstancedMesh(geo, mat, COUNT); leaves.castShadow = leaves.receiveShadow = true; leaves.frustumCulled = false;
  const tones = Array.from({ length: COUNT }, (_, i) => new Color().setHSL(0.22 + rnd(i) * 0.06, 0.2, mix(0.78, 0.97, rnd(i + 2))));
  tones.forEach((c, i) => leaves.setColorAt(i, c));

  const curve = new CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const y = mix(-2.1, 1.52, i / 8); return new Vector3(Math.sin(y * 1.1) * 0.13, y, Math.cos(y * 1.4) * 0.07); }));
  const stemGeo = new TubeGeometry(curve, 70, 1, 10); const stemBase = (stemGeo.attributes.position.array as Float32Array).slice(); const stemN = stemGeo.attributes.normal.array;
  const stemMat = new MeshStandardMaterial({ roughness: 0.75, bumpMap: bump, bumpScale: 1.4 });
  const stem = new Mesh(stemGeo, stemMat); stem.castShadow = stem.receiveShadow = true;
  const g = new Group(); g.add(leaves, stem); g.rotation.z = -0.1; scene.add(g);

  const st = { from: 0, to: 0, t: 1 }; const M = new Matrix4(), X = new Vector3(), Y = new Vector3(), Z = new Vector3(), O = new Vector3(), C = new Color();
  const cur = { pos: new Float32Array(shapes[0]), slots: PLANTS[0].slots.map((s) => ({ ...s })), color: new Color(PLANTS[0].color), stem: new Color(PLANTS[0].stem), n: { ...PLANTS[0] } };
  let start = { pos: cur.pos.slice(), slots: cur.slots.map((s) => ({ ...s })), color: cur.color.clone(), stem: cur.stem.clone(), n: { ...cur.n } };
  const NUM = ["stemR", "bump", "rough", "sheen", "glow"] as const;

  const apply = () => {
    const p = PLANTS[st.to], e = st.t, ez = 1 - Math.pow(1 - e, 3);
    for (let i = 0; i < cur.pos.length; i++) cur.pos[i] = mix(start.pos[i], shapes[st.to][i], ez);
    (pos.array as Float32Array).set(cur.pos); pos.needsUpdate = true; geo.computeVertexNormals();
    NUM.forEach((k) => { cur.n[k] = mix(start.n[k], p[k], ez); });
    cur.color.copy(start.color).lerp(C.set(p.color), ez); cur.stem.copy(start.stem).lerp(C.set(p.stem), ez);
    mat.color.copy(cur.color); mat.bumpScale = cur.n.bump; mat.roughness = cur.n.rough; mat.sheen = cur.n.sheen; glow.value = cur.n.glow; stemMat.color.copy(cur.stem);
    const sp = stemGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < sp.length; i++) sp[i] = stemBase[i] - stemN[i] * (1 - cur.n.stemR * mix(1.25, 0.45, (stemBase[i - (i % 3) + 1] + 2.1) / 3.6));
    stemGeo.attributes.position.needsUpdate = true;
    for (let i = 0; i < COUNT; i++) {
      const a = start.slots[i], b = p.slots[i], c = cur.slots[i];
      const d = clamp((e * 1.5 - ((b.y + 1.3) / 2.8) * 0.5)), k = d * d * (3 - 2 * d);
      c.y = mix(a.y, b.y, k); c.az = mix(a.az, b.az, k); c.tilt = mix(a.tilt, b.tilt, k) + Math.sin(d * Math.PI) * 0.5 * (st.t < 1 ? 1 : 0); c.s = mix(a.s, b.s, k); c.roll = mix(a.roll, b.roll, k);
      curve.getPoint(clamp((c.y + 2.1) / 3.62), O);
      const ca = Math.cos(c.az), sa = Math.sin(c.az), ct = Math.cos(c.tilt), si = Math.sin(c.tilt);
      Y.set(ca * si, ct, sa * si); Z.set(-ca * ct, si, -sa * ct); X.crossVectors(Y, Z);
      M.makeBasis(X, Y, Z).multiply(new Matrix4().makeRotationY(c.roll)).scale(O.clone().setScalar(Math.max(c.s, 0.0001))).setPosition(O);
      leaves.setMatrixAt(i, M);
    }
    leaves.instanceMatrix.needsUpdate = true;
  };
  apply();

  let raf = 0, on = false, vel = 0, spin = 0.6, scrollSpin = 0, drag = 0, dragging = false, tiltX = 0, tx = 0, last = performance.now();
  const draw = () => { g.rotation.y = spin + scrollSpin; tiltX += (tx - tiltX) * 0.06; g.rotation.x = 0.4 + tiltX; sunV.value.copy(sun.position).normalize().transformDirection(cam.matrixWorldInverse); r.render(scene, cam); };
  const loop = () => {
    if (!on) return; raf = requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (st.t < 1) { st.t = Math.min(1, st.t + dt / 1.5); apply(); }
    if (!dragging) { vel *= 0.94; spin += vel + (calm ? 0 : dt * 0.1); }
    draw();
  };
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setSize(w, h, false); cam.aspect = w / h; const fit = Math.max(1, 0.6 / cam.aspect); cam.position.set(0, 0.1, 7.5 * fit); cam.lookAt(0, -0.08, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); draw(); };
  const down = (e: PointerEvent) => { dragging = true; drag = e.clientX; host.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { const b = host.getBoundingClientRect(); tx = ((e.clientY - b.top) / b.height - 0.5) * 0.3; if (!dragging) return; vel = (e.clientX - drag) * 0.009; drag = e.clientX; spin += vel; };
  const up = () => { dragging = false; };
  host.addEventListener("pointerdown", down); host.addEventListener("pointermove", move); host.addEventListener("pointerup", up); host.addEventListener("pointercancel", up);
  const ro = new ResizeObserver(size); ro.observe(host);
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting === on) return; on = e.isIntersecting; last = performance.now(); if (on) loop(); else cancelAnimationFrame(raf); }, { rootMargin: "60px" }); io.observe(host);

  return {
    show(i: number) { if (i === st.to) return; start = { pos: cur.pos.slice(), slots: cur.slots.map((s) => ({ ...s })), color: cur.color.clone(), stem: cur.stem.clone(), n: { ...cur.n } }; st.to = i; st.t = calm ? 1 : 0; if (calm) apply(); },
    turn(p: number) { scrollSpin = p * Math.PI * 1.6; },
    destroy() { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener("pointerdown", down); host.removeEventListener("pointermove", move); host.removeEventListener("pointerup", up); host.removeEventListener("pointercancel", up); geo.dispose(); stemGeo.dispose(); mat.dispose(); stemMat.dispose(); map.dispose(); bump.dispose(); env.dispose(); pm.dispose(); r.dispose(); },
  };
}
