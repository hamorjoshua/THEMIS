# THEMIS · Scenario checks under rules 4

[Rules](DESIGN.md) · [What the results mean](docs/Balance-Findings.md) · [Recorded runs](docs/balance/)

## Provisional targets

Lesson 62 · Standard 70 · Distinction 72

All additional victory tests still apply. The [trial set](scenarios.json) uses 12 of 810,000 possible generator inputs. Each has two [verified routes](docs/balance/THEMIS-routes.json) with different opening orders and different positions at turn 1. In this set 10 boards have a recorded Distinction route. An unverified medal can still be possible.

## Generated campaigns

A legal Standard route was verified for **810,000 of 810,000** inputs. See [the full result](docs/balance/THEMIS-cover.json). The 12 training fixtures serve a different purpose. The full check includes every seed, even when a particular strategy makes it easy.

Use `npm run deal -- 0` with any seed in range. The dealer checks the exact board and withholds the solution. A verified Distinction is sufficient evidence to offer it. A missing medal is inconclusive. A failed check never replaces a requested seed. Run `npm run cover` for the full catalogue. The separate `npm run audit` stores the 480 evaluation routes.

The cover command rebuilds a solution for every calendar, reusing only identical prefixes. It also computes a first-round bound for the previous founding orders.

Try [reading a rival](rival.html) with a fresh player. Keep the [paper key](READING.md) aside. Use `npm run reading` to regenerate both cases. The two motives are an experiment. Published scores use the usual rivals.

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
| 0 | pooled | 168 | 168 | 3 | 3 | 135 |
| 1 | pooled | 143 | 143 | 3 | 3 | 99 |
| 2 | pooled | 135 | 135 | 2 | 2 | 99 |
| 3 | pooled | 175 | 175 | 2 | 2 | 119 |
| 4 | pooled | 42 | 42 | 1 | 1 | 37 |

The pooled beam keeps up to 48 states per pass and reserves some space for different starts. It merges equivalent positions and counts one final outcome per retained prefix and final position. It replays every reported victory. Structural lines ignore priority suffixes. If a pooled search misses every win, the report shows the first successful opening-specific retry alone. All these counts are lower bounds. A search miss leaves the board unresolved.

## Can a plan travel?

Choose a script on seeds 0–47 from the reference and comparison pool and try up to four single-order improvements. The strict script on 480 other boards produced **103 wins**, 351 losses and 26 illegal continuations. The transfer command evaluates the whole comparison pool and all three targets. Looking for the best script after scoring that pool is exploratory.

Each run uses the same deterministic shuffle of the remaining seeds, skipping the first block of 480 and evaluating the next 480. These are held out from script selection. Generator tuning used repeated comparisons. This is a development benchmark. Pass `-- --full` to stress or transfer to include every seed outside training. Large catalogs can be expensive.

Independent searches verified wins on 24 of the first 24 evaluation boards. On those boards the selected script produced 4 wins, 16 losses and 4 illegal continuations. The [independent lines](docs/balance/THEMIS-validation.json) let a reviewer replay an alternative when a script fails. The full catalogue audit above checks existence separately.

## First play

Use `npm run predict` for the simpler rival comparison. Regenerate [the blind cards](FORECAST.md), [optional aid](AID.md) and facilitator key with `npm run cards`. Hide the key until all predictions are recorded.

## Reading the results

L, R and T mean Levy, Relief and Transfer. The digit counts shifts. A single order includes both replies. Arrival indices 0–5 refer to A–F. Use initial(scenario) to include the two founding writs.

These are machine trials. Keep the keys and winning routes away from participants. The archived five-game PDF predates these rules.

## Maintaining the tools

Each checkout runs offline. Tests check the shared modules against [their pinned hashes](tools/balance/kit-lock.json). The source for the common search and report code lives in MIDAS. ARGUS maintains the matched opening and rival probes. Local rules and findings remain game-specific.
