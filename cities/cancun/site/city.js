(function (global) {
  'use strict';

  var TEAMS = [
    { slug: 'tigres', label: 'Tigres', name: 'Tigres de Quintana Roo', abbr: 'QR', re: /\btigres\b/i, sport: 'baseball', venue: 'Estadio Beto Ávila', colors: ['#f47a20', '#1d1d1b'],
      season: { kind: 'mlb', id: 569, sportId: 23 }, form: { kind: 'milb', id: 569, league: 125, leagueName: 'Mexican League' },
      inject: { url: 'https://www.tigresqroo.com/calendario' },
      logo: 'https://www.mlbstatic.com/team-logos/569.svg', schedule: 'https://www.tigresqroo.com/calendario',
      club: 'Tigres de Quintana Roo', opens: 'April', wiki: { title: 'Tigres de Quintana Roo', club: true } },
    { slug: 'cancunfc', label: 'Cancún FC', name: 'Cancún FC', abbr: 'CAN', re: /canc[uú]n fc/i, sport: 'soccer', venue: 'Estadio Andrés Quintana Roo', colors: ['#c60000', '#111111'],
      espn: { sport: 'soccer', league: 'mex.2', id: '20724' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      inject: { url: 'https://www.cancunfc.mx/' },
      logo: 'https://www.cancunfc.mx/cdn/shop/files/LOGO_CANCUN_FC_e4b405fa-468d-460e-9b72-eec145293eaf.png', schedule: 'https://www.cancunfc.mx/',
      club: 'Cancún FC', opens: 'August', wiki: { title: 'Cancún F.C.', club: true } },
    { slug: 'elcalor', label: 'El Calor', name: 'El Calor de Cancún', abbr: 'CAL', re: /\bel calor\b/i, sport: 'basketball', venue: 'Poliforum Benito Juárez', colors: ['#f7941d', '#b5121b'],
      season: { kind: 'lnbp', id: 47 }, form: { kind: 'lnbp', id: 47 },
      inject: { url: 'https://www.facebook.com/profile.php?id=61557431365955' },
      logo: 'https://lnbpback.truewisdom.co/uploads/team/logo/e90600851abba86ac6fd7f6ecfa065b5.png', schedule: 'https://www.lnbp.mx/calendario',
      club: 'El Calor de Cancún', opens: 'August', wiki: { title: 'El Calor de Cancún', club: true } },
  ];

  var VENUES = {
    'Teatro de Cancún': {
      geo: [21.16959, -86.82709],
      capacity: 856,
      type: 'arts',
      cssVar: '--v-tdc',
      color: '#2e8f9e',
      url: 'https://www.teatrodecancun.com.mx/',
      icon: 'marks/venues/teatrodecancun.com.mx.png',
      alias: /teatro de canc[uú]n/i,
    },
    'Plaza de Toros Cancún': {
      geo: [21.15012, -86.82108],
      capacity: 6000,
      type: 'concert',
      cssVar: '--v-toros',
      color: '#9e2e3e',
      url: 'https://plazadetoroscancun.com.mx/',
      icon: 'marks/venues/plazadetoroscancun.com.mx.png',
      alias: /plaza de toros/i,
    },
    'Teatro de la Ciudad': {
      geo: [21.1592, -86.8318],
      capacity: 650,
      type: 'arts',
      cssVar: '--v-ciudad',
      color: '#6a2e9e',
      url: 'https://iculturacancun.com/teatro-de-la-ciudad/',
      icon: 'marks/venues/iculturacancun.com.png',
      alias: /^teatro de la ciudad(?: canc[uú]n)?$/i,
    },
    'Teatro Alamos': {
      capacity: 800,
      type: 'concert',
      cssVar: '--v-alamos',
      color: '#9e6b2e',
      url: 'https://www.facebook.com/TeatroAlamos/',
      alias: /teatro [aá]lamos/i,
    },
    'STOA Auditorio': {
      geo: [21.1172, -86.8423],
      capacity: 650,
      type: 'arts',
      cssVar: '--v-stoa',
      color: '#9e2e7a',
      url: 'https://x.com/auditoriostoa',
      alias: /\bstoa\b/i,
    },
    'Estadio Beto Ávila': {
      geo: [21.15248, -86.83676],
      capacity: 9000,
      type: 'sports',
      cssVar: '--v-beto',
      color: '#c2521f',
      url: 'https://www.tigresqroo.com/calendario',
      icon: 'marks/venues/tigresqroo.com.png',
      alias: /beto [aá]vila/i,
    },
    'Estadio Andrés Quintana Roo': {
      geo: [21.15095, -86.83842],
      capacity: 17289,
      type: 'sports',
      cssVar: '--v-aqr',
      color: '#2e9e4a',
      url: 'https://www.cancunfc.mx/',
      icon: 'marks/venues/cancunfc.mx.png',
      alias: /andr[eé]s quintana roo/i,
    },
    'Poliforum Benito Juárez': {
      geo: [20.63493, -87.09554],
      capacity: 6000,
      type: 'sports',
      cssVar: '--v-poli',
      color: '#2e5a9e',
      url: 'https://www.facebook.com/332517270166314/',
      alias: /polif[oó]rum/i,
    },
    'Elsewhere in Cancún': {
      geo: [21.161, -86.851],
      type: 'concert',
      cssVar: '--v-else',
      color: '#7c8a96',
    },
    'Teatro de la Ciudad, Playa del Carmen': {
      geo: [20.65266, -87.08279],
      area: 'town',
      capacity: 500,
      type: 'arts',
      cssVar: '--v-playa',
      color: '#2e9e8b',
      url: 'https://www.tusboletos.mx/eventos',
      alias: /teatro de la ciudad.*playa/i,
    },
  };

  var FEEDS = [
    { kind: 'tusboletos', label: 'TusBoletos', url: 'https://www.tusboletos.mx/eventos',
      cities: [{ match: /^canc[uú]n,/i }, { match: /^playa del carmen,/i, suffix: ', Playa del Carmen' }] },
    { kind: 'jsonld', label: 'eticket', url: 'https://www.eticket.mx/eventos.aspx?idciudad=42' },
  ];

  var DEFAULT_ON = ['Teatro de Cancún', 'Plaza de Toros Cancún', 'Teatro de la Ciudad', 'Teatro Alamos', 'STOA Auditorio', 'Estadio Beto Ávila', 'Estadio Andrés Quintana Roo', 'Poliforum Benito Juárez', 'Elsewhere in Cancún', 'Teatro de la Ciudad, Playa del Carmen'];
  var DEFAULT_OFF = [];
  var PREFS_KNOWN_FROM = null;

  var TYPES = [
    { key: 'concert', label: 'Concerts', title: 'Live music — the bullring, Teatro Alamos, the tributes at the Teatro de Cancún' },
    { key: 'sports', label: 'Sports', title: 'Tigres baseball, Cancún FC, lucha libre, boxing' },
    { key: 'arts', label: 'Arts & Theater', title: 'Plays, comedy, ballet, dance, the children\'s shows' },
    { key: 'community', label: 'Community', title: 'Fairs, festivals, family days' },
  ];
  var MOVIE_VENUE = null;

  var CODE_LENGTH = 4;
  var REGISTRY = [
    ['venue', 'Teatro de Cancún'], ['venue', 'Plaza de Toros Cancún'], ['venue', 'Teatro de la Ciudad'], ['venue', 'Teatro Alamos'], ['venue', 'STOA Auditorio'], ['venue', 'Estadio Beto Ávila'], ['venue', 'Estadio Andrés Quintana Roo'], ['venue', 'Poliforum Benito Juárez'], ['venue', 'Elsewhere in Cancún'], ['venue', 'Teatro de la Ciudad, Playa del Carmen'],
    ['badge', 'concert'], ['badge', 'sports'], ['badge', 'arts'], ['badge', 'community'],
    ['team', 'tigres'], ['team', 'cancunfc'], ['team', 'elcalor'],
    ['cap', 'stadium'], ['cap', 'arena'], ['cap', 'hall'], ['cap', 'room'],
  ];

  var WORDS = {
    teamCity: 'Cancún',
    presetDefault: 'Every venue — Cancún and Playa del Carmen — every team and type',
    presetNeighborhood: 'Cancún only — the Hotel Zone theatre, the bullring, the mainland halls and the two grounds',
    presetBig: 'Only the places that hold 2,000 or more — the bullring, the arena and the two grounds',
    phrases: { all: 'Showing everything.', none: 'Showing nothing yet — open Filter and pick some venues.', neighborhood: 'Showing Cancún only.', big: 'Showing the big venues only — the bullring, the arena and the two grounds.' },
  };

  function nthMonday(y, month, n) { var d = new Date(y, month, 1); while (d.getDay() !== 1) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + (n - 1) * 7); return d; }
  var HOLIDAYS = function (y) {
    return [
      [new Date(y, 0, 1), 'Año Nuevo'],
      [new Date(y, 0, 6), 'Día de Reyes'],
      [nthMonday(y, 1, 1), 'Día de la Constitución'],
      [nthMonday(y, 2, 3), 'Natalicio de Benito Juárez'],
      [new Date(y, 4, 1), 'Día del Trabajo'],
      [new Date(y, 4, 10), 'Día de las Madres'],
      [new Date(y, 8, 16), 'Día de la Independencia'],
      [new Date(y, 10, 1), 'Día de Todos los Santos'],
      [new Date(y, 10, 2), 'Día de Muertos'],
      [nthMonday(y, 10, 3), 'Día de la Revolución'],
      [new Date(y, 11, 12), 'Día de la Virgen de Guadalupe'],
      [new Date(y, 11, 25), 'Navidad'],
    ];
  };

  global.LQACity = {
    key: 'cancun',
    name: 'Cancún',
    site: 'https://cancun.here.events/',
    userAgent: 'Mozilla/5.0 (compatible; cancun-events/1.0; +https://cancun.here.events/)',
    tz: 'America/Cancun', tzName: 'Cancún time (UTC−5, no daylight saving)',
    state: 'Quintana Roo', stateOutline: null,
    ics: { name: 'Cancún Events', short: 'Cancún Events', teams: 'Cancún home teams — every season', prodid: '-//here.events//cancun-events//EN', uidDomain: 'fosdal.net',
      desc: 'Upcoming events around Cancún\\, Quintana Roo — the theatres\\, the bullring\\, the two grounds and Playa del Carmen\\, with the Tigres\' and Cancún FC\'s seasons' },
    teams: TEAMS,
    map: {
      kind: 'urban',
      boundary: { osm: 17611454 },
      bbox: [20.555, -87.137, 21.25, -86.78],
      home: [21.145, -86.86, 21.175, -86.812],
      roads: ['motorway', 'trunk', 'primary'],
      tolerance: 0.8,
      labels: [
        { name: 'Cancún', lat: 21.161, lon: -86.851, anchor: 'middle' },
        { name: 'Playa del Carmen', lat: 20.64628, lon: -87.08079, anchor: 'middle' },
      ],
    },
    distanceUnit: 'km',
    venues: VENUES,
    feeds: FEEDS,
    defaultOn: DEFAULT_ON,
    defaultOff: DEFAULT_OFF,
    prefsKnownFrom: PREFS_KNOWN_FROM,
    types: TYPES,
    movieVenue: MOVIE_VENUE,
    groundsVenue: 'Elsewhere in Cancún',
    holidays: HOLIDAYS,
    codeLength: CODE_LENGTH,
    registry: REGISTRY,
    words: WORDS,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
