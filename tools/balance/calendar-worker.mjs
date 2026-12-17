// Return a verified board immediately. Exact counting for a custom seed can
// take longer, and should never block a player changing a draft.
import {deal} from './deal.mjs';
import {measureCalendar} from './routes.mjs';

self.onmessage=({data:{seed,measure}})=>{
  const result=deal(seed);
  self.postMessage(result);
  if (measure && result.status==='verified') {
    self.postMessage({counts:measureCalendar(seed)});
  }
  self.close();
};
