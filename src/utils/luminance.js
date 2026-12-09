/**
 * Average brightness (0 = black … 1 = white) of the part of the wallpaper that
 * sits behind the menu bar. The wallpaper is drawn the way `bg-cover bg-center`
 * would show it in the current viewport, so the answer matches what's on screen.
 */
export function menuBarLuminance(src, barHeight = 24) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      const W = 240;
      const H = Math.max(1, Math.round((W * vh) / vw));

      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const g = c.getContext("2d", { willReadFrequently: true });

      const k = Math.max(W / img.naturalWidth, H / img.naturalHeight); // cover
      const dw = img.naturalWidth * k;
      const dh = img.naturalHeight * k;
      g.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);

      const stripH = Math.max(2, Math.round((barHeight / vh) * H));
      const { data } = g.getImageData(0, 0, W, stripH);
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        sum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      }
      resolve(sum / (data.length / 4));
    };
    img.onerror = () => resolve(0.5);
    img.src = src;
  });
}
