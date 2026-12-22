#!/usr/bin/env node
import './failures.mjs';
import { build } from './build.mjs';

await build({
  feedUrl: 'https://bend.here.events/events.json',
  archiveUrl: 'https://raw.githubusercontent.com/sfosdal/here-core/refs/heads/archive/bend/events-archive.json',
  sessionVenues: ['Deschutes County Expo Center'],
});
