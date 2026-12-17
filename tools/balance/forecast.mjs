import {orders,step,horizon} from './game.mjs';

const verbs = {L:'Levy', R:'Relief', T:'Transfer'};
export const shifts = n => n+' shift'+(n===1?'':'s');
export const label = order => verbs[order[0]]+' × '+order[1];

// Prefer the tempting home-only forecast when it misses the shift count.
// Otherwise compare the closest legal roster for this verb.
export function explain(reply) {
  const {actor,rosters,before}=reply;
  const alternate=rosters.find(row=>row.action===reply.guess)??rosters[0];
  const reasons=[];
  if (!alternate) {
    reasons.push('Only '+shifts(before.ceiling)+' available.');
  } else if (alternate.reason==='short roster') {
    const preferred=alternate.chosen<0?'longer':'shorter';
    reasons.push(label(alternate.action)+' ties on every higher priority. The '+preferred+' roster wins.');
  } else {
    const measures={
      'home flooding':'Flooded home wards',
      'home water':'Total home water',
      'city flooding':'Flooded wards citywide',
      'chair objective':actor==='V'?'Reserve shortfall below 3':'Highest water in the city'
    };
    reasons.push(measures[alternate.reason]+' · '+alternate.chosen+' here, '+alternate.other+' with '+label(alternate.action)+'.');
  }
  if (reply.reason==='habit') {
    reasons.push('Habit breaks the tie with '+label(reply.runnerUp)+'.');
  }
  return reasons.join(' ');
}

export function forecast(state,order,round,scenario) {
  if (state.lost || !Number.isInteger(round) || round<1 || round>horizon || !orders(state).includes(order)) {
    throw Error('Illegal draft');
  }
  const replies=[];
  const next=step(state,order,round,scenario,reply=>replies.push(reply));
  return {next,replies,cost:Math.max(0,Number(order[1])-state.ceiling)};
}
