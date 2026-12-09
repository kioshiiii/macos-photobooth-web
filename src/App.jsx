import { useCallback, useEffect, useRef, useState } from "react";
import MenuBar from "./components/MenuBar";
import Dock from "./components/Dock";
import PhotoBoothWindow from "./components/PhotoBoothWindow";
import Spotlight from "./components/Spotlight";
import ContextMenu from "./components/ContextMenu";
import LockScreen from "./components/LockScreen";
import usePhotoBooth from "./hooks/usePhotoBooth";
import { appleMenu, photoBoothMenus, finderMenus, desktopMenu } from "./data/menus";
import defaultBg from "./assets/images/default-bg.jpeg";

const DEFAULT_SETTINGS = {
  wifi: true,
  bluetooth: true,
  airdrop: true,
  focus: false,
  brightness: 1,
  volume: 0.7,
};

export default function App() {
  const dockIconRef = useRef(null);
  const apiRef = useRef({}); // set by PhotoBoothWindow: { shoot, minimize }
  const pb = usePhotoBooth();

  const [cameraOn, setCameraOn] = useState(true);
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [focused, setFocused] = useState("photobooth"); // "photobooth" | "finder"
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [spotlight, setSpotlight] = useState(false);
  const [ctxMenu, setCtxMenu] = useState(null);
  const [screen, setScreen] = useState("on"); // "on" | "asleep" | "locked"

  const patchSettings = useCallback((p) => setSettings((s) => ({ ...s, ...p })), []);

  const openApp = () => {
    setCameraOn(true);
    setMinimized(false);
    setFocused("photobooth");
  };
  const closeApp = () => {
    setCameraOn(false);
    setFocused("finder");
  };
  const hideApp = () => (apiRef.current.minimize ? apiRef.current.minimize() : setMinimized(true));
  const toggleZoom = () => setMaximized((m) => !m);

  // ⌘/Ctrl + Space → Spotlight
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.code === "Space") {
        e.preventDefault();
        setSpotlight((s) => !s);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // any key wakes a sleeping screen
  useEffect(() => {
    if (screen !== "asleep") return;
    const wake = () => setScreen("on");
    window.addEventListener("keydown", wake);
    return () => window.removeEventListener("keydown", wake);
  }, [screen]);

  const appFocused = focused === "photobooth" && cameraOn && !minimized;

  const menus = appFocused
    ? photoBoothMenus({
        pb, api: apiRef, zoomed: maximized, toggleZoom,
        hide: hideApp, quit: closeApp, closeWindow: closeApp,
      })
    : finderMenus();

  const apple = appleMenu({
    sleep: () => setScreen("asleep"),
    restart: () => setScreen("asleep"),
    shutdown: () => setScreen("asleep"),
    lock: () => setScreen("locked"),
  });

  return (
    <div
      className="relative h-full w-full select-none overflow-hidden bg-desk bg-cover bg-center"
      style={{ backgroundImage: `url(${defaultBg})` }}
      onPointerDown={(e) => e.target === e.currentTarget && setFocused("finder")}
      onContextMenu={(e) => {
        if (e.target !== e.currentTarget) return; // only the bare desktop
        e.preventDefault();
        setFocused("finder");
        setCtxMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      <MenuBar
        appName={appFocused ? "Photo Booth" : "Finder"}
        menus={menus}
        appleItems={apple}
        settings={settings}
        onSettings={patchSettings}
        onSpotlight={() => setSpotlight(true)}
      />

      <PhotoBoothWindow
        active={cameraOn}
        minimized={minimized || !cameraOn}
        maximized={maximized}
        focused={appFocused}
        pb={pb}
        volume={settings.volume}
        apiRef={apiRef}
        dockIconRef={dockIconRef}
        onFocus={() => setFocused("photobooth")}
        onMinimize={() => { setMinimized(true); setFocused("finder"); }}
        onZoom={toggleZoom}
        onClose={closeApp}
      />

      <Dock
        photoBoothRef={dockIconRef}
        onOpenPhotoBooth={openApp}
        minimized={minimized && cameraOn}
        photoBoothRunning={cameraOn}
      />

      {spotlight && (
        <Spotlight
          onClose={() => setSpotlight(false)}
          onLaunch={(app) => app.id === "photobooth" && openApp()}
        />
      )}

      {ctxMenu && <ContextMenu {...ctxMenu} items={desktopMenu()} onClose={() => setCtxMenu(null)} />}

      {/* Display brightness slider in Control Center */}
      <div
        className="pointer-events-none absolute inset-0 z-[150] bg-black"
        style={{ opacity: (1 - settings.brightness) * 0.75 }}
      />

      {screen === "locked" && <LockScreen wallpaper={defaultBg} onUnlock={() => setScreen("on")} />}
      {screen === "asleep" && (
        <div className="absolute inset-0 z-[200] cursor-none bg-black" onPointerDown={() => setScreen("on")} />
      )}
    </div>
  );
}
