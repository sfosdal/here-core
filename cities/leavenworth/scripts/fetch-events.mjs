#!/usr/bin/env node
import './failures.mjs';
import { build, BROWSER_UA } from './build.mjs';
import { parseShowpassPanel, parseSeasonDates } from './sources.mjs';

async function page(url) {
  const r = await fetch(url, { headers: { 'user-agent': BROWSER_UA } });
  if (!r.ok) throw new Error(`${url} HTTP ${r.status}`);
  return r.text();
}

async function townToyotaCenter() {
  const base = 'https://towntoyotacenter.com/', out = [], seen = new Set();
  for (let n = 1; n <= 10; n++) {
    const { rows, more } = parseShowpassPanel(await page(n === 1 ? base : `${base}?page_number=${n}`), { venue: 'Town Toyota Center', base });
    for (const e of rows) { const k = `${e.title}|${e.date}|${e.time}`; if (!seen.has(k)) { seen.add(k); out.push(e); } }
    if (!more) break;
  }
  console.log(`Town Toyota Center: ${out.length} events`);
  return out;
}

async function summerTheater() {
  const base = 'https://leavenworthsummertheater.org/';
  const rows = parseSeasonDates(await page(`${base}tickets`), { venue: 'Leavenworth Summer Theater', base });
  console.log(`Leavenworth Summer Theater: ${rows.length} performances`);
  return rows;
}

await build({
  feedUrl: 'https://leavenworth.here.events/events.json',
  archiveUrl: 'https://raw.githubusercontent.com/sfosdal/here-core/refs/heads/archive/leavenworth/events-archive.json',
  primary: (s) => [...s.tmFirst, ...s.feedsFirst, townToyotaCenter, summerTheater],
});
