import {initial,orders,horizon,verdict,step} from './tools/balance/game.mjs';
import {forecast,label,shifts,explain} from './tools/balance/forecast.mjs';
import {match,comparePair} from './tools/balance/pair.mjs';
import {bandFloor} from './tools/balance/routes.mjs';

const el=id=>document.getElementById(id);
const wards='ABCDEF';
const number=n=>n.toLocaleString('en-US');
const picker=el('picker');
const submit=el('select').querySelector('[type=submit]');

let board, state, round, draft, verifying, signed=[];
let calendars=[],trial,plan;

function showMatch(){
  const pair=match(calendars,el('seed').valueAsNumber);
  el('match').textContent=pair?'Seeds '+pair[0].seed+' and '+pair[1].seed+
    ' have the closest route counts for this selection in its group. Replay your winning orders on the other calendar after both ratings.':
    'Group the calendars and select a seed with a partner in its group.';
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

function chooseCalendar(){
  el('seed').value=board.seed;
  el('error').textContent='';
  showMatch();
  picker.showModal();
}
el('measure').onclick=()=>{
  const rows=[];
  const worker=new Worker('./tools/balance/calendar-worker.mjs',{type:'module'});
  el('measure').disabled=true;
  worker.onerror=()=>{
    el('progress').textContent='Grouping failed. Try again.';
    el('measure').disabled=false;
  };
  worker.onmessage=({data})=>{
    if(data.row){
      rows.push(data.row);
      el('progress').textContent='Checked '+rows.length+' of 48 calendars…';
    }else if(data.complete){
      calendars=rows.filter(r=>r.standard>0).sort((a,b)=>a.standard-b.standard);
      el('progress').textContent='Select a seed by number of winning orders. '+calendars.length+' calendars have Standard wins.';
      for(const floor of new Set(calendars.map(row=>bandFloor(row.standard)))){
        const block=document.createElement('details');
        block.innerHTML='<summary>'+number(floor)+' to under '+number(floor*2)+'</summary>';
        for(const row of calendars.filter(r=>bandFloor(r.standard)===floor)){
          const btn=document.createElement('button');
          btn.type='button';
          btn.textContent='Seed '+row.seed+' · '+number(row.standard);
          btn.onclick=()=>{el('seed').value=row.seed;showMatch();};
          block.append(btn);
        }
        el('groups').append(block);
      }
      showMatch();
    }
  };
  worker.postMessage({group:true});
};

function showCounts(row) {
  const medal=row.distinction?'Distinction has '+number(row.distinction)+'.':'Distinction is impossible here.';
  el('counts').textContent='Seed '+row.seed+' has '+number(row.standard)+' Standard routes. '+medal;
}

function start(seed,session=null) {

  const worker=new Worker('./tools/balance/calendar-worker.mjs',{type:'module'});
  verifying=worker;
  submit.disabled=true;
  el('advance').disabled=true;
  el('adapt').disabled=true;
  el('choose').disabled=true;
  el('pair').disabled=el('reverse').disabled=true;
  el('problem').textContent='';
  function failed(message) {
    verifying=null;
    submit.disabled=false;
    el('advance').disabled=false;
    el('adapt').disabled=false;
    showMatch();
    const notice=el(picker.open?'error':trial?'problem':'loading');
    notice.hidden=false;
    notice.textContent=message||'Could not verify seed '+seed+'. Try again.';
    el('choose').disabled=false;
  }
  worker.onerror=()=>{if(verifying===worker)failed();};
  worker.onmessage=({data})=>{
    if(verifying!==worker)return;
    if(data.error)return failed(data.error);
    verifying=null;
    signed=[];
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
    showCounts(data.counts);
    if(picker.open)picker.close();
    el('loading').hidden=true;
    el('desk').hidden=false;
    el('choose').disabled=false;
    render();
  };
  worker.postMessage({seed});
}

// Keep the four readings on the same scale, even when a surge exceeds the staff.
function gauge(value){
  const zone=value>=5?'danger':value<=1?'low':'';
  return `<td class="${zone}"><i aria-hidden="true" style="--height:${Math.min(100,value*12.5)}%"></i>${value}</td>`;
}

function wallboard(preview,water){
  const stages=preview
    ? [['Now',state.p],['Arrivals',water.arrivals],['Writs',water.inherited],['Central',preview.next.p]]
    : [['Final',state.p]];
  const districts=['North','Central','South'];
  return '<thead><tr><th>Ward</th>'+stages.map(([title])=>'<th scope="col">'+title+'</th>').join('')+
    '</tr></thead><tbody>'+[...wards].map((ward,i)=>
      `<tr><th scope="row">${ward} · ${districts[i>>1]}</th>${stages.map(([,values])=>gauge(values[i])).join('')}</tr>`
    ).join('')+'</tbody>';
}

function writs(){
  const standing=state.left?label(state.standing)+' · '+state.left+' sitting'+(state.left===1?'':'s')+' left':'none';
  const queue=[state.old,state.recent,draft];
  const chits=queue.map((order,i)=>{
    const expiry=['after Central','after North','after South'][i];
    const duty=order[1]==='3'?' Then 1 shift for up to 6 sittings.':'';
    return `<div><small>${['Oldest','Newer','Your draft'][i]}</small>
      <b data-action="${order[0]}">${label(order)}</b><span>${i===2?'Central':'Writ'}</span>
      <small>Ends ${expiry}.${duty}</small></div>`;
  }).join('');
  return `<div class="line"><b>Orders in force</b><small>Standing · ${standing}</small></div>
    <div class="rail">${chits}</div>`;
}

function render() {
  const finished=state.lost || round>horizon;
  const water={};
  const preview=finished?null:forecast(state,draft,round,board.scenario,(phase,levels)=>water[phase]=levels);
  const result=preview?.next??state;
  const calendar=board.scenario.extra.map(row=>row.map(i=>wards[i]).join(' '));
  el('rematch').hidden=true;
  el('trial').hidden=!trial||!finished;
  if(trial)el('advance').textContent=trial.attempts.length?'Compare both campaigns':'Record and play second calendar';
  const prefix=trial?'Pair '+(trial.attempts.length+1)+' / 2 · ':'';
  el('round').innerHTML='<strong>'+prefix+'Seed '+board.seed+' · '+(finished?'Final':'Round '+round+' / '+horizon)+'</strong>'+
    (finished?'':'<small>+1 all · +3 to '+calendar[round-1]+'</small>');
  el('surges').innerHTML=calendar.map((row,i)=>
    '<li class="'+(i+1===round?'current':'')+'">'+row+'</li>').join('');
  el('water').innerHTML=wallboard(preview,water);
  el('resources').innerHTML=`<div>Coverage<b>${state.coverage} / 71</b></div>
    <div>Authority<b>${state.authority} / 10</b></div>
    <div>Reserve<b>${state.reserve} / 9</b></div>`;
  el('inherited').innerHTML=finished?'':writs();
  el('draft').hidden=finished;
  el('finish').textContent='';
  el('last').hidden=!signed.length;
  el('replies').replaceChildren(...signed.map(reply=>{
    const article=document.createElement('article');
    const north=reply.actor==='V';
    const next=north?'South':'Central';
    article.innerHTML='<div class="line"><b>'+(north?'North':'South')+' · '+label(reply.action)+
      '</b><strong>'+next+' gets '+shifts(Number(reply.action[1]))+'</strong></div>'+explain(reply);
    return article;
  }));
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
      'Standard missed. Finish with 71 coverage, 5 authority and all water at 2 or below.';
    return;
  }

  const legal=orders(state);
  for (const button of document.querySelectorAll('.buttons button')) {
    button.setAttribute('aria-pressed',String(draft.includes(button.value)));
    button.disabled=!legal.some(order=>order.includes(button.value));
  }
  // A pass is illegal. Compare the other verb at exactly the same staffing cost.
  const other=(draft[0]==='L'?'R':'L')+draft[1];
  const alt=forecast(state,other,round,board.scenario).next;
  const floods=s=>s.p.filter(n=>n>=5).length;
  el('alternative').innerHTML=`<b>With ${label(other)} instead</b> · Central leaves ${alt.reserve} reserve and ${floods(alt)} ward${floods(alt)===1?'':'s'} at 5+. North and South act before scoring.`;
  el('limit').textContent=shifts(state.ceiling)+' free';
  el('deltas').innerHTML=`<div>Wards at 5+<b>${floods(result)}</b>was ${floods(state)}</div>
    <div>Authority<b>${result.authority}</b>cost ${preview.cost}</div>
    <div>Reserve<b>${result.reserve}</b>was ${state.reserve}</div>`;
  el('cost').textContent='After Central · North can call up to '+shifts(Number(draft[1]))+'.';
  el('sign').textContent='Sign '+label(draft);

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
el('seed').oninput=showMatch;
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
  signed=[];
  state=step(state,draft,round,board.scenario,reply=>signed.push(reply));
  plan.push(draft);
  round++;
  if (!orders(state).includes(draft)) draft=draft[0]+state.ceiling;
  render();
  el('round').focus();
};

start(0);
