# THEMIS · Until Further Notice

Serve the checkout with `python3 -m http.server 3000` and open [the game](http://localhost:3000/).

Choose Levy or Relief and a shift count. The map shows current water and the level after Central. Select a writ to trace its targets. The water ledger includes arrivals and inherited orders. **File** opens North and South’s envelopes, settles the round and adds both replies to the archive. **Calendars** accepts seeds from 0 to 359999. Grouping the 48 development calendars runs locally on request and may take a minute. Choose a comparable pair to rate and replay. Progress lives in the tab.

With two verbs, four opening writ pairs combine with 90,000 surge schedules. Earlier seed numbers do not identify equivalent campaigns.

[Title screen](docs/title-screen.jpg) · [Portrait board](docs/portrait-board.png) · [Wide board](docs/wide-board.jpg) · Central’s opening three-shift levy

## Rules and checks

[Rules 5](DESIGN.md) · [Provisional balance](BALANCE.md) · [Interface](THEME_AND_UX.md)

Use Node.js 20 or newer. Run `npm test` for the rules and fixtures, then `npm run balance` for the three checks. No package installation is needed.

The Git tag `lab-2026-12-17` preserves the pre-cleanup main branch, including the archived studies, tools and route data. Inspect it with `git ls-tree -r --name-only lab-2026-12-17`.

## Board playback

Open the title screen to choose Normal, Half speed or Instant. Tap anywhere during a turn or press Escape to skip. The system’s reduced motion setting takes precedence. The games share the preference on the same origin. Each standalone checkout includes the shared step runner in `steps.mjs` and text-free artwork in `pieces/`.

Run `python tools/check_board.py` with Python Playwright and Chromium installed to check the board at phone and desktop widths, signing, interruptions and reduced motion. The check serves this checkout on a temporary loopback port and uses an isolated browser session.

## Tips and home-screen artwork

Tap the game title to turn tips on or off, or choose **Show every tip again**. Open **Rules · Tips** below the board to reread filed notes. The reading list and setting are saved per game on this device. The ordered conditions live in `hints.mjs`. The shared `tips.mjs` waits for dialogs and animations to finish and limits ordinary notes to one per turn.

The first North note traces the signed order at North’s desk. The round line also flags the next ward due for its first surge, even if another note has priority.

Run `npm run build` for a Pages-ready `dist/` with relative manifest and icon links. The build adds startup links for 20 device profiles in both orientations. To refresh the checked-in artwork from `docs/icon-master.png`, run `node tools/icons.mjs` with ImageMagick’s `convert` installed. Normal builds use the exported PNGs directly.
