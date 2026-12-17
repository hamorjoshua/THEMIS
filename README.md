# THEMIS
The accumulation of political precedent

Play **Until Further Notice** in a browser. Serve this directory over HTTP, for example with `python3 -m http.server 3000`, then open [the order desk](http://localhost:3000/). A campaign lasts 12 rounds and lives in the current tab. Reloading starts over.

Draft a Central order and change the number of shifts to see how each chair responds. **Sign** settles the round. **Calendars** groups 48 boards by the number of winning Standard routes. Enter any seed from 0 to 809999 to verify and count that specific board.

[Rules](DESIGN.md) · [Balance findings](docs/Balance-Findings.md) · [Blind rival exercise](rival.html)

## Matched playtest

Under **Calendars**, choose a development seed from 0 to 47. **Play pair** offers the nearest other calendar in that route group by ratio. **Play in reverse** switches the order for another participant. Rate each campaign from 1 to 5. After both ratings the desk replays each winning plan on the other board without changing any orders. **Save pair results** downloads the two order histories, outcomes, ratings and replay results. Everything stays in the tab unless you save a file.

After a single win on a development seed, the desk can instead offer a calendar in the same group where that particular plan fails. This choice is separate from the rating exercise. Custom calendars keep their existing single campaign and exact counts.

See [how calendars are compared](docs/Balance-Findings.md#comparing-two-calendars).
