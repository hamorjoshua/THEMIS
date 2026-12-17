import {initial,orders,horizon,verdict,rulesVersion,targets} from './tools/balance/game.mjs';
import {forecast,label,shifts,explain} from './tools/balance/forecast.mjs';
import {match,comparePair} from './tools/balance/pair.mjs';
import {bandFloor} from './tools/balance/routes.mjs';

const el=id=>document.getElementById(id);
const wards='ABCDEF';
const number=n=>n.toLocaleString('en-US');
const picker=el('picker');
const submit=el('select').querySelector('button');
const measurements=new Map();
let board, state, round, draft, verifying, counting;
let calendars,trial,plan;

function showMatch(){
  const pair=match(calendars,el('seed').valueAsNumber);
  el('match').textContent=pair?'Seeds '+pair[0].seed+' and '+pair[1].seed+
    ' have the closest route counts for this selection in its group. Replay your winning orders on the other calendar after both ratings.':
    'Choose a development seed from 0 to 47 for a matched pair.';
  el('pair').disabled=el('reverse').disabled=!pair||!!verifying;
}

function playPair(reverse){
  const pair=match(calendars,el('seed').valueAsNumber);
  if(!pair)return;
  if(reverse)pair.reverse();
  start(pair[0].seed,{pair,attempts:[]});
}

function review(){
  const report=comparePair(trial.pair,trial.attempts);
  el('rate').hidden=true;
  el('review').hidden=false;
  el('comparison').replaceChildren(...report.results.map(row=>{
    const p=document.createElement('p');
    p.textContent='Seed '+row.seed+' · '+number(row.standard)+' routes · Difficulty '+row.rating+'/5 · '+
      (row.score.win?'Standard won. These orders '+(row.transfers?'also win':'do not win')+' on the other calendar.':
        'Standard missed. No winning plan to replay.');
    return p;
  }));
  el('save').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    a.download='THEMIS-'+trial.pair.map(row=>row.seed).join('-')+'.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  };
}

function showBand() {
  const rows=[...measurements.values()]
    .filter(row=>bandFloor(row.standard)===Number(el('band').value))
    .sort((a,b)=>a.standard-b.standard);
  const options=rows.map(row=>new Option('Seed '+row.seed+' · '+number(row.standard),row.seed));
  el('calendar').replaceChildren(...options);
  el('seed').value=el('calendar').value;
  showMatch();
}

function chooseCalendar() {
  const bands=new Set([...measurements.values()].map(row=>bandFloor(row.standard)));
  const options=[...bands].sort((a,b)=>a-b).map(floor=>
    new Option(number(floor)+' to under '+number(floor*2),floor));
  el('band').replaceChildren(...options);
  const current=measurements.get(board?.seed);
  if (current) el('band').value=bandFloor(current.standard);
  showBand();
  if (board) {
    el('calendar').value=board.seed;
    el('seed').value=board.seed;
  }
  el('error').textContent='';
  showMatch();
  picker.showModal();
}

function showCounts(row) {
  const medal=row.distinction?'Distinction has '+number(row.distinction)+'.':'Distinction is impossible here.';
  el('counts').textContent='Seed '+row.seed+' has '+number(row.standard)+' Standard routes. '+medal;
}

function start(seed,session=null) {
  const known=measurements.get(seed);
  const worker=new Worker('./tools/balance/calendar-worker.mjs',{type:'module'});
  verifying=worker;
  submit.disabled=true;
  el('advance').disabled=true;
  el('adapt').disabled=true;
  el('choose').disabled=true;
  el('pair').disabled=el('reverse').disabled=true;
  el('problem').textContent='';
  function failed() {
    verifying=null;
    submit.disabled=false;
    el('advance').disabled=false;
    el('adapt').disabled=false;
    showMatch();
    const notice=el(picker.open?'error':trial?'problem':'loading');
    notice.hidden=false;
    notice.textContent='Could not verify seed '+seed+'. Try again.';
    el('choose').disabled=false;
  }
  worker.onerror=()=>{
    if (counting===worker) el('counts').textContent='Route counts unavailable.';
    if (verifying===worker) failed();
  };
  worker.onmessage=({data})=>{
    if (data.counts) {
      measurements.set(seed,data.counts);
      if (counting===worker) showCounts(data.counts);
      return;
    }
    if (verifying!==worker) return;
    if (data.status!=='verified') return failed();
    verifying=null;
    counting?.terminate();
    counting=known?null:worker;
    submit.disabled=false;
    trial=session;
    plan=[];
    el('counts').hidden=!!trial;
    el('rate').hidden=false;
    el('review').hidden=true;
    el('effort').value='';
    el('advance').disabled=false;
    el('adapt').disabled=false;
    board=data.board;
    state=initial(board.scenario);
    round=1;
    draft='L2';
    if (known) showCounts(known);
    else el('counts').textContent='Counting Standard routes…';
    if(picker.open)picker.close();
    el('loading').hidden=true;
    el('desk').hidden=false;
    el('choose').disabled=false;
    render();
  };
  worker.postMessage({seed,measure:!known});
}

function render() {
  const finished=state.lost || round>horizon;
  const preview=finished?null:forecast(state,draft,round,board.scenario);
  const result=preview?.next??state;
  const calendar=board.scenario.extra.map(row=>row.map(i=>wards[i]).join(' '));
  el('rematch').hidden=true;
  el('trial').hidden=!trial||!finished;
  if(trial)el('advance').textContent=trial.attempts.length?'Compare both campaigns':'Record and play second calendar';
  const prefix=trial?'Pair '+(trial.attempts.length+1)+' / 2 · ':'';
  el('round').innerHTML='<strong>'+prefix+'Seed '+board.seed+' · '+(finished?'Final':'Round '+round+' / '+horizon)+'</strong>'+
    (finished?'':'<small>Surge '+calendar[round-1]+'</small>');
  el('surges').innerHTML=calendar.map((row,i)=>
    '<li class="'+(i+1===round?'current':'')+'">'+row+'</li>').join('');
  const change=(a,b)=>finished?String(b):a+' → '+b;
  const levels=(title,values)=>'<tr><th scope="row">'+title+'</th>'+
    values.map(value=>'<td class="'+(value>1?'miss':'')+'">'+value+'</td>').join('')+'</tr>';
  el('water').innerHTML='<tr><th>Water</th>'+[...wards].map(ward=>'<th scope="col">'+ward+'</th>').join('')+'</tr>'+
    (finished?'':levels('Now',state.p))+levels('Close',result.p);
  el('resources').innerHTML=['reserve','authority','coverage'].map(key=>
    '<span>'+key[0].toUpperCase()+key.slice(1)+' '+change(state[key],result[key])+'</span>').join('');
  el('inherited').textContent=(state.left?'Standing '+state.standing+' ('+state.left+' left) · ':'')+
    'Inherited '+state.old+' then '+state.recent+' · '+shifts(state.ceiling)+' free';
  el('draft').hidden=finished;
  el('finish').textContent='';
  if (finished) {
    const win=verdict(state).win;
    if(win&&!trial&&calendars.some(row=>row.seed===board.seed)){
      const alternative=match(calendars,board.seed,plan)?.[1];
      el('rematch').hidden=false;
      el('challenge').textContent=alternative?
        'Seed '+alternative.seed+' is in the same group, but your exact orders fail there. Try a different plan.':
        'These orders also win on every other development calendar in this group.';
      el('adapt').hidden=!alternative;
      el('adapt').onclick=()=>start(alternative.seed);
    }
    el('finish').textContent=win?'Standard achieved.':state.lost?'Authority exhausted.':
      'Standard missed. Finish with 70 coverage, 5 authority and all water at 2 or below.';
    return;
  }

  const legal=orders(state);
  for (const button of document.querySelectorAll('.buttons button')) {
    button.setAttribute('aria-pressed',String(draft.includes(button.value)));
    button.disabled=!legal.some(order=>order.includes(button.value));
  }
  el('cost').textContent='Cost '+preview.cost+' authority · North may call '+shifts(Number(draft[1]))+'.';
  el('replies').replaceChildren(...preview.replies.map(reply=>{
    const article=document.createElement('article');
    const north=reply.actor==='V';
    const next=north?'South':'Central';
    article.innerHTML='<div class="line"><b>'+(north?'North':'South')+' · '+label(reply.action)+
      '</b><strong>'+next+' gets '+shifts(Number(reply.action[1]))+'</strong></div>'+explain(reply);
    return article;
  }));
  el('sign').textContent='Sign '+label(draft)+' · '+(result.coverage-state.coverage)+' coverage';
}

el('choose').onclick=chooseCalendar;
el('choose').disabled=true;
el('cancel').onclick=()=>picker.close();
picker.onclose=()=>{
  el('choose').disabled=false;
  el('adapt').disabled=false;
  el('advance').disabled=false;
  verifying?.terminate();
  verifying=null;
  submit.disabled=false;
};
el('band').onchange=showBand;
el('calendar').onchange=()=>{ el('seed').value=el('calendar').value; showMatch(); };
el('seed').oninput=()=>{ el('calendar').value=el('seed').value; showMatch(); };
el('pair').onclick=()=>playPair(false);
el('reverse').onclick=()=>playPair(true);
el('rate').onsubmit=event=>{
  event.preventDefault();
  if(verifying)return;
  const attempt={plan,rating:Number(el('effort').value)};
  const attempts=trial.attempts.concat(attempt);
  if(attempts.length===1){
    start(trial.pair[1].seed,{...trial,attempts});
  }else{
    trial.attempts=attempts;
    review();
  }
};
el('select').onsubmit=event=>{
  event.preventDefault();
  start(el('seed').valueAsNumber);
};
for (const button of document.querySelectorAll('.buttons button')) {
  button.onclick=()=>{
    draft=button.parentElement.id==='verb'?button.value+draft[1]:draft[0]+button.value;
    render();
  };
}
el('sign').onclick=()=>{
  state=forecast(state,draft,round,board.scenario).next;
  plan.push(draft);
  round++;
  if (!orders(state).includes(draft)) draft=draft[0]+state.ceiling;
  render();
  el('round').focus();
};

try {
  const data=await fetch('./docs/balance/THEMIS-calendars.json').then(response=>response.json());
  if (data.rules!==rulesVersion || data.targets.standard!==targets.standard ||
      data.targets.distinction!==targets.distinction) throw Error('Stale calendar counts');
  calendars=data.calendars;
  for (const row of calendars) measurements.set(row.seed,row);
  start(0);
} catch (error) {
  el('loading').textContent='Calendar list unavailable. Serve this checkout over HTTP and reload.';
  console.error(error);
}
