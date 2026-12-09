import { useEffect, useRef } from "react";
import { drawOverlay } from "../utils/overlays";

/** Transparent canvas that animates an overlay effect on top of the video. */
export default function OverlayCanvas({ kind, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !kind) return;
    const g = canvas.getContext("2d");
    let raf = 0;

    const fit = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    fit();

    const loop = () => {
      g.clearRect(0, 0, canvas.width, canvas.height);
      drawOverlay(g, kind, canvas.width, canvas.height);
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [kind]);

  if (!kind) return null;
  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
