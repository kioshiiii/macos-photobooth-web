// Animated overlay effects (hearts, birds).
//
// Everything is a pure function of time `t` (seconds) – no per-particle state –
// so the exact same code can paint the live preview canvas, a captured photo
// and every frame of a recorded clip.

const rnd = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function heartPath(g, s) {
  g.beginPath();
  g.moveTo(0, s * 0.35);
  g.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.5, -s * 1.05, 0, -s * 0.45);
  g.bezierCurveTo(s * 0.5, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35);
  g.closePath();
}

function hearts(g, w, h, t) {
  const N = 26;
  for (let i = 0; i < N; i++) {
    const size = w * (0.022 + rnd(i, 1) * 0.045);
    const speed = h * (0.1 + rnd(i, 2) * 0.16); // px / s
    const span = h + size * 4;
    const y = h + size * 2 - ((t * speed + rnd(i, 3) * span) % span);
    const x = w * (0.04 + rnd(i, 4) * 0.92) + Math.sin(t * (0.8 + rnd(i, 5)) + i) * size * 0.9;
    const pulse = 1 + Math.sin(t * 3 + i) * 0.06;
    const edge = Math.min(1, y / (h * 0.2), (h - y) / (h * 0.1) + 0.2); // fade near top / bottom
    g.save();
    g.translate(x, y);
    g.rotate(Math.sin(t * 1.3 + i * 2) * 0.35);
    g.scale(pulse, pulse);
    g.globalAlpha = Math.max(0, Math.min(0.95, edge));
    const grad = g.createRadialGradient(-size * 0.3, -size * 0.3, size * 0.1, 0, 0, size * 1.2);
    grad.addColorStop(0, rnd(i, 6) > 0.5 ? "#ff8fb1" : "#ff6b8e");
    grad.addColorStop(1, rnd(i, 6) > 0.5 ? "#ff2d63" : "#e6194f");
    g.fillStyle = grad;
    g.shadowColor = "rgba(120,0,40,.35)";
    g.shadowBlur = size * 0.4;
    heartPath(g, size);
    g.fill();
    g.shadowBlur = 0;
    g.fillStyle = "rgba(255,255,255,.55)"; // glossy highlight
    g.beginPath();
    g.ellipse(-size * 0.45, -size * 0.45, size * 0.2, size * 0.11, -0.7, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

function bird(g, s, flap) {
  // body
  g.fillStyle = "#3d9cff";
  g.beginPath();
  g.ellipse(0, 0, s * 0.62, s * 0.42, 0, 0, Math.PI * 2);
  g.fill();
  // belly
  g.fillStyle = "#cfe9ff";
  g.beginPath();
  g.ellipse(s * 0.05, s * 0.12, s * 0.42, s * 0.22, 0, 0, Math.PI * 2);
  g.fill();
  // tail
  g.fillStyle = "#2a78d6";
  g.beginPath();
  g.moveTo(-s * 0.5, -s * 0.05);
  g.lineTo(-s * 1.0, -s * 0.28);
  g.lineTo(-s * 0.95, s * 0.12);
  g.closePath();
  g.fill();
  // head
  g.fillStyle = "#3d9cff";
  g.beginPath();
  g.arc(s * 0.55, -s * 0.22, s * 0.32, 0, Math.PI * 2);
  g.fill();
  // beak
  g.fillStyle = "#ffb020";
  g.beginPath();
  g.moveTo(s * 0.8, -s * 0.28);
  g.lineTo(s * 1.12, -s * 0.18);
  g.lineTo(s * 0.8, -s * 0.12);
  g.closePath();
  g.fill();
  // eye
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(s * 0.62, -s * 0.28, s * 0.09, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#111";
  g.beginPath();
  g.arc(s * 0.65, -s * 0.28, s * 0.045, 0, Math.PI * 2);
  g.fill();
  // wing (flaps)
  g.save();
  g.translate(-s * 0.05, -s * 0.1);
  g.rotate(-0.2 + flap * 0.9);
  g.fillStyle = "#6bb6ff";
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(-s * 0.2, -s * 0.95, -s * 0.75, -s * 0.8 + flap * s * 0.3);
  g.quadraticCurveTo(-s * 0.55, -s * 0.2, 0, 0);
  g.fill();
  g.restore();
}

function birds(g, w, h, t) {
  const N = 7;
  for (let i = 0; i < N; i++) {
    const s = w * (0.03 + rnd(i, 1) * 0.03);
    const speed = w * (0.1 + rnd(i, 2) * 0.1);
    const dir = rnd(i, 7) > 0.5 ? 1 : -1;
    const span = w + s * 6;
    const travelled = (t * speed + rnd(i, 3) * span) % span;
    const x = dir === 1 ? travelled - s * 3 : w + s * 3 - travelled;
    const y = h * (0.1 + rnd(i, 4) * 0.55) + Math.sin(t * 1.4 + i * 1.7) * h * 0.03;
    const flap = Math.sin(t * (7 + rnd(i, 5) * 3) + i);
    g.save();
    g.translate(x, y);
    g.rotate(Math.sin(t * 1.4 + i * 1.7) * 0.08 * dir);
    g.scale(dir, 1); // birds face the way they fly
    g.shadowColor = "rgba(0,0,0,.25)";
    g.shadowBlur = s * 0.25;
    bird(g, s, flap);
    g.restore();
  }
}

const KINDS = { hearts, birds };

/** Paint overlay `kind` onto `g` for a surface of w×h at time t (seconds). */
export function drawOverlay(g, kind, w, h, t = performance.now() / 1000) {
  const fn = KINDS[kind];
  if (!fn) return;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0); // ignore any mirroring on the context
  g.filter = "none";
  fn(g, w, h, t);
  g.restore();
}
