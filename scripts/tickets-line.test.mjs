import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { splitFeeds } from './feeds.mjs';

const src = fs.readFileSync(new URL('../site/app.js', import.meta.url), 'utf8');
const body = /function ticketsLine\(e\) \{[\s\S]*?\n  \}\n/.exec(src)[0];
const ticketsLine = new Function('VENUE_CAPACITY', `${body}; return ticketsLine;`)({ Hall: 7500 });

test('tickets left: a count above the capacity reads On sale, one within it keeps its numbers', () => {
  assert.equal(ticketsLine({ venue: 'Hall', tickets: { box: 8000, from: 12 } }), 'On sale \u00b7 from $12');
  assert.equal(ticketsLine({ venue: 'Hall', tickets: { box: 7000 } }), '7,000 of 7,500 tickets left');
  assert.equal(ticketsLine({ venue: 'Elsewhere', tickets: { box: 8000 } }), '8,000 tickets left');
});

test('a city feed marked secondary is read after Ticketmaster, the others before', () => {
  const feeds = [{ url: 'a' }, { url: 'b', secondary: true }];
  assert.deepEqual([splitFeeds(feeds, false).map((f) => f.url), splitFeeds(feeds, true).map((f) => f.url)], [['a'], ['b']]);
  assert.deepEqual([splitFeeds(feeds, false, true), splitFeeds(feeds, true, true).length, splitFeeds(undefined, false)], [[], 2, []]);
});
