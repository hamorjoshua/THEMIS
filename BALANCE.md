# THEMIS · Scenario generation and balance

[Current mechanics](DESIGN.md) · [Original five-game findings · v1](docs/Balance-Findings.md) · [Recorded results](docs/balance/)

## What changes between runs

Rotate the extra arrivals independently across the three four-round stages. Preserve the number of affected sectors, home pairs, standing duration and opening queue. Identical arrival sets count once.

The proposed first catalog has 72 distinct input configurations. Seed 0 is the original reference board. Keep the selected configuration, rules version and seed in the save. Show the whole schedule from turn one. Every action and reply thereafter is deterministic.

## Before committing to interface work

**One fixed plan now clears all 72 calendars.** Do not use these calendar shifts alone for release. The experiment below changes which wards surge together during the final stage. Hold total inflow, targets and the two-rotation term steady. Check that winning plans still exist, then repeat the fixed-plan search on unseen calendars.

Keep the current thresholds for this comparison. An automatically found win demonstrates feasibility. For a release candidate, inspect two or more substantially different early decisions, assess recovery after a poor order, and look for a fixed script that trivializes many seeds. A failed search requires more investigation. The developer records include solutions and should stay outside the playable build.

## Run locally

Use Node 20 or newer with npm. No dependency installation is needed.

```sh
npm test
npm run balance -- --start=0 --count=5 --width=48 --json=sample.json
npm run transfer
npm run stress
npm run habits
npm run inheritance
npm run surges
```

Run `npm run exact -- 0 1 2 3 4` for exact winning order counts. Run `npm run predict` for the reduced-priority comparison. `npm run cards` refreshes the cases and key.

The default balance run uses a bounded forward search. It keeps high-ranked states plus a sample of alternative first orders. It deduplicates positions at each depth and checks each surviving winning route by replay. It counts a single representative for identical last-step outcomes from a given prefix. It can miss wins. The same prefix can lead to several successes.

| Seed | Wins found | Positions at turn 1 on winning routes | Final states | First orders |
|---|---:|---:|---:|---:|
| 0 | 256 | 6 | 203 | 6 |
| 1 | 288 | 9 | 233 | 9 |
| 2 | 271 | 8 | 223 | 8 |
| 3 | 281 | 8 | 244 | 8 |
| 4 | 283 | 8 | 222 | 8 |

### Inheritance and repeat play

The [exact count](docs/balance/THEMIS-exact.json) for seed 0 rises from 88,256,341 to **133,285,700** winning order sequences. Of those, 1,519,210 earn all 72 coverage. Many sequences share positions. Changing one order of the new reference produces 43 wins, 40 losses and 7 illegal continuations. The old solution finishes at 61 coverage, 6 authority and a highest water level of 5.

The [fixed plan](docs/balance/THEMIS-stress.json) plays `L2 L3 R3`, then `R2 R2 R3` three times. It wins on all 48 training calendars and all 24 withheld calendars, compared with zero wins for this particular plan under the earlier rules. `npm run inheritance` repeats it over all nine ordered pairs of one-shift inherited orders. Each pair permits either 60 or 72 wins, totalling 600/648. The initial ceiling stays at 2. The arrival generator and all thresholds are unchanged.

### Which wards rise together

`npm run surges` tests all 20 ways to choose three wards in rounds 9 and 11 and the complementary three in rounds 10 and 12. Cross these with the 36 distinct early calendars. Every ward still takes two late surges. This is a separate [720-case experiment](docs/balance/THEMIS-surges.json).

The fixed plan wins 552 of 720 cases. A fresh search at width 16 found and replayed a winning alternative on each of the 168 remaining calendars. The strongest counterexample puts A, B and D together, then C, E and F. It defeats this particular plan on all 36 early calendars. Try it in the first prediction session alongside the original. A single change in round 11 from R2 to L3 already wins 618/720, the best result across 96 single changes on these same cases. Keep testing other fixed plans before treating this as a replayability fix.

### What decides a reply

`npm run habits` samples 300 campaigns on seed 0, drawing uniformly from legal U orders. For every V and W decision on the new trajectory, score the same position under the original priorities, then without the highest home level, then with chair habits. The first criterion separating the winner from the runner-up is recorded in the [paired comparison](docs/balance/THEMIS-habits.json).

| Criterion | Decisions out of 4,440 |
|---|---:|
| Home wards flooding | 227 |
| Total home water | 1,460 |
| City wards flooding | 106 |
| Chair objective | 727 |
| Shorter roster | 574 |
| Habit | 1,346 |

Dropping the highest home level changed zero observed orders. Of the 1,346 decisions settled by habit, 658 changed because South chose Relief. North’s preference was already first. These numbers describe sampled replies, so test actual player forecasts separately.

## Blind forecasts

Give the player the [forecast cards](FORECAST.md) and record predictions before revealing any action. Keep the [answer key](KEY.csv) separate. Use different cases for post-reply explanations. A predictor using only local flooding, home water, scope and habit matched 199 of 236 orders and all 236 home water totals. Even a correct local prediction can hide a different inherited verb. Record both.

## Replay notation

L, R and T mean Levy, Relief and Transfer. The digit gives scope. Pressure uses A through F. A scenario’s extra arrivals use zero-based indices. The two replies happen inside each step.

## Scope

The model reproduces the rules required to test wins. It omits presentation, persistence and historical detail that cannot influence play. It validates player input through the replay path. Use `orders` before calling the lower-level `step` directly. Keep the provisional rule examples in developer tests.
