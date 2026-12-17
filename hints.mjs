import {tip,opening} from './tips.mjs';
import {targets} from './tools/balance/game.mjs';

const ward=i=>'[data-ward="'+i+'"]';
export const hints=[
  opening('city','The city','Water rises in every ward each round. A ward floods at 5. You chair Central, responsible for C and D.','#city'),
  opening('desks','Three desks','Central, North and South sit in turn. Every order runs at all three desks, aimed from the wards of the desk reading it.','[data-chair="1"]'),
  opening('stamps','Levy and Relief','Levy adds 2 reserve and sends water to the driest ward outside your own. Relief spends 1 reserve to pump up to 2 water from your wettest ward.','#verb'),
  opening('shifts','Choose shifts','An order runs for 1 to 3 shifts. Your count becomes the next chair’s free limit.','#scope'),
  opening('file','File the order','Check the arrows for your own sitting before you file. North and South stay sealed until you do.','#sign'),
  tip('north','Your order, their desk','North just ran your order from North’s wards. Look for arrows where water moved. The same words can flood your own wards.',
    s=>s.flow?'.north-reply':'[data-chair="0"]',s=>s.turn===2,true),
  tip('coverage','Earning coverage','Each ward at 0 or 1 at the close earns one coverage. Each flooded ward costs one authority.',
    s=>s.low<0?'#resources':ward(s.low),s=>s.turn===2,true),
  tip('queue','Inherited orders','Each desk runs two earlier orders before its own, oldest first. Once you file, the oldest retires.',
    '#inherited',s=>s.turn>=2),
  tip('extra','Extra shifts','Each shift over the free limit costs one authority. Choose fewer shifts to keep it.',
    '#cost',s=>s.cost>0),
  tip('duty','Standing duty','A retiring three-shift order stays on for six sittings. The pinned notice runs for one shift before the queue.',
    '[data-trace="-1"]',s=>s.left>0),
  tip('authority','Restoring authority','Keep all six wards at 2 or below at the close of an even round. You’ll recover one authority, up to 10.',
    '#resources div:nth-child(2)',s=>s.turn>=2 && s.turn%2===0),
  tip('surge','A surge','Next round brings three extra water to the marked ward. Clear room now and check the surge calendar for other wards.',
    s=>ward(s.surge),s=>s.turn>1 && s.surge!==undefined),
  tip('finish','The last round',`Finish round 12 with at least 5 authority and ${targets.standard} coverage. Keep every ward at 2 or below.`,
    '#resources',s=>s.turn>=10)
];
