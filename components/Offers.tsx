"use client";
import { useState } from "react";
import { BOOK, OFFERS } from "@/lib/content";
import Swap from "./Swap";
import Veins from "./Veins";

export default function Offers() {
  const [i, setI] = useState(0);
  return (
    <section id="offers" className="mist" tabIndex={-1} aria-labelledby="offers-h">
      <Veins className="vr" />
      <div className="wrap fit off-grid">
        <div className="off-copy">
          <h2 id="offers-h" data-lines>Reasons to stay longer</h2>
          <div className="acc" data-rise>
            {OFFERS.map((o, n) => (
              <div key={o.name} className={n === i ? "open" : ""}>
                <h3>
                  <button id={`o${n}`} aria-expanded={n === i} aria-controls={`p${n}`} onClick={() => setI(n)}>
                    {o.name}
                    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 7.5l6 6 6-6" /></svg>
                  </button>
                </h3>
                <div className="panel" id={`p${n}`} role="region" aria-labelledby={`o${n}`} inert={n !== i}>
                  <div><p>{o.text}</p><a className="btn solid small" href={BOOK} target="_blank" rel="noopener">Book this offer</a></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <Swap pics={OFFERS} index={i} className="off-swap" />
      </div>
    </section>
  );
}
