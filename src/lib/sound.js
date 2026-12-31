const CONFIRM = [[783.99, 0], [1174.66, 0.08]];

export const SOUND_KEY = "persol_sound";

let shared;

export const audio = () => {
  const Context = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (Context) shared ||= new Context();
  return shared;
};

export const ring = (notes, length = 1.4, level = 0.07) => notes.forEach(([frequency, delay]) => {
  const context = audio();
  const tone = context.createOscillator();
  const volume = context.createGain();
  const start = context.currentTime + delay;
  tone.frequency.value = frequency;
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(level, start + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
  tone.connect(volume).connect(context.destination);
  tone.start(start);
  tone.stop(start + length + 0.1);
});

export const confirmSound = () => {
  try {
    if (localStorage.getItem(SOUND_KEY) === "off") return;
  } catch {
  }
  audio()?.resume().then(() => ring(CONFIRM, 0.25, 0.05), () => {});
};
