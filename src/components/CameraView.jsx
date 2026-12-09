import { forwardRef, useImperativeHandle } from "react";
import useCamera from "../hooks/useCamera";
import EffectsGrid from "./EffectsGrid";
import OverlayCanvas from "./OverlayCanvas";
import { drawOverlay } from "../utils/overlays";

const MESSAGES = {
  idle: "Camera is off.",
  loading: "Camera is starting …",
  error: "Camera not available – please allow access.",
};

const CameraView = forwardRef(function CameraView(
  { active, flash, mirror = true, filter = "none", overlay = null, countdown = null, effectsOpen, effectId, onPickEffect },
  ref
) {
  const [videoRef, status, stream] = useCamera(active);

  useImperativeHandle(
    ref,
    () => ({
      isLive: () => status === "live",
      getVideo: () => videoRef.current,
      /** Draw the current frame (with filter + mirroring) onto a new canvas. */
      capture: ({ filter: f = "none", mirror: m = true, overlay: o = null } = {}) => {
        const v = videoRef.current;
        if (!v || !v.videoWidth) return null;
        const c = document.createElement("canvas");
        c.width = v.videoWidth;
        c.height = v.videoHeight;
        const g = c.getContext("2d");
        if (m) {
          g.translate(c.width, 0);
          g.scale(-1, 1);
        }
        g.filter = f; // not supported by older Safari – falls back to unfiltered
        g.drawImage(v, 0, 0, c.width, c.height);
        if (o) drawOverlay(g, o, c.width, c.height); // bake hearts / birds into the shot
        return c;
      },
    }),
    [status, videoRef]
  );

  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{ filter }}
        className={`absolute inset-0 block h-full w-full object-cover ${mirror ? "-scale-x-100" : ""} ${
          status === "live" ? "opacity-100" : "opacity-0"
        }`}
      />
      {status === "live" && <OverlayCanvas kind={overlay} className="z-[1]" />}

      {status !== "live" && (
        <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-neutral-100">
          {MESSAGES[status]}
        </div>
      )}

      {effectsOpen && status === "live" && (
        <EffectsGrid stream={stream} mirror={mirror} selectedId={effectId} onPick={onPickEffect} />
      )}

      {countdown != null && (
        <div className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center">
          <span
            key={countdown}
            className="animate-count text-[110px] font-semibold leading-none text-[#ff3b30] [text-shadow:0_2px_18px_rgba(0,0,0,.35)]"
          >
            {countdown}
          </span>
        </div>
      )}

      <div
        className={`pointer-events-none absolute inset-0 z-[5] bg-white opacity-0 ${flash ? "animate-flash" : ""}`}
      />
    </>
  );
});

export default CameraView;
