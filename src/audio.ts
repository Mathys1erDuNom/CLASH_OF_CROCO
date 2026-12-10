// Background music: the village tracks play one after the other, with a mute button and a volume slider.
const TRACKS = ['models/audio/village-1.mp3', 'models/audio/village-2.mp3'];
const KEY = 'croco-sound';

let saved = { muted: false, volume: 0.5 };
try { saved = { ...saved, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* private mode or blocked storage: use the defaults */ }

const music = new Audio();
music.volume = saved.volume;
music.muted = saved.muted;
let index = 0, started = false;
music.src = TRACKS[index];
music.addEventListener('ended', () => { // next track, then back to the first
  index = (index + 1) % TRACKS.length;
  music.src = TRACKS[index];
  music.play().catch(() => {});
});

const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ muted: music.muted, volume: music.volume })); } catch { /* not saved: fine */ } };

// browsers only let sound start after a click or tap
function start() {
  if (started || music.muted) return;
  started = true;
  music.play().catch(() => { started = false; });
}
document.addEventListener('pointerdown', start);

const bar = document.createElement('div');
bar.id = 'sound';
bar.style.cssText = 'position:fixed;top:8px;left:8px;z-index:20;display:flex;align-items:center;gap:6px;background:rgba(28,20,12,.85);border:2px solid #6d4a26;border-radius:20px;padding:3px 10px;';
bar.innerHTML = '<button type="button" aria-label="Son" style="background:none;border:0;font-size:18px;cursor:pointer;padding:0"></button><input type="range" min="0" max="1" step="0.05" aria-label="Volume" style="width:80px">';
document.body.appendChild(bar);
const button = bar.querySelector('button')!, slider = bar.querySelector('input')!;
const show = () => { button.textContent = music.muted ? '🔇' : '🔊'; slider.value = String(music.volume); };
button.addEventListener('click', () => {
  music.muted = !music.muted;
  if (!music.muted) start();
  show(); save();
});
slider.addEventListener('input', () => {
  music.volume = Number(slider.value);
  if (music.volume > 0 && music.muted) music.muted = false; // moving the slider up turns the sound back on
  if (!music.muted) start();
  show(); save();
});
show();
