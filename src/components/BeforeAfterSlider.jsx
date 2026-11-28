import { useState } from "react";

export default function BeforeAfterSlider({ before, after, beforeSrcSet, afterSrcSet, sizes, beforeAlt, afterAlt }) {
  const [position, setPosition] = useState(50);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-200">
      <img
        src={before}
        srcSet={beforeSrcSet}
        sizes={beforeSrcSet ? sizes : undefined}
        alt={beforeAlt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <img
        src={after}
        srcSet={afterSrcSet}
        sizes={afterSrcSet ? sizes : undefined}
        alt={afterAlt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />

      <span className="absolute bottom-4 left-4 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white">Después</span>
      <span className="absolute bottom-4 right-4 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white">Antes</span>
      <div className="absolute inset-y-0 z-10 w-1 -translate-x-1/2 bg-white shadow-2xl" style={{ left: `${position}%` }} />

      <input
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={(event) => setPosition(event.target.valueAsNumber)}
        className="peer absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        aria-label="Comparador antes y después"
        aria-valuetext={`${position} % de la imagen del después`}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 z-30 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white bg-black/70 text-sm font-black text-white shadow-xl peer-focus-visible:ring-4 peer-focus-visible:ring-emerald-400"
        style={{ left: `${position}%` }}
      >
        ↔
      </span>
    </div>
  );
}
