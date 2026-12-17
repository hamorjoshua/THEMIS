import {tip,opening} from './tips.mjs';
import {targets} from './tools/balance/game.mjs';

const ward=i=>'[data-ward="'+i+'"]';
// Teaching order: the goal first, then one idea per tip. Three opening tips
// run before the first order; after that the game shows at most one a round.
export const hints=[
  opening('goal','How you score',`After each round, every ward at 0 or 1 water earns 1 coverage. That counts all six wards, not just yours. Reach ${targets.standard} by round 12.`,'#resources'),
  opening('order','Your order','Each round you issue one order. Relief spends 1 reserve to pump water out. Levy adds 2 reserve but adds 1 water to the driest ward outside C and D.','#verb'),
  opening('file','Shifts, then file','Each shift runs your order once more. Pick 1 to 3 shifts, then file.','#sign'),
  tip('north','Everyone runs your order','North and South also ran your order, from their own wards. The arrows show where it moved water, sometimes onto yours.',
    s=>s.flow?'.north-reply':'[data-chair="0"]',s=>s.turn===2),
  tip('flood','Flood warning','This ward is close to 5. A ward at 5 floods: it earns nothing and costs 1 authority. At 0 authority you lose.',
    s=>ward(s.high),s=>s.turn>1 && s.high>=0),
  tip('surge','A surge is coming','Next round adds 3 extra water to the marked ward. Make room now.',
    s=>ward(s.surge),s=>s.turn>1 && s.surge!==undefined),
  tip('queue','Orders linger','Every desk also reruns the two orders before yours. Your order keeps working for two more rounds.',
    '#inherited',s=>s.turn>=3),
  tip('extra','Extra shifts','The last order’s shift count is your free limit. Each shift over it costs 1 authority.',
    '#cost',s=>s.cost>0),
  tip('authority','Getting authority back','At the end of an even round, if every ward is at 2 or below, you get 1 authority back.',
    '#resources div:nth-child(2)',s=>s.turn>=2 && s.turn%2===0),
  tip('duty','Standing duty','A 3-shift order doesn’t vanish when it retires. It runs once more at each of the next six sittings.',
    '[data-trace="-1"]',s=>s.left>0),
  tip('finish','The finish',`At the end of round 12 you need ${targets.standard} coverage, at least 5 authority, and every ward at 2 or below.`,
    '#resources',s=>s.turn>=10)
];
