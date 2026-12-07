import { useEffect, useState } from "react";
import SFIcon from "@bradleyhodges/sfsymbols-react";
import {
  sfApple,
  sfMoonFill,
  sfWifi,
  sfBrandBluetoothB,
  sfMagnifyingglass,
} from "@bradleyhodges/sfsymbols";
import ccIcon from "../assets/svg/controlcenter.svg";

const MENUS = ["File", "Edit", "View", "Camera", "Window", "Help"];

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

export default function MenuBar() {
  return (
    <div
      className="absolute inset-x-0 top-0 z-[5] flex h-6 items-center justify-between
        whitespace-nowrap bg-white/70 px-3 text-[13px] text-black/90 backdrop-blur-2xl
        shadow-[0_.5px_0_rgba(255, 255, 255, 0.5)]"
    >
      <div className="flex items-center gap-[18px]">
        <SFIcon icon={sfApple} size={ICON + 1} color="black" />
        <b className="font-semibold">Photo Booth</b>
        {MENUS.map((m) => (
          <span key={m} className="font-normal">
            {m}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-[14px]">
        <SFIcon icon={sfMoonFill} size={ICON} color="black" />
        <SFIcon icon={sfBrandBluetoothB} size={ICON} color="black" />
        <SFIcon icon={sfWifi} size={ICON} color="black" />
        <SFIcon icon={sfMagnifyingglass} size={ICON} color="black" />
        <img
          src={ccIcon}
          alt="Control Center"
          width={ICON}
          height={ICON}
          draggable={false}
          className="select-none"
        />
        <Clock />
      </div>
    </div>
  );
}