#!/usr/bin/env node
import './failures.mjs';
import { build } from './build.mjs';

await build({
  feedUrl: 'https://portland.here.events/events.json',
  archiveUrl: 'https://raw.githubusercontent.com/sfosdal/here-core/refs/heads/archive/portland/events-archive.json',
  cityFeedsSecond: true,
  archiveDrop: (e) => !e.time && ((/^(?:Alberta Rose Theatre|Wonder Ballroom)$/.test(e.venue) && e.date < '2026-12-30')
    || (e.venue === 'Keller Auditorium' && e.title === 'La Traviata' && e.date === '2026-11-06')),
});
