// Small Web Audio chimes; no audio files needed.
let ctx;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function unlockAudio() {
  audio();
}

const PATTERNS = {
  new: [660, 880, 1100],
  update: [880, 660, 880],
  ready: [523, 659, 784, 1047],
  alert: [440, 440],
};

export function chime(kind = "new") {
  const a = audio();
  if (!a) return;
  const notes = PATTERNS[kind] || PATTERNS.new;
  notes.forEach((freq, i) => {
    const t = a.currentTime + i * 0.16;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(gain).connect(a.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  });
  if (navigator.vibrate && kind === "ready") navigator.vibrate([200, 100, 200]);
}
