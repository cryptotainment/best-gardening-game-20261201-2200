// Sunny Patch — tiny sounds, synthesized with WebAudio: no audio files to ship.
let ctx = null;

function audio() {
  if (ctx === null) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = false;
    }
  }
  return ctx || null;
}

export function blip(world, kind) {
  if (world.muted) return;
  const ac = audio();
  if (!ac) return;
  if (ac.state === 'suspended') void ac.resume();
  const notes = {
    plant: [330, 415],
    water: [520, 392, 262],
    harvest: [523, 659, 784],
    buy: [440, 554],
    click: [600],
    day: [262, 330, 392],
    squash: [180, 120],
    pull: [300, 200],
  }[kind] ?? [440];
  const now = ac.currentTime;
  notes.forEach((freq, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, now + i * 0.07);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.16);
    osc.connect(gain).connect(ac.destination);
    osc.start(now + i * 0.07);
    osc.stop(now + i * 0.07 + 0.18);
  });
}
