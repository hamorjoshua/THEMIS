# THEMIS · Scenario checks under rules 3

[Rules](DESIGN.md) · [What the results mean](docs/Balance-Findings.md) · [Recorded runs](docs/balance/)

## Provisional targets

Lesson 62 · Standard 70 · Distinction 72

All additional victory tests still apply. The [trial set](scenarios.json) uses 12 of 810,000 possible generator inputs. Each has two [verified routes](docs/balance/THEMIS-routes.json) with different opening orders and different positions at turn 1. In this set 9 boards have a recorded Distinction route. An unverified medal can still be possible.

## Reproduce the checks

Use Node 20 or later with npm. No dependency installation is needed. Run from this repository’s root.

```sh
npm test
npm run balance
npm run balance -- --start=0 --count=5 --width=48 --json=docs/balance/THEMIS.json
npm run --silent stress > docs/balance/THEMIS-stress.json
npm run --silent transfer > docs/balance/THEMIS-transfer.json
npm run --silent validation > docs/balance/THEMIS-validation.json
npm run catalog
npm run report
npm test
```

Use `npm run exact -- 0 1 2 3 4` for exact counts, one JSON object per seed. Equal positions share a suffix calculation while all prefix multiplicities survive. The habits, inheritance and surges commands isolate tie breaks, the two founding orders and a controlled family of 720 surge calendars.

## Search results

| Seed | Search | Wins | Structural lines | First orders | Checkpoint positions | Final positions |
|---|---|---:|---:|---:|---:|---:|
| 0 | pooled | 155 | 155 | 1 | 1 | 123 |
| 1 | pooled | 112 | 112 | 3 | 3 | 73 |
| 2 | pooled | 128 | 128 | 3 | 3 | 97 |
| 3 | pooled | 176 | 176 | 2 | 2 | 118 |
| 4 | pooled | 60 | 60 | 1 | 1 | 54 |

The pooled beam keeps up to 48 states per pass and reserves some space for different starts. It merges equivalent positions and counts one final outcome per retained prefix and final position. It replays every reported victory. Structural lines ignore priority suffixes. If a pooled search misses every win, the report shows the first successful opening-specific retry alone. All these counts are lower bounds. A search miss leaves the board unresolved.

## Can a plan travel?

Choose a script on seeds 0–47 from the reference and comparison pool and try up to four single-order improvements. The strict script on 480 other boards produced **195 wins**, 233 losses and 52 illegal continuations. The transfer command evaluates the whole comparison pool and all three targets. Looking for the best script after scoring that pool is exploratory.

Each run uses the same deterministic shuffle of the remaining seeds, skipping the first block of 480 and evaluating the next 480. These are held out from script selection. Generator tuning used repeated comparisons. This is a development benchmark. Pass `-- --full` to stress or transfer to include every seed outside training. Large catalogs can be expensive.

Independent searches verified wins on 24 of the first 24 evaluation boards. On those boards the selected script produced 10 wins, 12 losses and 2 illegal continuations. The [independent lines](docs/balance/THEMIS-validation.json) let a reviewer replay an alternative when a script fails. The rest of the 480 have no blanket solvability guarantee.

## First play

Use `npm run predict` for the simpler rival comparison. Regenerate [the blind cards](FORECAST.md), [optional aid](AID.md) and facilitator key with `npm run cards`. Hide the key until all predictions are recorded.

## Reading the results

L, R and T mean Levy, Relief and Transfer. The digit counts shifts. A single order includes both replies. Arrival indices 0–5 refer to A–F. Use initial(scenario) to include the two founding writs.

These are machine trials. Keep the keys and winning routes away from participants. The archived five-game PDF predates these rules.

## Maintaining the tools

Each checkout runs offline. Tests check the shared modules against [their pinned hashes](tools/balance/kit-lock.json). The source for the common search and report code lives in MIDAS. ARGUS maintains the matched opening and rival probes. Local rules and findings remain game-specific.
