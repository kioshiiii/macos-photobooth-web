import { useEffect, useRef } from "react";
import { EFFECTS } from "../data/effects";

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
      <span className="absolute inset-x-0 bottom-0 bg-black/45 py-0.5 text-center text-[11px] text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
        {effect.name}
      </span>
    </button>
  );
}

/** 3×3 live preview grid – replaces the camera view while "Effects" is open. */
export default function EffectsGrid({ stream, mirror, selectedId, onPick }) {
  return (
    <div className="absolute inset-0 z-[3] grid grid-cols-3 grid-rows-3 gap-[2px] bg-black">
      {EFFECTS.map((fx) => (
        <Tile
          key={fx.id}
          stream={stream}
          mirror={mirror}
          effect={fx}
          selected={fx.id === selectedId}
          onPick={onPick}
        />
      ))}
    </div>
  );
}
