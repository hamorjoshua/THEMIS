import {initial,orders,horizon,verdict,rulesVersion,targets} from './tools/balance/game.mjs';
import {forecast,label,shifts,explain} from './tools/balance/forecast.mjs';
import {bandFloor} from './tools/balance/routes.mjs';

const el=id=>document.getElementById(id);
const wards='ABCDEF';
const number=n=>n.toLocaleString('en-US');
const picker=el('picker');
const submit=el('select').querySelector('button');
const measurements=new Map();
let board, state, round, draft, verifying, counting;

function showBand() {
  const rows=[...measurements.values()]
    .filter(row=>bandFloor(row.standard)===Number(el('band').value))
    .sort((a,b)=>a.standard-b.standard);
  const options=rows.map(row=>new Option('Seed '+row.seed+' · '+number(row.standard),row.seed));
  el('calendar').replaceChildren(...options);
  el('seed').value=el('calendar').value;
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
  picker.showModal();
}

function showCounts(row) {
  const medal=row.distinction?'Distinction has '+number(row.distinction)+'.':'Distinction is impossible here.';
  el('counts').textContent='Seed '+row.seed+' has '+number(row.standard)+' Standard routes. '+medal;
}

function start(seed) {
  const known=measurements.get(seed);
  const worker=new Worker('./tools/balance/calendar-worker.mjs',{type:'module'});
  verifying=worker;
  submit.disabled=true;
  function failed() {
    verifying=null;
    submit.disabled=false;
    el(picker.open?'error':'loading').textContent='Could not verify seed '+seed+'. Try another calendar.';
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
    board=data.board;
    state=initial(board.scenario);
    round=1;
    draft='L2';
    if (known) showCounts(known);
    else el('counts').textContent='Counting Standard routes…';
    picker.close();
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
  el('round').innerHTML='<strong>Seed '+board.seed+' · '+(finished?'Final':'Round '+round+' / '+horizon)+'</strong>'+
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
  verifying?.terminate();
  verifying=null;
  submit.disabled=false;
};
el('band').onchange=showBand;
el('calendar').onchange=()=>{ el('seed').value=el('calendar').value; };
el('seed').oninput=()=>{ el('calendar').value=el('seed').value; };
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
  round++;
  if (!orders(state).includes(draft)) draft=draft[0]+state.ceiling;
  render();
  el('round').focus();
};

try {
  const data=await fetch('./docs/balance/THEMIS-calendars.json').then(response=>response.json());
  if (data.rules!==rulesVersion || data.targets.standard!==targets.standard ||
      data.targets.distinction!==targets.distinction) throw Error('Stale calendar counts');
  for (const row of data.calendars) measurements.set(row.seed,row);
  start(0);
} catch (error) {
  el('loading').textContent='Calendar list unavailable. Serve this checkout over HTTP and reload.';
  console.error(error);
}
