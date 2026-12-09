import { useEffect, useRef, useState } from "react";
import { EFFECTS, EFFECTS_PER_PAGE } from "../data/effects";
import OverlayCanvas from "./OverlayCanvas";

function Tile({ stream, mirror, effect, selected, onPick }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && ref.current.srcObject !== stream) ref.current.srcObject = stream;
  }, [stream]);

  return (
    <button
      onClick={() => onPick(effect.id)}
      className={`group relative overflow-hidden bg-black ${
        selected ? "ring-2 ring-inset ring-accent" : ""
      }`}
    >
      <video
        ref={ref}
        autoPlay
        playsInline
        muted
        style={{ filter: effect.filter }}
        className={`h-full w-full object-cover ${mirror ? "-scale-x-100" : ""}`}
      />
      <OverlayCanvas kind={effect.overlay} />
      <span className="absolute inset-x-0 bottom-0 bg-black/45 py-0.5 text-center text-[11px] text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
        {effect.name}
      </span>
    </button>
  );
}

const PAGES = Math.ceil(EFFECTS.length / EFFECTS_PER_PAGE);

function Arrow({ dir, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label={dir < 0 ? "Previous page" : "Next page"}
      className={`absolute top-1/2 z-[1] flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md hover:bg-black/60 ${
        dir < 0 ? "left-2" : "right-2"
      }`}
    >
      <svg width="8" height="12" viewBox="0 0 8 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={dir < 0 ? "M6.5 1.5 2 6l4.5 4.5" : "M1.5 1.5 6 6l-4.5 4.5"} />
      </svg>
    </button>
  );
}

/** 3×3 live preview grid with pages – replaces the camera view while "Effects" is open. */
export default function EffectsGrid({ stream, mirror, selectedId, onPick }) {
  const startPage = Math.max(0, Math.floor(EFFECTS.findIndex((e) => e.id === selectedId) / EFFECTS_PER_PAGE));
  const [page, setPage] = useState(startPage);
  const items = EFFECTS.slice(page * EFFECTS_PER_PAGE, (page + 1) * EFFECTS_PER_PAGE);

  return (
    <div className="absolute inset-0 z-[3] grid grid-cols-3 grid-rows-3 gap-[2px] bg-black">
      {items.map((fx) => (
        <Tile key={fx.id} stream={stream} mirror={mirror} effect={fx} selected={fx.id === selectedId} onPick={onPick} />
      ))}
      {page > 0 && <Arrow dir={-1} onClick={() => setPage(page - 1)} />}
      {page < PAGES - 1 && <Arrow dir={1} onClick={() => setPage(page + 1)} />}
      <div className="pointer-events-none absolute inset-x-0 bottom-1.5 z-[1] flex justify-center gap-1.5">
        {Array.from({ length: PAGES }, (_, i) => (
          <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === page ? "bg-white" : "bg-white/40"}`} />
        ))}
      </div>
    </div>
  );
}
