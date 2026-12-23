#!/usr/bin/env node
import './failures.mjs';
import { build } from './build.mjs';

await build({
  feedUrl: 'https://chicago.here.events/events.json',
  archiveUrl: 'https://raw.githubusercontent.com/sfosdal/here-core/refs/heads/archive/chicago/events-archive.json',
  keepRow: (e) => !/^\s*\d{1,2}:\d{2} ?[AP]M\b/i.test(e.title || ''),
});
