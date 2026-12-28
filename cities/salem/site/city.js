(function (global) {
  'use strict';

  var TEAMS = [
    { slug: 'beavers', label: 'Beavers', name: 'Oregon State Beavers', abbr: 'ORST', re: /oregon state (beavers )?football|\bbeavers\b(?!.*(basketball|volleyball|softball|soccer|baseball|wrestling|gymnastics))/i, sport: 'football', venue: 'Reser Stadium', colors: ['#dc4405', '#000000'],
      espn: { sport: 'football', league: 'college-football', id: '204' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/ncaa/500/204.png', schedule: 'https://osubeavers.com/sports/football/schedule',
      club: 'Oregon State Beavers Football', opens: 'late August', wiki: { title: 'Oregon State Beavers football', teamPage: true } },
    { slug: 'beaversbasketball', label: 'Beavers Basketball', name: 'Oregon State Beavers', abbr: 'ORST', re: /oregon state (beavers )?men'?s basketball|oregon state (beavers )?basketball(?!.*women)/i, sport: 'basketball', venue: 'Gill Coliseum', colors: ['#dc4405', '#000000'],
      espn: { sport: 'basketball', league: 'mens-college-basketball', id: '204' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/ncaa/500/204.png', schedule: 'https://osubeavers.com/sports/mens-basketball/schedule',
      club: "Oregon State Beavers Men's Basketball", opens: 'early November', wiki: { title: "Oregon State Beavers men's basketball", teamPage: true } },
    { slug: 'ducks', label: 'Ducks', name: 'Oregon Ducks', abbr: 'ORE', re: /oregon (ducks )?football|\bducks\b(?!.*(basketball|volleyball|softball|soccer|baseball|track))/i, sport: 'football', venue: 'Autzen Stadium', colors: ['#154733', '#fee123'],
      espn: { sport: 'football', league: 'college-football', id: '2483' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/ncaa/500/2483.png', schedule: 'https://goducks.com/sports/football/schedule',
      club: 'Oregon Ducks Football', opens: 'late August', wiki: { title: 'Oregon Ducks football', teamPage: true } },
    { slug: 'ducksbasketball', label: 'Ducks Basketball', name: 'Oregon Ducks', abbr: 'ORE', re: /oregon (ducks )?men'?s basketball|oregon (ducks )?basketball(?!.*women)/i, sport: 'basketball', venue: 'Matthew Knight Arena', colors: ['#154733', '#fee123'],
      espn: { sport: 'basketball', league: 'mens-college-basketball', id: '2483' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/ncaa/500/2483.png', schedule: 'https://goducks.com/sports/mens-basketball/schedule',
      club: "Oregon Ducks Men's Basketball", opens: 'early November', wiki: { title: "Oregon Ducks men's basketball", teamPage: true } },
    { slug: 'duckswomens', label: 'Ducks Women', name: 'Oregon Ducks', abbr: 'ORE', re: /oregon (ducks )?women'?s basketball/i, sport: 'basketball', venue: 'Matthew Knight Arena', colors: ['#fee123', '#154733'],
      espn: { sport: 'basketball', league: 'womens-college-basketball', id: '2483' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/ncaa/500/2483.png', schedule: 'https://goducks.com/sports/womens-basketball/schedule',
      club: "Oregon Ducks Women's Basketball", opens: 'early November', wiki: { title: "Oregon Ducks women's basketball", teamPage: true } },
  ];

  var TM_EXCLUDE = /season tickets?|parking|suite|\btours?\b|ticket packages?|vip (upgrade|package|tailgate)|club (level|seating)|^half price:|\b\d+[- ]day pass|grounds pass|all[- ]session|mini[- ]plan/i;
  var VENUES = {
    'Oregon State Fairgrounds': {
      geo: [44.95913, -123.007],
      capacity: 10000,
      type: 'community',
      cssVar: '--v-fairgrounds',
      color: '#eadb86',
      url: 'https://oregonexpo.org/expo-home/expo-events/',
      icon: 'marks/venues/oregonexpo.org.png',
      tm: { id: 'KovZpZAJlvnA', match: '', fallbackUrl: 'https://oregonexpo.org/expo-home/expo-events/', exclude: TM_EXCLUDE },
      alias: /oregon state fair|state fairgrounds|exposition center/i,
    },
    'LB Day Amphitheatre': {
      geo: [44.95749, -123.01113],
      capacity: 8000,
      type: 'concert',
      cssVar: '--v-lbday',
      color: '#a4ea86',
      url: 'https://oregonexpo.org/expo-home/expo-events/',
      icon: 'marks/venues/oregonexpo.org.png',
      tm: { id: 'KovZpap5Fe', match: 'lb day', fallbackUrl: 'https://oregonexpo.org/expo-home/expo-events/', exclude: TM_EXCLUDE },
      alias: /l\.?\s?b\.? day/i,
    },
    'Elsinore Theatre': {
      geo: [44.9377, -123.0349],
      capacity: 1290,
      type: 'arts',
      cssVar: '--v-elsinore',
      color: '#ea8686',
      url: 'https://www.elsinoretheatre.com/',
      feed: { kind: 'cards', url: 'https://www.elsinoretheatre.com/', item: 'jet-listing-grid__item ', title: /<a href="(https:\/\/elsinoretheatre\.com\/events\/[^"]+)"[^>]*>([^<]+)</, when: /__content"\s*>\s*([A-Z][a-z]{2}\.\s+[A-Z][a-z]{2,4}\.?\s+\d{1,2}, 20\d\d)[\s\S]*?__content"\s*>\s*(\d{1,2}:\d\d\s*[AP]M)/, drop: /seat campaign|gift card/i },
      tm: { id: 'ZFr9jZkddk,KovZpa6cne', match: 'elsinore', fallbackUrl: 'https://www.elsinoretheatre.com/', exclude: TM_EXCLUDE, secondary: true },
      alias: /elsinore/i,
    },
    'Rose Auditorium': {
      geo: [44.9013, -123.0656],
      capacity: 1100,
      type: 'arts',
      cssVar: '--v-rose',
      color: '#86c0ea',
      url: 'https://www.orsymphony.org/',
      icon: 'marks/venues/orsymphony.org.png',
      tm: { id: 'Z7r9jZakNl', match: 'rose', fallbackUrl: 'https://www.orsymphony.org/', exclude: TM_EXCLUDE },
      alias: /rose auditorium/i,
    },
    'Pentacle Theatre': {
      geo: [44.93921, -123.03948],
      capacity: 199,
      type: 'arts',
      cssVar: '--v-pentacle',
      color: '#86eabe',
      url: 'https://pentacletheatre.org/',
      icon: 'marks/venues/pentacletheatre.org.png',
      feed: { kind: 'spektrix', url: 'https://system.spektrix.com/pentacletheatre/api/v3', link: 'https://purchase.pentacletheatre.org/EventAvailability?EventId={id}', drop: /acting class|class\b|audition|season reveal|gift card/i },
      alias: /pentacle/i,
    },
    'The Madhouse': {
      geo: [44.95412, -123.01616],
      capacity: 500,
      type: 'community',
      cssVar: '--v-madhouse',
      color: '#a286ea',
      url: 'https://www.strangertickets.com/',
      alias: /\bmadhouse\b/i,
    },
    'Willamette Heritage Center': {
      geo: [44.93428, -123.02704],
      capacity: 300,
      type: 'community',
      cssVar: '--v-heritage',
      color: '#eaaf86',
      url: 'https://www.willametteheritage.org/calendar/',
      icon: 'marks/venues/willametteheritage.org.png',
      feed: { kind: 'ics', chrome: true, url: 'https://www.willametteheritage.org/events/list/', drop: /museum closed|volunteer orientation|^exhibit:|\bclass\b|rental/i },
      alias: /willamette heritage|mission mill/i,
    },
    'Roto-Rooter Park': {
      geo: [44.9903, -123.0251],
      capacity: 4254,
      type: 'sports',
      area: 'town',
      cssVar: '--v-rotorooter',
      color: '#ea86dc',
      url: 'https://www.ticketmaster.com/roto-rooter-park-tickets-keizer/venue/ZFr9jZea7d',
      tm: { id: 'ZFr9jZea7d', match: '', fallbackUrl: 'https://www.ticketmaster.com/', exclude: TM_EXCLUDE },
      alias: /roto-?rooter park|volcanoes stadium/i,
    },
  };

  var FEEDS = [
    { kind: 'boldtype', label: 'Stranger Tickets', url: 'https://www.strangertickets.com', city: '', rooms: /madhouse.*\bSalem, OR\b/i, venue: 'The Madhouse', type: 'community', drop: /season (?:tickets?|pass(?:es)?)|gift card/i },
  ];

  var DEFAULT_ON = ['Oregon State Fairgrounds', 'LB Day Amphitheatre', 'Elsinore Theatre', 'Rose Auditorium', 'Pentacle Theatre', 'The Madhouse', 'Willamette Heritage Center', 'Roto-Rooter Park'];
  var DEFAULT_OFF = [];
  var PREFS_KNOWN_FROM = null;

  var TYPES = [
    { key: 'concert', label: 'Concerts', title: 'Live music — the Elsinore, the LB Day Amphitheatre, the fairgrounds' },
    { key: 'sports', label: 'Sports', title: 'The ballpark in Keizer, and the Beavers and the Ducks' },
    { key: 'arts', label: 'Arts & Theater', title: 'The Elsinore, the Oregon Symphony at the Rose, Pentacle Theatre' },
    { key: 'community', label: 'Community', title: 'The fairgrounds — the State Fair, expos, shows — skate nights at the Madhouse, the Heritage Center at the old mill' },
  ];
  var MOVIE_VENUE = null;

  var CODE_LENGTH = 5;
  var REGISTRY = [
    ['venue', 'Oregon State Fairgrounds'], ['venue', 'LB Day Amphitheatre'], ['venue', 'Elsinore Theatre'], ['venue', 'Rose Auditorium'], ['venue', 'Pentacle Theatre'], ['venue', 'The Madhouse'], ['venue', 'Willamette Heritage Center'], ['venue', 'Roto-Rooter Park'],
    ['badge', 'concert'], ['badge', 'sports'], ['badge', 'arts'], ['badge', 'community'],
    ['team', 'beavers'], ['team', 'beaversbasketball'], ['team', 'ducks'], ['team', 'ducksbasketball'], ['team', 'duckswomens'],
    ['cap', 'stadium'], ['cap', 'arena'], ['cap', 'hall'], ['cap', 'room'],
  ];

  var WORDS = {
    teamCity: 'Salem',
    presetDefault: 'Every venue — the fairgrounds, the LB Day Amphitheatre, the Elsinore, the Rose, Pentacle, the Madhouse, the Heritage Center and Keizer — every team and type',
    presetNeighborhood: 'Salem proper only — the fairgrounds, the LB Day, the Elsinore, the Rose, Pentacle, the Madhouse and the Heritage Center',
    presetBig: 'Only the places that hold 2,000 or more — the fairgrounds, the LB Day Amphitheatre and the ballpark in Keizer',
    phrases: { all: 'Showing everything.', none: 'Showing nothing yet — open Filter and pick some venues.', neighborhood: 'Showing Salem proper only.', big: 'Showing the big venues only — the fairgrounds, the LB Day and the Keizer ballpark.' },
  };

  function nthWeekday(y, month, weekday, n) { var d = new Date(y, month, 1); while (d.getDay() !== weekday) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + (n - 1) * 7); return d; }
  function lastMonday(y, month) { var d = new Date(y, month + 1, 0); while (d.getDay() !== 1) d.setDate(d.getDate() - 1); return d; }
  var HOLIDAYS = function (y) {
    return [
      [new Date(y, 0, 1), "New Year's Day"],
      [nthWeekday(y, 0, 1, 3), 'Martin Luther King Jr. Day'],
      [nthWeekday(y, 1, 1, 3), "Presidents' Day"],
      [lastMonday(y, 4), 'Memorial Day'],
      [new Date(y, 5, 19), 'Juneteenth'],
      [new Date(y, 6, 4), 'Independence Day'],
      [nthWeekday(y, 8, 1, 1), 'Labor Day'],
      [new Date(y, 10, 11), 'Veterans Day'],
      [nthWeekday(y, 10, 4, 4), 'Thanksgiving'],
      [new Date(y, 11, 25), 'Christmas Day'],
    ];
  };

  global.LQACity = {
    key: 'salem',
    name: 'Salem',
    site: 'https://salem.here.events/',
    userAgent: 'Mozilla/5.0 (compatible; salem-events/1.0; +https://salem.here.events/)',
    tz: 'America/Los_Angeles', tzName: 'Pacific',
    state: 'Oregon', stateOutline: null,
    ics: { name: 'Salem Events', short: 'Salem Events', teams: 'Salem-area teams — every season', prodid: '-//here.events//salem-events//EN', uidDomain: 'fosdal.net',
      desc: 'Upcoming events in Salem\, OR — the Oregon State Fairgrounds\, the LB Day Amphitheatre\, the Elsinore Theatre\, the Rose Auditorium\, Pentacle Theatre\, the Madhouse\, the Willamette Heritage Center and Keizer' },
    teams: TEAMS,
    map: {
      kind: 'urban',
      boundary: { osm: 186479 },
      bbox: [44.886, -123.163, 45.006, -122.909],
      home: [44.887, -123.08, 44.974, -122.992],
      roads: ['motorway', 'trunk', 'primary'],
      tolerance: 0.6,
      labels: [
        { name: 'Salem', lat: 44.943, lon: -123.035, anchor: 'middle' },
        { name: 'Keizer', lat: 44.9969, lon: -123.02663, anchor: 'middle' },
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
