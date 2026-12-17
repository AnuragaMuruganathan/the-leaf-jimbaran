"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { WHATSAPP } from "@/lib/content";
import Veins from "./Veins";

// Service hours from the resort, in minutes after midnight
const DAY = [
  { name: "Breakfast", at: "Sattvic", from: 360, to: 630, label: "06:00 to 10:30" },
  { name: "Lunch", at: "Sattvic", from: 660, to: 1020, label: "11:00 to 17:00" },
  { name: "Dinner, drinks", at: "Cilantro", from: 1020, to: 1380, label: "17:00 to 23:00" },
];
const pct = (m: number) => ((m - 360) / 1020) * 100;
const ROOMS = [
  { name: "Sattvic", line: "Asian Fusion, indoors and out", img: "sattvic", alt: "Sattvic restaurant with carved timber screens", side: "dish", salt: "Steak and noodle dishes from the Sattvic kitchen" },
  { name: "Cilantro", line: "Rooftop bar, live music Thursday and Saturday", img: "cilantro", alt: "Cilantro rooftop at sunset under woven lanterns", side: "cocktail", salt: "Cocktail with a cherry at the edge of the pool" },
];

export default function Dining() {
  const root = useRef<HTMLElement>(null);
  const [now, setNow] = useState<number | null>(null);
  const [open, setOpen] = useState(0);
  useEffect(() => {
    const read = () => {
      const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()).split(":").map(Number);
      setNow((h % 24) * 60 + m);
    };
    read();
    const id = setInterval(read, 30000);
    return () => clearInterval(id);
  }, []);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".hours li", { scaleX: 0, transformOrigin: "0 50%", duration: 1.1, ease: "expo.inOut", stagger: 0.18,
        scrollTrigger: { trigger: root.current, start: "top 45%", toggleActions: "play none none reverse" } });
    });
  }, { scope: root });

  const live = now === null ? undefined : DAY.find((d) => now >= d.from && now < d.to);
  const clock = now === null ? "" : `${String(Math.floor(now / 60)).padStart(2, "0")}:${String(now % 60).padStart(2, "0")}`;
  return (
    <section id="dining" className="lagoon" ref={root} tabIndex={-1} aria-labelledby="dining-h">
      <Veins className="vr" />
      <div className="wrap fit dining-grid">
        <div className="d-head">
          <h2 id="dining-h" data-lines>Sattvic by day, Cilantro by night</h2>
        </div>
        <div className="rooms">
          {ROOMS.map((r, n) => (
            <article key={r.name} className={open === n ? "wide" : ""} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(n)}>
              <div className="ph main" data-leaf><img data-drift={n ? -4 : 4} src={`/img/${r.img}.webp`} width={1300} height={900} loading="lazy" alt={r.alt} /></div>
              <div className="ph side"><img src={`/img/${r.side}.webp`} width={900} height={1100} loading="lazy" alt={r.salt} /></div>
              <div className="r-text">
                <h3><button aria-expanded={open === n} onClick={() => setOpen(n)}>{r.name}</button></h3>
                <p>{r.line}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="hours">
          <ol>
            {DAY.map((d) => (
              <li key={d.name} className={live === d ? "live" : ""} style={{ left: `${pct(d.from)}%`, width: `calc(${pct(d.to) - pct(d.from)}% - 4px)` }}>
                <span>{d.name}</span><span>{d.label}</span>
              </li>
            ))}
          </ol>
          <p className="live-line">
            {clock ? `${clock} in Jimbaran. ${live ? `${live.at} is open now.` : "Breakfast starts at 06:00."}` : "Open 06:00 to 23:00, Jimbaran time."}{" "}
            <a href={WHATSAPP} target="_blank" rel="noopener">Reserve a table</a>
          </p>
        </div>
      </div>
    </section>
  );
}
