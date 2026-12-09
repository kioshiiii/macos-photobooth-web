import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import SFIcon from "@bradleyhodges/sfsymbols-react";
import CameraView from "./CameraView";
import { sfVideo, sfPersonCropSquare } from "@bradleyhodges/sfsymbols";
import { effectById } from "../data/effects";
import { playShutter, playTick } from "../utils/sound";
import { drawOverlay } from "../utils/overlays";

const svgBase = { fill: "none", strokeWidth: 1.2, viewBox: "0 0 12 12", width: 12, height: 12 };

const MENU_H = 24;       
const MAX_BOTTOM = 80;   
const MIN_W = 420;
const MIN_H = 320;
const EASE = "cubic-bezier(.5,0,.3,1)";

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// 2×2 contact sheet for "4-up" mode
function compose(frames) {
  const { width: w, height: h } = frames[0];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, w, h);
  const pad = Math.round(w * 0.012);
  const cw = (w - pad * 3) / 2;
  const ch = (h - pad * 3) / 2;
  frames.forEach((f, i) =>
    g.drawImage(f, pad + (i % 2) * (cw + pad), pad + Math.floor(i / 2) * (ch + pad), cw, ch)
  );
  return c;
}

// Tailwind only picks up complete class names, so every state is spelled out.
const LIGHTS = {
  close: {
    on: "bg-[#ff5f57] shadow-[inset_0_0_0_.5px_rgba(226,70,63,.9)]",
    off: "bg-[#d1d0d2] shadow-[inset_0_0_0_.5px_rgba(0,0,0,.12)] group-hover:bg-[#ff5f57]",
  },
  min: {
    on: "bg-[#febc2e] shadow-[inset_0_0_0_.5px_rgba(225,161,22,.9)]",
    off: "bg-[#d1d0d2] shadow-[inset_0_0_0_.5px_rgba(0,0,0,.12)] group-hover:bg-[#febc2e]",
  },
  zoom: {
    on: "bg-[#28c840] shadow-[inset_0_0_0_.5px_rgba(18,169,42,.9)]",
    off: "bg-[#d1d0d2] shadow-[inset_0_0_0_.5px_rgba(0,0,0,.12)] group-hover:bg-[#28c840]",
  },
};

export function TrafficLights({ focused, maximized, onClose, onMinimize, onZoom }) {
  // Inactive windows show grey lights that turn colourful when the group is hovered.
  const cls = (k) =>
    `relative flex h-3 w-3 items-center justify-center rounded-full ${focused ? LIGHTS[k].on : LIGHTS[k].off}`;
  const glyph = "opacity-0 transition-opacity duration-75 group-hover:opacity-100";
  return (
    <div className="group flex items-center gap-2">
      <button onClick={onClose} aria-label="Close" className={cls("close")}>
        <svg className={glyph} width="6" height="6" viewBox="0 0 6 6" fill="none" stroke="#4d0000" strokeWidth="1.1" strokeLinecap="round">
          <path d="M.7.7l4.6 4.6M5.3.7.7 5.3" />
        </svg>
      </button>
      <button onClick={onMinimize} aria-label="Minimize" className={cls("min")}>
        <svg className={glyph} width="6" height="6" viewBox="0 0 6 6" fill="none" stroke="#985712" strokeWidth="1.2" strokeLinecap="round">
          <path d="M.6 3h4.8" />
        </svg>
      </button>
      <button onClick={onZoom} aria-label={maximized ? "Exit full size" : "Zoom"} className={cls("zoom")}>
        <svg className={glyph} width="6" height="6" viewBox="0 0 6 6" fill="#0a5f13">
          <path d="M1.2 1.2h2.6L1.2 3.8zM4.8 4.8H2.2l2.6-2.6z" />
        </svg>
      </button>
    </div>
  );
}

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
  active, minimized, maximized, focused = true, dockIconRef, pb, volume = 1, apiRef,
  onFocus, onMinimize, onZoom, onClose,
}) {
  const winRef = useRef(null);
  const camRef = useRef(null);
  const runRef = useRef(0);        // bumps to cancel a running countdown / burst
  const runningRef = useRef(false);
  const recRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [recSecs, setRecSecs] = useState(null);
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

  const fx = effectById(pb.effectId);
  const selected = pb.photos.find((p) => p.id === pb.selectedId) ?? null;

  const fireFlash = () => {
    setFlash(false);
    requestAnimationFrame(() => setFlash(true));
  };

  const cancelRun = () => {
    runRef.current++;
    runningRef.current = false;
    setCountdown(null);
    setBusy(false);
  };

  const stopRecording = () => recRef.current?.stop();

  const startRecording = () => {
    const video = camRef.current?.getVideo();
    if (!video?.videoWidth || typeof MediaRecorder === "undefined") return;

    // Draw the (filtered, mirrored) feed to a canvas and record the canvas,
    // so clips contain the selected effect just like the live preview.
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const g = canvas.getContext("2d");
    const { filter, overlay } = fx;
    const mirror = pb.mirror;
    let raf = 0;
    const draw = () => {
      g.save();
      if (mirror) {
        g.translate(canvas.width, 0);
        g.scale(-1, 1);
      }
      g.filter = filter;
      g.drawImage(video, 0, 0, canvas.width, canvas.height);
      g.restore();
      if (overlay) drawOverlay(g, overlay, canvas.width, canvas.height);
      raf = requestAnimationFrame(draw);
    };
    draw();
    const poster = canvas.toDataURL("image/jpeg", 0.8);

    const type = ["video/mp4", "video/webm;codecs=vp9", "video/webm"].find((t) =>
      MediaRecorder.isTypeSupported?.(t)
    );
    const rec = new MediaRecorder(canvas.captureStream(30), type ? { mimeType: type } : undefined);
    const chunks = [];
    const t0 = Date.now();
    const timer = setInterval(() => setRecSecs(Math.floor((Date.now() - t0) / 1000)), 250);

    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      cancelAnimationFrame(raf);
      clearInterval(timer);
      recRef.current = null;
      setRecSecs(null);
      const mime = rec.mimeType || "video/webm";
      const blob = new Blob(chunks, { type: mime });
      pb.addItem({
        kind: "video",
        src: URL.createObjectURL(blob),
        poster,
        ext: mime.includes("mp4") ? "mp4" : "webm",
      });
    };
    rec.start();
    recRef.current = rec;
    setRecSecs(0);
    playTick(volume, true);
  };

  // Take a photo (or 4-up strip / toggle video recording, depending on the mode).
  // Hold ⌥ while clicking to skip the countdown – same as the real app.
  const shoot = async ({ skipCountdown = false } = {}) => {
    if (pb.mode === "video") {
      recRef.current ? stopRecording() : startRecording();
      return;
    }
    if (runningRef.current) return cancelRun(); // second click cancels the countdown

    const cam = camRef.current;
    if (!cam?.isLive()) return;

    const run = ++runRef.current;
    const alive = () => runRef.current === run;
    runningRef.current = true;
    setBusy(true);
    pb.setEffectsOpen(false);
    pb.setSelectedId(null);

    try {
      if (!skipCountdown) {
        for (let n = 3; n > 0; n--) {
          setCountdown(n);
          playTick(volume);
          await wait(1000);
          if (!alive()) return;
        }
        setCountdown(null);
      }

      const shots = pb.mode === "four" ? 4 : 1;
      const frames = [];
      for (let i = 0; i < shots; i++) {
        fireFlash();
        playShutter(volume);
        const frame = cam.capture({ filter: fx.filter, mirror: pb.mirror, overlay: fx.overlay });
        if (frame) frames.push(frame);
        if (i < shots - 1) await wait(1000);
        if (!alive()) return;
      }
      if (!frames.length) return;
      const out = frames.length === 1 ? frames[0] : compose(frames);
      pb.addItem({ kind: "photo", src: out.toDataURL("image/jpeg", 0.92) });
    } finally {
      if (alive()) {
        runningRef.current = false;
        setCountdown(null);
        setBusy(false);
      }
    }
  };

  // let the menu bar call into the window
  useEffect(() => {
    if (apiRef) apiRef.current = { shoot, minimize };
  });

  // closing / minimising the app stops anything in flight
  useEffect(() => {
    if (!active) {
      cancelRun();
      stopRecording();
    }
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  // keyboard: Return = shoot, Esc = back to live view, Delete = trash selected
  useEffect(() => {
    if (!active || !focused || minimized) return;
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea")) return;
      if (e.key === "Enter") shoot({ skipCountdown: e.altKey });
      else if (e.key === "Escape") {
        pb.setSelectedId(null);
        pb.setEffectsOpen(false);
      } else if ((e.key === "Backspace" || e.key === "Delete") && pb.selectedId) {
        pb.removeItem(pb.selectedId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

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

  const recording = recSecs != null;

  return (
    <div
      ref={winRef}
      aria-hidden={minimized}
      style={style}
      onPointerDownCapture={onFocus}
      className={`absolute z-[3] flex flex-col overflow-hidden bg-titlebar
        ${focused
          ? "shadow-[0_0_0_.5px_rgba(0,0,0,.25),0_18px_50px_rgba(0,0,0,.28)]"
          : "shadow-[0_0_0_.5px_rgba(0,0,0,.2),0_8px_26px_rgba(0,0,0,.16)]"}
        ${maximized ? "rounded-none" : "rounded-[10px]"}
        ${minimized ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <div
        onPointerDown={begin("move")}
        onDoubleClick={(e) => { if (!e.target.closest("button")) onZoom(); }}
        className={`relative flex h-[23px] flex-none touch-none items-center px-[9px] ${
          focused ? "bg-titlebar" : "bg-[#f3f3f3]"
        }`}
      >
        <TrafficLights focused={focused} maximized={maximized} onClose={onClose} onMinimize={minimize} onZoom={onZoom} />
        <span
          className={`pointer-events-none absolute inset-x-0 text-center text-[13px] font-semibold ${
            focused ? "text-black/80" : "text-black/35"
          }`}
        >
          Photo Booth
        </span>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden bg-cam">
        <CameraView
          ref={camRef}
          active={active}
          flash={flash}
          mirror={pb.mirror}
          filter={fx.filter}
          overlay={fx.overlay}
          countdown={countdown}
          effectsOpen={pb.effectsOpen}
          effectId={pb.effectId}
          onPickEffect={(id) => { pb.setEffectId(id); pb.setEffectsOpen(false); }}
        />

        {recording && (
          <div className="pointer-events-none absolute right-2.5 top-2.5 z-[4] flex items-center gap-1.5 rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-md">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff3b30]" />
            {fmtTime(recSecs)}
          </div>
        )}

        {selected && (
          <div className="absolute inset-0 z-[6] bg-black">
            {selected.kind === "video" ? (
              <video key={selected.id} src={selected.src} autoPlay loop controls playsInline className="h-full w-full object-contain" />
            ) : (
              <img src={selected.src} alt={selected.name} draggable={false} className="h-full w-full object-contain" />
            )}
          </div>
        )}
      </div>

      {pb.photos.length > 0 && (
        <div className="flex h-[58px] flex-none items-center overflow-x-auto bg-[#2b2b2d] shadow-[inset_0_1px_0_rgba(255,255,255,.06)]">
          <div className="m-auto flex gap-2 px-3">
            {pb.photos.map((p) => (
              <div
                key={p.id}
                role="button"
                tabIndex={0}
                title={p.name}
                onClick={() => pb.setSelectedId(p.id === pb.selectedId ? null : p.id)}
                onKeyDown={(e) => e.key === " " && pb.setSelectedId(p.id)}
                className={`group relative h-10 w-[53px] flex-none animate-pop overflow-hidden rounded-[3px] bg-black ${
                  p.id === pb.selectedId ? "ring-2 ring-white" : "ring-1 ring-black/60"
                }`}
              >
                <img src={p.poster ?? p.src} alt="" className="h-full w-full object-cover" />
                {p.kind === "video" && (
                  <span className="absolute bottom-0.5 left-0.5 rounded-sm bg-black/60 px-[3px] text-[8px] leading-3 text-white">▶</span>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); pb.removeItem(p.id); }}
                  aria-label="Delete"
                  className="absolute right-0.5 top-0.5 hidden h-3.5 w-3.5 items-center justify-center rounded-full bg-black/70 text-[9px] leading-none text-white group-hover:flex"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={`grid h-11 flex-none grid-cols-[1fr_auto_1fr] items-center px-3.5 ${focused ? "bg-toolbar" : "bg-[#dfe0e2]"}`}>
        <div className="flex w-max overflow-hidden rounded bg-btn">
          {[
            ["four", "4-up"],
            ["single", "Single photo"],
            ["video", "Video clip"],
          ].map(([id, label]) => {
            const on = pb.mode === id;
            return (
              <button
                key={id}
                onClick={() => !recording && !busy && pb.setMode(id)}
                aria-label={label}
                title={label}
                className={`flex h-4 w-6 items-center justify-center ${on ? "bg-[#767779]" : ""}`}
              >
                {id === "four" && (
                  <svg {...svgBase} stroke={on ? "#fff" : "#444"}><rect x="1.5" y="1.5" width="3.5" height="3.5" /><rect x="7" y="1.5" width="3.5" height="3.5" /><rect x="1.5" y="7" width="3.5" height="3.5" /><rect x="7" y="7" width="3.5" height="3.5" /></svg>
                )}
                {id === "single" && <SFIcon icon={sfPersonCropSquare} size={12} color={on ? "white" : "#333"} />}
                {id === "video" && <SFIcon icon={sfVideo} size={12} color={on ? "white" : "#333"} />}
              </button>
            );
          })}
        </div>

        <button
          onClick={(e) => shoot({ skipCountdown: e.altKey })}
          aria-label={pb.mode === "video" ? (recording ? "Stop recording" : "Record video") : "Take photo"}
          className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[#f0301f] active:bg-[#c9220f]"
        >
          {recording ? (
            <span className="h-3.5 w-3.5 rounded-[3px] bg-white" />
          ) : (
            <svg width="20" height="18" viewBox="0 0 20 18" fill="none" stroke="#fff" strokeWidth="1.6">
              <path d="M2 5h3.5l1.5-2.5h6L14.5 5H18v10.5H2z" strokeLinejoin="round" />
              <circle cx="10" cy="10" r="3.2" />
            </svg>
          )}
        </button>

        <button
          onClick={() => { pb.setSelectedId(null); pb.setEffectsOpen((o) => !o); }}
          disabled={busy || recording}
          className={`h-4 w-[72px] justify-self-end rounded text-[10px] ${
            pb.effectsOpen ? "bg-[#767779] text-white" : "bg-btn text-[#2a2a2a]"
          }`}
        >
          Effects
        </button>
      </div>

      {!maximized &&
        HANDLES.map(([dir, pos]) => (
          <div key={dir} onPointerDown={begin(dir)} className={`absolute z-10 touch-none ${pos}`} />
        ))}
    </div>
  );
}