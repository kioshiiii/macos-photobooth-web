import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import SFIcon from "@bradleyhodges/sfsymbols-react";
import CameraView from "./CameraView";
import { sfVideo, sfPersonCropSquare } from "@bradleyhodges/sfsymbols";

const svgBase = { fill: "none", strokeWidth: 1.2, viewBox: "0 0 12 12", width: 12, height: 12 };

const MENU_H = 24;       
const MAX_BOTTOM = 80;   
const MIN_W = 420;
const MIN_H = 320;
const EASE = "cubic-bezier(.5,0,.3,1)";

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));

const defaultBox = (b) => {
  const w = Math.max(MIN_W, Math.min(b.w * 0.524, ((b.h - 150) * 755) / 567));
  const h = (w * 567) / 755;
  return { w, h, x: (b.w - w) / 2, y: Math.max(MENU_H, MENU_H + (b.h - 112 - h) / 2) };
};

const HANDLES = [
  ["n", "left-2 right-2 top-0 h-[5px] cursor-ns-resize"],
  ["s", "left-2 right-2 bottom-0 h-[5px] cursor-ns-resize"],
  ["e", "top-2 bottom-2 right-0 w-[5px] cursor-ew-resize"],
  ["w", "top-2 bottom-2 left-0 w-[5px] cursor-ew-resize"],
  ["ne", "right-0 top-0 h-2 w-2 cursor-nesw-resize"],
  ["nw", "left-0 top-0 h-2 w-2 cursor-nwse-resize"],
  ["se", "right-0 bottom-0 h-2 w-2 cursor-nwse-resize"],
  ["sw", "left-0 bottom-0 h-2 w-2 cursor-nesw-resize"],
];

export default function PhotoBoothWindow({
  active, minimized, maximized, dockIconRef,
  onMinimize, onZoom, onClose,
}) {
  const winRef = useRef(null);
  const [flash, setFlash] = useState(false);
  const [vec, setVec] = useState({ dx: 0, dy: 300 });
  const [bounds, setBounds] = useState(null); 
  const [box, setBox] = useState(null);       
  const [dragging, setDragging] = useState(false);

  useLayoutEffect(() => {
    const parent = winRef.current?.offsetParent;
    if (!parent) return;
    const measure = () => {
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      setBounds((p) => (p && p.w === w && p.h === h ? p : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!bounds) return;
    setBox((b) => {
      if (!b) return defaultBox(bounds);
      const w = clamp(b.w, MIN_W, bounds.w);
      const h = clamp(b.h, MIN_H, bounds.h - MENU_H);
      return {
        w, h,
        x: clamp(b.x, 80 - w, bounds.w - 80),
        y: clamp(b.y, MENU_H, bounds.h - 40),
      };
    });
  }, [bounds]);

  const cur = useMemo(() => {
    if (!bounds || !box) return null;
    if (maximized) return { x: 0, y: MENU_H, w: bounds.w, h: bounds.h - MENU_H - MAX_BOTTOM };
    return box;
  }, [bounds, box, maximized]);

  const updateVector = useCallback(() => {
    const parent = winRef.current?.offsetParent;
    const d = dockIconRef.current?.getBoundingClientRect();
    if (!parent || !d || !cur) return;
    const p = parent.getBoundingClientRect();
    const dx = d.left + d.width / 2 - (p.left + cur.x + cur.w / 2);
    const dy = d.top + d.height / 2 - (p.top + cur.y + cur.h / 2);
    setVec((v) => (v.dx === dx && v.dy === dy ? v : { dx, dy }));
  }, [dockIconRef, cur]);

  useEffect(() => {
    if (minimized) return;
    updateVector();
    window.addEventListener("resize", updateVector);
    return () => window.removeEventListener("resize", updateVector);
  }, [minimized, updateVector]);

  const minimize = () => {
    updateVector();
    requestAnimationFrame(onMinimize);
  };

  const shoot = () => {
    setFlash(false);
    requestAnimationFrame(() => setFlash(true));
  };

  const begin = (mode) => (e) => {
    if (maximized || !box || !bounds || e.button !== 0) return;
    if (mode === "move" && e.target.closest("button")) return; 
    e.preventDefault();

    const start = { px: e.clientX, py: e.clientY, b: box };
    setDragging(true);

    const onMove = (ev) => {
      const dx = ev.clientX - start.px;
      const dy = ev.clientY - start.py;
      const s = start.b;

      if (mode === "move") {
        setBox({
          ...s,
          x: clamp(s.x + dx, 80 - s.w, bounds.w - 80),
          y: clamp(s.y + dy, MENU_H, bounds.h - 40),
        });
        return;
      }

      let { x, y, w, h } = s;
      if (mode.includes("e")) w = clamp(s.w + dx, MIN_W, bounds.w - s.x);
      if (mode.includes("w")) { w = clamp(s.w - dx, MIN_W, s.x + s.w); x = s.x + s.w - w; }
      if (mode.includes("s")) h = clamp(s.h + dy, MIN_H, bounds.h - s.y);
      if (mode.includes("n")) { h = clamp(s.h - dy, MIN_H, s.y + s.h - MENU_H); y = s.y + s.h - h; }
      setBox({ x, y, w, h });
    };

    const onUp = () => {
      setDragging(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const transform = minimized
    ? `translate(${vec.dx}px, ${vec.dy}px) scale(0.04)`
    : "none";

  const transition = dragging
    ? `transform 450ms ${EASE}, opacity 450ms ${EASE}`
    : `transform 450ms ${EASE}, opacity 450ms ${EASE}, left 300ms ${EASE}, top 300ms ${EASE}, width 300ms ${EASE}, height 300ms ${EASE}`;

  const style = cur
    ? { left: cur.x, top: cur.y, width: cur.w, height: cur.h, transform, transition }
    : { visibility: "hidden" };

  return (
    <div
      ref={winRef}
      aria-hidden={minimized}
      style={style}
      className={`absolute z-[3] flex flex-col overflow-hidden bg-titlebar
        shadow-[0_0_0_.5px_rgba(0,0,0,.25),0_18px_50px_rgba(0,0,0,.28)]
        ${maximized ? "rounded-none" : "rounded-[10px]"}
        ${minimized ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <div
        onPointerDown={begin("move")}
        onDoubleClick={(e) => { if (!e.target.closest("button")) onZoom(); }}
        className="flex h-[23px] flex-none touch-none items-center gap-2 bg-titlebar px-[9px]"
      >
        <button onClick={onClose} aria-label="Schließen" className="h-[11px] w-[11px] rounded-full bg-[#ff5f57]" />
        <button onClick={minimize} aria-label="Minimieren" className="h-[11px] w-[11px] rounded-full bg-[#febc2e]" />
        <button onClick={onZoom} aria-label={maximized ? "Verkleinern" : "Vergrößern"} className="h-[11px] w-[11px] rounded-full bg-[#28c840]" />
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden bg-cam">
        <CameraView active={active} flash={flash} />
      </div>

      <div className="grid h-11 flex-none grid-cols-[1fr_auto_1fr] items-center bg-toolbar px-3.5">
        <div className="flex w-max overflow-hidden rounded bg-btn">
          <span className="flex h-4 w-6 items-center justify-center">
            <svg {...svgBase} stroke="#444"><rect x="1.5" y="1.5" width="3.5" height="3.5" /><rect x="7" y="1.5" width="3.5" height="3.5" /><rect x="1.5" y="7" width="3.5" height="3.5" /><rect x="7" y="7" width="3.5" height="3.5" /></svg>
          </span>
          <span className="flex h-4 w-6 items-center justify-center bg-[#767779]">
            <SFIcon icon={sfPersonCropSquare} className="h-3 w-3 text-white" />
          </span>
          <span className="flex h-4 w-6 items-center justify-center">
            <SFIcon icon={sfVideo} />
          </span>
        </div>

        <button
          onClick={shoot}
          aria-label="Foto aufnehmen"
          className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[#f0301f] active:bg-[#c9220f]"
        >
          <svg width="20" height="18" viewBox="0 0 20 18" fill="none" stroke="#fff" strokeWidth="1.6">
            <path d="M2 5h3.5l1.5-2.5h6L14.5 5H18v10.5H2z" strokeLinejoin="round" />
            <circle cx="10" cy="10" r="3.2" />
          </svg>
        </button>

        <button className="h-4 w-[72px] justify-self-end rounded bg-btn text-[10px] text-[#2a2a2a]">Effects</button>
      </div>

      {!maximized &&
        HANDLES.map(([dir, pos]) => (
          <div key={dir} onPointerDown={begin(dir)} className={`absolute z-10 touch-none ${pos}`} />
        ))}
    </div>
  );
}