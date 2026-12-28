# here-core

The shared part of every here.events calendar: the browser scripts, the
stylesheet, the build and feed scripts, the calendar-feed Lambda and their
tests. A city repo (`sfosdal/<city>-events`, lqa-events among them) holds
copies of these files beside its own: `site/city.js`, its pages, its venue
readers (`scripts/fetch-events.mjs`, `scripts/sources.mjs`) and the venue
hues in its styles.

Until 2026-11-05 lqa-events was both a city and the source of every shared
file. Now this repo is the source, and lqa-events is a city like the others.

## The map and curling.events

`map/` is the here.events front page, the US map and the changelog; see
`map/README.md`. `cities/curling` is curling.events, built like a city by
`cities.yml`.

## Twin Peaks, the test city

`site/city.js` is **Twin Peaks**, a made-up town (Steve, 2026-11-05). It has
four clubs, ten venues (two festivals among them), a share-code registry and
a hand-drawn map. Every URL is on the reserved `.example` domain, so nothing
is ever fetched. The tests run against it and give the same answer every
time:

    node --test scripts/*.test.mjs lambda/*.test.mjs

Cases that read a city's own teams, venues or share codes carry `skip: TP`.
They run here and are skipped in a real city, which keeps its own versions
in `scripts/city.test.mjs`. That file is the city's own and the sync never
writes it.

To see the page in a browser:

    node demo/make-events.mjs        # site/events.json: 40 rows dated from today (git-ignored)
    node demo/make-map.mjs           # site/local-map.json: the made-up map (committed)
    cd site && python3 -m http.server 8790

`node demo/make-events.mjs --fixture` rewrites `lambda/fixture-events.json`,
the same 40 rows fixed at 2026-11-05.

## First view and Big Crowds

A site opens on Big Crowds unless its `city.js` sets `defaultPreset`
(`'all'` for Show All, `'default'` for its Default view). Big Crowds keeps the
venues of 2,000 seats or more (5,000 for an `area: 'town'` venue, or a
festival ground), minus `expo` halls and the `groundsVenue`. A venue row with
`crowds: true` is in Big Crowds whatever its size (APEX Everett, Steve
2026-12-17). A site whose Big Crowds would be empty opens on Show All.

## Places to stay on the map

A city whose `city.js` map block has `stay: true` gets a bed button on its Map
view (Leavenworth, Steve 2026-12-18). `scripts/build-local-map.mjs` reads the
hotels, motels, guest houses, chalets, hostels, apartments and campgrounds
inside the map's frame from OpenStreetMap and keeps only those with their own
website; they go into `local-map.json` as `stay`. The layer starts off and the
visitor's choice is remembered. A tap shows the name, the kind and a link to
the website. `stay: [south, west, north, east]` keeps only the places inside
that box; Leavenworth uses it to leave out the Wenatchee hotels. Rebuild the map (`node scripts/build-local-map.mjs`) after turning
it on.

## No comments in what a site serves

`scripts/strip-comments.mjs` is the last build step before a site's files are
uploaded to Pages, in every city and on the map:

    node scripts/strip-comments.mjs site

It removes every HTML, SVG, CSS and JavaScript comment under the folder,
inline `<script>` and `<style>` blocks included, and keeps only a leading
licence notice (the vendored QR code library's MIT notice) and `/*!` blocks.
It reads each file with a small tokenizer (strings, template literals and
regular expressions are left alone), and the step fails the build if a
comment is left or a file cannot be read, so a page with comments is never
published. Its tests are in `scripts/strip-comments.test.mjs`.

## Copying the shared files into cities

    tools/sync.py [--check] <city repo> ...

`--check` changes nothing and lists what would change.

- **`shared.txt` says what is shared:**
  - `always`: copied into every city;
  - `present`: copied only where the city already has the file, so a new
    shared script is copied in by hand once;
  - `styles`: the stylesheet, with the city's own `--v-*` venue hues kept;
  - `never`: a city's own file.
- **A city keeps more of its own in `.core-keep` at its repo root, one rule
  a line:**
  - `<path>`: the city's own copy; never written.
  - `<path> drop <regex>`: write the shared file, minus the matching lines.

  Big Island and Maui keep their island map scripts this way, and leave out
  the city-line style those scripts don't draw.

`~/Desktop/projects/here-core/sync-shared.sh` runs `tools/sync.py`.

`embed.js` is shared (since 2026-12-04): it reads the site from its own
address, so the widget's default box is `#<first name of the host>-events`
(`#seattle-events`, `#lqa-events`, `#curling-events`); an older snippet whose
box has another id (Omaha's and Lincoln's `#nebraska-events`) still fills the
box written just before the script. It carries both the `evt-ev-` and the old
`lqa-ev-` classes, so either stylesheet applies.

Not shared yet: `index.html`, `faq.html`, `about.html` and `advertise.html`.
Cities have their own copies. The ones here are lqa's as of the seed: only
`index.html` is reworded for Twin Peaks, while `about.html` and
`advertise.html` still say Lower Queen Anne. Templating their shared parts is
a later step.

## Jobs that serve every site

These live here, not in a city's repo:

- **Tests** (`.github/workflows/tests.yml`): the script tests and the calendar
  Lambda's (`lambda/`), on every push.
- **Festival finder** (`.github/workflows/festivals.yml`, Mondays):
  `scripts/festival-finder.mjs` reads every live site's feed and opens the
  week's checklist as an issue in this repo (label `festival-finder`). Every
  city's build reads the answers from this repo's issues (`scripts/festivals.mjs`).
- **Sold-out checker** (`tools/soldout/`): `run.sh`, run twice a day by launchd
  on a Mac (`net.fosdal.here-soldout.plist`; Ticketmaster refuses GitHub's
  runners), reads each site's upcoming Ticketmaster and TicketWeb links
  through the Chromium container in `browser/` and pushes one `soldout.json`
  to this repo's `soldout` branch. Every city's build reads that file
  (`SOLDOUT_URL` in `scripts/build.mjs`). A run has a budget in minutes and
  asks the events longest unasked first. A site's own checked venues (city.js
  `soldOut: 'tm'` / `'ticketweb'`) are looked at 90 days ahead, the rest 30;
  for the `AWAY_SITES` (lqa and Seattle) it also finds the clubs' away games of
  the next 45 days, each answer naming every site's own club slug (`for`).
  It also writes `capacity.json` (the seat-count seed lqa's build reads) on the
  same branch. It took over from lqa-events' own job in 2026-11; a city's own
  file (`soldoutUrl`) can still be laid over the shared one in its build.
