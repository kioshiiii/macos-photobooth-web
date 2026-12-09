import defaultBg from "../assets/images/default-bg.jpeg";

// Built-in wallpapers other than the default are painted once on a canvas
// (no extra image files to ship) and cached as data URLs.
const MESH = [
  { id: "aurora",   name: "Aurora",    base: "#0a0f2c", blobs: [[.2, .25, .6, "#6a3dff"], [.8, .15, .55, "#00c8ff"], [.7, .9, .6, "#ff3d9a"]] },
  { id: "sunset",   name: "Sunset",    base: "#2b1055", blobs: [[.5, 1.0, .9, "#ff7a18"], [.15, .55, .6, "#ff3d77"], [.85, .3, .6, "#7b2ff7"]] },
  { id: "forest",   name: "Forest",    base: "#08261c", blobs: [[.3, .3, .6, "#1f7a4d"], [.8, .8, .6, "#0f4f5c"], [.7, .1, .4, "#7bd88f"]] },
  { id: "graphite", name: "Graphite",  base: "#1d1f24", blobs: [[.3, .2, .6, "#4a4f5c"], [.85, .9, .6, "#2b2f3a"]] },
  { id: "mist",     name: "Ocean Mist", base: "#dff3ff", blobs: [[.2, .2, .7, "#9fd8ff"], [.85, .6, .6, "#b6f0e6"], [.4, 1, .6, "#ffffff"]] },
  { id: "peach",    name: "Peach",     base: "#fff1e6", blobs: [[.15, .2, .6, "#ffd1b3"], [.8, .25, .5, "#ffc2d4"], [.6, .9, .7, "#fff7cc"]] },
  { id: "lavender", name: "Lavender",  base: "#efe9ff", blobs: [[.2, .3, .7, "#cdbfff"], [.85, .2, .5, "#ffd6f2"], [.5, 1, .6, "#c2e3ff"]] },
];

const cache = new Map();

function paint({ base, blobs }) {
  const w = 1600;
  const h = 1000;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (const [x, y, r, color] of blobs) {
    const grad = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color + "00");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  }
  return c.toDataURL("image/jpeg", 0.88);
}

/** URL usable in `url(...)` / <img src> for any wallpaper entry. */
export function wallpaperSrc(w) {
  if (w.src) return w.src;
  if (!cache.has(w.id)) cache.set(w.id, paint(w));
  return cache.get(w.id);
}

export const BUILTIN_WALLPAPERS = [{ id: "default", name: "Default", src: defaultBg }, ...MESH];

const KEY = "photobooth.wallpaper";

export function loadWallpaperPref() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
}

export function saveWallpaperPref(pref) {
  try {
    localStorage.setItem(KEY, JSON.stringify(pref));
    return true;
  } catch {
    return false; // quota exceeded / private mode
  }
}

/** Read a user image, downscale it to ≤2560px wide and return a JPEG data URL. */
export function fileToWallpaper(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 2560 / img.naturalWidth);
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.88));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Not an image"));
    };
    img.src = url;
  });
}
