import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withLock } from './lock.ts';

const pause = () => new Promise(r => setTimeout(r, 5));

test('two read-then-write jobs on one save do not lose an update', async () => {
  const save = { gold: 100 };
  const spend = (n: number) => withLock(['d-1'], async () => {
    const seen = save.gold; // read
    await pause();          // another request could run here without the lock
    save.gold = seen - n;   // write
  });
  await Promise.all([spend(30), spend(50)]);
  assert.equal(save.gold, 20);
});

test('jobs on different saves run in parallel', async () => {
  const started: string[] = [];
  const job = (id: string) => withLock([id], async () => { started.push(id); await pause(); });
  const both = Promise.all([job('a'), job('b')]);
  await pause();
  assert.deepEqual(started.sort(), ['a', 'b']);
  await both;
});

test('taking two ids in opposite orders does not deadlock', async () => {
  await Promise.all([
    withLock(['x', 'y'], pause),
    withLock(['y', 'x'], pause),
    withLock(['x', 'x', 'y'], pause),
  ]);
});

test('a job that throws releases its lock', async () => {
  await assert.rejects(withLock(['z'], async () => { throw new Error('boom'); }), /boom/);
  assert.equal(await withLock(['z'], async () => 'next'), 'next');
});
