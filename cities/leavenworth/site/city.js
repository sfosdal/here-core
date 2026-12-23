(function (global) {
  'use strict';

  var ST = function (s) { return ['https://www.seattletimes.com/sports/' + s + '/feed/', 'Seattle Times']; };
  var WHL = { league: 'whl', key: '41b145a848f4bd67' };
  var TEAMS = [
    { slug: 'wild', label: 'Wild', name: 'Wenatchee Wild', abbr: 'WEN', re: /wenatchee wild/i, sport: 'hockey', venue: 'Town Toyota Center', colors: ['#154734', '#000000'],
      season: { kind: 'hockeytech', league: WHL.league, key: WHL.key, id: 222, leagueName: 'WHL' }, form: { kind: 'hockeytech', league: WHL.league, key: WHL.key, id: 222 },
      logo: 'https://assets.leaguestat.com/whl/logos/222.png', schedule: 'https://chl.ca/whl-wild/schedule/',
      club: 'Wenatchee Wild', opens: 'late September', wiki: { title: 'Wenatchee Wild', club: true } },
    { slug: 'seahawks', label: 'Seahawks', re: /seahawks/i, sport: 'football', venue: 'Lumen Field', colors: ['#002244', '#69be28'],
      espn: { sport: 'football', league: 'nfl', id: '26' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/nfl/500/sea.png', schedule: 'https://www.seahawks.com/schedule/',
      club: 'Seattle Seahawks', opens: 'September', wiki: { title: 'Seattle Seahawks', startYear: true },
      news: [ST('seahawks'), ['https://www.seahawks.com/rss/news', 'Seahawks.com'], ['https://www.fieldgulls.com/rss/current.xml', 'Field Gulls']],
      youtube: ['UCzkFCRiMcOBeef8xcaqipmw', 'UCDVYQ4Zhbm3S2dlz7P1GBDg'] },
    { slug: 'mariners', label: 'Mariners', re: /mariners/i, sport: 'baseball', venue: 'T-Mobile Park', colors: ['#0c2c56', '#005c5c'],
      espn: { sport: 'baseball', league: 'mlb', id: '12' }, season: { kind: 'mlb', id: 136 }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/mlb/500/sea.png', schedule: 'https://www.mlb.com/mariners/schedule',
      club: 'Seattle Mariners', opens: 'late March', wiki: { title: 'Seattle Mariners' },
      division: ['HOU', 'LAA', 'ATH', 'TEX'],
      news: [ST('mariners'), ['https://www.mlb.com/mariners/feeds/news/rss.xml', 'MLB.com'], ['https://www.lookoutlanding.com/rss/current.xml', 'Lookout Landing']],
      youtube: ['UCWWLs-O8JGYYcNea7AgumAA'] },
    { slug: 'kraken', label: 'Kraken', re: /kraken/i, sport: 'hockey', venue: 'Climate Pledge Arena', colors: ['#001628', '#99d9d9'],
      espn: { sport: 'hockey', league: 'nhl', id: '124292' }, season: { kind: 'nhl', abbrev: 'SEA' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/nhl/500/sea.png', schedule: 'https://www.nhl.com/kraken/schedule',
      club: 'Seattle Kraken', opens: 'early October', wiki: { title: 'Seattle Kraken' },
      news: [ST('kraken'), ['https://soundofhockey.com/feed/', 'Sound Of Hockey'], ['https://www.davyjoneslockerroom.com/feed/', "Davy Jones' Locker Room"]],
      youtube: ['UCxspiBq2xf5pLjz9_NMjoyw'] },
    { slug: 'storm', label: 'Storm', re: /seattle storm/i, sport: 'basketball', venue: 'Climate Pledge Arena', colors: ['#2c5234', '#fee11a'],
      espn: { sport: 'basketball', league: 'wnba', id: '14' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/sea.png', schedule: 'https://storm.wnba.com/schedule/',
      club: 'Seattle Storm', opens: 'May', wiki: { title: 'Seattle Storm' },
      news: [ST('storm')],
      youtube: ['UCv4xLXLA_aElluuaTWXN1jA', 'UCO9a_ryN_l7DIDS-VIt-zmw'] },
    { slug: 'reign', label: 'Reign', re: /reign fc|seattle reign/i, sport: 'soccer', venue: 'Lumen Field', colors: ['#0a2240', '#c5a05a'],
      espn: { sport: 'soccer', league: 'usa.nwsl', id: '15363' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/15363.png', schedule: 'https://www.reignfc.com/schedule',
      club: 'Seattle Reign', opens: 'March', wiki: { title: 'Seattle Reign FC' },
      news: [ST('reign')],
      youtube: ['UCokzki4ovbASTy0MGok5DpQ', 'UCL4xu08EDu0ZFZsBJUB0chw'] },
    { slug: 'sounders', label: 'Sounders', re: /sounders/i, sport: 'soccer', venue: 'Lumen Field', colors: ['#236192', '#5d9741'],
      espn: { sport: 'soccer', league: 'usa.1', id: '9726' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/9726.png', schedule: 'https://www.soundersfc.com/schedule/',
      club: 'Seattle Sounders', opens: 'late February', wiki: { title: 'Seattle Sounders FC' },
      news: [ST('sounders'), ['https://www.sounderatheart.com/feed', 'Sounder at Heart']],
      youtube: ['UCVhbRUhe_hfmgi-UN1gcQzw', 'UCSZbXT5TLLW_i-5W8FZpFsg'] },
  ];

  var CHAMBER = 'https://leavenworth.org/wp-json/tribe/events/v1/events?venue=';
  var VENUES = {
    'Front Street Park': {
      geo: [47.5956, -120.66195],
      capacity: 3000,
      type: 'community',
      cssVar: '--v-frontstreet',
      color: '#86c8ea',
      url: 'https://leavenworth.org/festivals/',
      feed: { kind: 'tribe', url: CHAMBER + '80583,39022,38235,80585', maxRepeat: 12, drop: /photos with santa|strolling carolers|private event|rental/i },
      alias: /front street (park|gazebo)|\bthe gazebo\b/i,
    },
    'Leavenworth Festhalle': {
      geo: [47.59651, -120.65908],
      capacity: 1000,
      type: 'community',
      cssVar: '--v-festhalle',
      color: '#eac886',
      url: 'https://leavenworth.org/venue/leavenworth-festhalle/',
      feed: { kind: 'tribe', url: CHAMBER + '51573', drop: /photos with santa|private event|rental|wedding/i },
      alias: /festhalle/i,
    },
    'Icicle Creek Center for the Arts': {
      geo: [47.55169, -120.68562],
      capacity: 200,
      type: 'arts',
      cssVar: '--v-icicle',
      color: '#c886ea',
      url: 'https://icicle.org/icicle-events/',
      feed: { kind: 'tribe', url: CHAMBER + '50492,39278,63011,37387', drop: /workshop|\bclass(es)?\b|\bcamps?\b|mountains matinee|^heaven & nature sing$/i },
      alias: /icicle creek center|snowy owl|canyon wren|meadow stage|\bicca\b/i,
    },
    'Red Barn': {
      geo: [47.59528, -120.65652],
      capacity: 100,
      type: 'community',
      cssVar: '--v-redbarn',
      color: '#ea8686',
      url: 'https://wenatcheeriverinstitute.org/programs/community/red-barn-events.html',
      feed: { kind: 'tribe', url: CHAMBER + '55944,51598', drop: /workshop|\bclass(es)?\b|\bcamps?\b|volunteer/i },
      alias: /red barn|barn beach|wenatchee river institute/i,
    },
    'Leavenworth Summer Theater': {
      geo: [47.61401, -120.66842],
      type: 'arts',
      cssVar: '--v-lst',
      color: '#86eac8',
      url: 'https://leavenworthsummertheater.org/tickets',
      alias: /leavenworth summer theat|ski hill amphitheat/i,
    },
    'Town Toyota Center': {
      geo: [47.44233, -120.32172],
      capacity: 4300,
      type: 'concert',
      area: 'town',
      cssVar: '--v-ttc',
      color: '#c8ea86',
      url: 'https://towntoyotacenter.com/',
      alias: /town toyota cent/i,
    },
  };

  var FEEDS = [];

  var DEFAULT_ON = ['Front Street Park', 'Leavenworth Festhalle', 'Icicle Creek Center for the Arts', 'Red Barn', 'Leavenworth Summer Theater', 'Town Toyota Center'];
  var DEFAULT_OFF = [];
  var PREFS_KNOWN_FROM = null;

  var TYPES = [
    { key: 'concert', label: 'Concerts', title: 'Live music — the gazebo, the Festhalle, the Snowy Owl Theater — and the arena in Wenatchee' },
    { key: 'arts', label: 'Arts & Theater', title: 'Icicle Creek Center for the Arts — concerts, opera on screen, talks, theatre — and the Leavenworth Summer Theater musicals at Ski Hill' },
    { key: 'community', label: 'Community', title: 'The festivals in Front Street Park — Village of Lights, Maifest, Oktoberfest — and the Red Barn talks' },
  ];
  var MOVIE_VENUE = null;

  var CODE_LENGTH = 5;
  var REGISTRY = [
    ['venue', 'Front Street Park'], ['venue', 'Leavenworth Festhalle'], ['venue', 'Icicle Creek Center for the Arts'], ['venue', 'Red Barn'],
    ['badge', 'concert'], ['badge', 'arts'], ['badge', 'community'],
    ['team', 'wild'], ['team', 'seahawks'], ['team', 'mariners'], ['team', 'kraken'], ['team', 'storm'], ['team', 'reign'], ['team', 'sounders'],
    ['cap', 'stadium'], ['cap', 'arena'], ['cap', 'hall'], ['cap', 'room'],
    ['venue', 'Leavenworth Summer Theater'], ['venue', 'Town Toyota Center'],
  ];

  var WORDS = {
    teamCity: 'Seattle',
    presetDefault: 'Every venue — Front Street Park, the Festhalle, Icicle Creek Center for the Arts, the Red Barn, the Summer Theater at Ski Hill and Town Toyota Center in Wenatchee — every team and type',
    presetCrowds: 'The events that fill the village: the festivals in Front Street Park — Village of Lights, Maifest, Oktoberfest',
    phrases: { all: 'Showing everything.', none: 'Showing nothing yet — open Filter and pick some venues.', crowds: 'Showing the festivals that fill the village.' },
  };

  global.LQACity = {
    key: 'leavenworth',
    name: 'Leavenworth',
    site: 'https://leavenworth.here.events/',
    userAgent: 'Mozilla/5.0 (compatible; leavenworth-events/1.0; +https://leavenworth.here.events/)',
    tz: 'America/Los_Angeles', tzName: 'Pacific',
    state: 'Washington', stateOutline: null,
    ics: { name: 'Leavenworth Events', short: 'Leavenworth Events', teams: 'The Wenatchee Wild and the Seattle clubs — every season', prodid: '-//here.events//leavenworth-events//EN', uidDomain: 'fosdal.net',
      desc: 'Upcoming events in Leavenworth\, WA — Front Street Park\, the Leavenworth Festhalle\, Icicle Creek Center for the Arts\, the Red Barn\, the Leavenworth Summer Theater and Town Toyota Center in Wenatchee' },
    teams: TEAMS,
    map: {
      kind: 'urban',
      boundary: { osm: 237799 },
      bbox: [47.43, -120.705, 47.625, -120.31],
      home: [47.545, -120.7, 47.62, -120.645],
      stay: [47.54, -120.71, 47.63, -120.63],
      roads: ['motorway', 'trunk', 'primary', 'secondary'],
      tolerance: 0.4,
      labels: [
        { name: 'Leavenworth', lat: 47.5985, lon: -120.664, anchor: 'middle' },
        { name: 'Icicle Creek', lat: 47.565, lon: -120.672, kind: 'water', anchor: 'start' },
        { name: 'Wenatchee River', lat: 47.588, lon: -120.645, kind: 'water', anchor: 'start' },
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
    defaultPreset: 'all',
    codeLength: CODE_LENGTH,
    registry: REGISTRY,
    words: WORDS,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
