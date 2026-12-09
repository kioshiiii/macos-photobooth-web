// Tiny WebAudio synth so we don't have to ship any audio files.
let ctx;

function audio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

/** Mechanical "click-click" shutter. */
export function playShutter(volume = 1) {
  const ac = audio();
  if (!ac || volume <= 0) return;
  const t0 = ac.currentTime;

  const click = (at, gain, freq) => {
    const len = Math.floor(ac.sampleRate * 0.05);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;

    const src = ac.createBufferSource();
    src.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq;
    bp.Q.value = 0.8;
    const g = ac.createGain();
    g.gain.value = gain * volume;
    src.connect(bp).connect(g).connect(ac.destination);
    src.start(t0 + at);
  };

  click(0, 0.9, 2400);
  click(0.07, 0.6, 1400);
}

/** Countdown beep (low for 3-2-1, high for the shot). */
export function playTick(volume = 1, high = false) {
  const ac = audio();
  if (!ac || volume <= 0) return;
  const t0 = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = "sine";
  osc.frequency.value = high ? 1320 : 880;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.25 * volume, t0 + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + 0.13);
}
