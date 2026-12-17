"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { BOOK } from "@/lib/content";
import { leafClip } from "@/lib/leaf";
import { onOpen, type Box } from "@/lib/intro";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | undefined;
    let dead = false, timer = 0;
    // The water starts once the opening has finished, so nothing interrupts it
    const off = onOpen((b) => { timer = window.setTimeout(() => import("@/lib/water").then(({ mountWater }) => {
      if (dead || !canvas.current) return;
      try { stop = mountWater(canvas.current, () => canvas.current?.classList.add("on")); } catch { /* the photo stays */ }
    }), b ? 1900 : 0); });
    return () => { dead = true; off(); clearTimeout(timer); stop?.(); };
  }, []);

  useGSAP(() => {
    const f = frame.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: reduce)", () => { f.style.clipPath = "none"; });
    mm.add("(prefers-reduced-motion: no-preference)", (ctx) => {
      const p = { t: 0 };
      const paint = () => { f.style.clipPath = leafClip(p.t); };
      // The photo grows out of the intro's logo leaf (the leaf fills 86% by 96% of the frame)
      ctx.add("enter", (b: Box | null) => {
        const h = SplitText.create(".hero h1", { type: "lines,words", mask: "lines", linesClass: "ln" });
        const r = f.getBoundingClientRect();
        const from = b
          ? { x: b.x - r.left - r.width / 2, y: b.y - r.top - r.height / 2, scaleX: b.w / 0.86 / r.width, scaleY: b.h / 0.96 / r.height }
          : { scale: 0.72, rotate: -7 };
        gsap.timeline({ defaults: { ease: "expo.out" } })
          .from(f, { ...from, duration: 1.6, ease: "expo.inOut", clearProps: "transform" }, 0)
          .to(p, { t: 1, duration: 1.3, ease: "power3.inOut", onUpdate: paint }, 0.7)
          .from(h.words, { yPercent: 140, rotate: 5, duration: 1.2, stagger: 0.07 }, 0.8)
          .from(".hero-copy > :not(h1)", { y: 30, autoAlpha: 0, duration: 1, stagger: 0.1 }, 1.15);
      });
      const off = onOpen((b) => ctx.enter(b));
      // Scrolling away folds the photo back into the leaf
      const o = { t: 1 };
      gsap.to(o, { t: 0.12, ease: "none", onUpdate: () => { f.style.clipPath = leafClip(o.t); },
        scrollTrigger: { trigger: root.current, start: "bottom 80%", end: "bottom 10%", scrub: 0.4 } });
      return off;
    });
  }, { scope: root });

  return (
    <section id="home" className="hero" ref={root} tabIndex={-1} aria-label="Welcome">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1>Lift your sense in style</h1>
          <p className="lead">Private pool villas in Jimbaran, Bali.</p>
          <div className="row">
            <a className="btn solid" href={BOOK} target="_blank" rel="noopener">Check availability</a>
            <a className="btn" href="#villas">See the villas</a>
          </div>
          <p className="perk"><strong>Book direct</strong> for a floating breakfast and massage. Terms apply.</p>
        </div>
        <div className="hero-photo" ref={frame} style={{ clipPath: leafClip(0) }}>
          <img src="/img/hero.webp" width={1920} height={1080} alt="A villa lit up at night around its private pool" fetchPriority="high" />
          <canvas ref={canvas} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
