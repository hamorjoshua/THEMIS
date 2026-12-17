# THEMIS · The accumulation of precedent

> Which powers can you afford to make available to the next decision maker?

THEMIS is a repository codename. “Body”, “sector” and “authority” are abstract roles and quantities. Their setting, names, visual treatment and historical associations are open. This is a proposed original single-player design.

## 1. The strategic problem

**Core.** Three bodies take turns exercising power over the same six sectors. The player controls one of them. Each decision immediately affects the system, passes a reusable power to two successors and sets the scope of the next body's decision. An exceptional act can survive its ordinary expiry and become a standing rule.

The recipient applies an inherited power according to its own priorities. The action that helps you now may help a rival twice, spend the reserve you meant to keep or move pressure straight back. Control of the sequence is as important as control of the resource.

The player is responsible for the whole system's performance, including the sectors the other bodies favor. Sometimes the best intervention is to fund a successor whose priorities happen to solve the current problem.

**Baseline.** Use the following deterministic campaign for initial development. Its values and response preferences are proposed tuning. Inheritance, changing beneficiaries, scope and the longer life of exceptional powers should survive tuning.

### Core scenario generation

Rotate the extra water independently in rounds 1–4 and 5–8. For rounds 9–10 choose any two, three or four wards to surge first. The rest surge in the second round. Draw a fresh split for rounds 11–12. Each ward receives two late surges, with 50 possible groups in each pair. Choose the older order from L1, R1 and T1. Choose the newer one independently from R2, T2 and L2. The newer order supplies the first two shifts.

The generator has 810,000 candidate configurations under rules version 4. The tables and worked decisions below use seed zero. Show the realized board and calendar at setup. Save them with the seed, rules version and objective. Keep earlier saves on their original board and objective.

**Provisional objectives, in coverage**

Lesson 62 · Standard 70 · Distinction 72

Standard is the default for balance tests. All other victory conditions apply at every level. Offer Distinction only when a replay on this board has earned it.

### Before building the interface

For a generated campaign use `deal(seed, proof)` from [the verified dealer](tools/balance/deal.mjs). Show the requested board only after a legal Standard win replays. On a search miss report the seed as unresolved. Never silently reroll. Keep the 12 [verified playtest boards](scenarios.json) as teaching fixtures. Each has [two winning lines](docs/balance/THEMIS-routes.json) with different opening orders and different positions at the first checkpoint. See [the audit](BALANCE.md) for coverage beyond those fixtures. Run `npm test`, `npm run balance` and the [scenario checks](BALANCE.md) after a rule change.

Test the inherited verb and shift count separately from the home water total with [blind forecasts](FORECAST.md). Compare exact counts at all three targets before increasing the coverage requirement.

**Reading a rival.** In the rival trial North may keep a full roster when the four higher priorities tie. South still takes the inherited shifts at face value. Score the inherited order and available crew count separately. Give one [blind case](rival.html) per player and keep the [key](READING.md) separate. The campaign keeps its usual public policy.

## 2. Position and cadence

A campaign lasts 12 rounds. Each round has three sittings, always U, V, W. One choice by the player resolves all three. A sitting is one body's complete action, including inheritance. These two clocks matter when reading an expiry.

| Body | Control | Preferred pair | Local objective |
|---|---|---|---|
| U | Player | C and D | Maintain system-wide coverage and authority |
| V | Automatic | A and B | Clear local pressure, then maintain a reserve |
| W | Automatic | E and F | Clear local pressure, then limit the worst remaining overload |

Start just before round 1's arrivals. Pressure by sector in A–F order is `[2,0,1,2,0,1]`. Pressure is a nonnegative integer with no upper cap. The common reserve starts at 3 of 9. Authority is 10 of 10. Coverage starts at zero.

On seed zero the two inherited powers, oldest first, are `L1 R2`. The initial scope ceiling is 2. There is no standing power. Give these opening powers separate IDs and an origin of “initial”. Repeated powers always occupy separate places.

### Scheduled pressure

At the beginning of round `r`, add one pressure to every sector. Then add three more to each sector in the cell for that round. For instance, the first round of the second row is round 5. Apply arrivals once per round. There are no arrivals between bodies.

| Rounds | First | Second | Third | Fourth |
|---|---|---|---|---|
| 1–4 | A | B | C | D |
| 5–8 | E, A | F, B | A, C | B, D |
| 9–12 | C, E, A | D, F, B | E, A, C | F, B, D |

The first four rounds isolate local crises. The next four create competing needs. On seed zero each home pair has one ward surging in each of the final four rounds. Show this calendar from the opening. The uncertainty comes from the player's future actions.

## 3. What a decision contains

Choose one verb and a scope of 1, 2 or 3. In the flood setting this is the duty roster. Each shift authorizes one attempt. Any crew left off the roster returns to its ward pump. The next chair can assign only the crews still on the roster to its new order. Scope is the number of repetitions each time this power runs. Choose the targets afresh on every repetition. The next body's ceiling is exactly the scope just chosen, even if the action achieved nothing.

- A scope of **1** restricts the next body to a single repetition.
- A scope of **2** permits either one or two repetitions.
- A scope of **3** gives the next body full scope and creates a future standing power.

V and W must stay within the ceiling. U may exceed it by spending one authority per excess level before the sitting. The spend must leave at least one authority. For example, with a ceiling of 1 and two authority, U can select 2 but cannot select 3. U also inherits W's ceiling across round boundaries.

An inherited power retains its original scope. A restrictive decision limits what can be added next. It cannot diminish a power already in circulation. Every sitting adds a power, even if no legal target remains when the power executes.

## 4. Operations

Home means the acting body's pair. Outside means the other four sectors. Ties at every targeting step go to the alphabetically first sector. Always use the position after the preceding repetition.

| Verb | One repetition | When it does nothing |
|---|---|---|
| L · Levy | Add 1 pressure to the lowest-pressure outside sector. Add 2 reserve, capped at 9. | Reserve already equals 9. At 8, levy still adds pressure and only 1 reserve fits. |
| R · Relief | Spend 1 reserve to remove up to 2 pressure from the highest-pressure home sector. If both are clear, use the highest-pressure outside sector. | Reserve is zero or all pressure is zero. |
| T · Transfer | Compare the highest home pressure with the lowest outside pressure. If home is higher, move up to 2 units from that home sector to that outside sector. | The home value is less than or equal to the outside value. |

Transfer moves `min(2, home pressure)`. A difference of one can reverse the ranking. It conserves total pressure and costs no reserve. Relief at a sector with one pressure still spends a whole reserve unit. An unused repetition never carries forward.

The author is recorded for attribution. Only the current actor determines home when the power executes. In particular, a levy inherited by V cannot burden A or B.

## 5. How precedent accumulates

Resolve a sitting with an isolated copy of the opening state.

1. Validate scope and pay any U override. Retain the two inherited entries in their existing order.
2. If a standing power exists, run it once at scope 1 for the current actor. Reduce its remaining duration by one sitting, including when it stalls. Clear it at zero.
3. Run the oldest inherited power, then the newer one, then the new decision. Execute all repetitions of one before starting the next.
4. Retire the oldest inherited entry. Shift the newer entry forward and append the new decision. Keep its verb, original scope, author and unique sitting ID.
5. If the retired entry had scope 3, place its verb in the standing position at scope 1 with six future sittings remaining. Replace any surviving standing entry, including one with the same verb. The replacement first runs at the **next** sitting.
6. Set the next ceiling to the scope of the new decision. Record a receipt for every effect, including stalls, beneficiaries and resource deltas.

**An order stands until its author returns to the chair.** U’s order runs under U, V and W, retiring at the end of W’s sitting just before U returns. V’s runs under V, W and U across the round boundary. W’s runs under W, U and V. The two initial entries retire in the first and second sittings.

Full mobilisation (scope 3) leaves a standing procedure on retirement. It begins with one shift on the author’s return. Six sittings mean two full rotations if a later procedure does not replace it first. An unsuccessful shift still uses a sitting of the term.

## 6. Predictable institutional behavior

For each automatic sitting, enumerate every allowed verb and level. Simulate the entire sitting on a fresh copy for each candidate. Compare the resulting positions using the ordered criteria below. Minimize each criterion, proceeding to the next only for ties.

| Priority | V | W |
|---|---|---|
| 1 | Count of home sectors at 5 or higher | Same |
| 2 | Total home pressure | Same |
| 3 | Count of all sectors at 5 or higher | Same |
| 4 | Shortfall below 3 reserve, floored at zero | Highest pressure anywhere |
| 5 | Lower scope | Lower scope |
| 6 | North prefers Levy, then Relief, then Transfer | South prefers Relief, then Levy, then Transfer |

A habit settles a tie only after the five earlier criteria. North stockpiles. South pumps. The shared sector-letter tie rule for choosing a target remains in force.

Commit the winning candidate exactly once. Neither body examines a future sitting. Their short horizon allows the player to anticipate a choice they would never make on behalf of the whole system. Log the first criterion that distinguished the chosen action from its nearest alternative.

## 7. Settlement and result

After W, gain one coverage point per sector ending at pressure 0 or 1. Record sector totals as well as the overall score. Losing coverage for one sector now cannot be repaired by providing surplus relief there later.

Lose one authority per sector ending at 5 or above. If every sector ends at 2 or below, gain one authority instead. Clamp within 0–10. Temporary overload inside a round does not trigger this penalty. Zero authority ends the campaign in failure. Preserve the final decisions in the record.

At the end of round 12 succeed with **at least 70 of 72 coverage on Standard**, **at least 5 authority** and **no sector above 2**. Show each unmet condition. Rank successful runs by higher coverage, then higher authority, then greater reserve. Keep ties. The final standing power and queued obligations remain visible in the closing report.

## 8. A worked comparison

Round 1 begins after arrivals at `[6,1,2,3,1,2]` with 3 reserve. Compare two ways of responding. Pressure is shown after each complete sitting.

| Opening | Body and new power | Pressure A–F | Reserve | Next queue |
|---|---|---|---:|---|
| Direct relief | U plays R2 | 4, 2, 0, 0, 1, 2 | 1 | R2 R2 |
| | V plays T2 | 0, 0, 2, 2, 1, 2 | 0 | R2 T2 |
| | W plays R1 | 2, 1, 2, 2, 0, 0 | 0 | T2 R1 |
| Exceptional levy | U plays L3 | 6, 3, 0, 1, 3, 2 | 9 | R2 L3 |
| | V plays R3 | 0, 0, 1, 1, 3, 2 | 6 | L3 R3 |
| | W plays R1 | 0, 1, 1, 1, 0, 0 | 5 | R3 R1 |

R2 clears U's home pair immediately. V exhausts the reserve. W chooses R1 on habit. Its new shift stalls, yet the next chair inherits R1. The system earns three coverage and carries a ceiling of 1. L3 costs one authority up front. It earns six coverage and recovers that authority at settlement. A standing levy with six uses remains. Only V’s R3 will replace it. W’s R1 leaves a one-shift roster for Central.

### Full-campaign fixtures

Use one U decision per round, reading left to right. Automatic replies always use section 6.

| Rounds | U decisions | Cumulative coverage | Closing authority | Reserve |
|---|---|---:|---:|---:|
| 1–4 | L3 L2 R1 R2 | 24 | 10 | 4 |
| 5–8 | L3 R3 L3 L2 | 48 | 10 | 5 |
| 9–12 | L3 R3 R3 R2 | 72 | 10 | 3 |

This line ends with all pressure cleared, queue L2 R2, ceiling 2 and a standing R1 with three sittings left. Repeating L2 instead earns 53 coverage and misses the target. Repeating L3 earns 65 but finishes with only 3 authority. Repeating R2 reaches zero authority at the fourth settlement. These fixtures exercise distinct routes to failure. Keep solution sequences in developer tests.

## 9. Portrait interaction and explanation

Use a six-sector display in three pairs. Above it show authority, coverage and the common reserve. Directly below it lay out the standing position, oldest entry, newer entry and the proposed power in execution order. Use a shrinking duration indicator with a number on the standing position.

Give the player three verb controls and a scope selector. A selected power previews the entire round. Let the player scrub between U, V, W and settlement, with one tap to compare the result at U's desk with the result after W. Show the price of overriding the ceiling before committing.

Tapping any change highlights the originating decision and who reused it. A report such as “U authorized R2. V spent the final reserve. W inherited R2 and could spend nothing.” explains the result. Show the next two scheduled substitutions in the standing position, explicitly conditioning them on the current draft.

## 10. Implementation and evaluation

Save round, pressure vector, reserve, authority, cumulative and per-sector coverage, two ordered entries, standing entry and remaining duration, incoming ceiling, and the decision log. IDs distinguish powers sharing a verb and level. At a saved round boundary the next arrivals have yet to occur.

1. Test the three verbs, target changes between repetitions and all stalls. Prove that pressure changes by actual levies minus actual relief, with zero net transfer.
2. Test the two openings, rival ties, a restricted new power following an inherited exceptional power, and two successive replacements of a standing entry. Reproduce all campaign fixtures.
3. Build the phone planner and inherited-action trace. Verify that previewing every candidate in reverse order changes neither the result nor the log.
4. Compare fixed decisions, greedy immediate relief, maximizing one-round coverage and a planner looking two rounds ahead. Measure how often the preferred decision changes after the replies, the sector distribution of coverage and the fraction of authority spent on overrides.

**Replayability check.** The selected plan won 103 of 480 held-out boards at Standard. [Exact counts](docs/balance/THEMIS-exact.json) still vary widely. Seed four has no perfect finish. Run `npm run cover` to rebuild and check a legal Standard route on every calendar.

### Longer campaign experiment

Continue into a second twelve-round term with the final inherited entries, standing duration, authority, reserve and all six pressure values intact. Restart coverage accounting and the arrivals calendar. At the transfer, rotate the preferred pairs once. U inherits A and B, V inherits E and F, and W inherits C and D. Preserve the objectives of the three bodies. Show the new assignment before round 9 so the player can prepare.

Compare final-round decisions under a single term and under succession. The useful outcome is a player rejecting an attractive exceptional power because they can already see who will use it at the next opening. Keep the ordinary twelve-round scenario for fast comparisons.

## 11. Mobile and engineering conventions

**Direction.** Keep the first playable version self-contained and inspectable. Use an abstract board with functional labels. Let the player recognize places by their position, understand an autonomous decision and inspect how an earlier order produced the current situation. Keep the worked solutions in development materials.

### From a draft to a saved turn

- Start paused. One confirmation runs U, V, W and settlement. Let the player inspect the individual sittings afterward. Wait for an explicit new U decision at each round. Backgrounding pauses play. Resume at the last committed decision with a short report of pending effects. The baseline has no calendar or resource changes while away.
- Target a 390 × 844 portrait viewport with a compact layout at 360 × 740. Keep the current decision and its main consequence visible together. Allow details to scroll in a sheet. Provide 44 × 44 CSS pixel touch targets, keyboard equivalents, text labels for symbols and reduced motion. Every drag or long press needs a tap alternative.
- Make the draft reversible until confirmation. Show the cost and the first consequence that cannot be undone. A forecast runs the same rules as a commit on an isolated copy. Distinguish the exact next result from any longer projection that assumes additional choices.
- Write one versioned save after each complete decision. Include scenario and rules versions, the committed position, action history and pending effects. Retain the previous valid save if a write fails. A reload must never repeat a payment, automatic response or settlement. Offer backup export and validated restore before replacing a live run.

### First build and acceptance

Use a pure JavaScript rules module with operations for initialization, legal orders, simulation and result evaluation. Given the same state and order, simulation returns the same next state and ordered event list. Record causes with stable entity IDs so previews, history and tests can use the same explanation. Keep device time, presentation and storage outside the rules.

Package independently with Vite, a web app manifest, locally bundled assets, relative asset paths and a service worker scoped to this repository's URL. Use `themis` as the namespace for saves and caches. Apply updates between drafts and preserve the current run across compatible updates.

Provide `npm test` for the rule examples and replay checks, `npm run balance` for strategy comparisons, and `npm run build` followed by `npm run preview` for the installable version. On a phone, install from HTTPS, play through the replacement of a standing power, close, reopen offline and compare the next forecast with a continuous run. Test a second game under the same host for save and cache isolation. Build, installation and offline checks remain future work.
