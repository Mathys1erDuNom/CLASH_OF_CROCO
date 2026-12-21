// Loads/saves the village through the server API.
// With Discord login on, the save belongs to the logged-in account; otherwise to a random id kept in this browser.
import { migrate, type Save, type VillageAction } from './economy.ts';

export interface User { id: string; name: string; avatar: string }
export interface Me { authEnabled: boolean; loginHost?: string; user?: User | null }

const guestId = localStorage.getItem('croco-id');
let url = ''; // where this player's save lives

// Game time is the server's: each reply's Date header resets it, and between replies it runs on performance.now(), which a change of the PC clock does not move.
let serverBase = Date.now(), perfBase = performance.now();
export const gameNow = () => serverBase + (performance.now() - perfBase);

/** fetch, then resync the game clock from the reply's server date. */
export async function net(u: string, init?: RequestInit) {
  const r = await globalThis.fetch(u, init);
  const d = Date.parse(r.headers.get('date') ?? '');
  if (!isNaN(d)) { serverBase = d; perfBase = performance.now(); }
  return r;
}

export let save: Save;
export let saveError = false;

export const fetchMe = async (): Promise<Me> => (await net('/api/me')).json();

/** Loads the save. Returns 'claim' when a logged-in account has no save yet but this browser has a guest one. */
export async function loadSave(me: Me): Promise<'ok' | 'claim'> {
  if (me.authEnabled) url = '/api/save';
  else {
    let id = guestId;
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('croco-id', id); }
    url = `/api/save/${id}`;
  }
  const r = await net(url);
  if (r.ok) { save = migrate(await r.json()); return 'ok'; }
  if (r.status !== 404) throw new Error(`Chargement impossible (${r.status})`);
  if (me.authEnabled && guestId) return 'claim';
  await startNewSave();
  return 'ok';
}

/** Creates this player's village on the server, then loads it. */
export async function startNewSave() {
  await net(`${url}/new`, { method: 'POST' });
  save = migrate(await (await net(url)).json());
}

/** Copies this browser's guest save to the logged-in account. */
export async function claimGuestSave(): Promise<boolean> {
  const r = await net('/api/save/claim', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ guestId }) });
  if (!r.ok) return false;
  localStorage.removeItem('croco-id'); // the base now lives in the account
  const ok = (await loadSave({ authEnabled: true })) === 'ok';
  if (ok) await serverAction({ action: 'centre' }); // a guest base may predate the centred start
  return ok;
}

/** Reloads the save from the server, to see what another player's attack did to it. */
export async function reloadSave() {
  const r = await net(url);
  if (r.ok) save = migrate(await r.json());
}

// While another player attacks this village, nothing is saved from here: the raid is written by the server.
let frozen = false;
export const setFrozen = (on: boolean) => { frozen = on; };

/** Sends a village action to the server, which checks and runs it. On success the local save becomes the server's; null when refused. */
export async function serverAction(a: VillageAction): Promise<{ got: Record<number, number> } | null> {
  if (frozen) return null;
  const r = await net(`${url}/action`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(a) });
  if (!r.ok) return null;
  const { save: s, got } = await r.json() as { save: Save; got: Record<number, number> };
  save = s;
  return { got };
}

let timer: ReturnType<typeof setTimeout> | undefined;
/** Debounced save: batches rapid changes into one request. */
export function persist() {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    if (frozen) return;
    try {
      const r = await net(url, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(save) });
      saveError = !r.ok;
    } catch { saveError = true; }
  }, 500);
}
