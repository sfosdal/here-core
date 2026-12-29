#!/usr/bin/env node
import './failures.mjs';
import { build, BROWSER_UA } from './build.mjs';
import { cardClock } from './feeds.mjs';

const WHIRLED_URL = 'https://whirledpies.com/wp-json/wp/v2/event?per_page=100';
const htmlText = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#8211;|&ndash;/g, '–').replace(/&#8212;|&mdash;/g, '—').replace(/&#8217;|&rsquo;|&#039;|&#39;/g, "'").replace(/&#8220;|&#8221;|&ldquo;|&rdquo;|&quot;/g, '"').replace(/&#8230;|&hellip;/g, '…').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/\s+/g, ' ').trim();
export function parseWhirledPies(posts) {
  const out = [];
  const clockOf = (body) => {
    const show = /(?:show|games?|music)\s*(?:@|at|:)?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i.exec(body);
    if (!show) return cardClock(body);
    let h = Number(show[1]) % 12; const ap = (show[3] || 'pm').toLowerCase(); if (ap === 'pm') h += 12;
    return `${String(h).padStart(2, '0')}:${show[2] || '00'}`;
  };
  for (const post of posts || []) {
    const raw = htmlText(post.title?.rendered);
    const lead = /^((?:\d{1,2}\/\d{1,2}(?:\s*(?:,|and|&)\s*)?)+)\s*(.*)$/i.exec(raw);
    if (!lead) continue;
    const title = lead[2].replace(/^[-–—:\s]+/, '').trim();
    if (!title) continue;
    const body = htmlText(post.content?.rendered);
    const time = clockOf(body);
    const type = /trivia|paint|bingo|market|benefit|fundrais/i.test(title) ? 'community' : /comedy|open mic|improv/i.test(title) ? 'arts' : 'concert';
    const posted = String(post.date || new Date().toISOString()).slice(0, 10);
    for (const m of lead[1].matchAll(/(\d{1,2})\/(\d{1,2})/g)) {
      const mo = m[1].padStart(2, '0'); const d = m[2].padStart(2, '0');
      let y = Number(posted.slice(0, 4)); if (`${y}-${mo}-${d}` < posted) y += 1;
      out.push({ venue: 'Whirled Pies', title, date: `${y}-${mo}-${d}`, time, url: post.link || 'https://whirledpies.com/calendar/', type });
    }
  }
  return out;
}
async function whirledPies() {
  const res = await fetch(WHIRLED_URL, { headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Whirled Pies HTTP ${res.status}`);
  const evs = parseWhirledPies(await res.json());
  console.log(`Whirled Pies: ${evs.length} nights`);
  return evs;
}

await build({
  feedUrl: 'https://eugene.here.events/events.json',
  archiveUrl: 'https://raw.githubusercontent.com/sfosdal/here-core/refs/heads/archive/eugene/events-archive.json',
  primary: (s) => [...s.tmFirst, whirledPies, ...s.feedsFirst],
});
