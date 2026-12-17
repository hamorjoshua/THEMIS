import * as g from './game.mjs';

// Historical test inputs never imported by the browser.
export const references = ['L3 L2 R1 R2 L3 R3 L3 L2 L3 R3 R3 R2'.split(' ')];

// Previously published stress plan, retained for comparisons.
export const previousPlan='L2 L3 R3 R2 R2 R3 R2 R2 R3 R2 R2 R3'.split(' ');
export const probes=[
  'L3 L2 R3 R2 R2 R3 R2 R2 R3 R2 R2 L3'.split(' '),
  'L2 L3 R3 R2 R2 R3 R2 R2 R3 R2 L3 R3'.split(' ')
];

export const benchmarks=[...references,...probes,previousPlan];
export const value=g.rank;
export function strategies(sample,bot){
  const wins=allowed=>sample.filter(seed=>bot(g.scenario(seed),
    (after,t,z,m)=>allowed(m)?value(after,t,z):-Infinity).win).length;
  return {shortRosters:wins(m=>m[1]!=='3'),reliefOnly:wins(m=>m[0]==='R')};
}
