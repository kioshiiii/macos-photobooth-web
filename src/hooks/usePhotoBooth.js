import { useCallback, useState } from "react";

const pad = (n) => String(n).padStart(2, "0");

// "Photo on 12-09-2026 at 3.41 PM" – same naming scheme as the real app.
function fileName(kind, d = new Date()) {
  const h = d.getHours() % 12 || 12;
  const ampm = d.getHours() < 12 ? "AM" : "PM";
  const label = kind === "video" ? "Movie" : "Photo";
  return `${label} on ${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${d.getFullYear()} at ${h}.${pad(d.getMinutes())} ${ampm}`;
}

/** All Photo Booth state that menus, window and toolbar need to share. */
export default function usePhotoBooth() {
  const [photos, setPhotos] = useState([]); // newest first
  const [selectedId, setSelectedId] = useState(null);
  const [mode, setMode] = useState("single"); // "four" | "single" | "video"
  const [effectId, setEffectId] = useState("normal");
  const [effectsOpen, setEffectsOpen] = useState(false);
  const [mirror, setMirror] = useState(true);

  const addItem = useCallback((item) => {
    const id = crypto.randomUUID?.() ?? String(Date.now() + Math.random());
    const name = fileName(item.kind);
    setPhotos((p) => [{ id, name, ext: "jpg", ...item }, ...p]);
    setSelectedId(null);
    return id;
  }, []);

  const removeItem = useCallback((id) => {
    setPhotos((p) => {
      const gone = p.find((x) => x.id === id);
      if (gone?.kind === "video") URL.revokeObjectURL(gone.src);
      return p.filter((x) => x.id !== id);
    });
    setSelectedId((s) => (s === id ? null : s));
  }, []);

  const exportItem = useCallback(
    (id) => {
      const item = photos.find((x) => x.id === id);
      if (!item) return;
      const a = document.createElement("a");
      a.href = item.src;
      a.download = `${item.name}.${item.ext}`;
      a.click();
    },
    [photos]
  );

  return {
    photos, selectedId, setSelectedId,
    mode, setMode,
    effectId, setEffectId,
    effectsOpen, setEffectsOpen,
    mirror, setMirror,
    addItem, removeItem, exportItem,
  };
}
