(function (global) {
  'use strict';

  var TEAMS = [
    { slug: 'cangrejeros', label: 'Cangrejeros', name: 'Cangrejeros de Santurce', abbr: 'SAN', re: /\bcangrejeros\b/i, sport: 'baseball', venue: 'Estadio Hiram Bithorn', colors: ['#0b3d91', '#f5b400'],
      season: { kind: 'mlb', id: 685, sportId: 17 }, form: { kind: 'milb', id: 685, league: 133, leagueName: 'Liga Roberto Clemente' },
      inject: { url: 'https://www.ticketera.com/events/category/deportes' },
      logo: 'https://www.mlbstatic.com/team-logos/685.svg', schedule: 'https://ligapr.com/',
      club: 'Cangrejeros de Santurce', opens: 'November', wiki: { title: 'Cangrejeros de Santurce (baseball)', club: true } },
    { slug: 'senadores', label: 'Senadores', name: 'Senadores de San Juan', abbr: 'SJU', re: /\bsenadores\b/i, sport: 'baseball', venue: 'Estadio Hiram Bithorn', colors: ['#b3001b', '#1c1c1c'],
      season: { kind: 'mlb', id: 4087, sportId: 17 }, form: { kind: 'milb', id: 4087, league: 133, leagueName: 'Liga Roberto Clemente' },
      inject: { url: 'https://senadoresdesanjuan.com/' },
      logo: 'https://www.mlbstatic.com/team-logos/4087.svg', schedule: 'https://senadoresdesanjuan.com/',
      club: 'Senadores de San Juan', opens: 'November', wiki: { title: 'Senadores de San Juan', club: true } },
  ];

  var VENUES = {
    'Coliseo de Puerto Rico': {
      geo: [18.42782, -66.06134],
      capacity: 18500,
      type: 'concert',
      cssVar: '--v-choli',
      color: '#2e5a9e',
      url: 'https://coliseodepuertorico.com/',
      icon: 'marks/venues/coliseodepuertorico.com.png',
      feed: { kind: 'tixby', ua: 'here.events calendar build (+https://here.events)', url: 'https://coliseodepuertorico.com/', drop: /\babonados?\b|\bpre-?venta\b/i },
      alias: /coliseo de puerto rico|\bcholi\b/i,
    },
    'Coca-Cola Music Hall': {
      geo: [18.45543, -66.09275],
      capacity: 5000,
      type: 'concert',
      cssVar: '--v-ccmh',
      color: '#9e2e3e',
      url: 'https://www.cocacolamusichall.com/',
      icon: 'marks/venues/cocacolamusichall.com.png',
      feed: { kind: 'carbonhouse', ua: 'here.events calendar build (+https://here.events)', url: 'https://www.cocacolamusichall.com/events/events_ajax/0?category=0&venue=0&team=0&exclude=&per_page=60&came_from_page=event-list-page', drop: /\babonados?\b|\bpre-?venta\b/i },
      alias: /coca.?cola music hall/i,
    },
    'Centro de Bellas Artes': {
      geo: [18.44712, -66.06832],
      capacity: 1883,
      type: 'arts',
      cssVar: '--v-cba',
      color: '#6a2e9e',
      url: 'https://www.cba.pr.gov/',
      halls: true,
      feed: { kind: 'cbaprograma', ua: 'here.events calendar build (+https://here.events)', url: 'https://www.cba.pr.gov/cba-data.json', noLink: /(^|\.)tcpr\.com$/i, drop: /\bpass\b|\babono/i },
      alias: /cba santurce|centro de bellas artes(?! de caguas)|luis a\.? ferr/i,
    },
    'Puerto Rico Convention Center': {
      geo: [18.45332, -66.09258],
      capacity: 10000,
      type: 'community',
      cssVar: '--v-prcc',
      color: '#2e8f9e',
      url: 'https://www.prconvention.com/',
      halls: true,
      icon: 'marks/venues/prconvention.com.png',
      alias: /convention center|centro de convenciones/i,
    },
    'Vivo Beach Club': {
      geo: [18.44695, -66.00053],
      capacity: 5000,
      type: 'concert',
      cssVar: '--v-vivo',
      color: '#2e9e8b',
      url: 'https://vivobeachclub.com/',
      icon: 'marks/venues/vivobeachclub.com.png',
      alias: /vivo beach/i,
    },
    'Hotel Rumbao': {
      geo: [18.46417, -66.11227],
      capacity: 800,
      type: 'concert',
      cssVar: '--v-rumbao',
      color: '#9e6b2e',
      url: 'https://www.hotelrumbaosanjuan.com/',
      icon: 'marks/venues/hotelrumbaosanjuan.com.png',
      alias: /rumbao|comedy lab/i,
    },
    'Estadio Hiram Bithorn': {
      geo: [18.41684, -66.0735],
      capacity: 18000,
      type: 'sports',
      cssVar: '--v-bithorn',
      color: '#c2521f',
      url: 'https://ligapr.com/',
      icon: 'marks/venues/ligapr.com.png',
      alias: /hiram bithorn/i,
    },
    'Coliseo Roberto Clemente': {
      geo: [18.41593, -66.07545],
      capacity: 9500,
      type: 'sports',
      cssVar: '--v-clemente',
      color: '#2e9e4a',
      url: 'https://bsnpr.com/',
      icon: 'marks/venues/bsnpr.com.png',
      alias: /roberto clemente/i,
    },
    'Elsewhere in San Juan': {
      geo: [18.466, -66.106],
      type: 'concert',
      cssVar: '--v-else',
      color: '#7c8a96',
    },
    'Bellas Artes de Caguas': {
      geo: [18.23617, -66.03711],
      area: 'town',
      capacity: 1000,
      type: 'arts',
      cssVar: '--v-cbac',
      color: '#9e2e7a',
      url: 'https://www.bellasartescaguas.com/',
      icon: 'marks/venues/bellasartescaguas.com.png',
      feed: { kind: 'wixcards', ua: 'here.events calendar build (+https://here.events)', url: 'https://www.bellasartescaguas.com/', noLink: /(^|\.)tcpr\.com$/i },
      alias: /bellas artes de caguas/i,
    },
    'Moneró Café Teatro': {
      geo: [18.44403, -66.06669],
      area: 'town',
      capacity: 300,
      type: 'arts',
      cssVar: '--v-monero',
      color: '#8a7a2e',
      url: 'https://www.bellasartescaguas.com/moner%C3%B3caf%C3%A9teatro',
      alias: /moner[oó]/i,
    },
    'Teatro Tapia': {
      geo: [18.46565, -66.11199],
      capacity: 640,
      type: 'arts',
      cssVar: '--v-tapia',
      color: '#5a6e2e',
      alias: /teatro (alejandro )?tapia/i,
    },
    'Café Teatro El Shorty': {
      geo: [18.44403, -66.06669],
      type: 'arts',
      cssVar: '--v-shorty',
      color: '#b0425a',
      alias: /el shorty/i,
    },
    'Abracadabra Counter Café': {
      geo: [18.44359, -66.06481],
      type: 'concert',
      cssVar: '--v-abra',
      color: '#2e6e6a',
      alias: /abracadabra/i,
    },
    'Sheraton Puerto Rico': {
      geo: [18.4546, -66.09049],
      type: 'concert',
      cssVar: '--v-sheraton',
      color: '#7a4a2e',
      alias: /sheraton puerto rico/i,
    },
    'Coliseito Pedrín Zorrilla': {
      geo: [18.4181, -66.0776],
      type: 'sports',
      cssVar: '--v-zorrilla',
      color: '#4a5a9e',
      alias: /pedr[ií]n zorrilla/i,
    },
    'Fiestas de la Calle San Sebastián': {
      geo: [18.4667, -66.1173],
      festival: true,
      type: 'community',
      cssVar: '--v-sanse',
      color: '#c23a6a',
      url: 'https://www.discoverpuertorico.com/info/fiestas-de-la-calle-san-sebastian',
      feed: { kind: 'dated', url: 'https://www.discoverpuertorico.com/info/fiestas-de-la-calle-san-sebastian', title: 'Fiestas de la Calle San Sebastián 2027', from: '2027-01-21', to: '2027-01-24' },
    },
  };

  var FEEDS = [
    { kind: 'prticket', ua: 'here.events calendar build (+https://here.events)', url: 'https://boletos.prticket.com/events/es/frontpage', venue: 'Moneró Café Teatro', match: /moner[oó]/i },
    { kind: 'prticket', ua: 'here.events calendar build (+https://here.events)', url: 'https://boletos.prticket.com/events/es/frontpage', venue: 'Puerto Rico Convention Center', match: /centro de convenciones|convention center/i },
    { kind: 'prticket', ua: 'here.events calendar build (+https://here.events)', url: 'https://boletos.prticket.com/events/es/frontpage', venue: 'Teatro Tapia', match: /teatro (alejandro )?tapia/i },
    { kind: 'prticket', ua: 'here.events calendar build (+https://here.events)', url: 'https://boletos.prticket.com/events/es/frontpage', venue: 'Café Teatro El Shorty', match: /el shorty/i },
    { kind: 'prticket', ua: 'here.events calendar build (+https://here.events)', url: 'https://boletos.prticket.com/events/es/frontpage', venue: 'Abracadabra Counter Café', match: /abracadabra/i },
    { kind: 'prticket', ua: 'here.events calendar build (+https://here.events)', url: 'https://boletos.prticket.com/events/es/frontpage', venue: 'Sheraton Puerto Rico', match: /sheraton puerto rico/i },
    { kind: 'prticket', ua: 'here.events calendar build (+https://here.events)', url: 'https://boletos.prticket.com/events/es/frontpage', venue: 'Coliseito Pedrín Zorrilla', match: /pedr[ií]n zorrilla/i },
    { kind: 'ticketera', url: 'https://www.ticketera.com/', venue: 'Moneró Café Teatro' },
    { kind: 'ticketera', url: 'https://www.ticketera.com/', venue: 'Puerto Rico Convention Center' },
    { kind: 'ticketera', url: 'https://www.ticketera.com/', venue: 'Bellas Artes de Caguas' },
  ];

  var DEFAULT_ON = ['Coliseo de Puerto Rico', 'Coca-Cola Music Hall', 'Centro de Bellas Artes', 'Puerto Rico Convention Center', 'Vivo Beach Club', 'Hotel Rumbao', 'Estadio Hiram Bithorn', 'Coliseo Roberto Clemente', 'Elsewhere in San Juan', 'Bellas Artes de Caguas', 'Moneró Café Teatro', 'Teatro Tapia', 'Café Teatro El Shorty', 'Abracadabra Counter Café', 'Sheraton Puerto Rico', 'Coliseito Pedrín Zorrilla', 'Fiestas de la Calle San Sebastián'];
  var DEFAULT_OFF = [];
  var PREFS_KNOWN_FROM = null;

  var TYPES = [
    { key: 'concert', label: 'Concerts', title: 'Live music — the Choli, the Music Hall, the beach club' },
    { key: 'sports', label: 'Sports', title: 'Winter-league baseball, BSN basketball, boxing' },
    { key: 'arts', label: 'Arts & Theater', title: 'Plays, comedy, ballet, the symphony at the Bellas Artes' },
    { key: 'community', label: 'Community', title: 'Expos, fairs, family days at the Convention Center' },
  ];
  var MOVIE_VENUE = null;

  var CODE_LENGTH = 5;
  var REGISTRY = [
    ['venue', 'Coliseo de Puerto Rico'], ['venue', 'Coca-Cola Music Hall'], ['venue', 'Centro de Bellas Artes'], ['venue', 'Puerto Rico Convention Center'], ['venue', 'Vivo Beach Club'], ['venue', 'Hotel Rumbao'], ['venue', 'Estadio Hiram Bithorn'], ['venue', 'Coliseo Roberto Clemente'], ['venue', 'Elsewhere in San Juan'], ['venue', 'Bellas Artes de Caguas'], ['venue', 'Moneró Café Teatro'],
    ['badge', 'concert'], ['badge', 'sports'], ['badge', 'arts'], ['badge', 'community'],
    ['team', 'cangrejeros'], ['team', 'senadores'],
    ['cap', 'stadium'], ['cap', 'arena'], ['cap', 'hall'], ['cap', 'room'],
    ['venue', 'Teatro Tapia'], ['venue', 'Café Teatro El Shorty'], ['venue', 'Abracadabra Counter Café'], ['venue', 'Sheraton Puerto Rico'], ['venue', 'Coliseito Pedrín Zorrilla'], ['venue', 'Fiestas de la Calle San Sebastián'],
  ];

  var WORDS = {
    teamCity: 'San Juan',
    presetDefault: 'Every venue — San Juan and Caguas — every team and type',
    presetNeighborhood: 'San Juan only — the Choli, the Music Hall, the Bellas Artes, the Convention Center, the beach club, the two grounds and the small theaters',
    presetBig: 'Only the places that hold 2,000 or more — the Choli, the Music Hall, the Convention Center, the beach club and the two grounds',
    phrases: { all: 'Showing everything.', none: 'Showing nothing yet — open Filter and pick some venues.', neighborhood: 'Showing San Juan only.', big: 'Showing the big venues only — the Choli, the Music Hall, the Convention Center, the beach club and the two grounds.' },
  };

  function nthWeekday(y, month, weekday, n) { var d = new Date(y, month, 1); while (d.getDay() !== weekday) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + (n - 1) * 7); return d; }
  function lastMonday(y, month) { var d = new Date(y, month + 1, 0); while (d.getDay() !== 1) d.setDate(d.getDate() - 1); return d; }
  var HOLIDAYS = function (y) {
    return [
      [new Date(y, 0, 1), 'Año Nuevo'],
      [new Date(y, 0, 6), 'Día de Reyes'],
      [nthWeekday(y, 0, 1, 2), 'Natalicio de Eugenio María de Hostos'],
      [nthWeekday(y, 0, 1, 3), 'Martin Luther King Jr. Day'],
      [nthWeekday(y, 1, 1, 3), 'Presidents’ Day'],
      [new Date(y, 2, 22), 'Día de la Abolición de la Esclavitud'],
      [nthWeekday(y, 3, 1, 3), 'Natalicio de José de Diego'],
      [lastMonday(y, 4), 'Memorial Day'],
      [new Date(y, 5, 19), 'Juneteenth'],
      [new Date(y, 6, 4), 'Independence Day'],
      [new Date(y, 6, 25), 'Día de la Constitución'],
      [new Date(y, 6, 27), 'Natalicio de José Celso Barbosa'],
      [nthWeekday(y, 8, 1, 1), 'Labor Day'],
      [nthWeekday(y, 9, 1, 2), 'Día de la Raza'],
      [new Date(y, 10, 11), 'Veterans Day'],
      [new Date(y, 10, 19), 'Descubrimiento de Puerto Rico'],
      [nthWeekday(y, 10, 4, 4), 'Thanksgiving'],
      [new Date(y, 11, 24), 'Nochebuena'],
      [new Date(y, 11, 25), 'Navidad'],
    ];
  };

  global.LQACity = {
    key: 'sanjuan',
    name: 'San Juan',
    site: 'https://sanjuan.here.events/',
    userAgent: 'Mozilla/5.0 (compatible; sanjuan-events/1.0; +https://sanjuan.here.events/)',
    tz: 'America/Puerto_Rico', tzName: 'Atlantic Standard Time (UTC−4, no daylight saving)',
    state: 'Puerto Rico', stateOutline: null,
    ics: { name: 'San Juan Events', short: 'San Juan Events', teams: 'San Juan home teams — every season', prodid: '-//here.events//sanjuan-events//EN', uidDomain: 'fosdal.net',
      desc: 'Upcoming events around San Juan\\, Puerto Rico — the Choli\\, the Coca-Cola Music Hall\\, the Bellas Artes\\, the Convention Center\\, the beach club\\, the two grounds and Caguas\\, with the Cangrejeros\' and Senadores\' winter seasons' },
    teams: TEAMS,
    map: {
      kind: 'urban',
      boundary: { osm: 4468264 },
      bbox: [18.202, -66.151, 18.5, -65.962],
      home: [18.403, -66.14, 18.479, -65.973],
      roads: ['motorway', 'trunk', 'primary'],
      tolerance: 0.6,
      labels: [
        { name: 'San Juan', lat: 18.466, lon: -66.106, anchor: 'middle' },
        { name: 'Río Piedras', lat: 18.39742, lon: -66.05011, anchor: 'middle' },
        { name: 'Caguas', lat: 18.21294, lon: -66.05588, anchor: 'middle' },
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
    groundsVenue: 'Elsewhere in San Juan',
    holidays: HOLIDAYS,
    codeLength: CODE_LENGTH,
    registry: REGISTRY,
    words: WORDS,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
