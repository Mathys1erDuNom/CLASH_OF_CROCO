// Background music: the village tracks play one after the other. A small 🔊 button opens a panel with mute and volume.
const TRACKS = ['models/audio/village-1.mp3', 'models/audio/village-2.mp3'];
const KEY = 'croco-sound';

let saved = { muted: false, volume: 0.5 };
try { saved = { ...saved, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* private mode or blocked storage: use the defaults */ }

const music = new Audio();
const GAIN = 0.3; // the tracks are loud: the slider's 100% plays at 30% of the element's volume
music.volume = saved.volume * GAIN;
music.muted = saved.muted;
let index = 0, started = false;
music.src = TRACKS[index];
music.addEventListener('ended', () => { // next track, then back to the first
  index = (index + 1) % TRACKS.length;
  music.src = TRACKS[index];
  music.play().catch(() => {});
});

const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ muted: music.muted, volume: music.volume / GAIN })); } catch { /* not saved: fine */ } };

// browsers only let sound start after a click or tap on the page
function start() {
  if (started || music.muted) return;
  started = true;
  music.play().catch(() => { started = false; });
}
document.addEventListener('pointerdown', start);
document.addEventListener('keydown', start);
start(); // tries at once: browsers allow it only if the user already interacted with the site

/** Sound controls for the Paramètre menu: a mute button and a volume slider. */
export function soundControls(): HTMLElement {
  const box = document.createElement('div');
  box.className = 'sound';
  box.innerHTML = `<button type="button" class="mute"></button><input type="range" min="0" max="1" step="0.05" aria-label="Volume">`;
  const mute = box.querySelector<HTMLButtonElement>('.mute')!, slider = box.querySelector<HTMLInputElement>('input')!;
  const show = () => { mute.textContent = music.muted ? '🔇 Activer le son' : '🔊 Couper le son'; slider.value = String(music.volume / GAIN); };
  mute.addEventListener('pointerdown', () => { music.muted = !music.muted; if (!music.muted) start(); show(); persist(); });
  slider.addEventListener('input', () => { music.volume = Number(slider.value) * GAIN; if (music.volume > 0 && music.muted) music.muted = false; if (!music.muted) start(); show(); persist(); });
  show();
  return box;
}
