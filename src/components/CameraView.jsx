import useCamera from "../hooks/useCamera";

const MESSAGES = {
  idle: "Camera is off.",
  loading: "Camera is starting …",
  error: "Camera not available – please allow access.",
};

export default function CameraView({ active, flash }) {
  const [videoRef, status] = useCamera(active);

  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 block h-full w-full -scale-x-100 object-cover ${
          status === "live" ? "opacity-100" : "opacity-0"
        }`}
      />
      {status !== "live" && (
        <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-neutral-100">
          {MESSAGES[status]}
        </div>
      )}
      <div
        className={`pointer-events-none absolute inset-0 bg-white opacity-0 ${flash ? "animate-flash" : ""}`}
      />
    </>
  );
}
