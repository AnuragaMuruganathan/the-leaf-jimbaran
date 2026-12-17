"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import Snap from "lenis/snap";
import { BOOK, NAV } from "@/lib/content";
import { leafClip } from "@/lib/leaf";
import Intro from "./Intro";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export default function Shell({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useRef<Lenis | null>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);

  // Smooth scrolling, section snapping and in-page links
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hdr = () => document.querySelector("header")!.offsetHeight;
    let l: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;
    let snap: Snap | null = null;
    let removers: (() => void)[] = [];

    if (!calm) {
      l = new Lenis({ lerp: 0.11 });
      lenis.current = l;
      l.on("scroll", ScrollTrigger.update);
      tick = (t) => l!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      if (matchMedia("(pointer: fine) and (min-width: 1100px) and (min-height: 640px)").matches)
        snap = new Snap(l, { type: "proximity", distanceThreshold: "32%", debounce: 260, duration: 0.9, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    }

    const mapSnaps = () => {
      if (!snap) return;
      removers.forEach((r) => r());
      removers = [];
      document.querySelectorAll<HTMLElement>("main > section").forEach((s) => {
        const top = Math.round(s.getBoundingClientRect().top + scrollY - hdr());
        const steps = Number(s.dataset.steps || 1);
        const travel = s.offsetHeight - (innerHeight - hdr());
        for (let i = 0; i < steps; i++)
          removers.push(snap!.add(Math.max(0, Math.round(top + (steps > 1 ? (travel * i) / (steps - 1) : 0)))));
      });
    };
    ScrollTrigger.addEventListener("refresh", mapSnaps);
    mapSnaps();

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey) return;
      const el = document.getElementById(a.hash.slice(1));
      if (!el) return;
      e.preventDefault();
      setOpen(false);
      history.pushState(null, "", a.hash);
      const y = el.getBoundingClientRect().top + scrollY - hdr();
      if (l) { l.start(); l.scrollTo(y, { duration: 1.25, easing: (t) => 1 - Math.pow(1 - t, 4), force: true }); }
      else scrollTo(0, y);
      el.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      ScrollTrigger.removeEventListener("refresh", mapSnaps);
      snap?.destroy();
      if (tick) gsap.ticker.remove(tick);
      l?.destroy();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    lenis.current?.stop();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); menuBtn.current?.focus(); } };
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); lenis.current?.start(); };
  }, [open]);

  // Shared scroll choreography
  useGSAP(() => {
    gsap.utils.toArray<HTMLElement>("main > section").forEach((s) =>
      ScrollTrigger.create({ trigger: s, start: "top 50%", end: "bottom 50%", onToggle: (t) => t.isActive && setActive(s.id) }));

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Photos open from the logo's leaf
      gsap.utils.toArray<HTMLElement>("[data-leaf]").forEach((el, i) => {
        const p = { t: 0 };
        const paint = () => { el.style.clipPath = leafClip(p.t); };
        paint();
        gsap.to(p, { t: 1, duration: 1.5, ease: "expo.inOut", delay: (i % 3) * 0.08, onUpdate: paint,
          scrollTrigger: { trigger: el.closest("section"), start: "top 62%", toggleActions: "play none none reverse" } });
      });
      // Photos drift inside their frames
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
        const d = Number(el.dataset.drift);
        gsap.fromTo(el, { yPercent: -d, scale: 1.14 }, { yPercent: d, scale: 1.14, ease: "none",
          scrollTrigger: { trigger: el.closest("section"), start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
      // Headings rise line by line
      gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
        SplitText.create(el, { type: "lines", mask: "lines", autoSplit: true, linesClass: "ln", onSplit: (self) =>
          gsap.from(self.lines, { yPercent: 105, rotate: 2.5, transformOrigin: "0 100%", duration: 1.1, ease: "expo.out", stagger: 0.09,
            scrollTrigger: { trigger: el.closest("section"), start: "top 58%", toggleActions: "play none none reverse" } }) });
      });
      // Copy colours in as you scroll
      gsap.utils.toArray<HTMLElement>("[data-words]").forEach((el) => {
        const sp = SplitText.create(el, { type: "words" });
        gsap.from(sp.words, { opacity: 0.16, stagger: 0.05, ease: "none",
          scrollTrigger: { trigger: el.closest("section"), start: "top 70%", end: "top 12%", scrub: 0.5 } });
      });
      gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
        gsap.from(el.children, { y: 34, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, clearProps: "transform",
          scrollTrigger: { trigger: el.closest("section"), start: "top 55%", toggleActions: "play none none reverse" } });
      });
      // The logo's veins draw themselves behind each section
      gsap.utils.toArray<SVGElement>(".veins").forEach((svg) => {
        gsap.fromTo(svg.querySelectorAll("path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.06, ease: "none",
          scrollTrigger: { trigger: svg.closest("section"), start: "top 90%", end: "top -5%", scrub: 0.8 } });
        gsap.fromTo(svg, { rotate: -14 }, { rotate: 10, ease: "none",
          scrollTrigger: { trigger: svg.closest("section"), start: "top bottom", end: "bottom top", scrub: 1 } });
      });
      // Each section tips back as the next arrives
      gsap.utils.toArray<HTMLElement>(".fit").forEach((el) => {
        gsap.to(el, { rotateX: 7, scale: 0.95, transformPerspective: 1400, transformOrigin: "50% 100%", ease: "none",
          scrollTrigger: { trigger: el.closest("section"), start: "bottom 72%", end: "bottom 5%", scrub: true } });
      });
    });

    // Buttons lean towards the pointer
    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const off: (() => void)[] = [];
      gsap.utils.toArray<HTMLElement>(".btn").forEach((b) => {
        const x = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" });
        const y = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
        const move = (e: PointerEvent) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.2); y((e.clientY - r.top - r.height / 2) * 0.3); };
        const out = () => { x(0); y(0); };
        b.addEventListener("pointermove", move); b.addEventListener("pointerleave", out);
        off.push(() => { b.removeEventListener("pointermove", move); b.removeEventListener("pointerleave", out); });
      });
      return () => off.forEach((f) => f());
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, { scope: root });

  return (
    <div ref={root}>
      <a className="skip" href="#resort">Skip to content</a>
      <header>
        <a href="#home" className="logo" aria-label="The Leaf Indies Jimbaran, back to top">
          <img src="/img/logo.webp" width={560} height={127} alt="The Leaf Indies Jimbaran, luxury private villas, Bali" fetchPriority="high" />
        </a>
        <nav id="nav" className={open ? "open" : ""} aria-label="Main">
          {NAV.map(([t, id]) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined}>{t}</a>
          ))}
        </nav>
        <a className="btn solid" href={BOOK} target="_blank" rel="noopener">Book now</a>
        <button ref={menuBtn} className="menu" aria-expanded={open} aria-controls="nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M4 8h16M8 16h12" />}
          </svg>
        </button>
      </header>
      <main>{children}</main>
      <Intro />
    </div>
  );
}
