# Until Further Notice · The first roster

## Comparing two calendars

Use the 48 published development boards only. For a selected calendar, keep the other members of its group. Divide the larger Standard route count by the smaller and choose the smallest ratio, breaking ties by seed. Each starting seed has a partner. Across the 48 selections the median ratio is 1.026 and the largest is 1.3154. Some calendars appear more than once. The overall range of route counts remains unchanged.

Alternate which calendar comes first across participants. Ask for a difficulty rating after each campaign, including losses. Only after the second rating, report whether each winning sequence also wins unchanged on the other board. An illegal order breaks the transfer. A loss on the original board has no transfer result. The local export includes both plans so results can be replayed. Route counts alone cannot tell us how difficult a board feels.

For a separate challenge after a **single** win, test the successful orders on other boards in the same group. Offer the closest one on which they fail. This is possible for 47 of 48 development seeds using one verified constructor plan per seed. For seed 0 the regular comparison uses 36, while the challenge for that plan uses 14. This deliberate selection makes the challenge unsuitable for estimating the rate of reuse. The independent 480-board benchmark is unchanged.

The prior opening gave the most recent chair one shift and handed Central two. It also made some calendars unwinnable. With first surge A and the starting queue R1 T1 or T1 T1, even the best of the nine first orders gave at most three coverage. Eleven perfect rounds add 66, leaving a ceiling of 69. Those two queues, six second-stage rotations and 2,500 late calendars account for **30,000** impossible starts at a target of 70. This bound need not detect every bad start.

The most recent chair now writes a two-shift order. Its roster is exactly what Central receives. The older order still has one shift. There are still nine starting pairs and 810,000 calendars. The [construction and replay](balance/THEMIS-cover.json) verified Standard on all of them with 8,555 different lines. It groups identical first eight rounds, then identical rounds nine and ten. It checks both final rounds on the actual calendar.

## The range is wider

| Seed | Lesson | Standard | Distinction |
|---|---:|---:|---:|
| 0 | 239,927,577 | 18,086,811 | 3,907,785 |
| 1 | 167,231,692 | 8,891,321 | 1,224,365 |
| 2 | 172,271,215 | 2,693,898 | 316,369 |
| 3 | 205,756,856 | 8,620,403 | 945,532 |
| 4 | 75,396,488 | 332,650 | 0 |

[Exact counts](balance/THEMIS-exact.json) include distinct prefixes that converge on one position. Seed zero now has over 54 times as many Standard wins as seed four. Reaching 72 is impossible on seed four. Keep medals conditional. A shorter list of solutions need not mean a harder human decision.

### Choosing comparable calendars

The [order desk](../index.html) groups the [48 development calendars](balance/THEMIS-calendars.json) by exact Standard route count. Each range includes its lower endpoint and stops just before twice that number. The seven ranges contain 3, 2, 4, 9, 17, 10 and 3 calendars in ascending order. Over the entire set the counts span 332,650 to 18,933,137, a factor of 56.9. Within a range the largest observed ratio is 1.89, between seeds 47 and 44.

For a matched trial alongside seed 4, try seed 40 or 16. All three require a 70-point finish and have zero Distinction routes. To compare calendars near seed 0, try 14 or 36. The ranges measure how many sequences can win. Human difficulty still needs testing.

Run `npm run exact -- --calendars` to regenerate these counts. The counter can prune lines as soon as Standard is out of reach. The first five results agree with the broader count that includes Lesson. A custom seed receives the same check in a worker after the dealer verifies its Standard route.

The [training-selected script](balance/THEMIS-stress.json) wins 103 of 480 boards, with 351 losses and 26 illegal continuations. The previous result was 195. The [comparison pool](balance/THEMIS-transfer.json) reaches 124 when selected after evaluation. The changed starting writ affects the leverage of the familiar loop. Some openings still invite it. See [matched starting pairs](balance/THEMIS-inheritance.json).

## Forecast shifts separately

A home-focused predictor got home water right on all 262 sampled replies and matched 222 exact orders. Of the 40 errors, 35 had the right verb and wrong scope. [Habit](balance/THEMIS-habits.json) decided 1,412 of 4,756 choices in a separate 300-campaign run. The roster remains the part to teach.

The order desk shows the chosen order, the shifts the next chair receives and the priority that settles the roster. On all 35 shift-only misses it compares the actual reply with the home-focused guess. For example, draft Levy 2 on seed 6. South’s Relief 2 leaves peak water at 1. Relief 1 would leave it at 2. When a chair uses habit to decide between verbs, the desk gives that reason separately. These checks verify the explanations against the engine. Use blind forecasts to measure whether players learn from them.

Start by placing two crew markers on the incoming order. When a draft sends one away, demonstrate which of South’s options disappears. Ask the player to predict the number of shifts before asking about water. [The blind forecast](../FORECAST.md) measures exact orders. [The motive exercise](../READING.md) tests whether two past decisions help distinguish a chair who keeps crews from one who releases them. The first example can produce identical water and reserves with different inherited rosters. Neither exercise has human results yet.
