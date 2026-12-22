// Who is on their village right now. shortcut: in memory, per instance (like the attacks and the lock); share it in the database if several instances run.
export const ONLINE_MS = 30_000; // the village polls /api/attack every 3 s; a closed tab stops counting after this
const lastSeen = new Map<string, number>();

/** Called on every authenticated request: the player's village is open. */
export const touch = (uid: string, now = Date.now()) => { lastSeen.set(uid, now); };

export const isOnline = (uid: string, now = Date.now()) => now - (lastSeen.get(uid) ?? -Infinity) < ONLINE_MS;
