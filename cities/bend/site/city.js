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

  var TM_EXCLUDE = /season tickets?|parking|suite|\btours?\b|ticket packages?|vip (upgrade|package|tailgate)|club (level|seating)|^half price:|\b\d+[- ]day pass|grounds pass|all[- ]session|mini[- ]plan|lawn chair|cabana/i;
  var VENUES = {
    'Hayden Homes Amphitheater': {
      geo: [44.04833, -121.32153],
      capacity: 8000,
      type: 'concert',
      cssVar: '--v-hayden',
      color: '#86c8ea',
      url: 'https://www.bendconcerts.com/',
      icon: 'marks/venues/bendconcerts.com.png',
      feed: { kind: 'cards', secondary: true, url: 'https://www.bendconcerts.com/events', item: /class="event26_item/, title: /<a aria-label="[^"]*" href="([^"]+)" class="link w-inline-block"><div class="display-none">([^<]+)</, when: /fs-cmsfilter-field="\*" class="text-size-small">([^<]+)</ },
      tm: { id: 'KovZpZA1vlIA', match: '', fallbackUrl: 'https://www.bendconcerts.com/', exclude: TM_EXCLUDE },
      alias: /hayden homes amph|les schwab amph/i,
    },
    'Vince Genna Stadium': {
      geo: [43.9679, -121.2543],
      capacity: 3500,
      type: 'sports',
      cssVar: '--v-vincegenna',
      color: '#86ea86',
      url: 'https://www.bendelks.com/',
      icon: 'marks/venues/bendelks.com.png',
      tm: { id: 'Z7r9jZad5i', match: '', fallbackUrl: 'https://www.bendelks.com/', exclude: TM_EXCLUDE },
      alias: /vince genna/i,
    },
    'Midtown Ballroom': {
      geo: [44.1187, -121.282],
      capacity: 1000,
      type: 'concert',
      cssVar: '--v-midtown',
      color: '#c886ea',
      url: 'https://www.midtownbend.com/',
      feed: { kind: 'cards', url: 'https://www.midtownbend.com/calendar', item: /<div class="item eventColl-item/, title: /eventColl-eventInfo"><a href="([^"]+)"[^>]*>([^<]+?) at (?:the )?(?:Domino Room|Midtown Ballroom)\s*<\/a>/i, when: /eventColl-month">([^<]+)<\/span>\s*<span class="eventColl-date">([^<]+)<[\s\S]*?eventColl-detail--doors">([^<]*)</, place: / at (?:the )?(Domino Room|Midtown Ballroom)\s*<\/a>/i, venues: /midtown/i },
      tm: { id: 'ZFr9jZ1eF6,KovZpZAEJE1A', match: '', fallbackUrl: 'https://www.midtownbend.com/', exclude: new RegExp(TM_EXCLUDE.source + '|^merkules$', 'i'), secondary: true },
      alias: /midtown ballroom/i,
    },
    'Tower Theatre': {
      geo: [44.066, -121.311],
      capacity: 440,
      type: 'arts',
      cssVar: '--v-tower',
      color: '#ea8686',
      url: 'https://www.towertheatre.org/events/',
      icon: 'marks/venues/towertheatre.org.png',
      tm: { id: 'ZFr9jZkaA7', match: '', fallbackUrl: 'https://www.towertheatre.org/events/', exclude: TM_EXCLUDE, secondary: true },
      feed: { kind: 'cards', url: 'https://www.towertheatre.org/events/', item: '<div role="listitem" class="upcoming_events_list_item', title: /<a href="(\/event\/[^"]+)" class="events_card-heading-link[^>]*><h3[^>]*>([^<]+)</, when: /events_card-extract">([^<]+)<\/div><div class="events_card-concat-text">@<\/div><div class="events_card-extract">([^<]+)</, drop: /gift card|rental|private event/i },
      alias: /tower theatre/i,
    },
    'Domino Room': {
      geo: [44.05993, -121.30716],
      capacity: 400,
      type: 'concert',
      cssVar: '--v-domino',
      color: '#eac886',
      url: 'https://www.midtownbend.com/',
      feed: { kind: 'cards', url: 'https://www.midtownbend.com/calendar', item: /<div class="item eventColl-item/, title: /eventColl-eventInfo"><a href="([^"]+)"[^>]*>([^<]+?) at (?:the )?(?:Domino Room|Midtown Ballroom)\s*<\/a>/i, when: /eventColl-month">([^<]+)<\/span>\s*<span class="eventColl-date">([^<]+)<[\s\S]*?eventColl-detail--doors">([^<]*)</, place: / at (?:the )?(Domino Room|Midtown Ballroom)\s*<\/a>/i, venues: /domino/i },
      tm: { id: 'KovZpZAFIatA', match: '', fallbackUrl: 'https://www.midtownbend.com/', exclude: TM_EXCLUDE, secondary: true },
      alias: /domino room/i,
    },
    'Volcanic Theatre Pub': {
      geo: [43.9679, -121.2543],
      capacity: 300,
      type: 'concert',
      cssVar: '--v-volcanic',
      color: '#eaa786',
      url: 'https://volcanictheatre.com/',
      icon: 'marks/venues/volcanictheatre.com.png',
      feed: { kind: 'jsonld', url: 'https://volcanictheatre.com/calendar', utc: true },
      tm: { id: 'Z7r9jZadIa', match: '', fallbackUrl: 'https://volcanictheatre.com/', exclude: TM_EXCLUDE, secondary: true },
      alias: /volcanic theat/i,
    },
    'Silver Moon Brewing': {
      geo: [44.06028, -121.30785],
      capacity: 300,
      type: 'concert',
      cssVar: '--v-silvermoon',
      color: '#8696ea',
      url: 'https://www.silvermoonbrewing.com/',
      icon: 'marks/venues/silvermoonbrewing.com.jpg',
      tm: { id: 'rZ7HnEZ174bvb', match: '', fallbackUrl: 'https://www.silvermoonbrewing.com/', exclude: TM_EXCLUDE },
      alias: /silver moon/i,
    },
    'Old St. Francis School': {
      geo: [44.05652, -121.31407],
      capacity: 150,
      type: 'community',
      cssVar: '--v-stfrancis',
      color: '#ea86d9',
      url: 'https://www.deschuteshistory.org/events/',
      feed: { kind: 'tribe', chrome: true, url: 'https://www.deschuteshistory.org/wp-json/tribe/events/v1/events', drop: /museum closed|volunteer|rental/i },
      alias: /st\.? francis/i,
    },
    'Deschutes County Expo Center': {
      geo: [44.23637, -121.17749],
      capacity: 6000,
      type: 'community',
      area: 'town',
      cssVar: '--v-expo',
      color: '#eae186',
      url: 'https://expo.deschutes.org/',
      icon: 'marks/venues/expo.deschutes.org.png',
      tm: { id: 'KovZpa34Oe,rZ7HnEZ17oxPA', match: '', fallbackUrl: 'https://expo.deschutes.org/', exclude: TM_EXCLUDE },
      alias: /deschutes county (fair|expo)|first interstate bank center/i,
    },
    'The Belfry': {
      geo: [44.29242, -121.54715],
      capacity: 300,
      type: 'concert',
      area: 'town',
      cssVar: '--v-belfry',
      color: '#86eac8',
      url: 'https://belfryevents.com/events/',
      icon: 'marks/venues/belfryevents.com.png',
      feed: { kind: 'tribe', ua: 'here.events calendar build (+https://here.events)', url: 'https://www.belfryevents.com/wp-json/tribe/events/v1/events', drop: /rental|private event|volunteer/i },
      alias: /\bbelfry\b/i,
    },
  };

  var FEEDS = [];

  var DEFAULT_ON = ['Hayden Homes Amphitheater', 'Vince Genna Stadium', 'Midtown Ballroom', 'Tower Theatre', 'Domino Room', 'Volcanic Theatre Pub', 'Silver Moon Brewing', 'Old St. Francis School', 'Deschutes County Expo Center', 'The Belfry'];
  var DEFAULT_OFF = [];
  var PREFS_KNOWN_FROM = null;

  var TYPES = [
    { key: 'concert', label: 'Concerts', title: 'Live music — the Hayden Homes Amphitheater, the Midtown rooms, the Volcanic, the Belfry in Sisters' },
    { key: 'sports', label: 'Sports', title: 'The Elks’ ballpark, and the Beavers and the Ducks' },
    { key: 'arts', label: 'Arts & Theater', title: 'The Tower Theatre — comedy, dance, film and the touring shows' },
    { key: 'community', label: 'Community', title: 'The Redmond fairgrounds — the county fair, rodeos, expos — and the History Pub talks' },
  ];
  var MOVIE_VENUE = null;

  var CODE_LENGTH = 5;
  var REGISTRY = [
    ['venue', 'Hayden Homes Amphitheater'], ['venue', 'Vince Genna Stadium'], ['venue', 'Midtown Ballroom'], ['venue', 'Tower Theatre'], ['venue', 'Domino Room'], ['venue', 'Volcanic Theatre Pub'], ['venue', 'Silver Moon Brewing'], ['venue', 'Old St. Francis School'], ['venue', 'Deschutes County Expo Center'], ['venue', 'The Belfry'],
    ['badge', 'concert'], ['badge', 'sports'], ['badge', 'arts'], ['badge', 'community'],
    ['team', 'beavers'], ['team', 'beaversbasketball'], ['team', 'ducks'], ['team', 'ducksbasketball'], ['team', 'duckswomens'],
    ['cap', 'stadium'], ['cap', 'arena'], ['cap', 'hall'], ['cap', 'room'],
  ];

  var WORDS = {
    teamCity: 'Bend',
    presetDefault: 'Every venue — the Hayden Homes Amphitheater, the Tower, the Midtown venues, the pubs, the ballpark, the Belfry in Sisters and the Redmond fairgrounds — every team and type',
    presetNeighborhood: 'Bend proper only — the amphitheatre, the Tower, the Midtown Ballroom and Domino Room, the Volcanic, Silver Moon, Old St. Francis and the ballpark',
    presetBig: 'Only the places that hold 2,000 or more — the Hayden Homes Amphitheater, Vince Genna Stadium and the Redmond fairgrounds',
    phrases: { all: 'Showing everything.', none: 'Showing nothing yet — open Filter and pick some venues.', neighborhood: 'Showing Bend proper only.', big: 'Showing the big venues only — the amphitheatre, the ballpark and the Redmond fairgrounds.' },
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
    key: 'bend',
    name: 'Bend',
    site: 'https://bend.here.events/',
    userAgent: 'Mozilla/5.0 (compatible; bend-events/1.0; +https://bend.here.events/)',
    tz: 'America/Los_Angeles', tzName: 'Pacific',
    state: 'Oregon', stateOutline: null,
    ics: { name: 'Bend Events', short: 'Bend Events', teams: 'Central Oregon teams — every season', prodid: '-//here.events//bend-events//EN', uidDomain: 'fosdal.net',
      desc: 'Upcoming events in Bend\, OR — the Hayden Homes Amphitheater\, the Tower Theatre\, the Midtown Ballroom and Domino Room\, the Volcanic Theatre Pub\, Silver Moon\, Vince Genna Stadium\, the Belfry in Sisters and the Redmond fairgrounds' },
    teams: TEAMS,
    map: {
      kind: 'urban',
      boundary: { osm: 186761 },
      bbox: [43.919, -121.603, 44.341, -121.122],
      home: [43.93, -121.338, 44.156, -121.237],
      roads: ['motorway', 'trunk', 'primary'],
      tolerance: 0.6,
      labels: [
        { name: 'Bend', lat: 44.058, lon: -121.315, anchor: 'middle' },
        { name: 'Redmond', lat: 44.27262, lon: -121.17392, anchor: 'middle' },
        { name: 'Sisters', lat: 44.29095, lon: -121.54925, anchor: 'middle' },
      ],
    },
    venues: VENUES,
    feeds: FEEDS,
    defaultOn: DEFAULT_ON,
    defaultOff: DEFAULT_OFF,
    prefsKnownFrom: PREFS_KNOWN_FROM,
    types: TYPES,
    movieVenue: MOVIE_VENUE,
    defaultPreset: 'all',
    groundsVenue: null,
    codeLength: CODE_LENGTH,
    registry: REGISTRY,
    words: WORDS,
    holidays: HOLIDAYS,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
