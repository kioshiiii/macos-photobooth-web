import { useEffect, useRef, useState } from "react";

const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: false });
const date = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

export default function LockScreen({ wallpaper, onUnlock }) {
  const [now, setNow] = useState(new Date());
  const [pw, setPw] = useState("");
  const input = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    input.current?.focus();
    return () => clearInterval(t);
  }, []);

  return (
    <div
      onClick={() => input.current?.focus()}
      className="absolute inset-0 z-[120] flex flex-col items-center bg-cover bg-center text-white"
      style={{ backgroundImage: `url(${wallpaper})` }}
    >
      <div className="absolute inset-0 bg-black/25 backdrop-blur-2xl" />
      <div className="relative mt-[11vh] text-center drop-shadow-lg">
        <div className="text-[20px] font-medium opacity-90">{date.format(now)}</div>
        <div className="text-[96px] font-bold leading-[1.05] tracking-tight">{time.format(now)}</div>
      </div>

      <div className="relative mt-auto mb-[14vh] flex flex-col items-center gap-3">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/25 text-[28px] font-medium backdrop-blur-xl">
          M
        </div>
        <div className="text-[15px] font-semibold">Mac User</div>
        <form
          onSubmit={(e) => { e.preventDefault(); onUnlock(); }}
          className="flex h-8 w-[200px] items-center rounded-full bg-white/25 px-3 backdrop-blur-xl"
        >
          <input
            ref={input}
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Enter Password"
            className="w-full bg-transparent text-[13px] outline-none placeholder:text-white/70"
          />
        </form>
        <div className="text-[11px] opacity-70">Press Return to unlock (any password works)</div>
      </div>
    </div>
  );
}
