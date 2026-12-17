import {measureCalendar} from './routes.mjs';
import {scenario,catalogSize} from './game.mjs';

// Derive exact counts locally. Zero-win calendars never enter the picker.
self.onmessage=({data:{seed,group}})=>{
  if(group){
    for(let i=0;i<48;i++)self.postMessage({row:measureCalendar(i)});
    self.postMessage({complete:true});
  }else if(Number.isInteger(seed)&&seed>=0&&seed<catalogSize){
    const counts=measureCalendar(seed);
    self.postMessage(counts.standard?{counts,board:{seed,scenario:scenario(seed)}}:{error:'This calendar has no Standard win.'});
  }else self.postMessage({error:'Invalid seed.'});
  self.close();
};
