# THEMIS · Provisional balance

Lesson / Standard / Distinction require 62 / 71 / 72 coverage plus authority and final water limits. Standard uses a one-move bot. Distinction remains a stretch target with no per-board guarantee.

The bot evaluates every legal next order and its automatic consequences. It won **154/480 (32.1%)** on the calibration block and **163/480 (34.0%)** on the evaluation block. Both must fall between 30% and 50%.

## Three checks

1. **Winnable deals.** All twelve fixtures have replayed Standard wins. The desk counts winning sequences locally and only deals a seed with at least one. All 48 development calendars have Standard wins.
2. **Fixed orders.** The strongest of 34 tested scripts won 108 times. The cap is 120 of 480.
3. **Strategy concentration.** The one-move bot won twice with at most two shifts on each draft and four times with Relief alone.

The bot scores one settled round using coverage, authority, remaining water and reserve. The player sees only Central's sitting before signing.

After cutting Transfer, a tested script still won 185 of 480 at 71 coverage. Rotating the opening water levels and adding a third surge ward in round seven brought tested reuse under the cap. Two points separate a perfect close from missing Standard, so difficulty still needs human testing.

Run `npm run balance`. Set aside seeds 0–47, shuffle the rest deterministically and use two disjoint blocks of 480. Test historical probes, winning development scripts and example fixture wins on the second block. The strategy alarm is above 60%. These checks cover sampled plans and policies. They do not rule out a stronger plan or measure human difficulty.
