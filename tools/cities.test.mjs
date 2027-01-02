import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pick, noonHourUtc, wranglerConfig, mapConfig, keyOf, freshUrls, indexNow, city, list } from './cities.mjs';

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
  assert.deepEqual(wranglerConfig('curling', { live: true, www: true, host: 'curling.events' }).routes.map((r) => r.pattern), ['curling.events', 'www.curling.events']);
});

test('the map has its own Worker, on the bare domain once live', () => {
  const off = mapConfig({ worker: 'here-events-map', host: 'here.events', live: false });
  assert.equal(off.name, 'here-events-map');
  assert.equal(off.routes, undefined);
  assert.deepEqual(mapConfig({ worker: 'here-events-map', host: 'here.events', live: true }).routes, [{ pattern: 'here.events', custom_domain: true }]);
});

test('IndexNow key from the key file name', () => {
  assert.equal(keyOf(['index.html', 'fe2ea473c89f46282202fd67297ff630.txt']), 'fe2ea473c89f46282202fd67297ff630');
  assert.equal(keyOf(['robots.txt']), null);
});

test('IndexNow names the pages this build changed, not only the home page', () => {
  const row = (path, day) => `  <url><loc>https://x.here.events/${path}</loc>${day ? `<lastmod>${day}</lastmod>` : ''}<changefreq>daily</changefreq></url>`;
  const xml = `<urlset>\n${[row('', '2027-01-01'), row('venues/', '2027-01-01'), row('big-crowds/', '2027-01-01'), row('faq.html', '2026-12-30'), row('sources.html', '2026-11-24'), row('about.html', '')].join('\n')}\n<url><loc>https://other.events/</loc><lastmod>2027-01-01</lastmod></url></urlset>`;
  assert.deepEqual(freshUrls(xml, 'x.here.events'), ['', 'venues/', 'big-crowds/', 'faq.html'].map((p) => `https://x.here.events/${p}`));
  assert.deepEqual(freshUrls('', 'x.here.events'), ['https://x.here.events/'], 'no sitemap: the home page alone');
});

test('IndexNow body for a live city, none for one that is not', () => {
  const n = indexNow('everett', '', { everett: { live: true } });
  assert.deepEqual(Object.keys(n), ['host', 'key', 'urlList']);
  assert.match(n.key, /^[0-9a-f]{32}$/);
  assert.equal(indexNow('everett', '', { everett: { live: false } }), null);
});

test('every listed city has a folder, a zone and a host', () => {
  for (const name of Object.keys(list())) {
    const c = city(name);
    assert.ok(c.tz && noonHourUtc(c.tz) >= 0, `${name} tz`);
    assert.match(c.host, /(\.here|^curling)\.events$/, `${name} host`);
  }
});

test('the workflow fires at every listed city\'s noon, winter and summer', () => {
  const yml = readFileSync(new URL('../.github/workflows/cities.yml', import.meta.url), 'utf8');
  const hours = new Set([...yml.matchAll(/cron: '(\d+) (\d+) \* \* \*'/g)].map((m) => Number(m[2])));
  for (const name of Object.keys(list())) {
    const { tz } = city(name);
    for (const day of [winter, summer]) assert.ok(hours.has(noonHourUtc(tz, day)), `${name} noon ${noonHourUtc(tz, day)} UTC`);
  }
  for (const tz of ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu', 'America/Cancun', 'America/Puerto_Rico'])
    for (const day of [winter, summer]) assert.ok(hours.has(noonHourUtc(tz, day)), `${tz} noon ${noonHourUtc(tz, day)} UTC`);
});
