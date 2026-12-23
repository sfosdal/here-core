#!/usr/bin/env node
import './failures.mjs';
import { build } from './build.mjs';
import { CITY } from './badges.mjs';

const blaisdellBlank = (rows) => rows.map((e) => (!e.venue && /blaisdellcenter\.com/.test(e.url || '') ? { ...e, venue: 'Blaisdell Concert Hall' } : e));
const venueType = (rows) => rows.map((e) => (e.type || !CITY.venues[e.venue] ? e : { ...e, type: CITY.venues[e.venue].type }));

await build({
  feedUrl: 'https://honolulu.here.events/events.json',
  archiveUrl: 'https://raw.githubusercontent.com/sfosdal/here-core/refs/heads/archive/honolulu/events-archive.json',
  listedVenuesOnly: true, decodeEntities: true,
  gateSources: (primary) => primary,
  primary: (s) => [...s.tmFirst, ...s.feedsFirst.map((fn) => async () => blaisdellBlank(await fn()))].map((fn) => async () => venueType(await fn())),
  afterMerge: (merged) => merged.map((e) => (e.venue === "Hawaiian Brian's" ? { ...e, venue: 'HB Social Club' } : e)),
});
