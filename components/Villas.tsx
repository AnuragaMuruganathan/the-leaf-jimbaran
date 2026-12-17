"use client";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { BOOK, VILLAS } from "@/lib/content";
import Swap from "./Swap";
import { onOpen } from "@/lib/intro";

type Herb = { show(i: number): void; turn(p: number): void; destroy(): void };

export default function Villas() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const herb = useRef<Herb | null>(null);
  const trig = useRef<ScrollTrigger | null>(null);
  const [i, setI] = useState(0);
  const now = useRef(0);

  // Load the 3D sprig only when the section is close, and never during the intro
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      import("@/lib/herb").then(({ mountHerb }) => {
        if (!canvas.current) return;
        try { herb.current = mountHerb(canvas.current); herb.current.show(now.current); canvas.current.classList.add("on"); } catch { /* text and photos still tell the story */ }
      });
    }, { rootMargin: "900px" });
    let timer = 0;
    const off = onOpen((b) => { timer = window.setTimeout(() => io.observe(root.current!), b ? 2600 : 0); });
    return () => { off(); clearTimeout(timer); io.disconnect(); herb.current?.destroy(); herb.current = null; };
  }, []);

  useGSAP(() => {
    trig.current = ScrollTrigger.create({
      trigger: root.current, start: () => `top ${document.querySelector("header")!.offsetHeight}px`, end: "bottom bottom",
      onUpdate: (s) => {
        if (s.end - s.start < 80) return;
        herb.current?.turn(s.progress);
        const n = Math.round(s.progress * (VILLAS.length - 1));
        if (n !== now.current) { now.current = n; setI(n); }
      },
    });
  }, { scope: root });

  useEffect(() => { herb.current?.show(i); }, [i]);

  const go = (n: number) => {
    const t = trig.current;
    if (!t || t.end - t.start < 80) { now.current = n; setI(n); return; } // unpinned on very short screens
    scrollTo({ top: t.start + ((t.end - t.start) * n) / (VILLAS.length - 1) + (n === 0 ? 1 : 0), behavior: "smooth" });
  };

  const v = VILLAS[i];
  return (
    <section id="villas" ref={root} tabIndex={-1} aria-labelledby="villas-h" data-steps={VILLAS.length}>
      <div className="stick">
        <div className="wrap villas-grid">
          <div className="v-text">
            <h2 id="villas-h" data-lines>Villas named after healing herbs</h2>
            <div className="v-names" role="group" aria-label="Choose a room or villa">
              {VILLAS.map((x, n) => (
                <button key={x.name} aria-pressed={n === i} onClick={() => go(n)}>{x.name}</button>
              ))}
            </div>
            <div className="v-info" key={v.name} aria-live="polite">
              <h3>{v.type}</h3>
              <p className="spec">{v.specs.map((t) => <span key={t}>{t}</span>)}</p>
            </div>
            <a className="btn solid" href={BOOK} target="_blank" rel="noopener">Book {v.name}</a>
          </div>
          <div className="v-herb" role="img" aria-label={`A 3D sprig for ${v.name}. Drag to turn it.`}><canvas ref={canvas} /></div>
          <Swap pics={VILLAS} index={i} className="v-photo" />
        </div>
      </div>
    </section>
  );
}
