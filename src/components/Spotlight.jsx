import { useEffect, useMemo, useRef, useState } from "react";
import SFIcon from "@bradleyhodges/sfsymbols-react";
import { sfMagnifyingglass } from "@bradleyhodges/sfsymbols";
import { ITEMS } from "./Dock";

// very small, safe calculator: digits, + - * / % ( ) . and spaces only
function calc(q) {
  if (!/^[\d\s+\-*/%().x×÷]+$/.test(q) || !/\d/.test(q) || !/[+\-*/%x×÷]/.test(q)) return null;
  try {
    const v = Function(`"use strict";return (${q.replace(/[x×]/g, "*").replace(/÷/g, "/")})`)();
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

export default function Spotlight({ onClose, onLaunch }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const input = useRef(null);

  useEffect(() => input.current?.focus(), []);

  const apps = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return ITEMS.filter((it) => it.alt && it.alt.toLowerCase().includes(t)).slice(0, 6);
  }, [q]);

  const result = calc(q.trim());

  const launch = (app) => {
    onLaunch(app);
    onClose();
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, apps.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && apps[idx]) launch(apps[idx]);
  };

  return (
    <div className="absolute inset-0 z-[70]" onPointerDown={onClose}>
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute left-1/2 top-[18%] w-[680px] max-w-[92vw] -translate-x-1/2 overflow-hidden rounded-[18px] bg-[#f2f2f2]/75 shadow-[0_0_0_.5px_rgba(0,0,0,.25),0_24px_60px_rgba(0,0,0,.35)] backdrop-blur-3xl backdrop-saturate-150 animate-menu"
      >
        <div className="flex h-[54px] items-center gap-3 px-4">
          <SFIcon icon={sfMagnifyingglass} size={22} color="rgba(0,0,0,.45)" />
          <input
            ref={input}
            value={q}
            onChange={(e) => { setQ(e.target.value); setIdx(0); }}
            onKeyDown={onKeyDown}
            placeholder="Spotlight Search"
            spellCheck={false}
            className="w-full bg-transparent text-[22px] font-light text-black/85 outline-none placeholder:text-black/35"
          />
        </div>

        {(result !== null || apps.length > 0) && (
          <div className="border-t border-black/10 p-2">
            {result !== null && (
              <div className="flex items-center justify-between rounded-lg px-3 py-3">
                <span className="text-[13px] text-black/50">{q.trim()}</span>
                <span className="text-[28px] font-light">= {Number(result.toFixed(10))}</span>
              </div>
            )}
            {apps.length > 0 && (
              <>
                <div className="px-3 pb-1 pt-1 text-[11px] font-semibold text-black/45">Applications</div>
                {apps.map((app, i) => (
                  <button
                    key={app.alt}
                    onMouseEnter={() => setIdx(i)}
                    onClick={() => launch(app)}
                    className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-[14px] ${
                      i === idx ? "bg-accent text-white" : ""
                    }`}
                  >
                    <span className="h-7 w-7 flex-none">
                      {app.Component ? (
                        <app.Component className="h-full w-full" />
                      ) : (
                        <img src={app.img} alt="" draggable={false} className="h-full w-full object-contain" />
                      )}
                    </span>
                    {app.alt}
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
