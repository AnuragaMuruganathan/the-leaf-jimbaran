"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { leafClip } from "@/lib/leaf";

type Pic = { img: string; alt: string };
/* A stack of photos. The chosen one grows out of the leaf shape over the last. */
export default function Swap({ pics, index, className = "" }: { pics: Pic[]; index: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const z = useRef(1);
  const prev = useRef(index);
  const first = useRef(index);
  useGSAP(() => {
    if (prev.current === index) return;
    prev.current = index;
    const el = ref.current!.children[index] as HTMLElement;
    el.style.zIndex = String(++z.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.style.clipPath = "none"; return; }
    const p = { t: 0 };
    el.style.clipPath = leafClip(0);
    gsap.fromTo(el, { scale: 0.5 }, { scale: 1, duration: 1.05, ease: "expo.out", overwrite: true });
    gsap.fromTo(el.firstElementChild, { scale: 1.35 }, { scale: 1, duration: 1.3, ease: "expo.out", overwrite: true });
    gsap.to(p, { t: 1, duration: 1, ease: "power3.inOut", onUpdate: () => { el.style.clipPath = leafClip(p.t); } });
  }, { dependencies: [index] });
  return (
    <div ref={ref} className={`swap ${className}`}>
      {pics.map((p, i) => (
        <div key={p.img} aria-hidden={i !== index} style={{ zIndex: i === first.current ? 1 : 0 }}>
          <img src={`/img/${p.img}.webp`} alt={p.alt} width={1300} height={975} loading="lazy" decoding="async" />
        </div>
      ))}
    </div>
  );
}
