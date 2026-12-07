import { useEffect, useId, useState } from "react";

function useToday() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer;
    const schedule = () => {
      const n = new Date();
      const nextMidnight = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 1);
      timer = setTimeout(() => {
        setNow(new Date());
        schedule();
      }, nextMidnight - n);
    };
    schedule();
    return () => clearTimeout(timer);
  }, []);

  return now;
}

export default function CalendarIcon({ className, style }) {
  const now = useToday();
  const uid = useId().replace(/:/g, "");
  const month = now.toLocaleString("en-US", { month: "short" }).toUpperCase();
  const day = now.getDate();

  const font = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif";

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 472.623 472.623" className={className} style={style}>
      <defs>
        <linearGradient id={`${uid}page`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#f5f5f7" />
        </linearGradient>
        <linearGradient id={`${uid}red`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fa554f" />
          <stop offset="1" stopColor="#d9272e" />
        </linearGradient>
        <linearGradient id={`${uid}metal`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8b8d91" />
          <stop offset=".28" stopColor="#f5f5f6" />
          <stop offset=".55" stopColor="#b9bbc0" />
          <stop offset="1" stopColor="#77797d" />
        </linearGradient>
        <filter id={`${uid}shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#000" floodOpacity=".22" />
        </filter>
        <clipPath id={`${uid}clip`}>
          <rect x="15" y="15" width="442.623" height="442.623" rx="61" />
        </clipPath>
      </defs>

      <g filter={`url(#${uid}shadow)`}>
        <rect x="15" y="15" width="442.623" height="442.623" rx="61" fill={`url(#${uid}page)`} stroke="#d7d7da" strokeWidth="2" />
        <g clipPath={`url(#${uid}clip)`}>
          <rect x="15" y="15" width="442.623" height="147" fill={`url(#${uid}red)`} />
          <path d="M16 160h440" stroke="#c8272d" strokeWidth="2" opacity=".35" />
        </g>
      </g>

      <g>
        <rect x="129" y="5" width="25" height="77" rx="12.5" fill={`url(#${uid}metal)`} stroke="#77797d" strokeWidth="1" />
        <rect x="136" y="7" width="11" height="54" rx="5.5" fill="#f4f4f5" opacity=".9" />
        <rect x="318" y="5" width="25" height="77" rx="12.5" fill={`url(#${uid}metal)`} stroke="#77797d" strokeWidth="1" />
        <rect x="325" y="7" width="11" height="54" rx="5.5" fill="#f4f4f5" opacity=".9" />
      </g>

      <text x="236.3" y="133" textAnchor="middle" fill="#fff" fontFamily={font} fontSize="51" fontWeight="700" letterSpacing="4">
        {month}
      </text>
      <text x="236.3" y="386" textAnchor="middle" fill="#202124" fontFamily={font} fontSize="232" fontWeight="600" letterSpacing="-15">
        {day}
      </text>
    </svg>
  );
}