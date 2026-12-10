// Background music: the village tracks play one after the other. A small 🔊 button opens a panel with mute and volume.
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

const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ muted: music.muted, volume: music.volume })); } catch { /* not saved: fine */ } };

// browsers only let sound start after a click or tap on the page
function start() {
  if (started || music.muted) return;
  started = true;
  music.play().catch(() => { started = false; });
}
document.addEventListener('pointerdown', start);
document.addEventListener('keydown', start);
start(); // tries at once: browsers allow it only if the user already interacted with the site

/** The 🔊 button, to the right of the account chip (top left when there is none), with a panel for mute and volume. */
export function mountSound(anchor: HTMLElement | null) {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;z-index:30;touch-action:manipulation;pointer-events:none;top:8px;left:8px;'; // only the button takes taps, so the area around it never blocks the profile icon // its own layer, outside the account chip, so the two never overlap
  const place = () => { if (anchor) { const r = anchor.getBoundingClientRect(); box.style.left = `${r.right + 16}px`; box.style.top = `${r.top}px`; } }; // same row as the profile icon but well apart; below it sits the logout menu, which must stay free
  addEventListener('resize', place);
  place();
  box.innerHTML = `<button type="button" aria-label="Son" style="background:none;border:0;font-size:18px;cursor:pointer;padding:2px 4px">🔊</button>
    <div class="sound-panel" style="display:none;position:absolute;top:110%;left:0;min-width:160px;background:rgba(28,20,12,.95);border:2px solid #6d4a26;border-radius:12px;padding:8px;flex-direction:column;gap:6px;">
      <button type="button" class="mute" style="font:inherit;color:inherit;background:#3a2a1a;border:0;border-radius:8px;padding:4px;cursor:pointer">Couper le son</button>
      <input type="range" min="0" max="1" step="0.05" aria-label="Volume" style="width:100%">
    </div>`;
  const toggle = box.querySelector<HTMLButtonElement>(':scope > button')!;
  toggle.style.pointerEvents = 'auto';
  box.querySelector<HTMLDivElement>('.sound-panel')!.style.pointerEvents = 'auto'; // the panel takes taps too
  const panel = box.querySelector<HTMLDivElement>('.sound-panel')!;
  const mute = box.querySelector<HTMLButtonElement>('.mute')!, slider = box.querySelector<HTMLInputElement>('input')!;
  const show = () => { toggle.textContent = music.muted ? '🔇' : '🔊'; mute.textContent = music.muted ? 'Activer le son' : 'Couper le son'; slider.value = String(music.volume); };
  toggle.addEventListener('pointerdown', e => { e.stopPropagation(); panel.style.display = panel.style.display === 'flex' ? 'none' : 'flex'; });
  mute.addEventListener('pointerdown', () => { music.muted = !music.muted; if (!music.muted) start(); show(); persist(); });
  slider.addEventListener('input', () => { music.volume = Number(slider.value); if (music.volume > 0 && music.muted) music.muted = false; if (!music.muted) start(); show(); persist(); });
  show();
  document.body.appendChild(box);
}
