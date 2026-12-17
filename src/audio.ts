// Background music: the village tracks play one after the other, the combat track loops during an attack. A small 🔊 button opens a panel with mute and volume.
const VILLAGE = ['models/audio/village-1.mp3', 'models/audio/village-2.mp3'], COMBAT = ['models/audio/combat.mp3'];
let TRACKS = VILLAGE;
const KEY = 'croco-sound';

let saved = { muted: false, volume: 0.5, fx: 0.5 };
try { saved = { ...saved, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* private mode or blocked storage: use the defaults */ }

const music = new Audio();
const GAIN = 0.3; // the tracks are loud: the slider's 100% plays at 30% of the element's volume
let volume = saved.volume; // the slider, from 0 to 1
let fxVolume = saved.fx; // the effects slider, from 0 to 1
music.muted = saved.muted;
// iOS ignores music.volume, so the music goes through a Web Audio gain (as the effects do) once the context exists
let ctx: AudioContext | null = null, musicGain: GainNode | null = null;
const applyVolume = () => { if (musicGain) musicGain.gain.value = music.muted ? 0 : volume * GAIN; else music.volume = volume * GAIN; };
applyVolume();
let index = 0;
music.src = TRACKS[index];
music.addEventListener('ended', () => { // next track, then back to the first (the combat track just repeats)
  index = (index + 1) % TRACKS.length;
  music.src = TRACKS[index];
  music.play().catch(() => {});
});

/** Switches the background music to the village or the combat playlist; a no-op when it is already playing. */
export function setMusic(kind: 'village' | 'combat') {
  const list = kind === 'combat' ? COMBAT : VILLAGE;
  if (list === TRACKS) return;
  TRACKS = list; index = 0;
  music.src = TRACKS[0];
  music.play().catch(() => {}); // refused before the first tap: start() plays it then
}

music.play().catch(() => {}); // starts at load where the browser allows it; otherwise the first tap starts it (start() below)

const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ muted: music.muted, volume, fx: fxVolume })); } catch { /* not saved: fine */ } };

// browsers only let sound start after a click or tap on the page
function start() {
  if (music.muted) return;
  audioCtx(); // resumes the context on every tap: a suspended context stays silent even while the element reports it is playing
  if (!music.paused) return;
  // play() must run in the tap itself: on iOS, a call made after an await (like resume().then) is refused; a failed try is retried on the next tap
  music.play().catch(() => {});
}
// capture phase: the ⚙️ button stops pointerdown from bubbling, which would skip the start on its tap
document.addEventListener('pointerdown', start, true);
document.addEventListener('keydown', start, true);

// Music and effects go through one Web Audio context: phones let only one <audio> element play per tap, so harvesting several kinds at once lost sounds.
function audioCtx() {
  if (!ctx) {
    ctx = new AudioContext();
    musicGain = ctx.createGain();
    ctx.createMediaElementSource(music).connect(musicGain).connect(ctx.destination);
    const silent = ctx.createBufferSource(); // iOS: a silent sound started inside the tap unlocks the context
    silent.buffer = ctx.createBuffer(1, 1, 22050); silent.connect(ctx.destination); silent.start(0);
    music.volume = 1; // the gain node sets the volume now
    applyVolume();
  }
  if (ctx.state !== 'running') ctx.resume(); // iOS can leave the context 'interrupted' rather than 'suspended'
  return ctx;
}
const buffers = new Map<string, Promise<AudioBuffer>>(); // each effect is downloaded and decoded once

/** One short sound effect (models/audio/effects/<name>.mp3), mixed with the others; it follows the mute and volume. */
export function playEffect(name: string) {
  if (music.muted) return;
  audioCtx();
  let buf = buffers.get(name);
  if (!buf) {
    buf = fetch(`models/audio/effects/${name}.mp3`).then(r => r.arrayBuffer()).then(b => ctx!.decodeAudioData(b));
    buffers.set(name, buf);
  }
  buf.then(b => {
    const src = ctx!.createBufferSource(), gain = ctx!.createGain();
    gain.gain.value = fxVolume * GAIN;
    src.buffer = b;
    src.connect(gain).connect(ctx!.destination);
    src.start();
  }).catch(() => {});
}

/** Sound controls for the Paramètre menu: a mute button and a volume slider. */
export function soundControls(): HTMLElement {
  const box = document.createElement('div');
  box.className = 'sound';
  box.innerHTML = `<button type="button" class="mute"></button><input type="range" min="0" max="1" step="0.05" aria-label="Volume"><span>Effets</span><input type="range" min="0" max="1" step="0.05" aria-label="Volume des effets">`;
  const mute = box.querySelector<HTMLButtonElement>('.mute')!, [slider, fxSlider] = box.querySelectorAll<HTMLInputElement>('input');
  const show = () => { mute.textContent = music.muted ? '🔇 Activer le son' : '🔊 Couper le son'; slider.value = String(volume); fxSlider.value = String(fxVolume); };
  fxSlider.addEventListener('input', () => { fxVolume = Number(fxSlider.value); persist(); });
  mute.addEventListener('pointerdown', () => { music.muted = !music.muted; applyVolume(); if (!music.muted) start(); show(); persist(); });
  slider.addEventListener('input', () => { volume = Number(slider.value); if (volume > 0 && music.muted) music.muted = false; applyVolume(); if (!music.muted) start(); show(); persist(); });
  show();
  return box;
}
