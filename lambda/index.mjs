import vm from 'node:vm';
import { icsBuilder } from '../scripts/ics.mjs';

const TTL_MS = 60 * 60 * 1000;
const HOST_RE = /^(?:[a-z0-9-]+\.)+here\.events$/;
const OTHER_HOSTS = new Set(['curling.events']);
const siteCache = new Map();

function okHost(host) { return HOST_RE.test(host) || OTHER_HOSTS.has(host); }

const defaultFetchText = async (url) => {
  const r = await fetch(url, { headers: { 'user-agent': 'here.events calendar feed' } });
  if (!r.ok) throw new Error(`${url} answered ${r.status}`);
  return r.text();
};

async function loadSite(host, fetchText) {
  const base = `https://${host}/`;
  const [cityJs, filterJs, eventsJson] = await Promise.all([
    fetchText(base + 'city.js'), fetchText(base + 'filter.js'), fetchText(base + 'events.json'),
  ]);
  const ctx = vm.createContext({ console, atob, btoa });
  vm.runInContext(`${cityJs}\n${filterJs}`, ctx, { filename: `${host}/city+filter.js` });
  if (!ctx.LQACity || !ctx.LQAFilter) throw new Error(`${host}: city.js/filter.js did not load`);
  const data = JSON.parse(eventsJson);
  return { CITY: ctx.LQACity, F: ctx.LQAFilter, events: Array.isArray(data) ? data : data.events || [], ics: icsBuilder(ctx.LQACity) };
}

function getSite(host, fetchText, now) {
  const hit = siteCache.get(host);
  if (hit && now - hit.at < TTL_MS) return hit.promise;
  const promise = loadSite(host, fetchText).catch((err) => { siteCache.delete(host); throw err; });
  siteCache.set(host, { at: now, promise });
  return promise;
}

const text = (statusCode, body, extra = {}) => ({
  statusCode,
  headers: { 'content-type': 'text/plain; charset=utf-8', 'access-control-allow-origin': '*', ...extra },
  body,
});

export function makeHandler({ fetchText = defaultFetchText, now = () => Date.now() } = {}) {
  return async function handler(event) {
    const q = event.queryStringParameters || {};
    const host = String(q.site || '').toLowerCase();
    if (!okHost(host)) return text(400, 'site: a here.events host, e.g. ?site=lqa.seattle.here.events\n');
    let site;
    try { site = await getSite(host, fetchText, now()); }
    catch (err) { console.error(err); return text(502, `${host}: could not read the site's feed\n`); }
    const { CITY, F, events, ics } = site;
    const mode = F.parseFilterCode(q.f || '0');
    if (!mode) return text(400, 'f: a filter code from the site\'s Copy Filter Link\n');
    mode.soldOnly = q.so === '1';
    mode.nightOnly = q.n === '1';
    const search = q.s ? F.decodeSearch(q.s).trim() : '';
    const picked = events.filter((e) => F.matchesFilter(e, mode) && F.matchesSearch(e, search));
    const body = ics.buildIcs(picked, new Date(now()), { calname: `${CITY.ics.short} — filtered` });
    return {
      statusCode: 200,
      headers: {
        'content-type': 'text/calendar; charset=utf-8',
        'content-disposition': 'inline; filename="events.ics"',
        'cache-control': 'public, max-age=3600',
        'access-control-allow-origin': '*',
        'x-events': String(picked.length),
      },
      body,
    };
  };
}

export const handler = makeHandler();
