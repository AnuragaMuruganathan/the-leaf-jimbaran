/* Line drawing of the logo's leaf, used as the section background. */
const D = [
  "M200 10C188 92 52 190 52 322c0 96 84 150 148 198 64-48 148-102 148-198C348 190 212 92 200 10Z",
  "M200 520C172 420 150 320 118 196", "M200 520C228 420 250 320 282 196",
  "M200 520C150 440 104 360 70 258", "M200 520C250 440 296 360 330 258",
  "M200 520C140 470 92 420 54 344", "M200 520C260 470 308 420 346 344",
  "M200 520C150 494 110 466 78 420", "M200 520C250 494 290 466 322 420",
  "M118 196C150 250 178 268 200 268S250 250 282 196", "M136 262C160 306 182 320 200 320S240 306 264 262",
  "M152 168C170 196 186 206 200 206S230 196 248 168",
];
export default function Veins({ className = "" }: { className?: string }) {
  return (
    <svg className={`veins ${className}`} viewBox="0 0 400 530" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      {D.map((d) => <path key={d} d={d} pathLength={1} strokeDasharray="1" />)}
    </svg>
  );
}
