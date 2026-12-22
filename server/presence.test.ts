import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isOnline, ONLINE_MS, touch } from './presence.ts';

test('a player is online only while their village was seen in the last 30 s', () => {
  touch('u-presence', 1000);
  assert.equal(isOnline('u-presence', 1000 + ONLINE_MS - 1), true);
  assert.equal(isOnline('u-presence', 1000 + ONLINE_MS), false);
  assert.equal(isOnline('never-seen', 1000), false);
});
