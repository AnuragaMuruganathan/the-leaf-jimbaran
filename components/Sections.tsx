"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { BOOK, EMAIL, MAPS, PLACES, WHATSAPP } from "@/lib/content";
import { leafClip } from "@/lib/leaf";
import Veins from "./Veins";

const FACTS = [[40, "private pool villas"], [10, "Leaf Deluxe rooms"], [20, "minutes from the airport"]] as const;

export function Resort() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".count", root.current).forEach((el) => {
        const end = Number(el.dataset.n), o = { n: 0 };
        gsap.to(o, { n: end, duration: 1.6, ease: "power3.out", onUpdate: () => { el.textContent = String(Math.round(o.n)); },
          scrollTrigger: { trigger: root.current, start: "top 50%", toggleActions: "play none none reverse" } });
      });
    });
    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const box = root.current!.querySelector<HTMLElement>(".trio")!;
      const cards = gsap.utils.toArray<HTMLElement>(".trio > div");
      gsap.set(cards, { transformPerspective: 900 });
      const q = cards.map((c, i) => ({ x: gsap.quickTo(c, "rotationY", { duration: 0.7, ease: "power3" }), y: gsap.quickTo(c, "rotationX", { duration: 0.7, ease: "power3" }), k: 1 + i * 0.25 }));
      const move = (e: PointerEvent) => {
        const r = box.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        q.forEach((c) => { c.x(x * 16 * c.k); c.y(-y * 12 * c.k); });
      };
      const out = () => q.forEach((c) => { c.x(0); c.y(0); });
      box.addEventListener("pointermove", move);
      box.addEventListener("pointerleave", out);
      return () => { box.removeEventListener("pointermove", move); box.removeEventListener("pointerleave", out); };
    });
  }, { scope: root });
  return (
    <section id="resort" className="mist" ref={root} tabIndex={-1} aria-labelledby="resort-h">
      <Veins className="vr" />
      <div className="wrap fit resort-grid">
        <div className="resort-copy">
          <h2 id="resort-h" data-lines>Glass walls, open gardens, total privacy</h2>
          <ul className="facts" data-rise>
            {FACTS.map(([n, t]) => <li key={t}><span className="count" data-n={n}>{n}</span> {t}</li>)}
          </ul>
        </div>
        <div className="trio">
          <div><div className="ph" data-leaf><img data-drift="4" src="/img/path.webp" width={760} height={1013} loading="lazy" alt="Guest walking a garden path under banana palms" /></div></div>
          <div><div className="ph" data-leaf><img data-drift="-4" src="/img/float1.webp" width={760} height={1013} loading="lazy" alt="Guest at the edge of a private villa pool" /></div></div>
          <div><div className="ph" data-leaf><img data-drift="5" src="/img/pool.webp" width={800} height={1200} loading="lazy" alt="Main pool framed by thatch and trees" /></div></div>
        </div>
      </div>
    </section>
  );
}

export function Spa() {
  return (
    <section id="spa" className="mist" tabIndex={-1} aria-labelledby="spa-h">
      <Veins className="vl" />
      <div className="wrap fit spa-grid">
        <div className="ph s1" data-leaf><img data-drift="4" src="/img/spa1.webp" width={819} height={1024} loading="lazy" alt="Head massage at Thyme Spa, with a frangipani flower" /></div>
        <div className="spa-copy">
          <h2 id="spa-h" data-lines>Unwind at Thyme Spa</h2>
          <div data-rise className="stack">
            <p className="lead">Three treatment rooms in a tropical garden.</p>
            <div className="ph s3"><img src="/img/spa3.webp" width={700} height={875} loading="lazy" alt="Massage oils, flowers and tea on a tray" /></div>
            <div className="row">
              <a className="btn solid" href={WHATSAPP} target="_blank" rel="noopener">Reserve a treatment</a>
            </div>
          </div>
        </div>
        <div className="spa-side">
          <div className="ph s2" data-leaf><img data-drift="-4" src="/img/spa2.webp" width={960} height={768} loading="lazy" alt="Guest in a petal bath with a glass of wine" /></div>
          <div data-rise>
            <h3>Lueur D’Amour Bathe</h3>
            <p>Bath rituals in your own villa.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const SOCIAL = [["Instagram", "https://instagram.com/theleafjimbaran"], ["Facebook", "https://www.facebook.com/theleafjimbaran"], ["Pinterest", "https://www.pinterest.com/theleafjimbaran"], ["X", "https://twitter.com/theleafjimbaran"]];

/* The closing scene: one photo held in the logo's leaf, the invitation on one side, the way here on the other. */
export function Location() {
  const root = useRef<HTMLElement>(null);
  const water = useRef<HTMLCanvasElement>(null);

  // Drops on the pool, started only when the section is close
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const area = root.current!;
    let stop: (() => void) | undefined, dead = false;
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      import("@/lib/ripple").then(({ mountRipple }) => {
        if (dead || !water.current) return;
        try { stop = mountRipple(water.current, area.querySelector<HTMLImageElement>(".end-bg img")!, area); } catch { /* the photo stays */ }
      });
    }, { rootMargin: "60% 0px" });
    near.observe(area);
    return () => { dead = true; near.disconnect(); stop?.(); };
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // The photo opens from the logo leaf into the full background
      const bg = root.current!.querySelector<HTMLElement>(".end-bg")!, o = { t: 0 };
      const paint = () => { bg.style.clipPath = leafClip(o.t); };
      paint();
      gsap.to(o, { t: 1, ease: "power2.in", onUpdate: paint,
        scrollTrigger: { trigger: root.current, start: "top 80%", end: "top 90px", scrub: 0.5 } });
      gsap.fromTo(".end-zoom", { scale: 1.35 }, { scale: 1.04, ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 90px", scrub: 0.8 } });
      gsap.from(".bar i", { scaleX: 0, duration: 1.4, ease: "expo.out", stagger: 0.08, delay: 0.2,
        scrollTrigger: { trigger: root.current, start: "top 45%", toggleActions: "play none none reverse" } });
      gsap.from(".reach a, .near h3, .dist dt, .km, .near address, .near .btn", { y: 22, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.04, clearProps: "transform",
        scrollTrigger: { trigger: root.current, start: "top 45%", toggleActions: "play none none reverse" } });
      return () => { bg.style.clipPath = ""; };
    });
    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const el = root.current!;
      const x = gsap.quickTo(".end-pan", "xPercent", { duration: 1.2, ease: "power3" });
      const y = gsap.quickTo(".end-pan", "yPercent", { duration: 1.2, ease: "power3" });
      const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); x(((e.clientX - r.left) / r.width - 0.5) * -2.4); y(((e.clientY - r.top) / r.height - 0.5) * -2.4); };
      const out = () => { x(0); y(0); };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", out);
      return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", out); };
    });
  }, { scope: root });
  return (
    <section id="location" className="lagoon" ref={root} tabIndex={-1} aria-labelledby="location-h">
      <div className="end-bg">
        <div className="end-pan"><div className="end-zoom">
          <picture>
            <source media="(max-width: 1023px)" srcSet="/img/poolbg-tall.webp" />
            <img src="/img/poolbg.webp" width={1920} height={1279} loading="lazy" alt="Private lap pool running between a glass-walled villa and its open kitchen" />
          </picture>
          <canvas ref={water} aria-hidden="true" />
        </div></div>
      </div>
      <div className="wrap end-grid">
        <div className="end-copy">
          <h2 id="location-h" data-lines>Come and stay</h2>
          <div className="row">
            <a className="btn light" href={BOOK} target="_blank" rel="noopener">Check availability</a>
            <a className="btn ghost" href={WHATSAPP} target="_blank" rel="noopener">WhatsApp us</a>
          </div>
        </div>
        <address className="reach">
          <a href="tel:+6281138310030">+62 811 3831 0030</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </address>
        <div className="near">
          <h3>Close to the bay</h3>
          <dl className="dist">
            {PLACES.map(([p, km]) => (
              <div key={p}>
                <dt>{p}</dt>
                <dd><span className="bar" aria-hidden="true"><i style={{ width: `${(km / 42) * 100}%` }} /></span><span className="km">{km}&nbsp;km</span></dd>
              </div>
            ))}
          </dl>
          <address>Jl. Jepun Karang Mas Sejahtera, Jimbaran</address>
          <a className="btn ghost" href={MAPS} target="_blank" rel="noopener">Open in Google Maps</a>
        </div>
        <footer>
          <p>© 2026 The Leaf Indies Jimbaran</p>
          <ul>{SOCIAL.map(([t, h]) => <li key={t}><a href={h} target="_blank" rel="noopener">{t}</a></li>)}</ul>
        </footer>
      </div>
    </section>
  );
}
