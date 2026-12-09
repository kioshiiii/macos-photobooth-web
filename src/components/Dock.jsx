import { useCallback, useEffect, useRef, useState } from "react";
import safariIcon from "../assets/images/safari.svg";
import finderIcon from "../assets/images/finder.svg";
import telegramIcon from "../assets/images/telegram.png";
import messageIcon from "../assets/images/message.png";
import settingsIcon from "../assets/images/settings.png";
import vscodeIcon from "../assets/images/vscode.png";
import CalendarIcon from "./CalendarIcon";
import spotifyIcon from "../assets/images/spotify.png";
import launchpadIcon from "../assets/images/launchpad.png";
import cameraIcon from "../assets/images/camera.png";
import chromeIcon from "../assets/images/chrome.png";
import photoIcon from "../assets/images/photos.png";
import appsIcon from "../assets/images/appstore.png";
import terminalIcon from "../assets/images/terminal.png";
import photoBoothIcon from "../assets/images/photobooth.png";
import binIcon from "../assets/images/bin.png";

export const ITEMS = [
  { img: finderIcon, alt: "Finder", running: true }, // Finder is always running
  { img: launchpadIcon, alt: "Launchpad", scale: 1.15 },
  { img: safariIcon, alt: "Safari" },
  { img: chromeIcon, alt: "Google Chrome", scale: 1.15 },
  { img: cameraIcon, alt: "Camera", scale: 1.15 },
  { img: messageIcon, alt: "Messages", scale: 1.1 },
  { img: telegramIcon, alt: "Telegram", scale: 1.25 },
  { img: vscodeIcon, alt: "Visual Studio Code", scale: 1.15 },
  { img: spotifyIcon, alt: "Spotify", scale: 1.15 },
  { Component: CalendarIcon, alt: "Calendar", scale: 1.1 },
  { img: photoIcon, alt: "Photos", scale: 1.15 },
  { id: "photobooth", img: photoBoothIcon, alt: "Photo Booth", scale: 1.15 },
  { img: appsIcon, alt: "App Store", scale: 1.15 },
  { img: terminalIcon, alt: "Terminal", scale: 1.15 },
  { id: "settings", img: settingsIcon, alt: "System Settings", scale: 1.15 },
  { sep: true },
  { img: binIcon, alt: "Trash", scale: 1.15 },
];

const BASE = 32;        
const GAP = 7;          
const MAX_SCALE = 1.75; 
const RADIUS = 110;     
const EASE = 0.3;       
const SEP_MARGIN = 3;   

let x = 0;
const CENTERS = ITEMS.map((it) => {
  if (it.sep) {
    const c = x + SEP_MARGIN + 0.5;
    x += 1 + SEP_MARGIN * 2 + GAP;
    return c;
  }
  const c = x + BASE / 2;
  x += BASE + GAP;
  return c;
});
const REST_WIDTH = x - GAP;

export default function Dock({
  photoBoothRef,
  onOpenPhotoBooth,
  minimized,
  photoBoothRunning,
  onOpenSettings,
}) {
  const rowRef = useRef(null);
  const itemRefs = useRef([]);
  const current = useRef(ITEMS.map(() => BASE));
  const target = useRef(ITEMS.map(() => BASE));
  const raf = useRef(0);
  const [hovered, setHovered] = useState(null);

  const tick = useCallback(() => {
    let moving = false;
    current.current = current.current.map((v, i) => {
      const t = target.current[i];
      const next = v + (t - v) * EASE;
      const done = Math.abs(t - next) < 0.05;
      const value = done ? t : next;
      if (!done) moving = true;
      const el = itemRefs.current[i];
      if (el) {
        el.style.width = `${value}px`;
        el.style.height = `${value}px`;
      }
      return value;
    });
    raf.current = moving ? requestAnimationFrame(tick) : 0;
  }, []);

  const kick = () => {
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const handleMove = (e) => {
    const rect = rowRef.current.getBoundingClientRect();
    const left0 = rect.left + rect.width / 2 - REST_WIDTH / 2;
    let nearest = null;
    let nearestDist = Infinity;

    ITEMS.forEach((it, i) => {
      if (it.sep) return; 
      const dist = Math.abs(e.clientX - (left0 + CENTERS[i]));
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = i;
      }
      const k = dist < RADIUS ? Math.cos((dist / RADIUS) * (Math.PI / 2)) ** 2 : 0;
      target.current[i] = BASE * (1 + (MAX_SCALE - 1) * k);
    });

    setHovered(nearest);
    kick();
  };

  const handleLeave = () => {
    target.current = ITEMS.map(() => BASE);
    setHovered(null);
    kick();
  };

  // macOS launch bounce
  const bounce = (i) => {
    itemRefs.current[i]?.animate(
      [
        { transform: "translateY(0)" },
        { transform: `translateY(-${BASE * 0.7}px)` },
        { transform: "translateY(0)" },
      ],
      { duration: 480, iterations: 3, easing: "cubic-bezier(.33,0,.67,1)" }
    );
  };

  return (
    <div ref={photoBoothRef} className="absolute bottom-1.5 left-1/2 z-[4] -translate-x-1/2">
      <div className="relative h-[42px]">
        <div className="pointer-events-none absolute inset-0 rounded-[14px] bg-white/45 shadow-[0_0_0_.5px_rgba(0,0,0,.25),inset_0_0_0_.5px_rgba(255,255,255,.7),0_8px_24px_rgba(0,0,0,.15)] backdrop-blur-2xl" />

        <div
          ref={rowRef}
          onMouseMove={handleMove}
          onMouseLeave={handleLeave}
          className="relative flex h-full items-end px-2 pb-[5px]"
          style={{ gap: GAP }}
        >
          {ITEMS.map((it, i) => {
            if (it.sep)
              return (
                <div
                  key={i}
                  aria-hidden="true"
                  style={{ margin: `0 ${SEP_MARGIN}px 2px`, height: BASE - 4 }}
                  className="w-px flex-none bg-black/25"
                />
              );

            const isPhotoBooth = it.id === "photobooth";

            const label =
              hovered === i ? (
                <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-neutral-800/85 px-2.5 py-[3px] text-[12px] text-white shadow-md ring-[.5px] ring-white/20 backdrop-blur-md">
                  {it.alt}
                </span>
              ) : null;

            const dot = (isPhotoBooth ? photoBoothRunning : it.running) && (
              <span className="absolute -bottom-[4px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-black/60" />
            );

            const handleClick = () => {
              if (isPhotoBooth) {
                if (!photoBoothRunning) bounce(i); 
                onOpenPhotoBooth();
                return;
              }
              bounce(i);
              if (it.id === "settings") onOpenSettings?.();
            };

            return (
              <button
                key={i}
                ref={(el) => (itemRefs.current[i] = el)}
                onClick={handleClick}
                aria-label={it.alt}
                style={{ width: BASE, height: BASE }}
                className="relative flex-none"
              >
                {it.Component ? (
                  <it.Component
                    style={{ transform: `scale(${it.scale ?? 1})` }}
                    className="h-full w-full select-none"
                  />
                ) : (
                  <img
                    src={it.img}
                    alt=""
                    draggable={false}
                    style={{ transform: `scale(${it.scale ?? 1})` }}
                    className="h-full w-full select-none object-contain"
                  />
                )}
                {dot}
                {label}
              </button>
            );
          })}
        </div>
        {minimized && (
          <button
            onClick={onOpenPhotoBooth}
            aria-label="Restore Photo Booth"
            title="Photo Booth"
            className="absolute bottom-[5px] left-full ml-2 flex h-8 w-10 flex-col overflow-hidden rounded-md bg-[#969696] shadow-[0_0_0_.5px_rgba(0,0,0,.3)]"
          >
            <span className="h-[5px] w-full flex-none bg-[#ececec]" />
          </button>
        )}
      </div>
    </div>
  );
}