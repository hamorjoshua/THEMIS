import {play} from './interaction.mjs';
import {sitting,initial,orders,horizon,verdict,step} from './tools/balance/game.mjs';
import {forecast,label,shifts,explain} from './tools/balance/forecast.mjs';
import {match,comparePair} from './tools/balance/pair.mjs';
import {bandFloor} from './tools/balance/routes.mjs';
import {createTips} from './tips.mjs';
import {hints} from './hints.mjs';
import {report,outlook} from './tools/balance/story.mjs';
import {tell,foresee} from './story-ui.mjs';
import {createTerms} from './terms.mjs';
import {glossary} from './glossary.mjs';

createTerms(glossary);

const guide=createTips('THEMIS',hints);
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
    guide.restart();
    signed=[];archive=[];edits=[];tracing=2;
    tell(el('story'),null);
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

let tracing=2,archive=[],edits=[];
// Read the engine's own boundaries between orders, including idle shifts.
function trace(input,chair,order){
  const effects=[];
  let start=input.p;
  sitting(input,chair,order,null,(slot,action,levels)=>{
    const delta=levels.map((v,i)=>v-start[i]);
    effects.push({slot,order:action,delta,levels});
    start=levels;
  });
  return effects;
}
const describe=row=>row.delta.map((n,i)=>n?wards[i]+(n>0?' +':' ')+n:'').filter(Boolean).join(', ')||'no flow';
function writs(){
  const writ=(order,i)=>`<button data-trace="${i}" aria-pressed="${tracing===i}">
    ${i===2?`<i class="carbon ${order[0]==='L'?'relief':'levy'}" title="${order[0]==='L'?'Relief':'Levy'} × ${order[1]}"></i>`:''}
    <small>${['1 · Oldest','2 · Next','3 · Draft'][i]}</small><b>${label(order)}</b>
    <small>Ends · ${['Central','North','South'][i]}</small></button>`;
  const stubs=Array.from({length:6},(_,i)=>`<i class="${i<state.left?'pinned':''}"></i>`).join('');
  const notice=state.left?`<button data-trace="-1" aria-pressed="${tracing===-1}">
    Standing · ${label(state.standing)} <span>${stubs}</span> ${state.left} left</button>`:'';
  return notice+`<div class="queue">${[state.old,state.recent,draft].map(writ).join('')}</div>`;
}
function arrows(rows,actor,active){
  const source=actor*32+16;
  return rows.map(({delta,slot,order})=>delta.map((change,i)=>{
    if(!change)return '';
    const side=i%2?1:-1;
    const x=50+side*25, y=Math.floor(i/2)*32+17;
    const bend=(slot-.5)*5, mid=50+side*12;
    const d=`M${50+side*6} ${source} Q${mid} ${(source+y)/2+bend*2} ${x} ${y}`;
    const color=change>0?'#ad3816':'#006080';
    return `<g class="route" opacity="${slot===active?1:.78}" style="--tint:${color}">
      <path d="${d}" stroke="#fff6d8" stroke-width="1.9"/>
      <path d="${d}" stroke="currentColor" stroke-width=".95" pathLength="1" class="ink"/>
      <path d="M${x+side*1.5} ${y}l${-side*3.6} -1.9v3.8Z" fill="currentColor" stroke="#fffbe4" stroke-width=".38"/>
      <circle cx="${x}" cy="${y}" r="1.8" stroke="currentColor" stroke-width=".44" fill="none"/>
      <text x="${mid+side}" y="${(source+y)/2+bend+1}" text-anchor="middle">${slot===-1?'★':slot+1}·${order}</text>
    </g>`;
  }).join('')).join('');
}
function city(levels,alt,rows=[],actor=1){
  const blocks=levels.map((n,i)=>{
    const before=state.p[i], other=alt?.[i];
    const pct=v=>Math.min(98,10*v);
    return `<div data-ward="${i}" class="ward ${n>=5?'danger':n<=1?'low':''}"
       style="left:${i%2?73:15}%;top:${3+Math.floor(i/2)*32}%">
      <b>${wards[i]} <span>${alt?before+'→':''}${n}</span></b>
      <div class="wall" aria-hidden="true"><i style="height:${pct(n)}%"></i>
        ${alt?`<em style="bottom:${pct(other)}%"></em>`:''}</div>
    </div>`;
  }).join('');
  const desks=['North','Central','South'].map((chair,i)=>`
    <div class="chair" data-chair="${i}" style="top:${i*32+2}%">
      <i></i>${i!==1&&alt?'<em></em>':''}<b>${chair}</b>
    </div>`).join('');
  const routes=arrows(rows,actor,tracing);
  el('city').innerHTML=blocks+desks+`<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" preserveAspectRatio="none">${routes}</svg>
    <i class="drawer"></i>${alt?`<b class="baton" title="Shifts passed to North" aria-label="North can use ${shifts(+draft[1])}">${draft[1]}</b>`:''}`;
}
el('inherited').onclick=e=>{
  const target=e.target.closest('[data-trace]');
  if(!target)return;
  tracing=Number(target.dataset.trace);
  render();
  el('inherited').querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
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
  el('round').innerHTML='<strong>'+prefix+(finished?'Final':'Round '+round+' / '+horizon)+'</strong>'+
    (finished?'':'<small>+1 all · +3 to '+calendar[round-1]+'</small>');
  el('surges').innerHTML=calendar.map((row,i)=>
    '<li class="'+(i+1===round?'current':'')+'">'+row+'</li>').join('');
  el('water').innerHTML=wallboard(preview,water);
  el('resources').innerHTML=`<div>Coverage<b>${state.coverage} / 71</b></div>
    <div>Authority<b>${state.authority} / 10</b></div>
    <div>Reserve<b>${state.reserve} / 9</b></div>`;
  el('inherited').innerHTML=finished?'':writs();
  el('draft').hidden=el('prediction').hidden=finished;
  el('finish').textContent='';
  el('last').hidden=!signed.length;
  el('replies').replaceChildren(...archive.flatMap(({turn,order,replies})=>replies.map(reply=>{
    const article=document.createElement('article');
    const north=reply.actor==='V';
    const next=north?'South':'Central';
    const moves=trace(reply.before,north?0:2,reply.action);
    article.innerHTML=(north?'<h3>Round '+turn+' · Central '+label(order)+'</h3>':'')+'<div class="line"><b>'+(north?'North':'South')+' · '+label(reply.action)+
      '</b><strong>'+next+' gets '+shifts(Number(reply.action[1]))+'</strong></div>'+explain(reply);
    article.insertAdjacentHTML('beforeend','<p>'+moves.map(row=>label(row.order)+' → '+describe(row)).join(' · ')+'</p>');
    return article;
  })));
  if (finished) {
    guide.update({turn:round,done:true});
    city(state.p,null);
    el('reading').textContent='Final levels';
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
  const effects=trace({...state,p:water.arrivals},1,draft);
  const row=effects.find(x=>x.slot===tracing)??effects.at(-1);
  city(result.p,alt.p,effects);
  // While the first reply is being explained, replay just the player's
  // inherited writ at North. Never reveal an unsigned response.
  let flow=false;
  if(round===2 && signed.length){
    const north=signed[0];
    const inherited=trace(north.before,0,north.action).filter(row=>row.slot===1);
    flow=inherited.some(row=>row.delta.some(Boolean));
    el('city').querySelector('svg').insertAdjacentHTML('beforeend',
      '<g class="north-reply">'+arrows(inherited,0,1)+'</g>');
  }
  const {extra}=board.scenario;
  const previous=new Set(extra.slice(0,round).flat());
  // Keep the forecast visible even if another mechanic has this round's note.
  const incoming=extra[round]?.filter(i=>!previous.has(i))??[];
  const surge=incoming[0];
  if(incoming.length){
    el('round').querySelector('small').textContent+=' · Next +3 '+incoming.map(i=>wards[i]).join(' ');
  }
  guide.update({turn:round,flow,high:water.arrivals.findIndex(n=>n>=4),cost:preview.cost,left:state.left,surge});
  el('reading').textContent='Central · '+label(row.order)+' → '+describe(row);
  el('typed').textContent='Writ '+String(round).padStart(2,'0')+' · '+label(draft);
  el('undo').disabled=!edits.length;
  for(const b of el('scope').children){
    b.classList.toggle('extra',+b.value>state.ceiling);
    b.classList.toggle('torn',+b.value>+draft[1]);
    b.title=shifts(+b.value)+' · '+Math.max(0,+b.value-state.ceiling)+' authority';
  }
  el('alternative').textContent=label(other)+' · '+alt.reserve+' reserve · '+floods(alt)+' at flood level';
  el('limit').textContent=shifts(state.ceiling)+' free';
  el('deltas').innerHTML=`<div>Wards at 5+<b>${floods(result)}</b>was ${floods(state)}</div>
    <div>Authority<b>${result.authority}</b>cost ${preview.cost}</div>
    <div>Reserve<b>${result.reserve}</b>was ${state.reserve}</div>`;
  el('cost').textContent=preview.cost+' authority';
  foresee(el('outlook'),'If you file:',outlook(result));
  el('sign').textContent='File '+label(draft);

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
    const previous=draft;
    draft=button.parentElement.id==='verb'?button.value+draft[1]:draft[0]+button.value;
    if(previous!==draft)edits.push(previous);
    tracing=2;
    render();
  };
}
el('undo').onclick=()=>{
  if(!edits.length)return;
  draft=edits.pop();tracing=2;render();
};
el('sign').onclick=()=>{
  const replies=[];
  const settled=step(state,draft,round,board.scenario,reply=>replies.push(reply));
  const chair=i=>document.querySelector('[data-chair="'+i+'"]');
  play(el('city'),({at,fly,animate})=>{
    const map=el('city'), paths=map.querySelector('svg');
    paths.replaceChildren();
    fly(document.querySelector('[data-trace="2"]'),chair(1),'<i class="spike"></i>',0,175);
    const baton=map.querySelector('.baton');
    fly(chair(1),chair(0),baton.outerHTML,105,200);
    baton.hidden=true;
    function showOrder(effect,actor){
      paths.innerHTML=arrows([effect],actor,effect.slot);
      el('reading').textContent=['North','Central','South'][actor]+' · '+label(effect.order)+' → '+describe(effect);
      for(const path of paths.querySelectorAll('.ink')){
        path.style.strokeDasharray='1';
        animate(path,[{strokeDashoffset:1},{strokeDashoffset:0}],52);
      }
    }
    function fill(levels){
      levels.forEach((n,i)=>{
        const ward=map.querySelector('[data-ward="'+i+'"]');
        ward.querySelector('span').textContent=n;
        ward.querySelector('.wall i').style.height=Math.min(98,10*n)+'%';
        ward.classList.toggle('danger',n>=5);
        ward.classList.toggle('low',n<=1);
      });
    }
    fill(replies[0].before.p);
    for(const [index,reply] of replies.entries()){
      const actor=index===0?0:2,start=160+index*410;
      const dest=chair(actor);
      const effects=trace(reply.before,actor,reply.action);
      animate(dest.querySelector('em'),[
        {transform:'rotate(-12deg) scaleY(1)'},{transform:'rotate(0) scaleY(.36)'},{transform:'rotate(5deg) scaleY(1)'}
      ],110,start-45);
      at(start,()=>{
        dest.classList.add('open');
        dest.querySelector('b').textContent=reply.action;
      });
      effects.forEach((effect,k)=>{
        const time=start+68+k*322/effects.length;
        at(time,()=>showOrder(effect,actor));
        at(time+52,()=>fill(effect.levels));
        effect.delta.forEach((change,i)=>{
          if(!change)return;
          const ward=map.querySelector('[data-ward="'+i+'"]');
          animate(ward,[{filter:'brightness(1.8)'},{filter:'none'}],100,time+46,'none');
        });
      });
      fly(dest,map.querySelector('.drawer'),`<b class="retired">${reply.before.old}</b>`,start+318,156);
    }
    fly(document.querySelector('[data-trace="0"]'),map.querySelector('.drawer'),
      `<b class="retired">${state.old}</b>`,105,150);
  },()=>{
    signed=replies;
    tell(el('story'),report(state,settled,draft,round,replies),true);
    archive.unshift({turn:round,order:draft,replies});
    state=settled;plan.push(draft);round++;
    edits=[];tracing=2;
    if(!orders(state).includes(draft))draft=draft[0]+state.ceiling;
    render();
    el('round').focus();
  },1150);
};
start(0);
