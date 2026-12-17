# THEMIS · Scenario generation and balance

[Current mechanics](DESIGN.md) · [Five-game findings](docs/Balance-Findings.md) · [Recorded results](docs/balance/)

## What changes between runs

Rotate the extra arrivals independently across the three four-round stages. Preserve the number of affected sectors, home pairs, standing duration and opening queue. Identical arrival sets count once.

The proposed first catalog has 72 distinct input configurations. Seed 0 is the original reference board. Keep the selected configuration, rules version and seed in the save. Show the whole schedule from turn one. Every action and reply thereafter is deterministic.

## Before committing to interface work

The same script survives on 60 of 72 calendars. Try different starting inheritances while holding the calendar fixed. The opening pair should change what power a player is willing to leave to the next chair. Keep standing duration fixed for this comparison.

Keep the current thresholds for this comparison. An automatically found win demonstrates feasibility. For a release candidate, inspect two or more substantially different early decisions, assess recovery after a poor order, and look for a fixed script that trivializes many seeds. A failed search requires more investigation. The developer records include solutions and should stay outside the playable build.

## Run locally

Use Node 20 or newer with npm. No dependency installation is needed.

```sh
npm test
npm run balance -- --start=0 --count=5 --width=48 --json=sample.json
npm run transfer
npm run stress
```

Run `npm run exact -- 0 1 2 3 4` for exact winning order counts. Run `npm run predict` for the reduced-priority comparison. `npm run cards` refreshes the cases and key.

The default balance run uses a bounded forward search. It keeps high-ranked states plus a sample of alternative first orders. It deduplicates positions at each depth and checks each surviving winning route by replay. It counts a single representative for identical last-step outcomes from a given prefix. It can miss wins. The same prefix can lead to several successes.

| Seed | Wins found | Positions at turn 1 on winning routes | Final states | First orders |
|---|---:|---:|---:|---:|
| 0 | 265 | 9 | 236 | 9 |
| 1 | 262 | 8 | 212 | 8 |
| 2 | 272 | 9 | 235 | 9 |
| 3 | 276 | 9 | 230 | 9 |
| 4 | 257 | 9 | 219 | 9 |

`npm run transfer` tests the reference scripts and selected examples across the entire catalog. `npm run stress` searches for a single reusable script. That script won 20/24 (83.3%) on layouts outside its first 48 training seeds. Failed and illegal scripts stay in the denominator. These statistics describe this generator and this search.

## Blind forecasts

Give the player the [forecast cards](FORECAST.md) and record predictions before revealing any action. Keep the [answer key](KEY.csv) separate. Use different cases for post-reply explanations.

## Replay notation

L, R and T mean Levy, Relief and Transfer. The digit gives scope. Pressure uses A through F. A scenario’s extra arrivals use zero-based indices. The two replies happen inside each step.

## Scope

The model reproduces the rules required to test wins. It omits presentation, persistence and historical detail that cannot influence play. It validates player input through the replay path. Use `orders` before calling the lower-level `step` directly. Keep the provisional rule examples in developer tests.
