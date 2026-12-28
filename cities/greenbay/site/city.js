(function (global) {
  'use strict';

  var MLB = function (slug) { return ['https://www.mlb.com/' + slug + '/feeds/news/rss.xml', 'MLB.com']; };
  var USHL = { league: 'ushl', key: 'e828f89b243dc43f' };
  var TEAMS = [
    { slug: 'packers', label: 'Packers', re: /packers/i, sport: 'football', venue: 'Lambeau Field', colors: ['#203731', '#ffb612'],
      espn: { sport: 'football', league: 'nfl', id: '9' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/nfl/500/gb.png', schedule: 'https://www.packers.com/schedule/',
      club: 'Green Bay Packers', opens: 'September', wiki: { title: 'Green Bay Packers', startYear: true },
      news: [['https://www.packers.com/rss/news', 'Packers.com']] },
    { slug: 'gamblers', label: 'Gamblers', name: 'Green Bay Gamblers', abbr: 'GB', re: /gamblers/i, sport: 'hockey', venue: 'Resch Center', colors: ['#00843d', '#ffb81c'],
      season: { kind: 'hockeytech', league: USHL.league, key: USHL.key, id: 15, leagueName: 'USHL' }, form: { kind: 'hockeytech', league: USHL.league, key: USHL.key, id: 15 },
      logo: 'https://assets.leaguestat.com/ushl/logos/15.png', schedule: 'https://gamblershockey.com/schedule',
      club: 'Green Bay Gamblers', opens: 'late September', wiki: { title: 'Green Bay Gamblers' } },
    { slug: 'phoenix', label: 'Phoenix', name: 'Green Bay Phoenix', abbr: 'GB', re: /green bay phoenix|\bphoenix (men|women)/i, sport: 'basketball', venue: 'Resch Center', colors: ['#00563f', '#ffb612'],
      espn: { sport: 'basketball', league: 'mens-college-basketball', id: '2739' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/ncaa/500/2739.png', schedule: 'https://greenbayphoenix.com/sports/mens-basketball/schedule',
      club: 'Green Bay Phoenix', opens: 'November', wiki: { title: "Green Bay Phoenix men's basketball", teamPage: true } },
    { slug: 'brewers', label: 'Brewers', re: /brewers/i, sport: 'baseball', venue: 'American Family Field', colors: ['#12284b', '#ffc52f'],
      espn: { sport: 'baseball', league: 'mlb', id: '8' }, season: { kind: 'mlb', id: 158 }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/mlb/500/mil.png', schedule: 'https://www.mlb.com/brewers/schedule',
      club: 'Milwaukee Brewers', opens: 'late March', wiki: { title: 'Milwaukee Brewers' },
      division: ['CHC', 'STL', 'CIN', 'PIT'],
      news: [MLB('brewers')] },
    { slug: 'bucks', label: 'Bucks', re: /\bbucks\b/i, sport: 'basketball', venue: 'Fiserv Forum', colors: ['#00471b', '#eee1c6'],
      espn: { sport: 'basketball', league: 'nba', id: '15' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/nba/500/mil.png', schedule: 'https://www.nba.com/bucks/schedule',
      club: 'Milwaukee Bucks', opens: 'late October', wiki: { title: 'Milwaukee Bucks' } },
  ];

  var VENUES = {
    'Resch Center': {
      geo: [44.50021, -88.05656],
      capacity: 10200,
      type: 'concert',
      cssVar: '--v-resch',
      color: '#86eaa7',
      url: 'https://www.reschcomplex.com/events/venue/resch-center-green-bay-wi',
      icon: 'marks/venues/reschcenter.com.png',
      tm: { id: 'KovZpZAal6lA', match: 'resch center', fallbackUrl: 'https://www.reschcomplex.com/events/venue/resch-center-green-bay-wi', exclude: /parking/i },
      alias: /resch center/i,
    },
    'Lambeau Field': {
      geo: [44.50124, -88.06224],
      capacity: 81441,
      type: 'sports',
      cssVar: '--v-lambeau',
      color: '#c486ea',
      url: 'https://www.packers.com/lambeau-field/lambeau-field-events/',
      icon: 'marks/venues/packers.com.png',
      tm: { id: 'KovZpa3awe', match: 'lambeau field', fallbackUrl: 'https://www.packers.com/schedule/', exclude: /parking|tour|hall of fame/i },
      alias: /lambeau field/i,
    },
    'Resch Expo': {
      geo: [44.49987, -88.05581],
      capacity: 7000,
      type: 'community',
      cssVar: '--v-expo',
      color: '#eae186',
      url: 'https://www.reschcomplex.com/events/venue/resch-expo',
      icon: 'marks/venues/reschexpo.com.png',
      tm: { id: 'KovZ917AY1x', match: 'resch expo', fallbackUrl: 'https://www.reschcomplex.com/events/venue/resch-expo', exclude: /parking/i },
      alias: /resch expo/i,
    },
    'Meyer Theatre': {
      geo: [44.51373, -88.01623],
      capacity: 1000,
      type: 'arts',
      cssVar: '--v-meyer',
      color: '#86d5ea',
      url: 'https://meyertheatre.org/events/',
      feed: { kind: 'acfposts', url: 'https://meyertheatre.org/wp-json/v1/events/', gap: 10000, drop: /let me be frank season/i },
      tm: { id: 'KovZ917Aam0', match: 'meyer theatre', fallbackUrl: 'https://meyertheatre.org/events/', secondary: true },
      alias: /meyer theat/i,
    },
    'EPIC Event Center': {
      geo: [44.4949, -88.0696],
      area: 'town',
      capacity: 2200,
      type: 'concert',
      cssVar: '--v-epic',
      color: '#ea86b8',
      url: 'https://epicgreenbay.com/upcoming-events/',
      icon: 'marks/venues/epicgreenbay.com.png',
      tm: { id: 'Z7r9jZa7bR', match: 'epic event center', fallbackUrl: 'https://epicgreenbay.com/upcoming-events/' },
      alias: /epic event cent/i,
    },
    'Riverside Ballroom': {
      geo: [44.50487, -87.98704],
      area: 'town',
      capacity: 1500,
      type: 'concert',
      cssVar: '--v-riverside',
      color: '#9aea86',
      url: 'https://www.riversideballroom.com/',
      icon: 'marks/venues/riversideballroom.com.png',
      feed: { kind: 'cards', url: 'https://riversideballroom.com/events/', item: '<article id="post-', title: /()<h2>([^<]+)<\/h2>/, when: /date__time">\s*<div>([^<]+)<\/div>\s*<div>([^<]+)</ },
      tm: { id: 'KovZpZAal6tA', match: 'riverside ballroom', fallbackUrl: 'https://www.riversideballroom.com/', secondary: true },
      alias: /riverside ballroom/i,
    },
    'Fox Cities P.A.C.': {
      geo: [44.26256, -88.41178],
      area: 'town',
      capacity: 2072,
      type: 'arts',
      cssVar: '--v-foxpac',
      color: '#8e86ea',
      url: 'https://foxcitiespac.com/events-tickets/events/',
      icon: 'marks/venues/foxcitiespac.com.png',
      tm: { id: 'KovZpa3aIe', match: 'fox cities', fallbackUrl: 'https://foxcitiespac.com/events-tickets/events/' },
      alias: /fox cities p(erforming|\.a\.c)/i,
    },
    'Oshkosh Arena': {
      geo: [44.00697, -88.53713],
      area: 'town',
      capacity: 3500,
      type: 'concert',
      cssVar: '--v-oshkosh',
      color: '#eaab86',
      url: 'https://www.oshkosharena.com/events',
      icon: 'marks/venues/oshkosharena.com.jpg',
      tm: { id: 'KovZ917AxCG', match: 'oshkosh arena', fallbackUrl: 'https://www.oshkosharena.com/events' },
      alias: /oshkosh arena/i,
    },
    'Fox Cities Stadium': {
      geo: [44.2618, -88.4152],
      area: 'town',
      capacity: 5900,
      type: 'sports',
      cssVar: '--v-rattlers',
      color: '#86eac8',
      url: 'https://www.milb.com/wisconsin/schedule',
      icon: 'marks/venues/wisconsin.svg',
      tm: { id: 'ZFr9jZdav7', match: 'fox cities stadium', fallbackUrl: 'https://www.milb.com/wisconsin/schedule', exclude: /parking/i },
      alias: /fox cities stadium|neuroscience group field/i,
    },
  };

  var DEFAULT_ON = ['Resch Center', 'Lambeau Field', 'Resch Expo', 'Meyer Theatre', 'EPIC Event Center', 'Riverside Ballroom', 'Fox Cities P.A.C.', 'Oshkosh Arena', 'Fox Cities Stadium'];
  var DEFAULT_OFF = [];
  var PREFS_KNOWN_FROM = null;

  var TYPES = [
    { key: 'concert', label: 'Concerts', title: 'Live music — arena tours to club nights' },
    { key: 'sports', label: 'Sports', title: 'Packers, Gamblers and Phoenix home games, the Timber Rattlers' },
    { key: 'arts', label: 'Arts & Theater', title: 'The Meyer, the Fox Cities P.A.C., Broadway tours, comedy, dance' },
    { key: 'community', label: 'Community', title: 'The Resch Expo shows, festivals, family days' },
  ];
  var MOVIE_VENUE = null;

  var CODE_LENGTH = 5;
  var REGISTRY = [
    ['venue', 'Resch Center'], ['venue', 'Lambeau Field'], ['venue', 'Resch Expo'], ['venue', 'Meyer Theatre'], ['venue', 'EPIC Event Center'], ['venue', 'Riverside Ballroom'], ['venue', 'Fox Cities P.A.C.'], ['venue', 'Oshkosh Arena'], ['venue', 'Fox Cities Stadium'],
    ['badge', 'concert'], ['badge', 'sports'], ['badge', 'arts'], ['badge', 'community'],
    ['team', 'packers'], ['team', 'gamblers'], ['team', 'phoenix'], ['team', 'brewers'], ['team', 'bucks'],
    ['cap', 'stadium'], ['cap', 'arena'], ['cap', 'hall'], ['cap', 'room'],
  ];

  var WORDS = {
    teamCity: 'Green Bay',
    presetDefault: 'Every venue — Lambeau, the Resch Center, the Meyer, the music venues and the Fox Cities — every team and type',
    presetNeighborhood: 'Downtown and the stadiums only',
    presetBig: 'Only the places that hold 2,000 or more — Lambeau, the Resch Center and Expo, the big venues down the river',
    phrases: { all: 'Showing everything.', none: 'Showing nothing yet — open Filter and pick some venues.', neighborhood: 'Showing downtown and the stadiums only.', big: 'Showing the big venues only — Lambeau, the Resch Center and Expo, the big venues down the river.' },
  };

  global.LQACity = {
    key: 'greenbay',
    name: 'Green Bay',
    site: 'https://greenbay.here.events/',
    userAgent: 'Mozilla/5.0 (compatible; greenbay-events/1.0; +https://greenbay.here.events/)',
    tz: 'America/Chicago', tzName: 'Central',
    state: "Wisconsin", stateOutline: 'M8.9 21.9L8.8 21.5L8.0 21.1L7.5 20.4L7.4 19.5L7.5 18.7L7.3 18.4L7.2 18.1L7.0 16.6L6.7 15.8L5.8 15.2L5.2 14.5L4.5 13.9L4.0 13.7L3.6 13.3L3.0 13.1L2.7 12.7L2.6 12.3L2.7 11.7L2.7 11.1L2.7 10.4L2.9 9.8L2.7 9.3L2.3 8.9L2.6 8.3L2.9 7.8L3.8 7.3L4.1 7.1L4.1 5.9L4.1 4.7L4.4 4.5L4.6 4.3L5.4 4.2L6.1 3.8L7.1 3.2L8.3 2.4L9.4 2.0L10.4 2.1L10.7 2.5L10.4 3.2L10.1 3.9L9.7 4.6L9.6 5.2L9.8 5.2L10.1 5.3L10.3 5.7L10.4 6.0L11.2 6.2L11.9 6.4L12.6 6.6L13.3 6.8L13.8 7.1L14.2 7.3L14.8 7.4L15.6 7.5L16.3 7.8L16.3 8.2L17.1 8.6L17.2 8.9L17.2 9.2L17.0 9.7L17.0 10.0L17.1 10.1L17.5 10.0L17.6 10.1L17.4 10.6L17.5 10.9L18.2 11.3L18.8 10.4L19.7 9.7L21.1 10.2L21.3 11.0L20.4 12.2L19.8 14.2L19.3 16.2L19.1 17.5L19.2 19.8L19.4 22.0L16.8 22.0L14.2 22.0L11.5 21.9L8.9 21.9Z',
    ics: { name: 'Green Bay Events', short: 'Green Bay Events', teams: 'Green Bay home teams — every season', prodid: '-//here.events//greenbay-events//EN', uidDomain: 'fosdal.net',
      desc: 'Upcoming events around Green Bay\\, WI — Lambeau Field\\, the Resch Center\\, the Meyer Theatre\\, the music rooms and the Fox Cities' },
    teams: TEAMS,
    map: {
      kind: 'urban',
      boundary: { osm: 251488 },
      bbox: [43.95, -88.6, 44.552, -87.923],
      home: [44.492, -88.074, 44.522, -88.005],
      roads: ['motorway', 'trunk', 'primary'],
      tolerance: 0.6,
      labels: [
        { name: 'Green Bay', lat: 44.513, lon: -88.013, anchor: 'middle' },
        { name: 'Ashwaubenon', lat: 44.47526, lon: -88.06073, anchor: 'middle' },
        { name: 'Appleton', lat: 44.2614, lon: -88.40697, anchor: 'middle' },
        { name: 'Oshkosh', lat: 44.0247, lon: -88.5426, anchor: 'start' },
      ],
    },
    venues: VENUES,
    defaultOn: DEFAULT_ON,
    defaultOff: DEFAULT_OFF,
    prefsKnownFrom: PREFS_KNOWN_FROM,
    types: TYPES,
    movieVenue: MOVIE_VENUE,
    feeds: [
      { kind: 'tribe', label: 'Oshkosh Arena', url: 'https://www.oshkosharena.com/wp-json/tribe/events/v1/events', venue: 'Oshkosh Arena', ownPage: true, drop: /wisconsin (?:herd|aviators)|bsn winter/i },
    ],
    groundsVenue: null,
    codeLength: CODE_LENGTH,
    registry: REGISTRY,
    words: WORDS,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
