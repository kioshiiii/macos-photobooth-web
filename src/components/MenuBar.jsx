import { useEffect, useRef, useState } from "react";
import SFIcon from "@bradleyhodges/sfsymbols-react";
import {
  sfApple,
  sfMoonFill,
  sfWifi,
  sfWifiSlash,
  sfBrandBluetoothB,
  sfMagnifyingglass,
} from "@bradleyhodges/sfsymbols";
import ccIcon from "../assets/svg/controlcenter.svg";
import MenuList from "./MenuList";
import ControlCenter from "./ControlCenter";
import Battery from "./Battery";

const fmt = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const ICON = 15;

function Clock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return <span>{fmt.format(now).replace(/,/g, "")}</span>;
}

/**
 * appName  – bold name next to the Apple logo ("Photo Booth" / "Finder")
 * menus    – [{ name, items }] for the active app
 * appleItems – items of the Apple menu
 */
export default function MenuBar({ appName, menus, appleItems, settings, onSettings, onSpotlight, tone = "light" }) {
  const dark = tone === "dark";
  const fg = dark ? "white" : "black";
  const [open, setOpen] = useState(null); // "apple" | "app" | menu name | "cc" | null
  const barRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const down = (e) => !barRef.current?.contains(e.target) && setOpen(null);
    const key = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("pointerdown", down);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  // macOS: once one menu is open, merely hovering another one switches to it
  const trigger = (id) => ({
    onClick: () => setOpen((o) => (o === id ? null : id)),
    onMouseEnter: () => open && setOpen(id),
  });
  const hi = dark ? "bg-white/20" : "bg-black/15"; // pressed-menu highlight
  const pill = (id) =>
    `flex h-[20px] items-center rounded-[5px] px-[9px] ${open === id ? hi : ""}`;

  const close = () => setOpen(null);

  return (
    <div
      ref={barRef}
      className={`absolute inset-x-0 top-0 z-[5] h-6 whitespace-nowrap text-[13px] transition-colors duration-300 ${
        dark ? "text-white" : "text-black/90"
      }`}
    >
      {/* the blur lives on a sibling layer so the dropdowns can blur the wallpaper themselves */}
      <div
        className={`absolute inset-0 backdrop-blur-2xl backdrop-saturate-150 transition-colors duration-300 ${
          dark
            ? "bg-black/25 shadow-[0_.5px_0_rgba(255,255,255,.08)]"
            : "bg-white/45 shadow-[0_.5px_0_rgba(0,0,0,.1)]"
        }`}
      />

      <div className="relative flex h-full items-center justify-between px-1.5">
        <div className="flex items-center">
          <div className="relative">
            <button {...trigger("apple")} className={pill("apple")} aria-label="Apple menu">
              <SFIcon icon={sfApple} size={ICON + 1} color={fg} />
            </button>
            {open === "apple" && (
              <div className="absolute left-0 top-full mt-[3px]">
                <MenuList items={appleItems} onClose={close} />
              </div>
            )}
          </div>

          <div className="relative">
            <button {...trigger("app")} className={`${pill("app")} font-semibold`}>
              {appName}
            </button>
            {open === "app" && (
              <div className="absolute left-0 top-full mt-[3px]">
                <MenuList items={menus.appItems} onClose={close} />
              </div>
            )}
          </div>

          {menus.bar.map((m) => (
            <div key={m.name} className="relative">
              <button {...trigger(m.name)} className={`${pill(m.name)} font-normal`}>
                {m.name}
              </button>
              {open === m.name && (
                <div className="absolute left-0 top-full mt-[3px]">
                  <MenuList items={m.items} onClose={close} />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-[14px] pr-2">
          {settings.focus && <SFIcon icon={sfMoonFill} size={ICON} color={fg} />}
          {settings.bluetooth && <SFIcon icon={sfBrandBluetoothB} size={ICON} color={fg} />}
          <Battery color={dark ? "#fff" : "#000"} />
          <SFIcon icon={settings.wifi ? sfWifi : sfWifiSlash} size={ICON} color={fg} />
          <button onClick={onSpotlight} aria-label="Spotlight Search" className="flex">
            <SFIcon icon={sfMagnifyingglass} size={ICON} color={fg} />
          </button>

          <div className="relative">
            <button
              {...trigger("cc")}
              aria-label="Control Center"
              className={`flex h-[20px] items-center rounded-[5px] px-1 ${open === "cc" ? hi : ""}`}
            >
              <img src={ccIcon} alt="" width={ICON} height={ICON} draggable={false} className={`select-none ${dark ? "invert" : ""}`} />
            </button>
            {open === "cc" && (
              <div className="absolute right-[-4px] top-full mt-[3px]">
                <ControlCenter settings={settings} onChange={onSettings} />
              </div>
            )}
          </div>

          <Clock />
        </div>
      </div>
    </div>
  );
}
