import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runDates, parseRuns, datedDays, parseCards as cardsWithMore, parseCbaPrograma, wixCardDates, parseWixCards, parsePrTicket, parseTixbyEvents, parseCarbonhouseList, mapTribeEvents, tribeType, feedSources, emptyListGate, spanishDates, parseTusboletosList, tusboletosTimes, decodeBody, parseJsonLdEvents, parseIcs, icsToTribeRows, ticketeraDates, parseTicketeraList, parseTicketeraDetail, pageRoom, icsStart, mapIcsFile, eventLinks, mapSquarespaceEvents, cardDates, parseCards, mapNpsEvents, cardClock, mapLocalistEvents, parseLudus, parseBoldtypeList, mapSpektrix, parseMecInit, parseMecCards, parseRssEvents, mapDicePage, popmenuSections, mapPopmenuEvents, feedFailedVenues, feedQuietVenues, feedQuietSites, PAUSED_KINDS, cffiArgs, ebDate, dayRange, parseEventBooking, titleRange, parseCurlingIo, textDays, showClock, mapAcfPosts, pageDays } from './feeds.mjs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const room = 'Field Arts &#038; Events Hall &#8211; Donna M. Morris Theater';
const row = (title, start, extra = {}) => ({ title, start_date: start, status: 'publish', all_day: false, venue: { venue: room }, categories: [], ...extra });

test('a Tribe row becomes a feed event: local date and time, the ticket link, the type from its categories', () => {
  const rows = [row('Afro-Cuban All Stars', '2026-10-16 20:00:00', { website: 'https://bit.ly/4uqyjSk', url: 'https://fieldhallevents.org/event/afro-cuban-all-stars/2026-10-16/', categories: [{ name: 'Field Hall Presents' }, { name: 'Live Music' }] })];
  assert.deepEqual(mapTribeEvents(rows, 'Field Arts & Events Hall'), [
    { venue: 'Field Arts & Events Hall', title: 'Afro-Cuban All Stars', date: '2026-10-16', time: '20:00', url: 'https://bit.ly/4uqyjSk', type: 'concert' },
  ]);
});

test('entities in titles are decoded and the event page stands in when there is no ticket link', () => {
  const [ev] = mapTribeEvents([row('Hot Damn Scandal &#8211; Heebie &#038; the Jeebies', '2026-10-31 20:00:00', { url: 'https://x.org/event/hds/' })], 'Field Hall');
  assert.equal(ev.title, 'Hot Damn Scandal – Heebie & the Jeebies');
  assert.equal(ev.url, 'https://x.org/event/hds/');
});

test('a title repeated on more dates than maxRepeat is a daily row and is left out; drop takes titles by name', () => {
  const rows = [];
  for (let d = 1; d <= 12; d++) rows.push(row('Box Office Open', `2026-11-${String(d).padStart(2, '0')} 10:00:00`));
  for (let d = 1; d <= 3; d++) rows.push(row('Afro-Cuban All Stars', `2026-10-1${5 + d} 20:00:00`));
  rows.push(row('Volunteer Orientation', '2026-11-02 18:00:00'));
  const out = mapTribeEvents(rows, 'Hall', { drop: /volunteer/i });
  assert.deepEqual(out.map((e) => e.title), ['Afro-Cuban All Stars', 'Afro-Cuban All Stars', 'Afro-Cuban All Stars']);
});

test('an all-day row has no time; a hidden or draft row is skipped', () => {
  const out = mapTribeEvents([
    row('Fair Day', '2026-08-01 00:00:00', { all_day: true }),
    row('Secret', '2026-08-02 19:00:00', { hide_from_listings: true }),
    row('Draft', '2026-08-03 19:00:00', { status: 'draft' }),
  ], 'Hall');
  assert.deepEqual(out.map((e) => [e.title, e.time]), [['Fair Day', '']]);
});

test('films are a movie where the city lists that type, arts where it does not; the venue default fills the rest', () => {
  const film = [{ name: 'Films at Field Hall' }, { name: 'Family Friendly' }];
  assert.equal(tribeType(film, new Set(['concert', 'movie'])), 'movie');
  assert.equal(tribeType(film, new Set(['concert', 'arts'])), 'arts');
  assert.equal(tribeType([{ name: 'Guest Presenter' }], new Set(['concert'])), null);
  const [ev] = mapTribeEvents([row('Mystery Night', '2026-12-01 19:00:00', { categories: [{ name: 'Guest Presenter' }] })], 'Hall', { types: ['concert', 'arts'], defaultType: 'arts' });
  assert.equal(ev.type, 'arts');
});

test('a city-wide Tribe feed takes the venue from each row and `rooms` keeps only the rooms wanted', () => {
  const rows = [
    { title: 'Nerd Halen', start_date: '2026-10-17 20:00:00', venue: { venue: 'The Shag Room' }, url: 'https://x/e/1' },
    { title: 'Samantha Fish', start_date: '2026-10-24 19:00:00', venue: { venue: '24 Oxford' }, url: 'https://x/e/2' },
    { title: 'Treaty Oak Revival', start_date: '2026-10-23 19:00:00', venue: { venue: 'The Theater' }, url: 'https://x/e/3' },
  ];
  const all = mapTribeEvents(rows, null, { defaultType: 'concert' });
  assert.deepEqual(all.map((e) => e.venue), ['The Shag Room', '24 Oxford', 'The Theater']);
  assert.equal(all[0].type, 'concert');
  const some = mapTribeEvents(rows, null, { rooms: /shag room|24 oxford/i });
  assert.deepEqual(some.map((e) => e.title), ['Nerd Halen', 'Samantha Fish']);
});

test('a venue sent as a one-element array (B-Town Blog) reads like an object; an empty array is no venue', () => {
  const rows = [row('Poe Night', '2026-10-17 19:30:00', { venue: [{ venue: 'Kennedy Catholic High School' }] }), row('Walk', '2026-10-18 10:00:00', { venue: [] })];
  const out = mapTribeEvents(rows, null, { defaultType: 'community' });
  assert.deepEqual(out.map((e) => e.venue), ['Kennedy Catholic High School', '']);
  assert.deepEqual(mapTribeEvents(rows, null, { rooms: /kennedy/i }).map((e) => e.title), ['Poe Night']);
});

test('feedSources makes one source per venue with a feed and names an unknown kind', async () => {
  const city = { types: [{ key: 'arts' }], venues: { A: { tm: { id: 'x' } }, B: { feed: { kind: 'tribe', url: 'https://x/wp-json/tribe/events/v1/events' } }, C: { feed: { kind: 'nope', url: 'https://x/' } } } };
  const srcs = feedSources(city, 'ua');
  assert.equal(srcs.length, 2);
  assert.deepEqual(await srcs[1](), []);
  const wide = feedSources({ types: [], venues: {}, feeds: [{ kind: 'tusboletos', url: 'https://x/eventos', label: 'TusBoletos' }, { kind: 'nope', url: 'https://x/' }] }, 'ua');
  assert.equal(wide.length, 2);
  assert.deepEqual(await wide[1](), []);
  const pinned = feedSources({ types: [{ key: 'community' }], venues: { Around: { type: 'community' } }, feeds: [{ kind: 'nope', url: 'https://x/', venue: 'Around' }] }, 'ua');
  assert.equal(pinned.length, 1);
  assert.deepEqual(await pinned[0](), []);
});

const CARD = (title, city, room, date, tag, slug) => `<div class="thumbnail"><img class="imgevento" src="/x.jpg" alt="${title}">
  <div class="intro caption line-bottom"><h4>${title}</h4><p>…</p></div>
  <div class="detail caption">  <p><i class="fa fa-star"></i>&nbsp; <b>${city}</b></p>
    <p class="hidden-xs">&nbsp;<i class="fa fa-map-marker"></i>&nbsp; ${room}</p> <!--<p class="hidden-xs"><i class="fa fa-tag"></i>&nbsp; ${tag}</p>-->
    <p class="fecha"><i class="fa fa-calendar"></i>&nbsp; ${date}</p><a class="btn btn-primary btn-block visible-xs" role="button" href="/evento/${slug}">Ver evento</a>
  </p></div></div>`;
const LIST = CARD('“Una Eva y Tres Galanes” - Cancún', 'Cancún, Quintana Roo', 'Teatro de Cancún', 'Jueves 15 de Octubre del 2026', '“Una Eva y Tres Galanes”', 'una-eva-y-tres-galanes-cancun')
  + CARD('Harlem Globetrotters - Mérida', 'Mérida, Yucatán', 'Poliforum Zamná', 'Miercoles 14 de Octubre del 2026', 'Deportes', 'harlem-globetrotters-merida')
  + CARD('Zenón y sus Amigos "Dance Party Tributo" - Playa de Carmen', 'Playa del Carmen, Quintana Roo', 'Teatro de la Ciudad', 'Martes 20 de Octubre del 2026', 'Concierto', 'zenon-playa-del-carmen')
  + CARD('Insite - Cancún', 'Cancún, Quintana Roo', 'Teatro Alamos Cancún', 'Viernes 09 de Octubre del 2026', 'Concierto', 'insite-cancun');
const CITIES = [{ match: /^canc[uú]n,/i }, { match: /^playa del carmen,/i, suffix: ', Playa del Carmen' }];

test('Spanish dates: a dated day, a range without a year (every day in it), a wrong month', () => {
  assert.deepEqual(spanishDates('Jueves 15 de Octubre del 2026'), ['2026-10-15']);
  assert.deepEqual(spanishDates('Sábado 07 de Noviembre del 2026'), ['2026-11-07']);
  assert.deepEqual(spanishDates('Del miercoles 28 de octubre al jueves 29 de octubre', '2026-10-13'), ['2026-10-28', '2026-10-29']);
  assert.deepEqual(spanishDates('Del viernes 27 de noviembre al domingo 29 de noviembre', '2026-10-13'), ['2026-11-27', '2026-11-28', '2026-11-29']);
  assert.deepEqual(spanishDates('Sábado 9 de enero', '2026-12-20'), ['2027-01-09']);
  assert.deepEqual(spanishDates('el 3 de brumario'), []);
});

test('the TusBoletos list: only the chosen towns, the city suffix off the title, the quotes off a quoted title, the room suffixed for the second town', () => {
  const cards = parseTusboletosList(LIST, { cities: CITIES });
  assert.deepEqual(cards.map((c) => [c.title, c.room, c.dateText, c.tag]), [
    ['Una Eva y Tres Galanes', 'Teatro de Cancún', 'Jueves 15 de Octubre del 2026', '“Una Eva y Tres Galanes”'],
    ['Zenón y sus Amigos "Dance Party Tributo"', 'Teatro de la Ciudad, Playa del Carmen', 'Martes 20 de Octubre del 2026', 'Concierto'],
    ['Insite', 'Teatro Alamos Cancún', 'Viernes 09 de Octubre del 2026', 'Concierto'],
  ]);
  assert.equal(cards[0].href, 'https://www.tusboletos.mx/evento/una-eva-y-tres-galanes-cancun');
  assert.equal(parseTusboletosList(LIST).length, 4);
});

test('the event page clock: two showings, one, none', () => {
  const page = (t) => `<p><span style="color:#f68428"><i class="fa fa-clock-o"></i></span>&nbsp;\n   ${t}                                        </p>`;
  assert.deepEqual(tusboletosTimes(page('6:30 P.M. y 9:00 P.M.')), ['18:30', '21:00']);
  assert.deepEqual(tusboletosTimes(page('4:00 P.M  y 6:30 P.M')), ['16:00', '18:30']);
  assert.deepEqual(tusboletosTimes(page('8:00 P.M.')), ['20:00']);
  assert.deepEqual(tusboletosTimes(page('12:00 P.M.')), ['12:00']);
  assert.deepEqual(tusboletosTimes(page('11:00 A.M.')), ['11:00']);
  assert.deepEqual(tusboletosTimes('<p>no clock</p>'), []);
});

test('a page in ISO-8859-15 is decoded by its declared charset; UTF-8 is the default', () => {
  const latin = new Uint8Array([...new TextEncoder().encode('<meta charset="iso-8859-15"><p>Canc'), 0xfa, ...new TextEncoder().encode('n</p>')]);
  assert.equal(decodeBody(latin.buffer).slice(-13), '<p>Cancún</p>');
  assert.equal(decodeBody(new TextEncoder().encode('<p>Cancún</p>').buffer, 'text/html; charset=utf-8'), '<p>Cancún</p>');
  assert.equal(decodeBody(new TextEncoder().encode('<p>Cancún</p>').buffer), '<p>Cancún</p>');
});

test('schema.org events: the wall-clock start, the room, sold out when every offer is, a cancelled status, the `at` filter', () => {
  const ev = (name, start, loc, avail, status) => ({ '@context': 'https://schema.org', '@type': 'Event', name, startDate: start, endDate: start.slice(0, 10), url: 'https://www.eticket.mx/masinformacion.aspx?idevento=1', eventStatus: status || 'https://schema.org/EventScheduled', location: { '@type': 'Place', name: loc }, offers: avail.map((a) => ({ '@type': 'Offer', availability: 'https://schema.org/' + a })) });
  const html = `<html><script type="application/ld+json"> {"@type":"Organization","name":"eticket"} </script><script type="application/ld+json"> ${JSON.stringify([
    ev('PANTEÓN ROCOCÓ', '2026-11-14T20:30:00-05:00', 'Plaza de Toros Cancún', ['InStock', 'InStock']),
    ev('YURIDIA', '2026-11-26T21:00:00-05:00', 'Plaza de Toros Cancún', ['SoldOut', 'SoldOut']),
    ev('FERIA', '2026-12-02', 'Foro Mérida', ['InStock'], 'https://schema.org/EventCancelled'),
  ])} </script></html>`;
  const out = parseJsonLdEvents(html);
  assert.deepEqual(out.map((e) => [e.title, e.date, e.time, e.venue, !!e.soldOut, e.status || '']), [
    ['PANTEÓN ROCOCÓ', '2026-11-14', '20:30', 'Plaza de Toros Cancún', false, ''],
    ['YURIDIA', '2026-11-26', '21:00', 'Plaza de Toros Cancún', true, ''],
    ['FERIA', '2026-12-02', '', 'Foro Mérida', false, 'cancelled'],
  ]);
  assert.equal(parseJsonLdEvents(html, { at: /canc[uú]n/i }).length, 2);
  assert.equal(parseJsonLdEvents(html, { venue: 'Plaza de Toros Cancún' })[2].venue, 'Plaza de Toros Cancún');
});

test('schema.org events, `weekly`: one Event spanning several weeks is one row per week from its start through its end', () => {
  const santa = { '@type': 'Festival', name: 'Seattle SantaCon 2026', url: 'https://www.eventbrite.com/e/seattle-santacon-2026-tickets-1', startDate: '2026-12-05T12:00:00-08:00', endDate: '2026-12-20T02:00:00-08:00', location: { '@type': 'Place', name: "Merchant's Cafe and Saloon" } };
  const html = `<script type="application/ld+json">${JSON.stringify(santa)}</script>`;
  assert.deepEqual(parseJsonLdEvents(html, { weekly: true }).map((e) => [e.date, e.time]), [['2026-12-05', '12:00'], ['2026-12-12', '12:00'], ['2026-12-19', '12:00']]);
  assert.deepEqual(parseJsonLdEvents(html).map((e) => e.date), ['2026-12-05']);
  const one = `<script type="application/ld+json">${JSON.stringify({ ...santa, endDate: '2026-12-06T02:00:00-08:00' })}</script>`;
  assert.deepEqual(parseJsonLdEvents(one, { weekly: true }).map((e) => e.date), ['2026-12-05']);
});

test('the empty-list gate stops a build whose own pull has nothing upcoming, unless allowed', () => {
  const today = '2026-10-13';
  assert.equal(emptyListGate([{ date: '2026-10-20' }], today, 6, {}), true);
  assert.equal(emptyListGate([{ date: '2026-09-01' }], today, 6, {}), false);
  assert.equal(emptyListGate([], today, 6, { ALLOW_EMPTY_LIST: '1' }), true);
  assert.equal(emptyListGate([], today, 0, {}), true);
});

const ICS = [
  'BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VTIMEZONE', 'TZID:America/Los_Angeles', 'BEGIN:DAYLIGHT', 'DTSTART:20250309T100000', 'END:DAYLIGHT', 'END:VTIMEZONE',
  'BEGIN:VEVENT', 'DTSTART;TZID=America/Los_Angeles:20261014T190000', 'DTEND;TZID=America/Los_Angeles:20261014T210000',
  'UID:10008056-1792004400@fieldhallevents.org', 'SUMMARY:Cozy Comedy Presents: Gary Gulman: The Grandiloquent ', ' Tour',
  'URL:https://fieldhallevents.org/event/gary-gulman/', 'LOCATION:Field Arts &amp; Events Hall – Donna M. Morris Theater\\, 201 W Front Street\\, Port Angeles',
  'CATEGORIES:Comedy,Guest Presenter', 'END:VEVENT',
  'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20261101', 'UID:2@x', 'SUMMARY:Open House', 'END:VEVENT',
  'BEGIN:VEVENT', 'DTSTART;TZID=America/Los_Angeles:20261015T100000', 'UID:3@x', 'SUMMARY:Box Office Open', 'END:VEVENT',
  'END:VCALENDAR'].join('\r\n');

test('a Tribe iCal export reads like its REST rows: folded lines joined, escapes undone, the room from LOCATION, all-day dates', () => {
  const rows = icsToTribeRows(ICS);
  assert.equal(parseIcs(ICS).length, 3);
  assert.equal(rows[0].title, 'Cozy Comedy Presents: Gary Gulman: The Grandiloquent Tour');
  assert.equal(rows[0].start_date, '2026-10-14 19:00:00');
  assert.equal(rows[0].venue.venue, 'Field Arts & Events Hall – Donna M. Morris Theater');
  assert.deepEqual(rows[0].categories.map((c) => c.name), ['Comedy', 'Guest Presenter']);
  assert.equal(rows[0].url, 'https://fieldhallevents.org/event/gary-gulman/');
  assert.equal(rows[1].all_day, true);
  assert.equal(rows[1].start_date, '2026-11-01 00:00:00');
  const evs = mapTribeEvents(rows, 'Field Arts & Events Hall', { drop: /^box office open$/i, types: ['arts', 'concert'] });
  assert.deepEqual(evs.map((e) => [e.title, e.date, e.time, e.type || null]), [
    ['Cozy Comedy Presents: Gary Gulman: The Grandiloquent Tour', '2026-10-14', '19:00', 'arts'],
    ['Open House', '2026-11-01', '', null],
  ]);
});

test('ticketeraDates reads single dates, ranges across a month, English series and a year roll-over', () => {
  assert.deepEqual(ticketeraDates('oct. 16, 2026'), ['2026-10-16', '2026-10-16']);
  assert.deepEqual(ticketeraDates('oct. 22 - 23, 2026'), ['2026-10-22', '2026-10-23']);
  assert.deepEqual(ticketeraDates('oct. 30 - nov. 1, 2026'), ['2026-10-30', '2026-11-01']);
  assert.deepEqual(ticketeraDates('Sep. 17, 2026 - Oct. 25, 2026'), ['2026-09-17', '2026-10-25']);
  assert.deepEqual(ticketeraDates('Oct. 1, 2026 - Oct 31, 2026'), ['2026-10-01', '2026-10-31']);
  assert.deepEqual(ticketeraDates('dic. 30 - ene. 2, 2027'), ['2026-12-30', '2027-01-02']);
  assert.deepEqual(ticketeraDates('feb. 18 - 21', '2026-10-15'), ['2027-02-18', '2027-02-21']);
  assert.deepEqual(ticketeraDates('próximamente'), []);
});

const tkCard = (href, title, room, date) => `<div class="eventItem entry featured clearfix">
  <div class="thumb"><a href="${href}" title="More Info for ${title}" tabindex="-1"><img src="x.jpg"/></a></div>
  <div class="info clearfix"><div class="date">${date}</div>
  <div class="location ">\n\t\t\t\t${room}\t\t\t</div>
  <div class="presented-by">Alexandra, LLC</div>
  <h2 class="title  ">\n\t\t<a href="${href}" title="More Info"> ${title}</a>\t</h2>
  <div class="buttons"><a href="${href}#tickets" class="tickets onsalenow " title="Buy Tickets">Boletos</a></div></div></div>`;
const tkSingle = '<span class="m-date__singleDate"><span class="m-date__month">oct. </span><span class="m-date__day">16</span><span class="m-date__year">, 2026</span></span>';
const tkRange = '<span class="m-date__rangeFirst"><span class="m-date__month">oct. </span><span class="m-date__day">30</span></span><span class="m-date__separator"> - </span><span class="m-date__rangeLast"><span class="m-date__month">nov. </span><span class="m-date__day"> 1</span><span class="m-date__year">, 2026</span></span>';
test('parseTicketeraList reads the listings and skips the Vue search template on the page', () => {
  const html = tkCard('https://www.ticketera.com/events/detail/the-noise-la-ultima-noche', 'The Noise - La &Uacute;ltima Noche', 'Coliseo de Puerto Rico', tkSingle)
    + tkCard('https://www.ticketera.com/events/detail/monster-jam-2026', 'Monster Jam 2026', 'Coliseo de Puerto Rico', tkRange)
    + '<div class="eventItem entry small clearfix"><div class="thumb"><a :href="data.full_url"></a></div><div class="date" v-html="data.date_string"></div><div class="h3 title"><a :href="data.full_url" v-text="data.name"></a></div></div>';
  const cards = parseTicketeraList(html);
  assert.equal(cards.length, 2);
  assert.deepEqual(cards[0], { title: 'The Noise - La Última Noche', room: 'Coliseo de Puerto Rico', dateText: 'oct. 16, 2026', href: 'https://www.ticketera.com/events/detail/the-noise-la-ultima-noche' });
  assert.equal(cards[1].dateText, 'oct. 30 - nov. 1, 2026');
});

const tkShowing = (wd, mo, day, time, extra = '') => `<div class="showings_wrapper"><div id="showing_30${day}" class="listItem  clearfix ">
  <span class="cell showings_date"><span class="m-date__singleDate"><span class="m-date__weekday">${wd}, </span><span class="m-date__month">${mo}. </span><span class="m-date__day">${day}</span></span></span>
  <span class="time cell">\n\t\t${time}\t\t</span><span class="buttons cell"><a href="https://choli.ticketera.com/event/x" class="tickets onsalenow ">Boletos</a>${extra}</span></div></div>`;
test('parseTicketeraDetail reads one showing per date and time, infers the year from the start, and the sidebar clock when there is no list', () => {
  const html = '<div class="event_showings"><div class="list clearfix">' + tkShowing('viernes', 'dic', 30, '8:00 PM') + tkShowing('sábado', 'ene', 2, '1:00 PM', ' <span>Agotado</span>') + '</div></div>';
  assert.deepEqual(parseTicketeraDetail(html, '2026-12-30'), { showings: [{ date: '2026-12-30', time: '20:00' }, { date: '2027-01-02', time: '13:00', soldOut: true }], time: '' });
  const single = '<li class="item sidebar_event_starts"><div class="label">Inicio del Evento</div><span> 8:30<span data-time="p. m.">p. m.</span></span></li><div class="event_showings"><div class="list clearfix"></div></div>';
  assert.deepEqual(parseTicketeraDetail(single, '2026-11-11'), { showings: [], time: '20:30' });
});

test('pageRoom names a venue page by the room most of its cards carry, and nothing for a mixed category page', () => {
  assert.equal(pageRoom([{ room: 'CBA Santurce' }, { room: 'CBA Santurce' }, { room: '' }]), 'CBA Santurce');
  assert.equal(pageRoom([{ room: 'Coliseo' }, { room: 'Bithorn' }, { room: 'Clemente' }, { room: 'Coliseo' }]), '');
  assert.equal(pageRoom([]), '');
});

const vevent = (summary, dtstart, extra = '') => `BEGIN:VEVENT\nUID:${Math.random()}\n${dtstart}\nSUMMARY:${summary}\n${extra}\nEND:VEVENT\n`;
test('a season calendar (Sidearm): UTC starts land on the city clock, rooms keep the home dates, rename tidies the title, the Tickets line is the link', () => {
  const ics = 'BEGIN:VCALENDAR\n' +
    vevent("[W] University of Alaska Anchorage Women's Volleyball vs Western Washington - Kids Free", 'DTSTART:20261106T040000Z', 'LOCATION:\\, Alaska Airlines Center\nDESCRIPTION:UAA vs WWU\\nTickets: https://aac-uaa.evenue.net/list/UAD\\n\nURL:https://goseawolves.com/calendar.aspx?game_id=1&amp;sport_id=9') +
    vevent("University of Alaska Anchorage Women's Volleyball at Central Washington", 'DTSTART:20261107T030000Z', 'LOCATION:Ellensburg\\, Wash.\nURL:https://goseawolves.com/calendar.aspx?game_id=2') +
    vevent("University of Alaska Anchorage Men's Basketball vs Biola", 'DTSTART;VALUE=DATE:20261128', 'LOCATION:Alaska Airlines Center (aux gym)\nURL:https://goseawolves.com/calendar.aspx?game_id=3&amp;sport_id=4') +
    'END:VCALENDAR\n';
  const out = mapIcsFile(ics, { tz: 'America/Anchorage', rooms: /alaska airlines center/i, type: 'sports', types: ['concert', 'sports'], today: '2026-10-15',
    rename: [[/^\[[A-Z]\]\s*/, ''], [/^University of Alaska Anchorage /, 'UAA ']] });
  assert.deepEqual(out, [
    { venue: ', Alaska Airlines Center', title: "UAA Women's Volleyball vs Western Washington - Kids Free", date: '2026-11-05', time: '19:00', url: 'https://aac-uaa.evenue.net/list/UAD', type: 'sports' },
    { venue: 'Alaska Airlines Center (aux gym)', title: "UAA Men's Basketball vs Biola", date: '2026-11-28', time: '', url: 'https://goseawolves.com/calendar.aspx?game_id=3&sport_id=4', type: 'sports' },
  ]);
});

test('a season calendar pinned to a room (PrestoSports): the sport prefix and the score go, past games are left out, a TZID start is read in its zone', () => {
  const ics = vevent('(Baseball) Alaska Goldpanners of Fairbanks at Anchorage Glacier Pilots (1-7)', 'DTSTART:20260602T020000Z', 'LOCATION:Mulcahy Stadium') +
    vevent('(Baseball) Mat-Su Miners at Anchorage Bucs', 'DTSTART:20270612T030000Z', 'LOCATION:Mulcahy Stadium') +
    vevent('(Baseball) Anchorage Bucs at Mat-Su Miners', 'DTSTART:20270613T030000Z', 'LOCATION:Hermon Brothers Field');
  const out = mapIcsFile(ics, { venue: 'Mulcahy Stadium', tz: 'America/Anchorage', rooms: /mulcahy/i, defaultType: 'sports', today: '2026-10-15', rename: [[/^\(Baseball\)\s*/, ''], [/\s*\(\d+-\d+\)\s*$/, '']] });
  assert.deepEqual(out, [{ venue: 'Mulcahy Stadium', title: 'Mat-Su Miners at Anchorage Bucs', date: '2027-06-11', time: '19:00', url: '', type: 'sports' }]);
  assert.deepEqual(icsStart({ value: '20261106T190000', params: { TZID: 'America/New_York' } }, 'America/Anchorage'), ['2026-11-06', '15:00']);
  assert.deepEqual(icsStart({ value: '20261106T190000', params: {} }, 'America/Anchorage'), ['2026-11-06', '19:00']);
  assert.deepEqual(icsStart({ value: '20261106', params: { VALUE: 'DATE' } }, 'America/Anchorage'), ['2026-11-06', '']);
});

test('eventLinks picks the ticket links of a listing page once each, absolute, without their tracking query', () => {
  const html = '<a href="https://www.eventbrite.com/e/parlor-in-the-round-tickets-1994714434570?aff=oddtdtcreator">Buy</a> <a href="/live-events">Learn</a>' +
    '<a href="https://www.eventbrite.com/e/parlor-in-the-round-tickets-1994714434570">Buy</a><a href="https://www.eventbrite.com/e/vitamin-comedy-tickets-1998453361802&amp;x=1">Buy</a>';
  assert.deepEqual(eventLinks(html, /eventbrite\.com\/e\//, 'https://www.beartoothak.com/live-events'),
    ['https://www.eventbrite.com/e/parlor-in-the-round-tickets-1994714434570', 'https://www.eventbrite.com/e/vitamin-comedy-tickets-1998453361802&x=1']);
});

test('a Squarespace collection: upcoming items on the site clock, the room pinned or taken from the entry, drop by title', () => {
  const data = { website: { timeZone: 'America/Los_Angeles' }, upcoming: [
    { startDate: Date.UTC(2026, 9, 21, 2, 30), title: 'Alex Dugdale &amp; Friends', fullUrl: '/events/alex-dugdale', location: { addressTitle: 'Seattle Jazz Fellowship' } },
    { startDate: Date.UTC(2026, 9, 22, 2, 0), title: 'Jam Session', fullUrl: '/events/jam' },
    { startDate: 'tbd', title: 'No date' },
  ] };
  assert.deepEqual(mapSquarespaceEvents(data, { venue: 'Seattle Jazz Fellowship', base: 'https://seattlejazzfellowship.org', drop: /jam session/i, type: 'concert' }), [
    { venue: 'Seattle Jazz Fellowship', title: 'Alex Dugdale & Friends', date: '2026-10-20', time: '19:30', url: 'https://seattlejazzfellowship.org/events/alex-dugdale', type: 'concert' },
  ]);
  assert.equal(mapSquarespaceEvents(data, { base: 'https://x.org' })[1].venue, 'feed');
});

test('cardDates reads one date with a clock, a day range as one row per day, and a month-crossing range', () => {
  assert.deepEqual(cardDates('October 15, 2026 | 10:00 AM - 2:00 PM'), [{ date: '2026-10-15', time: '10:00' }]);
  assert.deepEqual(cardDates('December 05-06, 2026 | 10:00 AM - 4:00 PM'), [{ date: '2026-12-05', time: '10:00' }, { date: '2026-12-06', time: '10:00' }]);
  assert.deepEqual(cardDates('October 31 - November 2, 2026').map((d) => d.date), ['2026-10-31', '2026-11-01', '2026-11-02']);
  assert.deepEqual(cardDates('November 1, 2026 | 7 PM'), [{ date: '2026-11-01', time: '19:00' }]);
  assert.deepEqual(cardDates('Every Thursday'), []);
  assert.deepEqual(cardDates('2026-11-14T19:30:00-08:00'), [{ date: '2026-11-14', time: '19:30' }]);
  assert.deepEqual(cardDates('2026-10-30 5:00 PM'), [{ date: '2026-10-30', time: '17:00' }]);
  assert.deepEqual(cardDates('October   29 , 2026   at  7:30 PM'), [{ date: '2026-10-29', time: '19:30' }]);
});

test('parseCards cuts a listing into cards and keeps the link, the name, the room and every date', () => {
  const html = `<div class="grid-item"><h3><a href="https://psq.org/our-events/flea/">Occidental Square Flea</a></h3>
      <p><strong>December 05-06, 2026 | 10:00 AM - 4:00 PM</strong></p><p>Occidental Square</p></div>
    <div class="grid-item"><h3><a href="/our-events/craft/">Craft Club &amp; Brunch</a></h3><p><strong>October 18, 2026 | 1:00 PM - 4:00 PM</strong></p><p>Asylum Collective</p></div>
    <div class="grid-item"><h3><a href="/x">No date card</a></h3></div>`;
  const out = parseCards(html, { item: /<div class="grid-item">/, title: /<h3><a href="([^"]+)">([^<]+)<\/a>/, when: /<strong>([^<]+)<\/strong>/, place: /<\/strong><\/p>\s*<p>([^<]*)<\/p>/, type: 'community', base: 'https://pioneersquare.org/events/' });
  assert.deepEqual(out, [
    { venue: 'Occidental Square', title: 'Occidental Square Flea', date: '2026-12-05', time: '10:00', url: 'https://psq.org/our-events/flea/', type: 'community' },
    { venue: 'Occidental Square', title: 'Occidental Square Flea', date: '2026-12-06', time: '10:00', url: 'https://psq.org/our-events/flea/', type: 'community' },
    { venue: 'Asylum Collective', title: 'Craft Club & Brunch', date: '2026-10-18', time: '13:00', url: 'https://pioneersquare.org/our-events/craft/', type: 'community' },
  ]);
});

test('cardDates with no year printed takes the nearest year forward, day-first too, and a clock from a second group', () => {
  const today = new Date('2026-10-15T12:00:00Z');
  assert.deepEqual(cardDates('15 Oct 7:00 pm', today), [{ date: '2026-10-15', time: '19:00' }]);
  assert.deepEqual(cardDates('3 Jan 8:00 pm', today), [{ date: '2027-01-03', time: '20:00' }]);
  assert.deepEqual(cardDates('Oct 1', today), [{ date: '2026-10-01', time: '' }]);
  assert.deepEqual(cardDates('Aug 20', today), [{ date: '2027-08-20', time: '' }]);
  const html = '<article class="mec-event-article"><h3 class="mec-event-title"><a href="https://c.com/events/x/">Ska Island</a></h3><span class="mec-start-date-label">17 Oct</span> … <span class="mec-start-time">7:00 pm</span></article>';
  const out = parseCards(html, { item: /<article class="mec-event-article"/, title: /class="mec-event-title"><a[^>]*href="([^"]+)"[^>]*>([^<]+)</, when: /mec-start-date-label">([^<]+)<\/span>[\s\S]{0,800}?mec-start-time">([^<]+)</, venue: 'Central Saloon' });
  assert.equal(out.length, 1); assert.equal(out[0].time, '19:00'); assert.equal(out[0].venue, 'Central Saloon'); assert.equal(out[0].title, 'Ska Island');
});

test('parseCards takes a default clock for listings that print none', () => {
  const html = '<div class="grid-item"><h3><a href="/art-walks/nov/">November First Thursday Art Walk: 11/5</a></h3><p><strong>November 05, 2026</strong></p></div>';
  const out = parseCards(html, { item: /<div class="grid-item"/, title: /<h3><a href="([^"]+)">([^<]+)<\/a>/, when: /<strong>([^<]+)<\/strong>/, type: 'arts', base: 'https://pioneersquare.org/art-walks/', time: '17:00' });
  assert.deepEqual(out, [{ venue: '', title: 'November First Thursday Art Walk: 11/5', date: '2026-11-05', time: '17:00', url: 'https://pioneersquare.org/art-walks/nov/', type: 'arts' }]);
});

test('mapNpsEvents: one row per date at the first start time, the park pinned, all-day when flagged', () => {
  const data = { data: [
    { eventid: 'A1', title: 'Living Voices: Native Vision', dates: ['2026-11-07', '2026-11-08'], times: [{ timestart: '01:00 PM', timeend: '01:45 PM' }, { timestart: '02:00 PM' }], location: '', infourl: '', isallday: 'false' },
    { eventid: 'B2', title: 'Junior Ranger Day', dates: ['2026-12-05'], times: [], location: 'Cadillac Hotel', infourl: 'https://www.nps.gov/klse/x.htm', isallday: 'true' },
  ] };
  assert.deepEqual(mapNpsEvents(data, { venue: 'Klondike Gold Rush NHP', type: 'community' }), [
    { venue: 'Klondike Gold Rush NHP', title: 'Living Voices: Native Vision', date: '2026-11-07', time: '13:00', url: 'https://www.nps.gov/planyourvisit/event-details.htm?id=A1', type: 'community' },
    { venue: 'Klondike Gold Rush NHP', title: 'Living Voices: Native Vision', date: '2026-11-08', time: '13:00', url: 'https://www.nps.gov/planyourvisit/event-details.htm?id=A1', type: 'community' },
    { venue: 'Klondike Gold Rush NHP', title: 'Junior Ranger Day', date: '2026-12-05', time: '', url: 'https://www.nps.gov/klse/x.htm', type: 'community' },
  ]);
});

test('cardClock: a range start without a meridiem borrows the end\'s, flipped when it would follow the end', () => {
  assert.equal(cardClock('5:30‑7 pm'), '17:30');
  assert.equal(cardClock('10 am‑12 pm'), '10:00');
  assert.equal(cardClock('10‑12 pm'), '10:00');
  assert.equal(cardClock('12–8 pm'), '12:00');
  assert.equal(cardClock('11–1 pm'), '11:00');
  assert.equal(cardClock('Doors 7:00 PM'), '19:00');
  assert.equal(cardClock('all day'), '');
  assert.deepEqual(cardDates('Thursday Oct 29 5:30‑7 pm', new Date('2026-10-15')), [{ date: '2026-10-29', time: '17:30' }]);
});

test('parseCards strips tags inside a title and a date (Waterfront Park\'s no-widow spans)', () => {
  const html = '<div class="grid-item" data-id="1"><a href="https://waterfrontparkseattle.org/blog/event/x/?date=202611031000"><div class="inner-wrap"><h3 class="widont ">Tuesday Nov 3,<span class="nbsp">&nbsp;</span>2026</h3><h3 class="widont date-time">10 am‑12 pm</h3><h4 class="widont ">Secrets of Seattle&#8217;s Shoreline Walking<span class="nbsp">&nbsp;</span>Tour</h4></div></a></div>';
  const out = parseCards(html, { item: /<div class="grid-item"/, title: /<a href="([^"]+)">[\s\S]*?<h4 class="widont ">([\s\S]*?)<\/h4>/, when: /<h3 class="widont ">([\s\S]*?)<\/h3><h3 class="widont date-time">([^<]*)<\/h3>/, venue: 'Waterfront Park', type: 'community' });
  assert.deepEqual(out, [{ venue: 'Waterfront Park', title: 'Secrets of Seattle’s Shoreline Walking Tour', date: '2026-11-03', time: '10:00', url: 'https://waterfrontparkseattle.org/blog/event/x/?date=202611031000', type: 'community' }]);
});

test('mapLocalistEvents: one row per instance on the campus clock, the ticket link first, the type from the event_types filter (Arts & Culture outranks Music in the shared bank)', () => {
  const data = { events: [{ event: { title: 'UO Symphony Orchestra', localist_url: 'https://calendar.uoregon.edu/event/uo-symphony-orchestra-1019', ticket_url: 'https://ticket.uoregon.edu/somd27/10578', location_name: 'Beall Concert Hall',
    filters: { event_types: [{ name: 'Arts & Culture' }, { name: 'Music' }, { name: 'Concert' }] },
    event_instances: [{ event_instance: { start: '2026-10-20T19:30:00-07:00', all_day: false } }, { event_instance: { start: '2026-10-21T00:00:00-07:00', all_day: true } }] } },
    { event: { title: 'Box Office Hours', location_name: 'Beall Concert Hall', event_instances: [{ event_instance: { start: '2026-10-22T10:00:00-07:00' } }] } }] };
  assert.deepEqual(mapLocalistEvents(data, { types: ['concert', 'arts'], drop: /box office/i }), [
    { venue: 'Beall Concert Hall', title: 'UO Symphony Orchestra', date: '2026-10-20', time: '19:30', url: 'https://ticket.uoregon.edu/somd27/10578', type: 'arts' },
    { venue: 'Beall Concert Hall', title: 'UO Symphony Orchestra', date: '2026-10-21', time: '', url: 'https://ticket.uoregon.edu/somd27/10578', type: 'arts' },
  ]);
  assert.deepEqual(mapLocalistEvents(data, { venue: 'Beall Concert Hall', type: 'arts', types: ['arts'] }).map((e) => [e.venue, e.type, e.title]), [['Beall Concert Hall', 'arts', 'UO Symphony Orchestra'], ['Beall Concert Hall', 'arts', 'UO Symphony Orchestra'], ['Beall Concert Hall', 'arts', 'Box Office Hours']]);
});

test('parseLudus: one row per upcoming showtime, the show page as the link, the sold-out class → soldOut (the span is in every row), past rows skipped', () => {
  const show = (title, id, times) => `<div class="show_item" data-show-id="${id}"><h2 class="show_item_title"><span class="patron_heading_label">\n ${title} </span></h2>
    <a href="show_page.php?show_id=${id}"><div class="show_about_button learn_more_button">Learn More</div></a>${times}</div>`;
  const when = (d, t, past = 0, sold = false) => `<div class="showtimes_item ${sold ? 'sold-out' : ''}" id="x" data-past-date="${past}" data-manual-soldout="0"><div class="admin_showtimes_item_title"><div class="desktop_copy"><span class="span_link" >\n ${d} <span style="color:#777777;">\n &nbsp; ${t} </span></span></div></div>
    <div class="showtimes_item_get_tickets_button">Get Tickets</div><div class="red_span sold_out_span"><i class="fa"></i> Sold Out </div></div>`;
  const html = show('Night of the Living Dead Live', 200529348, when('Saturday, October 17, 2026', '7:30 PM', 1) + when('Sunday, October 18, 2026', '2:00 PM', 0, true) + when('Friday, October 23, 2026', '7:30 PM'))
    + show('Auditions: Spring Show', 1, when('Monday, November 2, 2026', '6:00 PM'));
  assert.deepEqual(parseLudus(html, { venue: 'Very Little Theatre', base: 'https://thevlt.ludus.com/index.php', type: 'arts', types: ['arts'], drop: /^auditions/i }), [
    { venue: 'Very Little Theatre', title: 'Night of the Living Dead Live', date: '2026-10-18', time: '14:00', url: 'https://thevlt.ludus.com/show_page.php?show_id=200529348', type: 'arts', soldOut: true },
    { venue: 'Very Little Theatre', title: 'Night of the Living Dead Live', date: '2026-10-23', time: '19:30', url: 'https://thevlt.ludus.com/show_page.php?show_id=200529348', type: 'arts' },
  ]);
});

test('parseBoldtypeList: each Browse row → id, show link, title and room; a festival subsite row without a show link is skipped', () => {
  const html = `<table><tbody>
    <tr class="item"><td class="eventTitle"><a href="https://www.strangertickets.com/events/188000001/half-giraffe-ep-release" target="_parent"><img class="eventImg" src="/imager/x.jpg"></a>
      <a href="https://www.strangertickets.com/events/188000001/half-giraffe-ep-release" class="title" target="_parent">
        Half Giraffe EP release<br></a></td>
      <td class="eventTime">Sat, Oct 24 at 8:30pm</td>
      <td class="eventLocation"><a href="/Browse#venue=1-royal-room" target="_parent">Royal Room<br></a> Seattle, WA</td>
      <td class="availability"><a class="btn">Buy Tickets</a></td></tr>
    <tr class="item"><td class="eventTitle"><a href="https://lachocolatefest.strangertickets.com" target="_parent">LA Chocolate Fest</a></td></tr>
    <tr class="item"><td class="eventTitle"><a href="https://www.strangertickets.com/events/188000002/rock-n-roll" class="title" target="_parent">Rock &amp; Roll Night<br></a></td>
      <td class="eventLocation">The Royal Room Seattle, WA</td></tr>
  </tbody></table>`;
  assert.deepEqual(parseBoldtypeList(html), [
    { id: '188000001', url: 'https://www.strangertickets.com/events/188000001/half-giraffe-ep-release', title: 'Half Giraffe EP release', place: 'Royal Room Seattle, WA', room: 'Royal Room' },
    { id: '188000002', url: 'https://www.strangertickets.com/events/188000002/rock-n-roll', title: 'Rock & Roll Night', place: 'The Royal Room Seattle, WA', room: '' },
  ]);
});

test('a Spektrix instance becomes a performance on the theatre clock; cancelled, hidden, dropped and past ones are left out', () => {
  const events = [
    { id: '3201AQVH', name: 'Angel Street (Gaslight) ' },
    { id: '6601AQMN', name: 'Fall 2026 Acting Class' },
    { id: '8201APNK', name: 'Bedroom Farce', attribute_SLExcludeFromViewEventsPage: true },
  ];
  const instances = [
    { id: 'i1', event: { id: '3201AQVH' }, start: '2026-10-21T19:30:00', cancelled: false },
    { id: 'i2', event: { id: '3201AQVH' }, start: '2026-10-25T14:00:00', cancelled: true },
    { id: 'i3', event: { id: '6601AQMN' }, start: '2026-10-22T09:00:00' },
    { id: 'i4', event: { id: '8201APNK' }, start: '2027-05-07T19:30:00' },
    { id: 'i5', event: { id: '3201AQVH' }, start: '2026-10-01T19:30:00' },
  ];
  const evs = mapSpektrix(events, instances, { venue: 'Pentacle Theatre', link: 'https://purchase.example.org/EventAvailability?EventId={id}', drop: /class/i, type: 'arts', types: ['arts'], today: '2026-10-20' });
  assert.deepEqual(evs, [{ venue: 'Pentacle Theatre', title: 'Angel Street (Gaslight)', date: '2026-10-21', time: '19:30', url: 'https://purchase.example.org/EventAvailability?EventId=3201', instance: 'i1', type: 'arts' }]);
});

const MEC_PAGE = `<div class="mec-wrap mec-skin-list-container  " id="mec_skin_mec1">
<article class="mec-event-article mec-clear mec-divider-toggle mec-toggle-202610-mec1"><div class="mec-event-content"><h3 class="mec-event-title"><a class="mec-color-hover" data-event-id="69810" href="https://www.stgpresents.org/events/dermot-kennedy/" target="_self" rel="noopener">Dermot Kennedy POSTPONED</a><span class="event-color"></span></h3></div>
<div class="mec-date-details"> <span class="mec-event-d"><i class="mec-sl-calendar"></i><span class="mec-start-date-label">Oct 26</span></span></div><div class="mec-time-details"><svg></svg><span class="mec-start-time">7:30 PM</span></div><div class="mec-venue-details"> <svg></svg><span>The Paramount Theatre</span></div></article>
<article class="mec-event-article mec-clear"><h3 class="mec-event-title"><a class="mec-color-hover" href="https://www.stgpresents.org/events/skillet/">Skillet</a></h3><span class="mec-start-date-label">Oct 27</span><span class="mec-start-time">7:00 PM</span><div class="mec-venue-details"><svg></svg><span>The Moore Theatre</span></div></article>
<article class="mec-past-event mec-event-article  mec-clear"><h3 class="mec-event-title"><a class="mec-color-hover" href="https://www.stgpresents.org/events/eric-idle/">An Evening with Eric Idle: Idle in Provence &#8211; CANCELED</a></h3><span class="mec-start-date-label">Oct 29 2026</span><div class="mec-venue-details"><svg></svg><span>The Paramount Theatre</span></div></article>
</div>
<script> jQuery(document).ready(function() { jQuery("#mec_skin_mec1").mecListView( { id: "mec1", start_date: "2026-10-26", end_date: "2026-10-28", offset: "4", limit: "12", pagination: "loadmore", atts: "atts%5Bcategory%5D=234%2C20&atts%5Bid%5D=12133&atts%5Binstance_id%5D=mec1", ajax_url: "https://www.stgpresents.org/wp-admin/admin-ajax.php", sed_method: "0", sf: { container: "", reset: 0, refine: 1, }, }); }); </script>`;

test('parseMecInit reads the list skin\'s load-more parameters off the page', () => {
  assert.deepEqual(parseMecInit(MEC_PAGE), { id: 'mec1', startDate: '2026-10-26', endDate: '2026-10-28', offset: 4, limit: 12, atts: 'atts%5Bcategory%5D=234%2C20&atts%5Bid%5D=12133&atts%5Binstance_id%5D=mec1', ajaxUrl: 'https://www.stgpresents.org/wp-admin/admin-ajax.php' });
  assert.equal(parseMecInit('<html>no calendar</html>'), null);
});

test('parseMecCards: title + link, a yearless or dated label, the clock, the venue; CANCELED / POSTPONED suffixes become the status', () => {
  const today = new Date('2026-10-26T12:00:00Z');
  assert.deepEqual(parseMecCards(MEC_PAGE, today), [
    { title: 'Dermot Kennedy', url: 'https://www.stgpresents.org/events/dermot-kennedy/', date: '2026-10-26', time: '19:30', place: 'The Paramount Theatre', status: 'postponed' },
    { title: 'Skillet', url: 'https://www.stgpresents.org/events/skillet/', date: '2026-10-27', time: '19:00', place: 'The Moore Theatre' },
    { title: 'An Evening with Eric Idle: Idle in Provence', url: 'https://www.stgpresents.org/events/eric-idle/', date: '2026-10-29', time: '', place: 'The Paramount Theatre', status: 'cancelled' },
  ]);
});

test('parseCards `venues` keeps only the cards whose place matches (Lumen Field\'s calendar lists the WAMU Theater too)', () => {
  const html = `<div role="listitem" class="db-ft-events-item w-dyn-item"><a href="/events/boo-seattle" class="ft-card w-inline-block"><div fs-cmssort-field="date, year" class="filter-item-hidden">2026-10-30</div><div fs-cmsfilter-field="event-venue" class="filter-item-hidden">WAMU Theater</div><div class="ft-card-time">5:00 PM</div><h3 class="card-title-h3">BOO Seattle</h3></a></div>
<div role="listitem" class="db-ft-events-item w-dyn-item"><a href="/events/zach-bryan-2027" class="ft-card w-inline-block"><div fs-cmssort-field="date, year" class="filter-item-hidden">2027-05-22</div><div fs-cmsfilter-field="event-venue" class="filter-item-hidden">Lumen Field</div><div class="ft-card-time">7:00 PM</div><h3 class="card-title-h3">Zach Bryan</h3></a></div>`;
  const opts = { item: /<div role="listitem" class="db-ft-events-item w-dyn-item">/, title: /<a href="([^"]+)" class="ft-card[\s\S]*?<h3 class="card-title-h3">([^<]+)</, when: /fs-cmssort-field="date, year" class="filter-item-hidden">(\d{4}-\d{2}-\d{2})<[\s\S]*?(?:ft-card-time">([^<]*)<|card-title-h3)/, place: /fs-cmsfilter-field="event-venue" class="filter-item-hidden">([^<]+)</, base: 'https://www.lumenfield.com/' };
  const all = parseCards(html, opts);
  assert.equal(all.length, 2);
  assert.deepEqual(parseCards(html, { ...opts, venues: /lumen field/i, venue: 'Lumen Field' }), [{ venue: 'Lumen Field', title: 'Zach Bryan', date: '2027-05-22', time: '19:00', url: 'https://www.lumenfield.com/events/zach-bryan-2027' }]);
});

test('mapSquarespaceEvents `venues` keeps only the items at the place wanted (Bayfront Park\'s trust lists Maurice A. Ferré Park too)', () => {
  const data = { website: { timeZone: 'America/New_York' }, upcoming: [
    { startDate: Date.UTC(2026, 9, 29, 23, 0), title: 'Man Alive', fullUrl: '/events/man-alive', location: { addressTitle: 'FPL Amphitheater' } },
    { startDate: Date.UTC(2026, 10, 14, 13, 0), title: 'Give Miami 5K', fullUrl: '/events/give-miami-5k', location: { addressTitle: 'Maurice A. Ferré Park' } },
  ] };
  assert.deepEqual(mapSquarespaceEvents(data, { venue: 'FPL Solar Amphitheater', base: 'https://www.bayfrontparkmiami.com', venues: /fpl|bayfront park/i }).map((e) => e.title), ['Man Alive']);
  assert.equal(mapSquarespaceEvents(data, { venue: 'FPL Solar Amphitheater', base: 'https://www.bayfrontparkmiami.com' }).length, 2);
});

test('parseRssEvents (carbonhouse /events/rss): the UTC start on the city clock, the venue kept or pinned, the type from ev:type, drop, past items and other venues left out', () => {
  const xml = `<rss><channel><item><title>Young Miko</title><link>https://www.kaseyacenter.com/events/detail/young-miko</link><ev:location>Kaseya Center</ev:location><ev:startdate>2026-10-29T00:00:00Z</ev:startdate><ev:type>Concerts</ev:type></item>
<item><title>Kaseya Center All&#45;Access Tour</title><link>https://www.kaseyacenter.com/events/detail/tour</link><ev:location>Kaseya Center</ev:location><ev:startdate>2026-11-01T19:00:00Z</ev:startdate><ev:type>All-Access Tours</ev:type></item>
<item><title>The Carpenters Songbook</title><link>https://www.browardcenter.org/events/detail/carpenters</link><ev:location>The Parker</ev:location><ev:startdate>2026-10-28T23:30:00Z</ev:startdate><ev:type>Music</ev:type></item>
<item><title>Last Spring</title><link>https://www.kaseyacenter.com/events/detail/old</link><ev:location>Kaseya Center</ev:location><ev:startdate>2026-03-01T01:00:00Z</ev:startdate></item>
<item><title>No date</title><link>https://www.kaseyacenter.com/events/detail/nodate</link></item></channel></rss>`;
  const opts = { tz: 'America/New_York', types: ['concert', 'sports', 'arts', 'community'], defaultType: 'sports', today: '2026-10-27', drop: /all-access tour/i };
  assert.deepEqual(parseRssEvents(xml, opts), [
    { venue: 'Kaseya Center', title: 'Young Miko', date: '2026-10-28', time: '20:00', url: 'https://www.kaseyacenter.com/events/detail/young-miko', type: 'concert' },
    { venue: 'The Parker', title: 'The Carpenters Songbook', date: '2026-10-28', time: '19:30', url: 'https://www.browardcenter.org/events/detail/carpenters', type: 'concert' },
  ]);
  assert.deepEqual(parseRssEvents(xml, { ...opts, venue: 'Kaseya Center', venues: /kaseya/i }).map((e) => `${e.venue}|${e.title}`), ['Kaseya Center|Young Miko']);
});

test('parseRssEvents: an XML &apos; in a title becomes an apostrophe', () => {
  const xml = `<rss><channel><item><title>Disney&apos;s Beauty and the Beast</title><link>https://x/y</link><ev:location>The Broward Center</ev:location><ev:startdate>2027-04-06T23:30:00Z</ev:startdate></item></channel></rss>`;
  const [ev] = parseRssEvents(xml, { venue: 'Broward Center', tz: 'America/New_York', today: '2026-10-27' });
  assert.equal(ev.title, "Disney's Beauty and the Beast"); assert.equal(ev.time, '19:30');
  const em = parseRssEvents(xml.replace('Disney&apos;s Beauty and the Beast', 'Handel&apos;s &lt;em&gt;Messiah&lt;/em&gt;'), { venue: 'Broward Center', tz: 'America/New_York', today: '2026-10-27' });
  assert.equal(em[0].title, "Handel's Messiah");
  const gone = parseRssEvents(xml.replace('Disney&apos;s', 'Cancelled: Disney&apos;s'), { venue: 'Broward Center', tz: 'America/New_York', today: '2026-10-27' });
  assert.equal(gone.length, 0);
});

test('feedSources: a venue calendar that failed is marked for the safety net, leading or secondary; one whose site answered is not', async () => {
  const realFetch = globalThis.fetch, K = Symbol.for('here.events/failedHost'), realCheck = globalThis[K];
  globalThis.fetch = async () => ({ ok: false, status: 406, text: async () => '' });
  globalThis[K] = (host) => host === 'www.a.org';
  const err = console.error; console.error = () => {};
  try {
    const feed = (url, more = {}) => ({ type: 'concert', feed: { kind: 'rss', url, ...more } });
    const city = { types: [], venues: { A: feed('https://www.a.org/events/rss'), B: feed('https://www.b.org/events/rss'), C: feed('https://www.a.org/other', { secondary: true }) },
      feeds: [{ kind: 'rss', label: 'Wide', url: 'https://www.w.org/rss' }, { kind: 'rss', label: 'Pinned', url: 'https://www.p.org/rss', venue: 'B' }] };
    feedFailedVenues.clear();
    for (const t of feedSources(city, 'ua')) assert.deepEqual(await t(), []);
    assert.deepEqual([...feedFailedVenues], ['A', 'C']);
    assert.deepEqual([...feedQuietVenues], [['B', ['https://www.b.org/events/rss', 'https://www.p.org/rss']]]);
    assert.deepEqual([...feedQuietSites], [['https://www.w.org/rss', 'Wide']]);
  } finally { globalThis.fetch = realFetch; globalThis[K] = realCheck; console.error = err; feedFailedVenues.clear(); feedQuietVenues.clear(); feedQuietSites.clear(); }
});

test('mapDicePage: the upcoming section at local clocks, sold out, same-night ends, drop; no data throws', () => {
  const ev = (id, name, start, end, status, tz = 'America/Los_Angeles') => ({ id, name, status, dates: { timezone: tz, event_start_date: start, event_end_date: end }, venues: [{ name: 'The Sunset Tavern' }] });
  const page = (sections) => `<html><script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ props: { pageProps: { profile: { venue: { name: 'The Sunset Tavern' }, sections } } } })}</script></html>`;
  const html = page([
    { key: 'upcoming', events: [
      ev('6a6a5bbe760a37000111c4b3', 'Tagua Tagua, Orlas', '2026-11-04T20:00:00-08:00', '2026-11-04T23:00:00-08:00', 'on-sale'),
      ev('6a6a5bbe760a37000111c4b4', 'Late Set &amp; Friends', '2026-11-05T23:30:00-08:00', '2026-11-06T02:00:00-08:00', 'sold-out'),
      ev('6a6a5bbe760a37000111c4b5', 'Moved Show', '2026-11-07T19:00:00-08:00', null, 'postponed'),
      ev('6a6a5bbe760a37000111c4b6', 'Gift Card', '2026-11-08T19:00:00-08:00', null, 'on-sale'),
      ev('6a6a5bbe760a37000111c4b7', 'Chicago Night', '2026-11-09T21:00:00-06:00', null, 'on-sale', 'America/Chicago'),
    ] },
    { key: 'past', events: [ev('6a6a5bbe760a37000111c4b8', 'Old Show', '2026-10-01T20:00:00-07:00', null, 'on-sale')] },
  ]);
  const rows = mapDicePage(html, { venue: 'Sunset Tavern', drop: /gift card/i, type: 'concert' });
  assert.deepEqual(rows, [
    { venue: 'Sunset Tavern', title: 'Tagua Tagua, Orlas', date: '2026-11-04', time: '20:00', url: 'https://dice.fm/event/6a6a5bbe760a37000111c4b3', end: '23:00', type: 'concert' },
    { venue: 'Sunset Tavern', title: 'Late Set & Friends', date: '2026-11-05', time: '23:30', url: 'https://dice.fm/event/6a6a5bbe760a37000111c4b4', soldOut: true, type: 'concert' },
    { venue: 'Sunset Tavern', title: 'Moved Show', date: '2026-11-07', time: '19:00', url: 'https://dice.fm/event/6a6a5bbe760a37000111c4b5', status: 'postponed', type: 'concert' },
    { venue: 'Sunset Tavern', title: 'Chicago Night', date: '2026-11-09', time: '21:00', url: 'https://dice.fm/event/6a6a5bbe760a37000111c4b7', type: 'concert' },
  ]);
  assert.throws(() => mapDicePage('<html>Just a moment...</html>', { label: 'Sunset Tavern' }), /no event data/);
  assert.deepEqual(mapDicePage(page([{ key: 'upcoming', events: [] }]), { venue: 'X' }), []);
});

const MUSE_LOC = [{ isEnabled: true, location: { name: 'The Muse Whiskey & Coffee', city: 'Everett' } }];
const pm = (o) => ({ startAt: '2026-11-24', endAt: null, startTime: null, endTime: null, isAllDay: false, isRecurring: false, recurringType: 'custom', isMonday: false, isTuesday: false, isWednesday: false, isThursday: false, isFriday: false, isSaturday: false, isSunday: false, status: 'active', isSecret: false, eventTimeDescription: '', calendarEventPageUrl: '/events#section-3143082', externalLinkUrl: null, calendarEventRecurringExceptions: [], calendarEventSelectedLocations: MUSE_LOC, ...o });
const MUSE = [
  pm({ id: 408915, name: 'Prohibition Night', startAt: '2024-07-15', startTime: 61200, endTime: 79200, isRecurring: true, isMonday: true, eventTimeDescription: 'Weekly Mon 07/15/2024 17:00:00 - 22:00:00' }),
  pm({ id: 454938, name: 'Waikiki Wednesday', startAt: '2024-10-09', startTime: 61200, endTime: 79200, isRecurring: true, isWednesday: true, eventTimeDescription: 'Weekly Wed 10/09/2024 17:00:00 - 22:00:00' }),
  pm({ id: 521508, name: 'Shut Up and Write!', startAt: '2025-01-27', startTime: 36000, endTime: 41400, isRecurring: true, isMonday: true, isFriday: true, eventTimeDescription: 'Weekly Mon/Fri 01/27/2025 10:00:00 - 11:30:00', externalLinkUrl: 'https://www.meetup.com/shutupandwritesnohomishcounty/events/305349093/' }),
  pm({ id: 769413, name: 'Thursday Movie Nights', startAt: '2026-06-11', isAllDay: true, isRecurring: true, isThursday: true, eventTimeDescription: 'Weekly Thu 06/11/2026', externalLinkUrl: 'https://www.exploretock.com/the-muse-whiskey-coffee-everett' }),
  pm({ id: 875837, name: 'Thanksgiving Centerpiece Workshop', startAt: '2026-11-24', endAt: '2026-11-24', startTime: 61200, endTime: 68400, eventTimeDescription: '11/24/2026 17:00:00 - 19:00:00', externalLinkUrl: 'https://www.exploretock.com/the-muse-whiskey-coffee-everett/event/628614/thanksgiving-centerpiece-workshop' }),
  pm({ id: 872211, name: 'Cocktail Class', startAt: '2026-11-29', endAt: '2026-11-29', startTime: 54000, endTime: 64800, eventTimeDescription: '11/29/2026 15:00:00 - 18:00:00', externalLinkUrl: 'https://www.exploretock.com/the-muse-whiskey-coffee-everett/event/628635/cocktail-class-102' }),
];
const MUSE_OPTS = { venue: 'The Muse', base: 'https://www.thewhiskeymuse.com/events', today: '2026-11-24', until: '2027-01-05', type: 'bar' };

test('popmenuSections finds the calendar section in the page data, not the other sections', () => {
  const html = '{"CustomPageSection:5052456":{"__typename":"CustomPageSection","id":5052456,"sectionType":"text_box_section"},"CustomPageSection:3143082":{"__typename":"CustomPageSection","calendarEventView":"timeline","id":3143082,"sectionType":"calendar_event_section"},"CustomPageSection:3143083":{"__typename":"CustomPageSection","sectionType":"gallery_section"}}';
  assert.deepEqual(popmenuSections(html), ['3143082']);
  assert.deepEqual(popmenuSections('<html>Just a moment...</html>'), []);
});

test('mapPopmenuEvents: one-offs on their day and clock, weekly events from today on, never from their first date', () => {
  const { events, skipped } = mapPopmenuEvents(MUSE, MUSE_OPTS);
  assert.deepEqual(skipped, []);
  const by = (t) => events.filter((e) => e.title === t);
  assert.deepEqual(by('Thanksgiving Centerpiece Workshop'), [{ venue: 'The Muse', title: 'Thanksgiving Centerpiece Workshop', date: '2026-11-24', time: '17:00', url: 'https://www.exploretock.com/the-muse-whiskey-coffee-everett/event/628614/thanksgiving-centerpiece-workshop', end: '19:00', type: 'bar' }]);
  assert.deepEqual(by('Cocktail Class').map((e) => [e.date, e.time, e.end]), [['2026-11-29', '15:00', '18:00']]);
  assert.deepEqual(by('Shut Up and Write!').map((e) => e.date), ['2026-11-27', '2026-11-30', '2026-12-04', '2026-12-07', '2026-12-11', '2026-12-14', '2026-12-18', '2026-12-21', '2026-12-25', '2026-12-28', '2027-01-01', '2027-01-04']);
  assert.ok(by('Shut Up and Write!').every((e) => e.time === '10:00' && e.end === '11:30' && e.url.startsWith('https://www.meetup.com/')));
  assert.deepEqual(by('Thursday Movie Nights').map((e) => [e.date, e.time, e.end]), [['2026-11-26', '', undefined], ['2026-12-03', '', undefined], ['2026-12-10', '', undefined], ['2026-12-17', '', undefined], ['2026-12-24', '', undefined], ['2026-12-31', '', undefined]]);
  assert.deepEqual(by('Prohibition Night').map((e) => e.date), ['2026-11-30', '2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04']);
  assert.equal(by('Prohibition Night')[0].url, 'https://www.thewhiskeymuse.com/events#section-3143082');
  assert.ok(events.every((e) => e.date >= '2026-11-24' && e.date <= '2027-01-05'));
});

test('mapPopmenuEvents: drop, skipped dates, an ended series, other locations, inactive and secret events, a run, a show past midnight, a monthly repeat', () => {
  const extra = [
    pm({ id: 1, name: 'Trivia', startAt: '2026-01-06', startTime: 68400, isRecurring: true, isTuesday: true, eventTimeDescription: 'Weekly Tue', calendarEventRecurringExceptions: [{ exceptionAt: '2026-12-01' }, { exceptionAt: '2026-12-08T00:00:00-08:00' }], endAt: '2026-12-15' }),
    pm({ id: 2, name: 'Wine Club', startAt: '2026-01-03', isRecurring: true, recurringType: 'monthly', eventTimeDescription: 'Monthly on the first Saturday' }),
    pm({ id: 3, name: 'Closed Night', startTime: 61200, status: 'inactive' }),
    pm({ id: 4, name: 'Staff Party', startTime: 61200, isSecret: true }),
    pm({ id: 5, name: 'Lynnwood Jazz', startAt: '2026-12-05', startTime: 72000, calendarEventSelectedLocations: [{ isEnabled: true, location: { name: 'Blazing Onion Lynnwood', city: 'Lynnwood' } }] }),
    pm({ id: 6, name: 'Holiday Market', startAt: '2026-12-11', endAt: '2026-12-13', startTime: 39600 }),
    pm({ id: 7, name: 'Summer Fest', startAt: '2026-06-01', endAt: '2026-08-31', startTime: 39600 }),
    pm({ id: 8, name: 'Untimed Weekly', startAt: '2026-11-03', isRecurring: true, eventTimeDescription: 'Weekly Tue 11/03/2026' }),
    pm({ id: 9, name: 'Late Night Dance Party', startAt: '2026-11-28', endAt: '2026-11-29', startTime: 85500, endTime: 10800, eventTimeDescription: '11/28/2026 23:45:00 - 11/29/2026 03:00:00' }),
  ];
  const { events, skipped } = mapPopmenuEvents([...MUSE, ...extra], { ...MUSE_OPTS, drop: /^(waikiki wednesday|prohibition night)$/i, location: /everett/i });
  const titles = new Set(events.map((e) => e.title));
  assert.ok(!titles.has('Waikiki Wednesday') && !titles.has('Prohibition Night'));
  assert.deepEqual(events.filter((e) => e.title === 'Trivia').map((e) => e.date), ['2026-11-24', '2026-12-15']);
  assert.deepEqual(skipped, ['Wine Club']);
  for (const t of ['Closed Night', 'Staff Party', 'Lynnwood Jazz', 'Summer Fest']) assert.ok(!titles.has(t), t);
  assert.deepEqual(events.filter((e) => e.title === 'Holiday Market').map((e) => e.date), ['2026-12-11', '2026-12-12', '2026-12-13']);
  assert.deepEqual(events.filter((e) => e.title === 'Late Night Dance Party').map((e) => [e.date, e.time, e.end]), [['2026-11-28', '23:45', undefined]]);
  assert.deepEqual(events.filter((e) => e.title === 'Untimed Weekly').map((e) => e.date).slice(0, 2), ['2026-11-24', '2026-12-01']);
});

test('mapPopmenuEvents: `rename` takes a promoter\'s "X Presents" off the title, drop then sees the cleaned title', () => {
  const list = [
    pm({ id: 1, name: 'SOBATL Presents Global Ringo with Pepper Davis', startAt: '2026-11-27', endAt: '2026-11-27', startTime: 68400 }),
    pm({ id: 2, name: 'EAR Productions, DJ EU & JB Entertainment Present Noreh', startAt: '2026-12-18', endAt: '2026-12-18', startTime: 68400 }),
    pm({ id: 3, name: 'Caleb Lee Hutchinson: Long Line of Losers Tour', startAt: '2026-12-11', endAt: '2026-12-11', startTime: 68400 }),
    pm({ id: 4, name: 'SOBATL Presents Private Event', startAt: '2026-12-12', endAt: '2026-12-12', startTime: 68400 }),
  ];
  const { events } = mapPopmenuEvents(list, { ...MUSE_OPTS, rename: [[/^[^:]*?\bpresents?\s+/i, '']], drop: /^private event$/i });
  assert.deepEqual(events.map((e) => e.title), ['Global Ringo with Pepper Davis', 'Noreh', 'Caleb Lee Hutchinson: Long Line of Losers Tour']);
});

test('feedSources: a paused kind (DICE) makes no call and leaves its venue quiet, so its last rows are kept', async () => {
  assert.ok(PAUSED_KINDS.has('dice'));
  const realFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error('no call expected'); };
  feedQuietVenues.clear(); feedQuietSites.clear(); feedFailedVenues.clear();
  try {
    const city = { types: [{ key: 'concert' }], venues: { 'Soda Bar': { type: 'concert', feed: { kind: 'dice', url: 'https://dice.fm/venue/soda-bar-x' } } }, feeds: [{ kind: 'dice', url: 'https://dice.fm/venue/club-y', label: 'Club Y' }] };
    for (const t of feedSources(city, 'ua')) assert.deepEqual(await t(), []);
    assert.equal(calls, 0);
    assert.deepEqual(feedQuietVenues.get('Soda Bar'), ['https://dice.fm/venue/soda-bar-x']);
    assert.equal(feedQuietSites.get('https://dice.fm/venue/club-y'), 'Club Y');
    assert.equal(feedFailedVenues.size, 0);
  } finally { globalThis.fetch = realFetch; feedQuietVenues.clear(); feedQuietSites.clear(); }
});

test('cffi-fetch.py is run with curl_cffi named on the uv command line, not in the file', () => {
  const args = cffiArgs('/x/cffi-fetch.py', ['https://a.test/']);
  assert.deepEqual(args.slice(0, 2), ['run', '--quiet']);
  assert.equal(args[args.indexOf('--with') + 1], 'curl_cffi>=0.7');
  assert.deepEqual(args.slice(-2), ['/x/cffi-fetch.py', 'https://a.test/']);
});

const cffiScript = fileURLToPath(new URL('./cffi-fetch.py', import.meta.url));
test('cffi-fetch.py starts with that command line', { skip: !existsSync(cffiScript) ? 'no cffi-fetch.py in this site' : spawnSync('uv', ['--version']).error ? 'no uv here' : false, timeout: 180000 }, () => {
  const script = cffiScript;
  const r = spawnSync('uv', cffiArgs(script, []), { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), {});
});

test('parseTixbyEvents (Coliseo): the start on the city clock, a meet and greet or sound check before the show left out, two shows a day kept, past and dropped ones out', () => {
  const list = [{ _id: 'a', name: 'Luis Fonsi', listingUrl: '/fonsi' }, { _id: 'b', name: 'Monster Jam', listingUrl: '/mj' }, { _id: 'c', name: 'Old', listingUrl: '/old' }, { _id: 'd', name: 'Abonados 2027', listingUrl: '/ab' }];
  const at = (...d) => [d.map((startDate) => ({ startDate }))];
  const dates = [{ _id: 'a', performances: at('2027-02-21T00:30:00.000Z', '2027-02-20T22:30:00.000Z', '2027-02-20T23:00:00.000Z') }, { _id: 'b', performances: at('2027-10-30T17:00:00.000Z', '2027-10-30T23:00:00.000Z') }, { _id: 'c', performances: at('2026-01-01T00:00:00.000Z') }, { _id: 'd', performances: at('2027-01-02T00:00:00.000Z') }];
  const html = `<script>\nconst events = ${JSON.stringify(list)};\nconst EVENTS = ${JSON.stringify(dates)};\n</script>`;
  const evs = parseTixbyEvents(html, { venue: 'Coliseo', tz: 'America/Puerto_Rico', base: 'https://c.pr/', drop: /abonados/i, today: '2026-12-27' });
  assert.deepEqual(evs.map((e) => `${e.title}|${e.date} ${e.time}|${e.url}`), ['Luis Fonsi|2027-02-20 20:30|https://c.pr/fonsi', 'Monster Jam|2027-10-30 13:00|https://c.pr/mj', 'Monster Jam|2027-10-30 19:00|https://c.pr/mj']);
  assert.deepEqual(parseTixbyEvents('<html></html>', { venue: 'Coliseo' }), []);
});
test('parseCarbonhouseList: the JSON-wrapped list, the tagline after the title', () => {
  const card = (t, tag) => `<div class="eventItem entry"><div class="date">Apr 18 , 2027</div><h3 class="title "><a href="https://m.pr/${t}" title="More Info">${t}</a></h3>${tag ? `<h4 class="tagline">\n ${tag}\t</h4>` : ''}</div>`;
  const cards = parseCarbonhouseList(JSON.stringify(card('Bulin', 'World Tour') + card('Divino', '')), 'https://m.pr/');
  assert.deepEqual(cards.map((c) => [c.title, c.dateText, c.href]), [['Bulin: World Tour', 'Apr 18 , 2027', 'https://m.pr/Bulin'], ['Divino', 'Apr 18 , 2027', 'https://m.pr/Divino']]);
});

test('parseCbaPrograma: every showing, private and past ones out, a refused ticket host sent to the theatre', () => {
  const data = { events: [{ title: 'Rocky  in Concert', ticketUrl: 'https://tcpr.com/x', schedules: [{ date: '2027-01-30', time: '19:30' }, { date: '2026-01-30', time: '19:30' }] }, { title: 'Clásico 6', ticketUrl: 'https://www.ticketera.com/e/6?a=1', schedules: [{ date: '2027-01-16', time: '' }] }, { title: 'Privado', private: true, schedules: [{ date: '2027-02-01', time: '' }] }, { title: 'VIP Pass: Fest', schedules: [{ date: '2027-02-01' }] }] };
  const evs = parseCbaPrograma(data, { venue: 'CBA', feed: { noLink: /tcpr\.com$/, drop: /\bpass\b/i }, link: 'https://cba.pr/', today: '2026-12-27' });
  assert.deepEqual(evs.map((e) => `${e.title}|${e.date} ${e.time}|${e.url}`), ['Rocky in Concert|2027-01-30 19:30|https://cba.pr/', 'Clásico 6|2027-01-16 |https://www.ticketera.com/e/6']);
});
test('wixCardDates + parseWixCards: Spanish and English months, a run gets its clock on the first day only', () => {
  assert.deepEqual(wixCardDates('Ene. 16, 2027'), ['2027-01-16']);
  assert.deepEqual(wixCardDates('Feb 28 - Mar 1, 2027'), ['2027-02-28', '2027-03-01']);
  assert.deepEqual(wixCardDates('Desde el 6 de noviembre de 2026'), []);
  const el = (c, inner) => `<div id="comp-${c}__item-a1" class="x">${inner}</div>`;
  const html = el('box', '') + el('d', '<p><span>Feb 19 - 20, 2027</span></p>') + el('t', '<p>8:30 PM</p>') + el('h', '<h4><span>Pedro &amp; Navaja</span><br> &nbsp;</h4>') + el('b', '<a target="_blank" href="https://shop.t.com/e?_gl=1">Boletos</a>');
  assert.deepEqual(parseWixCards(html, { venue: 'C', link: 'https://c.pr/' }), [{ venue: 'C', title: 'Pedro & Navaja', date: '2027-02-19', time: '20:30', url: 'https://shop.t.com/e' }, { venue: 'C', title: 'Pedro & Navaja', date: '2027-02-20', time: '', url: 'https://shop.t.com/e' }]);
});
test('parsePrTicket: the list inside the page, one venue, no made-up midnight, cancelled out', () => {
  const ev = (title, venue, start, has_time, status = 'on_sale') => ({ slug: 's', title, venue, dates: [{ start, has_time }], status, url: `https://p.com/${title}`, address: { venue } });
  const html = `x "events":[] y {"categories":[],"events":${JSON.stringify([ev('A ]"}', 'Moneró Café', '2027-04-25T16:30:00-04:00', true), ev('B', 'Moneró Café', '2027-04-26T00:00:00-04:00', false, 'sold_out'), ev('C', 'Tapia', '2027-04-25T16:30:00-04:00', true), ev('D', 'Moneró Café', '2027-04-25T16:30:00-04:00', true, 'cancelled')])}} "z"`;
  assert.deepEqual(parsePrTicket(html, { venue: 'M', feed: { match: /moner/i } }).map((e) => [e.title, e.date, e.time, !!e.soldOut]), [['A ]"}', '2027-04-25', '16:30', false], ['B', '2027-04-26', '', true]]);
});
test('runDates: date lists across months, a printed duplicate once, an impossible day out', () => {
  assert.deepEqual(runDates('January 30, 31& Feb 4, 4', 2027), ['2027-01-30', '2027-01-31', '2027-02-04']);
  assert.deepEqual(runDates('February 28, 30', 2027), ['2027-02-28']);
});
test('parseRuns: every performance, and a trilogy split into its plays by weekday', () => {
  const item = /<h2>(?=<strong>)/; const title = /^<strong>([\s\S]*?)<\/h2>/;
  const html = '<h2><strong>Futz</strong></h2><i>May 27 - June 6, 2027</i><p>Thursdays / Fridays at 7 p.m. HST</p><br>May 27, 28 &amp; June 3<p>Sundays at 2 p.m. HST</p>May 30 &amp; June 6 BUY TICKETS'
    + '<h2><strong>Trilogy</strong></h2><i>January 21 - 24, 2027</i> PERFORMANCE DATES Thursdays / Fridays at 7 p.m. HST January 21, 22 Sundays at 2 p.m. HST January 24 (No show February 14) One : Thursdays at 7pm &amp; Sundays at 2 p.m. Two : Fridays at 7pm &amp; Sundays at 4:30 p.m. BUY';
  const rows = parseRuns(html, { item, title, venue: 'K', base: 'https://k.org/s' });
  assert.deepEqual(rows.map((e) => `${e.date} ${e.time} ${e.title}`), ['2027-05-27 19:00 Futz', '2027-05-28 19:00 Futz', '2027-06-03 19:00 Futz', '2027-05-30 14:00 Futz', '2027-06-06 14:00 Futz',
    '2027-01-21 19:00 One', '2027-01-22 19:00 Two', '2027-01-24 14:00 One', '2027-01-24 16:30 Two']);
  const crawl = parseRuns('x content="since 2012! 2027 dates: Dec 4, 11, &amp; 18 Join"', { item: /content="/, name: 'Crawl', dates: /(20\d\d) dates: ([A-Z][a-z]+ [\d, &]+)/, venue: 'S', base: 'https://s.org/' });
  assert.deepEqual(crawl.map((e) => [e.title, e.date]), [['Crawl 2027', '2027-12-04'], ['Crawl 2027', '2027-12-11'], ['Crawl 2027', '2027-12-18']]);
});
test('cards more: the clock from the section a card links to', () => {
  const html = '<div class="c"><a href="https://t.co/1">Buy</a><a href="#ann">More</a><h3>Ann</h3><h4>June 3, 2027</h4></div><section id="ann">Doors: 6:30 pm Show: 7:00 pm</section><section id="bob">Show: 9 pm</section>';
  const [e] = cardsWithMore(html, { item: /<div class="c">/, title: /href="(https[^"]+)"[\s\S]*?<h3>([^<]+)/, when: /<h4>([^<]+)/, more: { link: /href="#([^"]+)"/, clock: /Show:\s*(\d{1,2}(?::\d{2})?\s*[ap]\.?m)/i }, venue: 'B' });
  assert.deepEqual([e.date, e.time], ['2027-06-03', '19:00']);
});
test('datedDays: one row a day, past days out', () => {
  assert.deepEqual(datedDays({ title: 'F', from: '2027-01-21', to: '2027-01-24', url: 'u' }, 'V', '2027-01-23').map((e) => e.date), ['2027-01-23', '2027-01-24']);
});

test('an Event Booking upcoming list becomes rows: one per day of a bonspiel, the clock on a one-day event, sold out at capacity', () => {
  const html = `
  <div class="eb-event"><div class="eb-box-heading clearfix"><h2 class="eb-event-title pull-left">
    <a href="/index.php/component/eventbooking/events/bonspiels/293-open-spiel-2026" title="x" class="eb-event-title-link"> Fly your broom to the DCC Halloween Bonspiel </a></h2></div>
    <table><tr class="eb-event-property"><td class="eb-event-property-label"> Event Date </td><td class="eb-event-property-value"> 10-24-2026 </td></tr>
    <tr class="eb-event-property"><td class="eb-event-property-label"> Event End Date </td><td class="eb-event-property-value"> 10-25-2026 </td></tr>
    <tr class="eb-event-property"><td class="eb-event-property-label"> Capacity </td><td class="eb-event-property-value"> 48 </td></tr>
    <tr class="eb-event-property"><td class="eb-event-property-label"> Registered </td><td class="eb-event-property-value"> 48 </td></tr>
    <tr class="eb-event-property"><td class="eb-event-property-label"> Available place </td><td class="eb-event-property-value"> 0 </td></tr></table></div>
  <div class="eb-event"><h2 class="eb-event-title pull-left"><a href="/index.php/events/300-learn-to-curl" class="eb-event-title-link">Learn to Curl</a></h2>
    <table><tr class="eb-event-property"><td class="eb-event-property-label">Event Date</td><td class="eb-event-property-value">11-02-2026 07:00 PM</td></tr>
    <tr class="eb-event-property"><td class="eb-event-property-label">Capacity</td><td class="eb-event-property-value">24</td></tr>
    <tr class="eb-event-property"><td class="eb-event-property-label">Available place</td><td class="eb-event-property-value">9</td></tr></table></div>
  <div class="eb-event"><h2 class="eb-event-title pull-left"><a href="/index.php/events/301-membership" class="eb-event-title-link">2026-27 Membership</a></h2>
    <table><tr class="eb-event-property"><td class="eb-event-property-label">Event Date</td><td class="eb-event-property-value">09-01-2026</td></tr></table></div>`;
  const evs = parseEventBooking(html, { venue: 'Midwest', base: 'https://denvercurlingclub.com', drop: /membership/i, type: 'sports', types: ['sports'], today: '2026-10-22' });
  assert.deepEqual(evs, [
    { venue: 'Midwest', title: 'Fly your broom to the DCC Halloween Bonspiel', date: '2026-10-24', time: '', url: 'https://denvercurlingclub.com/index.php/component/eventbooking/events/bonspiels/293-open-spiel-2026', type: 'sports', soldOut: true },
    { venue: 'Midwest', title: 'Fly your broom to the DCC Halloween Bonspiel', date: '2026-10-25', time: '', url: 'https://denvercurlingclub.com/index.php/component/eventbooking/events/bonspiels/293-open-spiel-2026', type: 'sports', soldOut: true },
    { venue: 'Midwest', title: 'Learn to Curl', date: '2026-11-02', time: '19:00', url: 'https://denvercurlingclub.com/index.php/events/300-learn-to-curl', type: 'sports' },
  ]);
  assert.deepEqual(ebDate('2026-10-24 19:30'), { date: '2026-10-24', time: '19:30' });
  assert.deepEqual(ebDate('Sat, 11-14-2026 7:30 pm'), { date: '2026-11-14', time: '19:30' });
  assert.deepEqual(ebDate('06-30-27 12:00 am'), { date: '2027-06-30', time: '00:00' });
  assert.deepEqual(ebDate('Wed, 07-01-2026'), { date: '2026-07-01', time: '' });
  assert.deepEqual(ebDate('Jan 15 2027 5:00 pm'), { date: '2027-01-15', time: '17:00' });
  assert.deepEqual(ebDate('Fri, January 15, 2027'), { date: '2027-01-15', time: '' });
  assert.equal(ebDate('next week'), null);
  assert.deepEqual(dayRange('2026-12-30', '2027-01-02'), ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
  assert.deepEqual(dayRange('2026-10-01', '2026-12-01'), []);
});

test('Curling I/O cards: the days in the title, else Starts to Ends, else the title day that is the Ends day; 0 spots is sold out; no start day is left out', () => {
  const card = (href, title, ...lines) => `<article><h2><a href="${href}">${title}</a></h2>${lines.map((l) => `<p>${l}</p>`).join('')}</article>`;
  const html = [
    card('/bonspiels/1-fur-rendezvous', '70th Annual Fur Rendezvous Bonspiel: Feb 25-28, 2027', 'Ends Mar 28, 2027', '55 spots left', 'Starts on Feb 25, 2027'),
    card('/bonspiels/2-frost', 'Frost Froth &amp; Flannel Outdoor Bonspiel', 'Ends Jan 10, 2027', '6 spots left', 'Starts on Jan 8, 2027'),
    card('/programs/3-ltc', 'Learn to Curl - 01/02/27, 2pm', 'Ends Jan 2, 2027', '0 spots left'),
    card('/classes/4-ltc', 'Learn To Curl - Level 1 [January 16, 2027]', 'Ends Jan 16, 2027', 'Sold out'),
    card('/programs/5-ltc', 'Feb 20th Learn to Curl', 'Ends Feb 20, 2027', '22 remaining'),
    card('/programs/6-old', 'Sep 20th Learn to Curl', 'Ends Sep 20, 2026', 'Closed'),
    card('/programs/7-series', 'Beginner Series', 'Ends Mar 30, 2027', 'Starts on Jan 12, 2027'),
    card('/programs/8-session', 'Session Registration (Winter 2026 - Fridays)', 'Ends Feb 26, 2027', '35 spots left'),
  ].join('');
  const evs = parseCurlingIo(html, { venue: 'V', base: 'https://club.example.org', type: 'sports', types: ['sports'], today: '2026-12-28' });
  assert.deepEqual(evs.map((e) => [e.title, e.date, e.time, e.url.replace('https://club.example.org', ''), !!e.soldOut]), [
    ...['25', '26', '27', '28'].map((d) => ['70th Annual Fur Rendezvous Bonspiel: Feb 25-28, 2027', `2027-02-${d}`, '', '/bonspiels/1-fur-rendezvous', false]),
    ...['08', '09', '10'].map((d) => ['Frost Froth & Flannel Outdoor Bonspiel', `2027-01-${d}`, '', '/bonspiels/2-frost', false]),
    ['Learn to Curl - 01/02/27, 2pm', '2027-01-02', '14:00', '/programs/3-ltc', true],
    ['Learn To Curl - Level 1 [January 16, 2027]', '2027-01-16', '', '/classes/4-ltc', true],
    ['Feb 20th Learn to Curl', '2027-02-20', '', '/programs/5-ltc', false],
    ['Beginner Series', '2027-01-12', '', '/programs/7-series', false],
  ]);
  assert.deepEqual(titleRange('Winter Classic: January 30 - February 1, 2027'), ['2027-01-30', '2027-02-01']);
  assert.equal(titleRange('Monday Night Open League'), null);
});

test('textDays: only the days written out, each with its own clock', () => {
  const now = new Date('2026-12-28T12:00:00Z');
  assert.deepEqual(textDays('February 26 &amp;27, 2027, 7pm', now), [{ date: '2027-02-26', time: '19:00' }, { date: '2027-02-27', time: '19:00' }]);
  assert.deepEqual(textDays('April 2 & 3, 7pm', now), [{ date: '2027-04-02', time: '19:00' }, { date: '2027-04-03', time: '19:00' }]);
  assert.deepEqual(textDays('March 19 & 20 2027 7pm', now).map((d) => d.date), ['2027-03-19', '2027-03-20']);
  assert.deepEqual(textDays('May 1 & 2, 2027, 7pm Saturday, 2pm Sunday', now), [{ date: '2027-05-01', time: '19:00' }, { date: '2027-05-02', time: '14:00' }]);
  assert.deepEqual(textDays('December 28, 2026, 7:07pm', now), [{ date: '2026-12-28', time: '19:07' }]);
});

test('pageDays: a run listed night by night on its own page keeps its gaps and its matinees', () => {
  const html = '<h1>Come From Away &#8211; Musical</h1><p>Event Dates:</p><p>Saturday, March 6, 2027 at 7:30 pm</p><p>Sunday, March 7, 2027 at 2:00 pm</p><p>Friday, March 12, 2027 at 7:30 pm</p><p>Sponsors:</p>';
  const feed = { title: /<h1[^>]*>([\s\S]*?)<\/h1>/, dates: /Event Dates:([\s\S]*?)Sponsors:/, venue: 'Hall', url: 'https://x.org/a' };
  assert.deepEqual(pageDays(html, feed).map((e) => [e.title, e.date, e.time]), [['Come From Away – Musical', '2027-03-06', '19:30'], ['Come From Away – Musical', '2027-03-07', '14:00'], ['Come From Away – Musical', '2027-03-12', '19:30']]);
  assert.deepEqual(pageDays('<h1>About</h1>', feed), []);
});

test('mapTribeEvents: rename tidies a title and ownPage links the event page, both only when asked', () => {
  const rows = [row('Glass Float Expo Event 2027 & Move Out', '2027-03-07 10:00:00', { website: 'https://radio.example/donate/', url: 'https://town.org/event/expo/' })];
  const plain = mapTribeEvents(rows, 'Hall');
  assert.deepEqual([plain[0].title, plain[0].url], ['Glass Float Expo Event 2027 & Move Out', 'https://radio.example/donate/']);
  const tidy = mapTribeEvents(rows, 'Hall', { rename: [[/ event 20\d\d & move out$/i, '']], ownPage: true });
  assert.deepEqual([tidy[0].title, tidy[0].url], ['Glass Float Expo', 'https://town.org/event/expo/']);
});

test('cards: an ISO day beside a 24-hour range keeps its start, an am/pm one is read as before', () => {
  assert.deepEqual(cardDates('2026-12-29 19:00 - 21:00'), [{ date: '2026-12-29', time: '19:00' }]);
  assert.deepEqual(cardDates('2026-12-29 07:00 - 09:00 PM'), [{ date: '2026-12-29', time: '19:00' }]);
  assert.deepEqual(cardDates('2026-12-29'), [{ date: '2026-12-29', time: '' }]);
});

test('textDays: the weekday of the next date does not claim the clock before it', () => {
  assert.deepEqual(textDays('Saturday, January 16, 2027 | 11 a.m.-1 p.m. Saturday, January 16, 2027 | 2-4 p.m.'), [{ date: '2027-01-16', time: '11:00' }, { date: '2027-01-16', time: '14:00' }]);
});

test('jsonld: a UTC start moves to the city clock only when the feed asks', () => {
  const html = '<script type="application/ld+json">{"@type":"Event","name":"Satsang","startDate":"2027-01-24T04:00:00.000Z"}</script>';
  assert.equal(parseJsonLdEvents(html, { venue: 'V', utcTo: 'America/Los_Angeles' })[0].date, '2027-01-23');
  assert.equal(parseJsonLdEvents(html, { venue: 'V', utcTo: 'America/Los_Angeles' })[0].time, '20:00');
  assert.equal(parseJsonLdEvents(html, { venue: 'V' })[0].date, '2027-01-24');
});

test('jsonld: a page whose event data has a backtick description and raw line breaks is read only when the feed asks', () => {
  const html = '<script type="application/ld+json">{"@type":"Event","name":"La boheme",\n"description": `He said "go"`,\n"startDate":"2027-04-22T19:30-08:00","eventStatus":"https://schema.org/EventScheduled\n","location":{"name":"Sydney Laurence Theatre"},"offers":{"price":"91.00", }}</script>';
  assert.deepEqual(parseJsonLdEvents(html, { loose: true }).map((e) => [e.venue, e.title, e.date, e.time]), [['Sydney Laurence Theatre', 'La boheme', '2027-04-22', '19:30']]);
  assert.deepEqual(parseJsonLdEvents(html), []);
});

test('eventLinks: links kept in a data block are found by the feed\'s own pattern', () => {
  const html = '{"event_url": "https://x.com/events/a", "venues":[{"venue_title": "Atwood"}]} {"event_url": "https://x.com/events/b", "venues":[{"venue_title": "Elsewhere"}]}';
  assert.deepEqual(eventLinks(html, /x\.com\/events\//, 'https://x.com/', /"event_url": "([^"]+)"(?:(?!"event_url")[\s\S])*?"venue_title": "Atwood/g), ['https://x.com/events/a']);
});

test('tribe showtimes: an all-day run becomes one row a day, each with that weekday\'s own show time', () => {
  const text = '<p>SATURDAY DOORS 6PM | PRECONCERT TALK 6:30PM | SHOW 7:30PM</p><p>SUNDAY DOORS 1:30PM | SHOW 3PM</p><p>SATURDAY TICKETS SUNDAY TICKETS</p>';
  assert.equal(showClock('DOORS 6PM | SHOW 7PM', '2027-05-14'), '19:00');
  const row = { title: 'The Sea', start_date: '2027-02-06 00:00:00', end_date: '2027-02-07 23:59:59', all_day: true, description: text, url: 'https://x.com/e' };
  assert.deepEqual(mapTribeEvents([row], 'Fox', { showtimes: true }).map((e) => [e.date, e.time]), [['2027-02-06', '19:30'], ['2027-02-07', '15:00']]);
  assert.deepEqual(mapTribeEvents([row], 'Fox').map((e) => [e.date, e.time]), [['2027-02-06', '']]);
  const typo = { ...row, start_date: '2027-06-04 07:00:00', end_date: '2027-06-04 09:00:00', all_day: false, description: 'DOORS 6PM | SHOW 7PM' };
  assert.deepEqual(mapTribeEvents([typo], 'Fox', { showtimes: true }).map((e) => [e.date, e.time]), [['2027-06-04', '19:00']]);
});

test('acfposts: date, clock and page from an event post, the clock taken out of the title', () => {
  assert.deepEqual(mapAcfPosts([{ post_title: 'Michael Blaustein - Bad Bad Boy Tour 9:30 p.m. show', EVENT_DATE: '2027/01/29', link: 'https://x.com/e', acf: { start_time: '9:30 PM' } }], { venue: 'Meyer Theatre' }), [{ venue: 'Meyer Theatre', title: 'Michael Blaustein - Bad Bad Boy Tour', date: '2027-01-29', time: '21:30', url: 'https://x.com/e' }]);
});

test('cards clocks: a card with two ticket buttons becomes two shows, one button stays one', () => {
  const card = (b) => `<div class="card"><a href="/e">x</a><h3>Jimmy Carr</h3><p>Nov 7, 2027 / 7pm</p>${b}</div>`;
  const opts = { item: '<div class="card">', title: /href="([^"]+)"[\s\S]*?<h3>([^<]+)</, when: /<p>([^<]+)</, clocks: />\s*(\d{1,2}(?::\d\d)?\s*[ap]m) Tickets/gi, venue: 'V' };
  assert.deepEqual(parseCards(card('<a>7pm Tickets</a><a>9:30pm Tickets</a>'), opts).map((e) => e.time), ['19:00', '21:30']);
  assert.deepEqual(parseCards(card('<a>Tickets</a>'), opts).map((e) => e.time), ['19:00']);
});
