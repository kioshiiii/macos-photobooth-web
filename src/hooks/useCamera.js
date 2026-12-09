import { useEffect, useRef, useState } from "react";

// Returns [videoRef, status, stream]. `stream` is exposed so other <video>
// elements (the Effects grid) can show the same camera feed.
export default function useCamera(active) {
  const videoRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const [stream, setStream] = useState(null);

  useEffect(() => {
    if (!active) {
      setStatus("idle");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("error");
      return;
    }
    let current;
    let cancelled = false;
    setStatus("loading");

    navigator.mediaDevices
      .getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        current = s;
        if (videoRef.current) videoRef.current.srcObject = s;
        setStream(s);
        setStatus("live");
      })
      .catch(() => !cancelled && setStatus("error"));

    return () => {
      cancelled = true;
      current?.getTracks().forEach((t) => t.stop());
      setStream(null);
    };
  }, [active]);

  return [videoRef, status, stream];
}
