#!/usr/bin/env node
import './failures.mjs';
import { build } from './build.mjs';

await build({
  feedUrl: 'https://portland.here.events/events.json',
  archiveUrl: 'https://raw.githubusercontent.com/sfosdal/here-core/refs/heads/archive/portland/events-archive.json',
  cityFeedsSecond: true,
  archiveDrop: (e) => e.venue === 'Alberta Rose Theatre' && !e.time && e.date < '2026-12-30',
});
