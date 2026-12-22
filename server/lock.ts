// Runs async work one at a time per save id, so two requests on the same save cannot interleave their read-then-write.
// shortcut: the locks live in this process's memory, so they hold for one server instance only; when several instances share the database, use a row lock there instead.
const tails = new Map<string, Promise<void>>();

/** Runs fn while holding every id. Ids are taken in sorted order, so two requests that need the same ids cannot deadlock. */
export async function withLock<T>(ids: string[], fn: () => Promise<T>): Promise<T> {
  const [id, ...rest] = [...new Set(ids)].sort();
  if (id === undefined) return fn();
  const before = tails.get(id) ?? Promise.resolve();
  let release!: () => void;
  const tail = new Promise<void>(r => { release = r; });
  tails.set(id, tail);
  await before;
  try { return await withLock(rest, fn); }
  finally {
    release();
    if (tails.get(id) === tail) tails.delete(id);
  }
}
