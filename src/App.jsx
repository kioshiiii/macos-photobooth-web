import { useCallback, useEffect, useRef, useState } from "react";
import MenuBar from "./components/MenuBar";
import Dock from "./components/Dock";
import PhotoBoothWindow from "./components/PhotoBoothWindow";
import Spotlight from "./components/Spotlight";
import ContextMenu from "./components/ContextMenu";
import LockScreen from "./components/LockScreen";
import WallpaperPicker from "./components/WallpaperPicker";
import usePhotoBooth from "./hooks/usePhotoBooth";
import { appleMenu, photoBoothMenus, finderMenus, settingsMenus, desktopMenu } from "./data/menus";
import {
  BUILTIN_WALLPAPERS,
  wallpaperSrc,
  loadWallpaperPref,
  saveWallpaperPref,
  fileToWallpaper,
} from "./data/wallpapers";
import { menuBarLuminance } from "./utils/luminance";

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
  const [focused, setFocused] = useState("photobooth"); // "photobooth" | "finder" | "settings"
  const [settingsOpen, setSettingsOpen] = useState(false);

  // --- wallpaper (persisted) + menu-bar tint that follows its brightness ---
  const [pref] = useState(loadWallpaperPref);
  const [custom, setCustom] = useState(
    pref?.custom ? { id: "custom", name: "My Photo", src: pref.custom } : null
  );
  const [wallpaperId, setWallpaperId] = useState(pref?.id ?? "default");
  const [tone, setTone] = useState("light"); // menu-bar text colour: "light" bar = dark text
  const wallpapers = custom ? [...BUILTIN_WALLPAPERS, custom] : BUILTIN_WALLPAPERS;
  const wallpaper = wallpapers.find((w) => w.id === wallpaperId) ?? wallpapers[0];
  const bgSrc = wallpaperSrc(wallpaper);

  const selectWallpaper = (id, c = custom) => {
    setWallpaperId(id);
    saveWallpaperPref({ id, custom: c?.src }) ||
      saveWallpaperPref({ id: id === "custom" ? "default" : id }); // too big for storage
  };

  const addWallpaper = async (file) => {
    try {
      const src = await fileToWallpaper(file);
      const c = { id: "custom", name: file.name.replace(/\.[^.]+$/, "") || "My Photo", src };
      setCustom(c);
      selectWallpaper("custom", c);
    } catch {
      /* not an image – ignore */
    }
  };

  useEffect(() => {
    let dead = false;
    let t;
    const measure = () =>
      menuBarLuminance(bgSrc).then((l) => !dead && setTone(l > 0.5 ? "light" : "dark"));
    measure();
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(measure, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      dead = true;
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, [bgSrc]);

  const openSettings = () => {
    setSettingsOpen(true);
    setFocused("settings");
  };
  const closeSettings = () => {
    setSettingsOpen(false);
    setFocused("finder");
  };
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

  const settingsFocused = focused === "settings" && settingsOpen;

  const menus = appFocused
    ? photoBoothMenus({
        pb, api: apiRef, zoomed: maximized, toggleZoom,
        hide: hideApp, quit: closeApp, closeWindow: closeApp,
      })
    : settingsFocused
    ? settingsMenus({ quit: closeSettings, close: closeSettings })
    : finderMenus();

  const apple = appleMenu({
    sleep: () => setScreen("asleep"),
    restart: () => setScreen("asleep"),
    shutdown: () => setScreen("asleep"),
    lock: () => setScreen("locked"),
    openSettings,
  });

  return (
    <div
      className="relative h-full w-full select-none overflow-hidden bg-desk bg-cover bg-center"
      style={{ backgroundImage: `url(${bgSrc})` }}
      onPointerDown={(e) => e.target === e.currentTarget && setFocused("finder")}
      onContextMenu={(e) => {
        if (e.target !== e.currentTarget) return; // only the bare desktop
        e.preventDefault();
        setFocused("finder");
        setCtxMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      <MenuBar
        appName={appFocused ? "Photo Booth" : settingsFocused ? "System Settings" : "Finder"}
        tone={tone}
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

      {settingsOpen && (
        <WallpaperPicker
          wallpapers={wallpapers}
          currentId={wallpaper.id}
          focused={settingsFocused}
          z={settingsFocused ? "z-[3]" : "z-[2]"}
          onFocus={() => setFocused("settings")}
          onSelect={(id) => selectWallpaper(id)}
          onAdd={addWallpaper}
          onClose={closeSettings}
        />
      )}

      <Dock
        onOpenSettings={openSettings}
        photoBoothRef={dockIconRef}
        onOpenPhotoBooth={openApp}
        minimized={minimized && cameraOn}
        photoBoothRunning={cameraOn}
      />

      {spotlight && (
        <Spotlight
          onClose={() => setSpotlight(false)}
          onLaunch={(app) => {
            if (app.id === "photobooth") openApp();
            else if (app.id === "settings") openSettings();
          }}
        />
      )}

      {ctxMenu && <ContextMenu {...ctxMenu} items={desktopMenu({ openSettings })} onClose={() => setCtxMenu(null)} />}

      {/* Display brightness slider in Control Center */}
      <div
        className="pointer-events-none absolute inset-0 z-[150] bg-black"
        style={{ opacity: (1 - settings.brightness) * 0.75 }}
      />

      {screen === "locked" && <LockScreen wallpaper={bgSrc} onUnlock={() => setScreen("on")} />}
      {screen === "asleep" && (
        <div className="absolute inset-0 z-[200] cursor-none bg-black" onPointerDown={() => setScreen("on")} />
      )}
    </div>
  );
}
