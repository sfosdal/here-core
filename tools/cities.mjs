import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CORE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

export const list = () => JSON.parse(readFileSync(path.join(CORE, 'tools', 'cities.json'), 'utf8'));

export function city(name) {
  const file = path.join(CORE, 'cities', name, 'site', 'city.js');
  globalThis.window = globalThis;
  delete globalThis.LQACity;
  delete require.cache[file];
  require(file);
  const c = globalThis.LQACity;
  return { name, tz: c.tz, site: c.site, host: new URL(c.site).host };
}

export function noonHourUtc(tz, day = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' });
  for (let h = 0; h < 24; h++) {
    const t = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), h, 41));
    if (Number(fmt.format(t)) === 12) return h;
  }
  return -1;
}

export function pick({ fired = '', only = '', cities = list(), tzOf = (n) => city(n).tz, day = new Date() } = {}) {
  const names = Object.keys(cities);
  if (only) {
    if (!names.includes(only)) throw new Error(`no city ${only} in tools/cities.json`);
    return [only];
  }
  if (!fired.trim()) return names;
  const hour = Number(fired.trim().split(/\s+/)[1]);
  return names.filter((n) => noonHourUtc(tzOf(n), day) === hour);
}

export const workerName = (name) => `${name}-here-events`;

export const wranglerConfig = (name, { live = false, host = '', www = false } = {}) => ({
  name: workerName(name),
  main: 'worker.mjs',
  compatibility_date: '2026-12-01',
  workers_dev: true,
  preview_urls: false,
  ...(live && host ? { routes: [host, ...(www ? [`www.${host}`] : [])].map((pattern) => ({ pattern, custom_domain: true })) } : {}),
  assets: { directory: 'site', html_handling: 'none', binding: 'ASSETS', not_found_handling: 'none' },
});

export const mapDeploy = () => JSON.parse(readFileSync(path.join(CORE, 'map', 'deploy.json'), 'utf8'));

export const mapConfig = (map = mapDeploy()) => ({ ...wranglerConfig('map', map), name: map.worker });

export function keyOf(files) {
  return files.map((f) => /^([0-9a-f]{32})\.txt$/.exec(f)?.[1]).find(Boolean) || null;
}

export const RECENT_DAYS = 2;

export function freshUrls(xml, host) {
  const rows = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, u]) => ({
    loc: (/<loc>\s*([^<]*?)\s*<\/loc>/.exec(u)?.[1] || '').replace(/&amp;/g, '&'),
    day: Date.parse((/<lastmod>\s*([^<]*?)\s*<\/lastmod>/.exec(u)?.[1] || '').slice(0, 10)),
  })).filter((r) => r.loc.startsWith(`https://${host}/`));
  const newest = Math.max(...rows.map((r) => r.day).filter(Number.isFinite));
  const fresh = rows.filter((r) => newest - r.day <= RECENT_DAYS * 864e5).map((r) => r.loc);
  return [...new Set([`https://${host}/`, ...fresh])];
}

export function indexNow(name, xml = '', cities = list()) {
  if (!cities[name]?.live) return null;
  const key = keyOf(readdirSync(path.join(CORE, 'cities', name, 'site')));
  if (!key) return null;
  const { host } = city(name);
  return { host, key, urlList: freshUrls(xml, host) };
}

function main([cmd, arg, file]) {
  if (cmd === 'pick') {
    const chosen = pick({ fired: process.env.FIRED || '', only: process.env.ONLY || '' });
    console.error(`fired as '${process.env.FIRED || ''}', only '${process.env.ONLY || ''}': ${chosen.join(', ') || 'no city'}`);
    console.log(`cities=${JSON.stringify(chosen)}`);
  } else if (cmd === 'wrangler') {
    console.log(JSON.stringify(wranglerConfig(arg, { ...list()[arg], host: city(arg).host }), null, 2));
  } else if (cmd === 'wrangler-map') {
    console.log(JSON.stringify(mapConfig(), null, 2));
  } else if (cmd === 'indexnow') {
    const n = indexNow(arg, file && existsSync(file) ? readFileSync(file, 'utf8') : '');
    if (n) console.log(JSON.stringify(n));
    console.error(n ? `indexnow ${n.host}: ${n.urlList.length} page(s)` : `${arg} is not live or has no key: no ping`);
  } else {
    console.error('usage: node tools/cities.mjs pick | wrangler <city> | wrangler-map | indexnow <city> [sitemap.xml]');
    process.exit(2);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main(process.argv.slice(2));
