import {bandFloor} from './routes.mjs';
import {game,rulesVersion,scenario,initial,orders,step,horizon,verdict} from './game.mjs';
import {replay} from './search.mjs';

// Freeze the candidate set to the published calendars. Custom measurements
// made in the same tab must not change a facilitator's pair.
export function match(calendars,seed,winningPlan=null) {
  const first=calendars.find(row=>row.seed===seed);
  if(!first)return null;
  const ratio=row=>Math.max(row.standard,first.standard)/Math.min(row.standard,first.standard);
  const other=calendars.filter(row=>row.seed!==seed && bandFloor(row.standard)===bandFloor(first.standard))
    .sort((a,b)=>ratio(a)-ratio(b)||a.seed-b.seed)
    .find(row=>!winningPlan||!replay(winningPlan,scenario(row.seed)).win);
  return other?[first,other]:null;
}

// Use the signed orders as the source of truth, including early losses.
// A failed or incomplete plan is never counted as a transferable win.
export function comparePair(pair,attempts) {
  if(attempts.length!==2 || pair.length!==2 || pair[0].seed===pair[1].seed)throw Error('Incomplete pair');
  const results=attempts.map(({plan,rating},i)=>{
    if(!Number.isInteger(rating)||rating<1||rating>5)throw Error('Invalid difficulty rating');
    const {seed,standard}=pair[i];
    const board=scenario(seed);
    let state=initial(board);
    for(const [j,move] of plan.entries()){
      if(state.lost||j>=horizon||!orders(state).includes(move))throw Error('Invalid order history');
      state=step(state,move,j+1,board);
    }
    if(!state.lost&&plan.length!==horizon)throw Error('Incomplete campaign');
    const score=verdict(state);
    const transfers=score.win?replay(plan,scenario(pair[1-i].seed)).win:null;
    return {seed,standard,plan,rating,score,transfers};
  });
  return {game,rules:rulesVersion,results};
}
