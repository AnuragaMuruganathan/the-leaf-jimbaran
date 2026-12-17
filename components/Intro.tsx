"use client";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { open } from "@/lib/intro";

const W = 1086, H = 246;
/* The original logo artwork, cut into its leaf and its three lines of lettering */
const PIECES = [["leaf", 0, 0, 170, 246], ["name", 205, 50, 881, 62], ["sub", 205, 114, 881, 38], ["bali", 205, 155, 881, 37]] as const;

/* A drop lands, the logo's leaf grows out of the ripple, then the logo takes its place in the header. */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useGSAP((_, contextSafe) => {
    const el = root.current;
    if (!el) return;
    const finish = () => { gsap.ticker.lagSmoothing(0); open(null); setDone(true); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }

    const q = gsap.utils.selector(el);
    const lock = q(".i-lock")[0] as HTMLElement, leaf = q(".i-leaf")[0] as HTMLElement, art = leaf.firstElementChild as HTMLImageElement;
    const real = document.querySelector<HTMLImageElement>(".logo img")!;
    const wide = matchMedia("(min-width: 1200px)").matches;
    const links = [...document.querySelectorAll<HTMLElement>(wide ? "nav a, header > .btn" : "header > .btn, .menu")];
    let tl: gsap.core.Timeline | undefined, dead = false;

    const play = contextSafe!(() => {
      if (dead) return;
      const box = lock.getBoundingClientRect();
      const k = innerWidth < 641 ? 2.1 : 1.55;                       // the leaf starts large and centred
      const dx = box.width * (0.5 - 82 / W), dy = box.height * 0.12;
      const foot = innerHeight / 2 + dy + (box.height * k) / 2;       // where the stem meets the water
      const wave = { r: 0 };
      const bloom = () => { art.style.clipPath = `circle(${wave.r}% at 7.6% 100%)`; };

      gsap.set(el, { "--foot": `${foot}px` });
      gsap.set(leaf, { x: dx, y: dy + (box.height * (k - 1)) / 2, scale: k, rotate: -9, transformOrigin: "48% 100%" });
      gsap.set([real, ...links], { autoAlpha: 0 });
      gsap.set(q(".i-scene"), { autoAlpha: 1 });
      bloom();

      gsap.ticker.lagSmoothing(80, 16); // a busy moment slows the intro instead of skipping part of it
      tl = gsap.timeline().timeScale(1.15)
        .fromTo(q(".i-drop"), { y: -foot - 60, scaleY: 1.5, scaleX: 0.8 }, { y: 0, duration: 0.62, ease: "power2.in" }, 0.1)
        .to(q(".i-drop"), { scaleY: 0, scaleX: 2, transformOrigin: "50% 100%", duration: 0.12, ease: "power1.out" }, 0.72)
        .fromTo(q(".i-rings ellipse"), { attr: { rx: 4, ry: 1 }, strokeOpacity: 0.85 },
          { attr: { rx: (i: number) => 300 - i * 48, ry: (i: number) => (300 - i * 48) * 0.2 }, strokeOpacity: 0, immediateRender: false, duration: 2, ease: "power2.out", stagger: 0.17 }, 0.74)
        .to(wave, { r: 34, duration: 1.15, ease: "power2.inOut", onUpdate: bloom }, 0.84)
        .to(leaf, { rotate: 0, duration: 1.5, ease: "elastic.out(1, .55)" }, 1.05)
        .to(leaf, { x: 0, y: 0, scale: 1, duration: 0.95, ease: "expo.inOut" }, 1.95)
        .from(q(".i-name img"), { xPercent: -101, duration: 0.95, ease: "expo.out" }, 2.4)
        .from(q(".i-sub img, .i-bali img"), { yPercent: -101, duration: 0.7, ease: "expo.out", stagger: 0.1 }, 2.62)
        .add(() => {
          // The page is revealed behind the logo: the same leaf now opens into the villa photo
          const l = leaf.getBoundingClientRect();
          gsap.to(el, { backgroundColor: "rgba(255,255,255,0)", duration: scrollY > 50 ? 0.6 : 0 });
          el.style.pointerEvents = "none";
          open({ x: l.left + l.width / 2, y: l.top + l.height / 2, w: l.width, h: l.height });
          const t = real.getBoundingClientRect(), b = lock.getBoundingClientRect();
          gsap.to(lock, { x: t.left - b.left, y: t.top - b.top, scale: t.width / b.width, transformOrigin: "0 0", duration: 1.15, ease: "expo.inOut",
            onComplete: () => { gsap.set(real, { clearProps: "opacity,visibility" }); lock.style.visibility = "hidden"; } });
          gsap.to(links, { autoAlpha: 1, duration: 0.6, ease: "power2.out", stagger: 0.05, delay: 0.7, onComplete: () => { gsap.set(links, { clearProps: "opacity,visibility" }); finish(); } });
        }, 3.35);
    });

    // Any input hurries it along
    const hurry = () => { tl?.timeScale(3); };
    const evs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    evs.forEach((e) => addEventListener(e, hurry, { passive: true }));
    Promise.race([art.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]).then(() => requestAnimationFrame(() => requestAnimationFrame(play)));
    return () => { dead = true; evs.forEach((e) => removeEventListener(e, hurry)); };
  }, { scope: root });

  if (done) return null;
  return (
    <div className="intro" ref={root} aria-hidden="true">
      <div className="i-scene">
        <svg className="i-rings" viewBox="-320 -80 640 160" fill="none" stroke="#2f9aa0" strokeWidth="2">
          {[0, 1, 2, 3].map((i) => <ellipse key={i} rx="4" ry="1" strokeOpacity="0" />)}
        </svg>
        <svg className="i-drop" viewBox="0 0 30 46">
          <defs><linearGradient id="i-g" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#bfe3e2" /><stop offset=".55" stopColor="#4fb0b1" /><stop offset="1" stopColor="#007b86" /></linearGradient></defs>
          <path d="M15 0C16 12 29 20 29 32a14 14 0 0 1-28 0C1 20 14 12 15 0Z" fill="url(#i-g)" />
          <path d="M7 31c0-4 2-7 4-9" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity=".8" />
        </svg>
        <div className="i-lock">
          {PIECES.map(([n, x, y, w, h]) => (
            <div key={n} className={`i-${n}`} style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%` }}>
              <img src="/img/logo-intro.webp" alt="" width={W} height={H} fetchPriority="high"
                style={{ width: `${(W / w) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
