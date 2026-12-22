/* ==========================================================================
   Web Audio Synthesizer for CSS Experimentation Lab (Optional Feedback)
   ========================================================================== */

const STORAGE_KEY = 'it-lab-audio';

export function createLabAudio() {
  let ctx = null;
  let enabled = false;
  let lastHoverAt = 0;

  try {
    enabled = localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    enabled = false;
  }

  const ensureContext = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const playClick = () => {
    if (!enabled) return;
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.032);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.042);
  };

  const playHoverHum = () => {
    if (!enabled) return;
    const perfNow = performance.now();
    if (perfNow - lastHoverAt < 140) return;
    lastHoverAt = perfNow;

    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const base = audio.createOscillator();
    const overtone = audio.createOscillator();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();

    base.type = 'sine';
    base.frequency.setValueAtTime(128, now);
    base.frequency.exponentialRampToValueAtTime(144, now + 0.14);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(256, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    base.connect(filter);
    overtone.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);

    base.start(now);
    overtone.start(now);
    base.stop(now + 0.17);
    overtone.stop(now + 0.17);
  };

  const playReplayChime = () => {
    if (!enabled) return;
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.095);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.042, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.125);
  };

  const setEnabled = (next) => {
    enabled = Boolean(next);
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
    } catch {}
    if (enabled) {
      ensureContext();
      playClick();
    }
    return enabled;
  };

  const toggle = () => setEnabled(!enabled);
  const isEnabled = () => enabled;

  return {
    isEnabled,
    setEnabled,
    toggle,
    playClick,
    playHoverHum,
    playReplayChime,
  };
}
