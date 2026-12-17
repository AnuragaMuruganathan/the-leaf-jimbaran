"use client";
import { useState } from "react";
import { PACKAGES, WHATSAPP } from "@/lib/content";
import Swap from "./Swap";
import Veins from "./Veins";

export default function Weddings() {
  const [n, setN] = useState(24);
  const i = PACKAGES.findIndex((p) => n <= p.max);
  const p = PACKAGES[i];
  return (
    <section id="weddings" className="merbau" tabIndex={-1} aria-labelledby="wed-h">
      <Veins className="vl" />
      <div className="wrap fit wed-grid">
        <div className="ph" data-leaf><img data-drift="4" src="/img/wed.webp" width={1400} height={933} loading="lazy" alt="Rooftop wedding tables with white flowers at sunset" /></div>
        <Swap pics={PACKAGES} index={i} className="wed-swap" />
        <div className="wed-copy">
          <h2 id="wed-h" data-lines>Rooftop and garden weddings</h2>
          <div className="guests">
            <label htmlFor="guests">Guests <output htmlFor="guests">{n}</output></label>
            <input id="guests" name="guests" type="range" min={2} max={80} value={n} style={{ "--p": `${((n - 2) / 78) * 100}%` } as React.CSSProperties} onChange={(e) => setN(Number(e.target.value))} />
          </div>
          <div className="pack" key={p.name} aria-live="polite">
            <h3>{p.name}</h3>
            <p>{p.venue}</p>
            <ul>{p.items.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div className="row"><a className="btn light" href={WHATSAPP} target="_blank" rel="noopener">Plan your wedding</a></div>
        </div>
      </div>
    </section>
  );
}
