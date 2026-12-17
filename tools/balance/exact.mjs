import {writeFileSync} from 'node:fs';
import {catalogSize, rulesVersion, targets} from './game.mjs';
import {split} from './portfolio.mjs';
import {count, measureCalendar} from './routes.mjs';
export {count};

if (process.argv[2]==='--calendars') {
  const calendars=split().training.map(measureCalendar);
  const results={rules:rulesVersion,targets,calendars};
  writeFileSync(new URL('../../docs/balance/THEMIS-calendars.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
} else {
  for (const x of process.argv.length>2 ? process.argv.slice(2) : ['0']) {
    if (!/^\d+$/.test(x) || +x>=catalogSize) throw new Error('Use a nonnegative seed below '+catalogSize);
    console.log(JSON.stringify(count(+x)));
  }
}
