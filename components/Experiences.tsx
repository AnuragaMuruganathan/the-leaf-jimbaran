"use client";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EXPERIENCES, WHATSAPP } from "@/lib/content";

const N = EXPERIENCES.length, STEP = 360 / N;

/* A 3D ring of photos: it opens on scroll and turns by itself; drag spins it, click or arrow keys bring one to the front. */
export default function Experiences() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(0);
  const [byHand, setByHand] = useState(false); // announce changes only when the visitor makes them
  const api = useRef<{ to(i: number): void }>({ to: () => {} });

  useGSAP(() => {
    const el = stage.current!;
    const cards = gsap.utils.toArray<HTMLElement>(".card", el);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = { rot: calm ? 0 : 80, open: calm ? 1 : 0.2 };
    let radius = 0, cur = 0;
    const paint = () => {
      cards.forEach((c, i) => {
        const a = ((i * STEP + s.rot) * Math.PI) / 180, z = Math.cos(a), R = radius * s.open;
        c.style.transform = `translate3d(${Math.sin(a) * R}px,0,${(z - 1) * R}px) rotateY(${(a * 180) / Math.PI}deg)`;
        c.style.opacity = String(gsap.utils.clamp(0, 1, (z + 0.12) * 2.4));
        c.style.visibility = z < -0.1 ? "hidden" : "visible";
        c.style.zIndex = String(Math.round(z * 100) + 100);
      });
      const f = ((Math.round(-s.rot / STEP) % N) + N) % N;
      if (f !== cur) { cur = f; setFront(f); }
    };
    const size = () => { radius = (cards[0].offsetWidth / 2 / Math.tan(Math.PI / N)) * 1.16; paint(); };
    const turn = (rot: number, duration = 0.9, ease = "power3.out") => gsap.to(s, { rot, open: 1, duration: calm ? 0 : duration, ease, overwrite: true, onUpdate: paint });

    // Spins non-stop while on screen. Eases to a halt only during a drag, for keyboard users, and while the caption is hovered.
    const SPEED = 12; // degrees per second
    let seen = false, down = false, speed = 0, rest = 0;
    const cap = root.current!.querySelector(".exp-head")!;
    const spin = (_: number, ms: number) => {
      if (!seen || down || gsap.isTweening(s)) { speed = 0; return; }
      const dt = Math.min(ms, 50) / 1000;
      rest = Math.max(0, rest - dt);
      const hold = rest > 0 || el.querySelector(":focus-visible") || cap.querySelector(".exp-cap:hover, .exp-cap :focus-visible");
      speed += ((hold ? 0 : SPEED) - speed) * Math.min(1, dt * 3);
      if (speed < 0.05) return;
      if (!hold) setByHand(false);
      s.rot -= speed * dt;
      paint();
    };
    if (!calm) gsap.ticker.add(spin);
    ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (t) => { seen = t.isActive; } });

    api.current.to = (i) => { setByHand(true); rest = 1.2; const t = -i * STEP; turn(t + Math.round((s.rot - t) / 360) * 360); };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();
    if (!calm) gsap.to(s, { rot: 0, open: 1, duration: 1.8, ease: "expo.out", onUpdate: paint, scrollTrigger: { trigger: root.current, start: "top 55%" } });

    let x0 = 0, r0 = 0, moved = 0, vx = 0, lx = 0;
    const pd = (e: PointerEvent) => { down = true; moved = 0; x0 = lx = e.clientX; r0 = s.rot; vx = 0; };
    const pm = (e: PointerEvent) => {
      if (!down) return;
      moved = Math.max(moved, Math.abs(e.clientX - x0));
      if (moved <= 6) return;
      if (!el.hasPointerCapture(e.pointerId)) { el.setPointerCapture(e.pointerId); el.classList.add("drag"); gsap.killTweensOf(s); s.open = 1; }
      vx = e.clientX - lx; lx = e.clientX;
      s.rot = r0 + (e.clientX - x0) * 0.16;
      paint();
    };
    const pu = () => { if (!down) return; down = false; el.classList.remove("drag"); if (moved > 6) { setByHand(true); turn(Math.round((s.rot + vx * 1.6) / STEP) * STEP, 1.1); rest = 0.3; } };
    const click = (e: MouseEvent) => { if (moved > 6 && e.detail > 0) { e.stopPropagation(); e.preventDefault(); } };
    el.addEventListener("pointerdown", pd); el.addEventListener("pointermove", pm);
    el.addEventListener("pointerup", pu); el.addEventListener("pointercancel", pu);
    el.addEventListener("click", click, true);
    return () => {
      ro.disconnect();
      gsap.ticker.remove(spin);
      el.removeEventListener("pointerdown", pd); el.removeEventListener("pointermove", pm);
      el.removeEventListener("pointerup", pu); el.removeEventListener("pointercancel", pu);
      el.removeEventListener("click", click, true);
    };
  }, { scope: root });

  const keys = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (front + d + N) % N;
    api.current.to(n);
    (stage.current!.children[n] as HTMLElement).focus({ preventScroll: true });
  };

  const x = EXPERIENCES[front];
  return (
    <section id="experiences" ref={root} tabIndex={-1} aria-labelledby="exp-h">
      <div className="wrap fit exp-grid">
        <div className="exp-head">
          <h2 id="exp-h" data-lines>Days at The Leaf</h2>
          <div className="exp-cap" aria-live={byHand ? "polite" : "off"} key={x.name}>
            <h3>{x.name}</h3>
            <p>{x.when}</p>
            <p><a href={WHATSAPP} target="_blank" rel="noopener">Ask to join</a></p>
          </div>
        </div>
        <div className="ring" ref={stage} role="group" aria-label="Experiences. Drag, or use the arrow keys." onKeyDown={keys}>
          {EXPERIENCES.map((c, i) => (
            <button key={c.name} className="card" tabIndex={i === front ? 0 : -1} aria-pressed={i === front} aria-label={c.name} onClick={() => api.current.to(i)}>
              <img src={`/img/${c.img}.webp`} alt={c.alt} width={700} height={900} loading="lazy" draggable={false} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
