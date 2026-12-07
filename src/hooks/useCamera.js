import { useEffect, useRef, useState } from "react";

export default function useCamera(active) {
  const videoRef = useRef(null);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    if (!active) {
      setStatus("idle");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("error");
      return;
    }
    let stream;
    let cancelled = false;
    setStatus("loading");

    navigator.mediaDevices
      .getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
        setStatus("live");
      })
      .catch(() => !cancelled && setStatus("error"));

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [active]);

  return [videoRef, status];
}
