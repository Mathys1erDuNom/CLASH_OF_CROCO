import { soundControls } from './audio.ts';
import { claimGuestSave, fetchMe, gameNow, loadSave, net, reloadSave, setFrozen, startNewSave, type User } from './store.ts';
import { esc } from './ui.ts';

const panel = document.getElementById('panel')!;

/** While another player attacks this village, a card covers it and the save is frozen; when the attack ends the save is reloaded with the raid. */
function watchAttacks(restore: () => void) {
  let card: HTMLElement | null = null;
  setInterval(async () => {
    let a: { by?: string; until: number };
    try { a = await (await net('/api/attack')).json(); } catch { return; }
    if (a.until > gameNow() && !card) {
      setFrozen(true);
      card = screen(`<p class="err">🚩 ${esc(a.by ?? 'Un joueur')} attaque ton village !</p><p>Ton village revient dès que l’attaque sera finie.</p>`);
    } else if (a.until <= gameNow() && card) {
      card.remove();
      card = null;
      await reloadSave();
      setFrozen(false);
      restore();
    }
  }, 3000);
}

/** Full-screen card used for login and for the first-login question. */
function screen(html: string) {
  const el = document.createElement('div');
  el.id = 'screen';
  el.innerHTML = `<div class="card"><h1>🐊 Clash of Croco</h1>${html}</div>`;
  document.body.appendChild(el);
  return el;
}

/** Top-left "Paramètre" menu: the account (avatar + logout) and the sound controls. Works logged out too, for the sound only. */
function settingsMenu(u: User | null) {
  const el = document.createElement('div');
  el.id = 'settings';
  el.innerHTML = `<button type="button" class="gear" aria-label="Paramètre" aria-expanded="false">⚙️<span class="lbl"> Paramètre</span></button><div class="sp">${u ? `<div class="who"><img src="${esc(u.avatar)}" alt=""><button type="button" class="out">Se déconnecter</button></div>` : ''}</div>`;
  el.querySelector('.sp')!.appendChild(soundControls());
  const gear = el.querySelector<HTMLButtonElement>('.gear')!;
  const toggle = () => { el.classList.toggle('open'); gear.setAttribute('aria-expanded', String(el.classList.contains('open'))); };
  el.addEventListener('pointerdown', async e => { // pointerdown: taps on phones react at once, and a click can be lost to the game canvas
    const t = e.target as HTMLElement;
    if (t.closest('.gear')) { e.stopPropagation(); toggle(); } // closest: the "Paramètre" text is a child span, not the button
    else if (t.classList.contains('out')) { await fetch('/auth/logout', { method: 'POST' }); location.href = '/'; }
  });
  addEventListener('pointerdown', e => { if (el.classList.contains('open') && !el.contains(e.target as Node)) toggle(); }); // tap outside closes it
  document.body.appendChild(el);
}

async function start() {
  const me = await fetchMe();
  if (me.authEnabled && !me.user) {
    // cookies only work on the address Discord sends players back to: always log in from there
    if (me.loginHost && location.host !== me.loginHost) { location.href = `${location.protocol}//${me.loginHost}/`; return; }
    const login = new URLSearchParams(location.search).get('login');
    const why: Record<string, string> = {
      state: 'Le retour de Discord n’a pas pu être vérifié (cookie absent). Vérifie que les cookies sont autorisés, puis réessaie.',
      discord: 'Discord a refusé la connexion. Vérifie DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET et que l’adresse de redirection est identique sur Discord et dans DISCORD_REDIRECT_URI.',
      ok: 'Connexion Discord réussie, mais ton navigateur n’a pas gardé le cookie de session. Vérifie que les cookies sont autorisés pour ce site.',
      attacked: 'Ton village est attaqué en ce moment. Tu pourras te reconnecter dès que l’attaque sera finie.',
    };
    const reason = me.attacked ? why.attacked : login && why[login];
    screen(`<p>Connecte-toi pour retrouver ta base du marais.</p>
      <a class="discord" href="/auth/discord">Se connecter avec Discord</a>
      ${reason ? `<p class="err">${reason}</p>` : ''}`);
    settingsMenu(null); // the sound stays reachable on the login card
    panel.textContent = '';
    return;
  }
  if (me.user) history.replaceState(null, '', '/');
  settingsMenu(me.user ?? null);
  panel.textContent = 'Chargement des modèles 3D…';
  const [{ setMode }, { villageMode }, { loadModels }, status] = await Promise.all([
    import('./three/engine.ts'), import('./modes/village.ts'), import('./three/assets.ts'), loadSave(me)]);
  if (status === 'claim') {
    await new Promise<void>(done => {
      const el = screen(`<p>Bienvenue ${esc(me.user!.name)} ! Une base existe déjà sur ce navigateur.</p>
        <button class="discord" data-c="claim">La rattacher à mon compte</button><button data-c="new">Commencer une nouvelle base</button>`);
      el.addEventListener('click', async e => {
        const c = (e.target as HTMLElement).dataset.c;
        if (!c) return;
        if (c === 'new' || !(await claimGuestSave())) await startNewSave();
        el.remove();
        done();
      });
    });
  }
  await loadModels();
  setMode(villageMode);
  if (me.authEnabled) watchAttacks(() => setMode(villageMode));
}

try {
  await start();
} catch (e) {
  panel.innerHTML = `<p class="err">${esc((e as Error).message)}. Le serveur est-il lancé ?</p>`;
}
