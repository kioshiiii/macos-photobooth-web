import { useRef, useState } from "react";
import MenuBar from "./components/MenuBar";
import Dock from "./components/Dock";
import PhotoBoothWindow from "./components/PhotoBoothWindow";
import defaultBg from "./assets/images/default-bg.jpeg"; 

export default function App() {
  const dockIconRef = useRef(null);
  const [cameraOn, setCameraOn] = useState(true);    
  const [minimized, setMinimized] = useState(false); 
  const [maximized, setMaximized] = useState(false); 

  const openApp = () => {
    setCameraOn(true);
    setMinimized(false);
  };

  return (
    <div
      className="relative h-full w-full select-none overflow-hidden bg-desk bg-cover bg-center"
      style={{ backgroundImage: `url(${defaultBg})` }}
    >
      <MenuBar />
      <PhotoBoothWindow
        active={cameraOn}
        minimized={minimized || !cameraOn}
        maximized={maximized}
        dockIconRef={dockIconRef}
        onMinimize={() => setMinimized(true)}
        onZoom={() => setMaximized((m) => !m)}
        onClose={() => setCameraOn(false)}
      />
      <Dock
        photoBoothRef={dockIconRef}
        onOpenPhotoBooth={openApp}
        minimized={minimized && cameraOn}
        photoBoothRunning={cameraOn}
      />
    </div>
  );
}