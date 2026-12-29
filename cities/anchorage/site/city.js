(function (global) {
  'use strict';

  var NAHL = { league: 1148418, key: 'xtIvURA3zEEc4YZSaTDL', division: 81371 };
  var TEAMS = [
    { slug: 'wolverines', label: 'Wolverines', name: 'Anchorage Wolverines', abbr: 'ANC', re: /wolverines/i, sport: 'hockey', venue: 'Sullivan Arena', colors: ['#001727', '#9edfdf'],
      season: { kind: 'gamesheet', league: NAHL.league, key: NAHL.key, id: 523270, division: NAHL.division, leagueName: 'NAHL' }, form: { kind: 'gamesheet', league: NAHL.league, key: NAHL.key, id: 523270, division: NAHL.division },
      inject: { name: 'Anchorage Wolverines', url: 'https://tickets.anchoragewolverines.com/' },
      logo: 'https://imagedelivery.net/ErrQpIaCOWR-Tz51PhN1zA/e2be9bc9-a266-4ade-4dcf-ffd1901be200/256', schedule: 'https://www.anchoragewolverines.com/schedule/',
      club: 'Anchorage Wolverines', opens: 'mid-September', wiki: { title: 'Anchorage Wolverines' } },
    { slug: 'seawolves', label: 'Seawolves', name: 'Alaska Anchorage Seawolves', abbr: 'UAA', re: /seawolves/i, sport: 'hockey', venue: 'Avis Alaska Sports Complex', colors: ['#00583d', '#ffc425'],
      espn: { sport: 'hockey', league: 'mens-college-hockey', id: '1' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/ncaa/500/1.png', schedule: 'https://goseawolves.com/sports/mens-ice-hockey/schedule',
      club: 'University of Alaska Anchorage Seawolves Hockey', opens: 'early October', wiki: { title: "Alaska Anchorage Seawolves men's ice hockey", teamPage: true } },
  ];

  var VENUES = {
    'Sullivan Arena': {
      geo: [61.20439, -149.87342],
      capacity: 8751,
      type: 'sports',
      cssVar: '--v-sullivan',
      color: '#ea9a86',
      url: 'https://www.sullivanarena.com/',
      icon: 'marks/venues/anchoragewolverines.com.png',
      tm: { id: 'KovZpa2Xme', match: 'sullivan', fallbackUrl: 'https://www.sullivanarena.com/', exclude: /season tickets?|parking|suite|\btours?\b/i },
      alias: /sullivan arena|george m\.? sullivan/i,
    },
    'Alaska Airlines Center': {
      geo: [61.18859, -149.81418],
      capacity: 5000,
      type: 'sports',
      cssVar: '--v-aac',
      color: '#eacc86',
      url: 'https://thealaskaairlinescenter.com/events-tickets/calendar/',
      icon: 'marks/venues/thealaskaairlinescenter.com.png',
      tm: { id: 'KovZ917AAK7', match: 'alaska airlines', fallbackUrl: 'https://thealaskaairlinescenter.com/events-tickets/calendar/', exclude: /season tickets?|parking|suite|\btours?\b/i },
      alias: /alaska airlines (center|arena)/i,
    },
    'Egan Center': {
      geo: [61.21758, -149.89254],
      capacity: 2540,
      type: 'community',
      cssVar: '--v-egan',
      color: '#d6ea86',
      tm: { id: 'KovZpZAdE17A', match: 'egan', exclude: /parking|\btours?\b/i },
      alias: /egan (civic and convention )?center|william a\.? egan/i,
    },
    "Dena'ina Center": {
      geo: [61.21528, -149.89454],
      capacity: 5000,
      type: 'community',
      cssVar: '--v-denaina',
      color: '#a4ea86',
      tm: { id: 'KovZpa4see', match: 'dena', exclude: /parking|\btours?\b/i },
      alias: /dena'?ina (civic and convention )?center/i,
    },
    'Atwood Concert Hall': {
      geo: [61.21706, -149.89435],
      capacity: 2000,
      type: 'arts',
      cssVar: '--v-atwood',
      color: '#86ea9a',
      url: 'https://alaskapac.org/events',
      icon: 'marks/venues/alaskapac.org.png',
      tm: { id: 'KovZpZAJIekA', match: 'atwood', fallbackUrl: 'https://alaskapac.org/events', exclude: /parking|\btours?\b|season (tickets?|package)/i, secondary: true },
      alias: /atwood (concert )?hall/i,
    },
    'Discovery Theatre': {
      geo: [61.21645, -149.8948],
      capacity: 700,
      type: 'arts',
      cssVar: '--v-discovery',
      color: '#86eacc',
      url: 'https://alaskapac.org/events',
      icon: 'marks/venues/alaskapac.org.png',
      tm: { id: 'KovZ917AixV', match: 'discovery', fallbackUrl: 'https://alaskapac.org/events', exclude: /parking|\btours?\b|season (tickets?|package)/i, secondary: true },
      alias: /discovery theat(er|re)/i,
    },
    'Sydney Laurence Theatre': {
      geo: [61.2169, -149.86819],
      capacity: 340,
      type: 'arts',
      cssVar: '--v-sydney',
      color: '#86d6ea',
      url: 'https://alaskapac.org/events',
      icon: 'marks/venues/alaskapac.org.png',
      tm: { id: 'Z7r9jZadYM', match: 'sydney laurence', fallbackUrl: 'https://alaskapac.org/events', exclude: /parking|\btours?\b|season (tickets?|package)/i, secondary: true },
      alias: /sydney laurence/i,
    },
    'Avis Alaska Sports Complex': {
      geo: [61.198, -149.81149],
      capacity: 800,
      type: 'sports',
      cssVar: '--v-avis',
      color: '#86a4ea',
      url: 'https://goseawolves.com/sports/mens-ice-hockey/schedule',
      icon: 'marks/venues/goseawolves.com.png',
      tm: { id: 'Z7r9jZa7sF', match: 'avis alaska', fallbackUrl: 'https://goseawolves.com/sports/mens-ice-hockey/schedule', exclude: /season tickets?|parking/i },
      alias: /avis alaska|seawolf sports complex/i,
    },
    "Koot's": {
      geo: [61.1877, -149.88901],
      capacity: 1000,
      type: 'concert',
      cssVar: '--v-koots',
      color: '#9a86ea',
      url: 'https://koots.com/events',
      icon: 'marks/venues/koots.com.png',
      tm: { id: 'Z7r9jZa7P4', match: 'koot', fallbackUrl: 'https://koots.com/events', exclude: /parking/i },
      alias: /koot'?s|chilkoot charlie'?s/i,
    },
    'Bear Tooth Theatrepub': {
      geo: [61.19584, -149.90727],
      capacity: 400,
      type: 'concert',
      cssVar: '--v-beartooth',
      color: '#eab486',
      url: 'https://www.beartoothak.com/live-events',
      icon: 'marks/venues/beartoothak.com.png',
      feed: { kind: 'cards', url: 'https://www.beartoothak.com/live-events', item: /<div class="event-card">/, title: /(?=[\s\S]*?<a href="(https:[^"]+)")[\s\S]*?<h3>([\s\S]*?)<\/h3>/, when: /<h4>([^<]*)<\/h4>/, more: { link: /href="#([^"]+)"/, clock: /Show:\s*(\d{1,2}(?::\d{2})?\s*[ap]\.?m)/i }, drop: /trivia/i },
      alias: /bear ?tooth/i,
    },
    '49th State Brewing': {
      geo: [61.17389, -149.98264],
      capacity: 300,
      type: 'concert',
      cssVar: '--v-49th',
      color: '#b4ea86',
      url: 'https://www.49thstatebrewing.com/calendar/',
      icon: 'marks/venues/49thstatebrewing.com.png',
      feed: { kind: 'tribe', url: 'https://49thstatebrewing.com/wp-json/tribe/events/v1/events', drop: /pumpkin patch/i },
      alias: /49th state/i,
    },
    'Mulcahy Stadium': {
      geo: [61.2068, -149.8775],
      capacity: 3500,
      type: 'sports',
      cssVar: '--v-mulcahy',
      color: '#86eab4',
      url: 'https://alaskabaseballleague.org/composite',
      icon: 'marks/venues/alaskabaseballleague.org.png',
      feed: { kind: 'icsfile', url: 'https://alaskabaseballleague.org/composite?print=ical', rooms: /mulcahy/i, type: 'sports', rename: [[/^\(Baseball\)\s*/, ''], [/\s*\(\d+-\d+\)\s*$/, '']] },
      alias: /mulcahy/i,
    },
    "Cyrano's Theatre": {
      geo: [61.20944, -149.80975],
      type: 'arts',
      cssVar: '--v-cyranos',
      color: '#b8a4f0',
      url: 'https://centertix.com/events',
      icon: 'marks/venues/cyranos.org.png',
      alias: /cyrano/i,
    },
    'Alaska State Fair Grandstand': {
      geo: [61.58016, -149.13054],
      capacity: 6000,
      area: 'town',
      type: 'concert',
      cssVar: '--v-grandstand',
      color: '#cc86ea',
      url: 'https://www.alaskastatefair.org/site/concerts/',
      icon: 'marks/venues/alaskastatefair.org.png',
      tm: { id: 'KovZpZAFF7lA', match: 'grandstand', fallbackUrl: 'https://www.alaskastatefair.org/site/concerts/', exclude: /parking|gate admission|season pass/i },
      alias: /(alaska state fair )?grandstand/i,
    },
    'Borealis Theatre': {
      geo: [61.58016, -149.13054],
      capacity: 2200,
      area: 'town',
      type: 'concert',
      cssVar: '--v-borealis',
      color: '#ea86d6',
      url: 'https://www.alaskastatefair.org/site/concerts/',
      icon: 'marks/venues/alaskastatefair.org.png',
      tm: { id: 'KovZpZAFF7tA', match: 'borealis', fallbackUrl: 'https://www.alaskastatefair.org/site/concerts/', exclude: /parking|gate admission|season pass/i },
      alias: /borealis theat(er|re)/i,
    },
    'Menard Center': {
      geo: [61.57192, -149.51719],
      capacity: 5000,
      area: 'town',
      type: 'community',
      cssVar: '--v-menard',
      color: '#ea86a4',
      url: 'https://matsu.gov/',
      tm: { id: 'Z7r9jZa7_Z', match: 'menard', fallbackUrl: 'https://matsu.gov/', exclude: /parking/i },
      alias: /menard (memorial )?(sports )?center/i,
    },
  };

  var FEEDS = [
    { kind: 'linked', label: 'CenterTix', url: 'https://centertix.com/events', match: /centertix\.com\/events\/(?!genres|presenters|venues)[a-z0-9-]+$/, max: 80, loose: true, links: /"event_url": "([^"]+)"(?:(?!"event_url")[\s\S])*?"venue_title": "(?:Atwood|Discovery|Sydney Laurence|Cyrano)/g, at: /atwood concert|discovery theat|sydney laurence|cyrano/i, type: 'arts' },
    { kind: 'icsfile', secondary: true, label: 'UAA Seawolves', url: 'https://goseawolves.com/calendar.ashx/calendar.ics', rooms: /alaska airlines center/i, type: 'sports',
      rename: [[/^\[[A-Z]\]\s*/, ''], [/^University of Alaska Anchorage /, 'UAA ']] },
  ];

  var DEFAULT_ON = ['Sullivan Arena', 'Alaska Airlines Center', 'Egan Center', "Dena'ina Center", 'Atwood Concert Hall', 'Discovery Theatre', 'Sydney Laurence Theatre', "Cyrano's Theatre", 'Avis Alaska Sports Complex', "Koot's", 'Bear Tooth Theatrepub', '49th State Brewing', 'Mulcahy Stadium', 'Alaska State Fair Grandstand', 'Borealis Theatre', 'Menard Center'];
  var DEFAULT_OFF = [];
  var PREFS_KNOWN_FROM = null;

  var TYPES = [
    { key: 'concert', label: 'Concerts', title: 'Live music — the arena shows, the fair stages, Koot\'s' },
    { key: 'sports', label: 'Sports', title: 'The Wolverines, Seawolves hockey, fight nights, the Globetrotters' },
    { key: 'arts', label: 'Arts & Theater', title: 'The Performing Arts Center — Broadway tours, comedy, dance, the symphony' },
    { key: 'community', label: 'Community', title: 'Expos, markets, family days at the convention halls' },
  ];
  var MOVIE_VENUE = null;

  var CODE_LENGTH = 5;
  var REGISTRY = [
    ['venue', 'Sullivan Arena'], ['venue', 'Alaska Airlines Center'], ['venue', 'Egan Center'], ['venue', "Dena'ina Center"], ['venue', 'Atwood Concert Hall'], ['venue', 'Discovery Theatre'], ['venue', 'Sydney Laurence Theatre'], ['venue', 'Avis Alaska Sports Complex'], ['venue', "Koot's"], ['venue', 'Alaska State Fair Grandstand'], ['venue', 'Borealis Theatre'], ['venue', 'Menard Center'],
    ['badge', 'concert'], ['badge', 'sports'], ['badge', 'arts'], ['badge', 'community'],
    ['team', 'wolverines'], ['team', 'seawolves'],
    ['cap', 'stadium'], ['cap', 'arena'], ['cap', 'hall'], ['cap', 'room'],
    ['venue', 'Bear Tooth Theatrepub'], ['venue', '49th State Brewing'], ['venue', 'Mulcahy Stadium'], ['venue', "Cyrano's Theatre"],
  ];

  var WORDS = {
    teamCity: 'Anchorage',
    presetDefault: 'Every venue — the Sullivan, the Alaska Airlines Center, the convention halls, the Performing Arts Center, Cyrano\'s, the Valley — every team and type',
    presetNeighborhood: 'Anchorage proper only — the arenas, the halls, the PAC, Cyrano\'s, the campus rink, the ballpark, Koot\'s, Bear Tooth and 49th State',
    presetBig: 'Only the places that hold 2,000 or more — the arenas, the convention halls, the Atwood and the fair stages',
    phrases: { all: 'Showing everything.', none: 'Showing nothing yet — open Filter and pick some venues.', neighborhood: 'Showing Anchorage proper only.', big: 'Showing the big venues only — the arenas, the convention halls, the Atwood and the fair stages.' },
  };

  function nthWeekday(y, month, weekday, n) { var d = new Date(y, month, 1); while (d.getDay() !== weekday) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + (n - 1) * 7); return d; }
  function lastMonday(y, month) { var d = new Date(y, month + 1, 0); while (d.getDay() !== 1) d.setDate(d.getDate() - 1); return d; }
  function observed(d) { var o = new Date(d); if (o.getDay() === 0) o.setDate(o.getDate() + 1); else if (o.getDay() === 6) o.setDate(o.getDate() - 1); return o; }
  var HOLIDAYS = function (y) {
    return [
      [new Date(y, 0, 1), "New Year's Day"],
      [nthWeekday(y, 0, 1, 3), 'Martin Luther King Jr. Day'],
      [nthWeekday(y, 1, 1, 3), "Presidents' Day"],
      [lastMonday(y, 2), "Seward's Day"],
      [lastMonday(y, 4), 'Memorial Day'],
      [new Date(y, 5, 19), 'Juneteenth'],
      [new Date(y, 6, 4), 'Independence Day'],
      [nthWeekday(y, 8, 1, 1), 'Labor Day'],
      [nthWeekday(y, 9, 1, 2), "Indigenous Peoples' Day"],
      [observed(new Date(y, 9, 18)), 'Alaska Day'],
      [new Date(y, 10, 11), 'Veterans Day'],
      [nthWeekday(y, 10, 4, 4), 'Thanksgiving'],
      [new Date(y, 11, 25), 'Christmas Day'],
    ];
  };

  global.LQACity = {
    key: 'anchorage',
    name: 'Anchorage',
    site: 'https://anchorage.here.events/',
    userAgent: 'Mozilla/5.0 (compatible; anchorage-events/1.0; +https://anchorage.here.events/)',
    tz: 'America/Anchorage', tzName: 'Alaska',
    state: 'Alaska', stateOutline: null,
    ics: { name: 'Anchorage Events', short: 'Anchorage Events', teams: 'Anchorage home teams — every season', prodid: '-//here.events//anchorage-events//EN', uidDomain: 'fosdal.net',
      desc: 'Upcoming events in Anchorage\, AK — the Sullivan Arena\, the Alaska Airlines Center\, the Egan and Dena\'ina centers\, the Performing Arts Center and the Mat-Su Valley' },
    teams: TEAMS,
    map: {
      kind: 'urban',
      boundary: { osm: 2605259 },
      bbox: [61.113, -150.11, 61.641, -149.003],
      home: [61.163, -150.025, 61.229, -149.769],
      roads: ['motorway', 'trunk', 'primary'],
      tolerance: 0.8,
      labels: [
        { name: 'Anchorage', lat: 61.218, lon: -149.9, anchor: 'middle' },
        { name: 'Palmer', lat: 61.59957, lon: -149.11109, anchor: 'middle' },
        { name: 'Wasilla', lat: 61.58242, lon: -149.44256, anchor: 'middle' },
      ],
    },
    venues: VENUES,
    feeds: FEEDS,
    defaultOn: DEFAULT_ON,
    defaultOff: DEFAULT_OFF,
    prefsKnownFrom: PREFS_KNOWN_FROM,
    types: TYPES,
    movieVenue: MOVIE_VENUE,
    groundsVenue: null,
    codeLength: CODE_LENGTH,
    registry: REGISTRY,
    words: WORDS,
    holidays: HOLIDAYS,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
