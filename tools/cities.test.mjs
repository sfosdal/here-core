import test from 'node:test';
import assert from 'node:assert/strict';
import { pick, noonHourUtc, wranglerConfig, keyOf, city, list } from './cities.mjs';

const winter = new Date(Date.UTC(2026, 11, 21));
const summer = new Date(Date.UTC(2026, 6, 1));

test('noon in UTC follows daylight saving', () => {
  assert.equal(noonHourUtc('America/Los_Angeles', winter), 20);
  assert.equal(noonHourUtc('America/Los_Angeles', summer), 19);
  assert.equal(noonHourUtc('America/Chicago', winter), 18);
  assert.equal(noonHourUtc('Pacific/Honolulu', summer), 22);
});

test('pick: the cities whose noon the cron line is', () => {
  const cities = { leavenworth: {}, chicago: {} };
  const tzOf = (n) => ({ leavenworth: 'America/Los_Angeles', chicago: 'America/Chicago' })[n];
  assert.deepEqual(pick({ fired: '41 20 * * *', cities, tzOf, day: winter }), ['leavenworth']);
  assert.deepEqual(pick({ fired: '41 19 * * *', cities, tzOf, day: winter }), []);
  assert.deepEqual(pick({ fired: '41 18 * * *', cities, tzOf, day: winter }), ['chicago']);
  assert.deepEqual(pick({ cities, tzOf }), ['leavenworth', 'chicago'], 'not scheduled: every city');
  assert.deepEqual(pick({ only: 'chicago', fired: '41 20 * * *', cities, tzOf }), ['chicago']);
  assert.throws(() => pick({ only: 'nowhere', cities, tzOf }));
});

test('wrangler config per city', () => {
  const c = wranglerConfig('leavenworth');
  assert.equal(c.name, 'leavenworth-here-events');
  assert.equal(c.assets.html_handling, 'none');
  assert.equal(c.assets.directory, 'site');
  assert.equal(c.routes, undefined, 'not live: no custom domain');
  const live = wranglerConfig('leavenworth', { live: true, host: 'leavenworth.here.events' });
  assert.deepEqual(live.routes, [{ pattern: 'leavenworth.here.events', custom_domain: true }]);
  assert.equal(live.workers_dev, true);
});

test('IndexNow key from the key file name', () => {
  assert.equal(keyOf(['index.html', 'fe2ea473c89f46282202fd67297ff630.txt']), 'fe2ea473c89f46282202fd67297ff630');
  assert.equal(keyOf(['robots.txt']), null);
});

test('every listed city has a folder, a zone and a host', () => {
  for (const name of Object.keys(list())) {
    const c = city(name);
    assert.ok(c.tz && noonHourUtc(c.tz) >= 0, `${name} tz`);
    assert.match(c.host, /\.here\.events$/, `${name} host`);
  }
});
