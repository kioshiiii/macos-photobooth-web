import SFIcon from "@bradleyhodges/sfsymbols-react";
import {
  sfWifi,
  sfWifiSlash,
  sfBluetoothB,
  sfDotRadiowavesLeftAndRight,
  sfMoonFill,
  sfSunMaxFill,
  sfSpeakerWave2Fill,
  sfSpeakerSlashFill,
  sfDisplay,
  sfSquareGrid3x3MiddleFilled,
} from "@bradleyhodges/sfsymbols";

function Row({ icon, on, label, sub, onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 rounded-lg p-0.5 text-left">
      <span
        className={`flex h-7 w-7 flex-none items-center justify-center rounded-full ${
          on ? "bg-accent" : "bg-black/10"
        }`}
      >
        <SFIcon icon={icon} size={14} color={on ? "white" : "#444"} />
      </span>
      <span className="leading-[14px]">
        <span className="block text-[12px] font-medium">{label}</span>
        <span className="block text-[11px] text-black/50">{sub}</span>
      </span>
    </button>
  );
}

function SmallTile({ icon, label }) {
  return (
    <div className="flex h-[58px] flex-col items-center justify-center gap-1 rounded-[14px] bg-white/60 px-1 text-center text-[9px] leading-[11px] text-black/80">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/10">
        <SFIcon icon={icon} size={12} color="#444" />
      </span>
      {label}
    </div>
  );
}

function Slider({ title, icon, min, max, value, onChange }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="rounded-[14px] bg-white/60 px-3 pb-2.5 pt-2">
      <div className="mb-1.5 text-[12px] font-semibold">{title}</div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step="0.01"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="mac-slider"
          style={{ "--p": `${pct}%` }}
          aria-label={title}
        />
        <span className="pointer-events-none absolute left-[7px] top-1/2 -translate-y-1/2">{icon}</span>
      </div>
    </div>
  );
}

export default function ControlCenter({ settings, onChange }) {
  const { wifi, bluetooth, airdrop, focus, brightness, volume } = settings;
  return (
    <div className="w-[296px] rounded-[18px] bg-[#ececee]/70 p-3 text-black/90 shadow-[0_0_0_.5px_rgba(0,0,0,.28),0_12px_36px_rgba(0,0,0,.28)] backdrop-blur-3xl backdrop-saturate-150 animate-menu">
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col justify-between gap-2 rounded-[14px] bg-white/60 p-2.5">
          <Row icon={wifi ? sfWifi : sfWifiSlash} on={wifi} label="Wi‑Fi" sub={wifi ? "Home" : "Off"} onClick={() => onChange({ wifi: !wifi })} />
          <Row icon={sfBluetoothB} on={bluetooth} label="Bluetooth" sub={bluetooth ? "On" : "Off"} onClick={() => onChange({ bluetooth: !bluetooth })} />
          <Row icon={sfDotRadiowavesLeftAndRight} on={airdrop} label="AirDrop" sub={airdrop ? "Contacts Only" : "Off"} onClick={() => onChange({ airdrop: !airdrop })} />
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            onClick={() => onChange({ focus: !focus })}
            className="flex h-[58px] flex-1 items-center gap-2 rounded-[14px] bg-white/60 px-2.5 text-left"
          >
            <span className={`flex h-7 w-7 flex-none items-center justify-center rounded-full ${focus ? "bg-[#5e5ce6]" : "bg-black/10"}`}>
              <SFIcon icon={sfMoonFill} size={14} color={focus ? "white" : "#444"} />
            </span>
            <span className="text-[12px] font-medium leading-[14px]">
              Focus
              <span className="block text-[11px] font-normal text-black/50">{focus ? "Do Not Disturb" : "Off"}</span>
            </span>
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <SmallTile icon={sfSquareGrid3x3MiddleFilled} label="Stage Manager" />
            <SmallTile icon={sfDisplay} label="Screen Mirroring" />
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex flex-col gap-2.5">
        <Slider
          title="Display"
          min={0.25}
          max={1}
          value={brightness}
          onChange={(v) => onChange({ brightness: v })}
          icon={<SFIcon icon={sfSunMaxFill} size={12} color="#555" />}
        />
        <Slider
          title="Sound"
          min={0}
          max={1}
          value={volume}
          onChange={(v) => onChange({ volume: v })}
          icon={<SFIcon icon={volume === 0 ? sfSpeakerSlashFill : sfSpeakerWave2Fill} size={12} color="#555" />}
        />
      </div>
    </div>
  );
}
