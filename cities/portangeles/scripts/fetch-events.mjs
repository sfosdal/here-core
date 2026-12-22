#!/usr/bin/env node
import './failures.mjs';
import { build } from './build.mjs';

await build({
  feedUrl: 'https://portangeles.here.events/events.json',
  archiveUrl: 'https://raw.githubusercontent.com/sfosdal/here-core/refs/heads/archive/portangeles/events-archive.json',
});
