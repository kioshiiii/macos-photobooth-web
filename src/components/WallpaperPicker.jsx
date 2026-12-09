import { useRef } from "react";
import { TrafficLights } from "./PhotoBoothWindow";
import { wallpaperSrc } from "../data/wallpapers";

const noop = () => {};

/** Minimal "System Settings → Wallpaper" window. */
export default function WallpaperPicker({ wallpapers, currentId, onSelect, onAdd, onClose, onFocus, focused, z }) {
  const file = useRef(null);
  const current = wallpapers.find((w) => w.id === currentId) ?? wallpapers[0];

  return (
    <div
      onPointerDownCapture={onFocus}
      className={`absolute left-1/2 top-[90px] w-[600px] max-w-[94vw] -translate-x-1/2 overflow-hidden rounded-[12px] bg-[#f6f6f6] ${z} ${
        focused
          ? "shadow-[0_0_0_.5px_rgba(0,0,0,.25),0_22px_60px_rgba(0,0,0,.35)]"
          : "shadow-[0_0_0_.5px_rgba(0,0,0,.2),0_10px_30px_rgba(0,0,0,.2)]"
      }`}
    >
      <div className="relative flex h-[38px] items-center px-3.5">
        <TrafficLights focused={focused} maximized={false} onClose={onClose} onMinimize={noop} onZoom={noop} />
        <span className={`pointer-events-none absolute inset-x-0 text-center text-[13px] font-semibold ${focused ? "text-black/80" : "text-black/35"}`}>
          Wallpaper
        </span>
      </div>

      <div className="px-5 pb-5 pt-1">
        <div className="overflow-hidden rounded-[10px] shadow-[0_0_0_.5px_rgba(0,0,0,.2)]">
          <div
            className="relative h-[190px] bg-cover bg-center"
            style={{ backgroundImage: `url(${wallpaperSrc(current)})` }}
          >
            {/* tiny menu bar so you can see the adaptive tint */}
            <div className="absolute inset-x-0 top-0 h-[6px] bg-white/40 backdrop-blur-sm" />
          </div>
        </div>
        <div className="mt-2.5 flex items-baseline justify-between">
          <div className="text-[13px] font-semibold">{current.name}</div>
          <button
            onClick={() => file.current?.click()}
            className="rounded-md bg-white px-2.5 py-[2px] text-[12px] shadow-[0_0_0_.5px_rgba(0,0,0,.2),0_1px_1px_rgba(0,0,0,.08)] active:bg-black/5"
          >
            Add Photo…
          </button>
          <input
            ref={file}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onAdd(f);
              e.target.value = "";
            }}
          />
        </div>

        <div className="mb-1.5 mt-4 text-[11px] font-semibold text-black/50">Pictures</div>
        <div className="grid grid-cols-4 gap-2.5">
          {wallpapers.map((w) => (
            <button
              key={w.id}
              onClick={() => onSelect(w.id)}
              title={w.name}
              className="text-left"
            >
              <span
                className={`block h-[62px] overflow-hidden rounded-[7px] bg-cover bg-center ${
                  w.id === currentId ? "ring-[3px] ring-accent ring-offset-0" : "shadow-[0_0_0_.5px_rgba(0,0,0,.2)]"
                }`}
                style={{ backgroundImage: `url(${wallpaperSrc(w)})` }}
              />
              <span className="mt-1 block truncate text-[11px] text-black/70">{w.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
