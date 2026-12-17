// Plain-language turn report and move preview. Every figure comes from the engine's own states.
import {horizon,targets} from './game.mjs';
import {label} from './forecast.mjs';

const wards='ABCDEF';
export const list=xs=>xs.length<2?xs.join(''):xs.slice(0,-1).join(', ')+' and '+xs.at(-1);
const where=(p,test)=>p.flatMap((v,i)=>test(v)?[wards[i]]:[]);

// Central's sitting is known before filing. North and South answer only after it.
export function outlook(central){
  const dry=where(central.p,v=>v<=1), wet=where(central.p,v=>v>=5);
  return (dry.length?list(dry)+' at 0 or 1':'No ward at 0 or 1')+'; '+
    (wet.length?list(wet)+' at 5 or more':'none at 5 or more')+'. North and South still act before the count.';
}

// Coverage pace against Standard, falling back to Lesson once Standard is out of reach.
export function pace(coverage,left,target=targets.standard){
  const need=goal=>Math.round((goal-coverage)/left*10)/10;
  if(coverage>=target)return 'Coverage target reached. Finish with every ward at 2 or below.';
  if(!left)return 'Coverage finished '+(target-coverage)+' short of '+target+'.';
  if(target-coverage<=6*left)return 'Coverage '+coverage+' / '+target+': '+need(target)+' a round needed from here.';
  const lesson=targets.lesson;
  return 'Coverage '+target+' is out of reach (6 a round at most). '+
    (coverage>=lesson?'Lesson’s '+lesson+' is already met.':lesson-coverage<=6*left?'Lesson’s '+lesson+' needs '+need(lesson)+' a round.':'Lesson’s '+lesson+' is out of reach too.');
}

// prev and next bracket one signed round. replies come from step's observer.
export function report(prev,next,order,round,replies,target=targets.standard){
  const lines=[];
  const dry=where(next.p,v=>v<=1), wet=where(next.p,v=>v>=5);
  lines.push(dry.length
    ? {tone:'gain',text:'+'+dry.length+' coverage: '+list(dry)+' ended the round at 0 or 1.'}
    : {tone:'loss',text:'No coverage: no ward ended the round at 0 or 1.'});
  if(wet.length)lines.push({tone:'loss',text:list(wet)+' flooded at 5 or more: −'+wet.length+' authority.'});
  const cost=Math.max(0,+order[1]-prev.ceiling);
  if(cost)lines.push({tone:'loss',text:(cost===1?'Your extra shift':'Your '+cost+' extra shifts')+' cost '+cost+' authority.'});
  if(round%2===0){
    const high=where(next.p,v=>v>2);
    if(!high.length)lines.push(next.authority>prev.authority-cost-wet.length
      ? {tone:'gain',text:'Even round with every ward at 2 or below: +1 authority.'}
      : {text:'Every ward is at 2 or below, but authority is already full.'});
    else if(next.authority<10)lines.push({text:'Even round, but '+list(high)+' '+(high.length===1?'is':'are')+' above 2: no authority back.'});
  }
  const [north,south]=replies;
  // Each rival's sitting runs from its own snapshot to the next one.
  const moved=(from,to)=>{
    const d=to.map((v,i)=>v-from[i]).flatMap((n,i)=>n?[wards[i]+(n>0?' +':' −')+Math.abs(n)]:[]);
    return d.length?' '+d.join(', '):' no change';
  };
  if(north&&south){
    // A sitting runs every writ in the queue, so the change is the whole sitting's, not only the new order's.
    lines.push({text:'North’s sitting, ending with its '+label(north.action)+':'+moved(north.before.p,south.before.p)+'.'});
    lines.push({text:'South’s sitting, ending with its '+label(south.action)+':'+moved(south.before.p,next.p)+'.'});
  }
  if(next.lost){
    lines.push({tone:'loss',text:'Authority reached 0. The campaign is over.'});
  }else{
    const left=horizon-round;
    lines.push({tone:'pace',text:pace(next.coverage,left,target)});
  }
  return {title:'Round '+round,lines};
}
