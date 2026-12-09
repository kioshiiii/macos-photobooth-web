import { useEffect, useState } from "react";

/** Menu-bar battery glyph. Uses the Battery Status API where available. */
export default function Battery({ height = 12, color = "#000" }) {
  const [b, setB] = useState({ level: 1, charging: false });

  useEffect(() => {
    let batt;
    let dead = false;
    const sync = () => !dead && setB({ level: batt.level, charging: batt.charging });
    navigator.getBattery?.().then((x) => {
      batt = x;
      sync();
      x.addEventListener("levelchange", sync);
      x.addEventListener("chargingchange", sync);
    });
    return () => {
      dead = true;
      batt?.removeEventListener("levelchange", sync);
      batt?.removeEventListener("chargingchange", sync);
    };
  }, []);

  const fill = Math.max(0.08, b.level) * 17;
  const low = b.level <= 0.2 && !b.charging;
  return (
    <svg width={height * 2.1} height={height} viewBox="0 0 26 12" aria-label={`Battery ${Math.round(b.level * 100)}%`}>
      <rect x=".5" y=".5" width="21" height="11" rx="3.2" fill="none" stroke={color} strokeOpacity=".5" />
      <rect x="2" y="2" width={fill} height="8" rx="1.8" fill={low ? "#ff3b30" : color} fillOpacity={low ? 1 : 0.9} />
      <path d="M23 4.2v3.6c.9-.3 1.6-1.1 1.6-1.8s-.7-1.5-1.6-1.8z" fill={color} fillOpacity=".5" />
      {b.charging && <path d="M11.8 2.2 8 6.6h2.6l-.7 3.2 3.9-4.6h-2.6z" fill="#fff" stroke={color} strokeWidth=".5" strokeOpacity=".6" />}
    </svg>
  );
}
