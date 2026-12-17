const intro=document.querySelector('#intro');
// Load motion-only tokens before the first turn, with a flat fallback.
for(const asset of ['office',...'archive baton envelope gauge spike'.split(' ').map(name=>'pieces/'+name)]){
  const art=new Image();
  art.onerror=()=>document.documentElement.classList.add('plain');
  art.src='./'+asset+'.webp';
}
const home=document.querySelector('#cover');
home.onclick=()=>intro.showModal();
intro.querySelector('.primary').onclick=()=>intro.close();
const visited=location.pathname+'-entered';
try {
  if(!sessionStorage.getItem(visited)) intro.showModal();
  intro.onclose=()=>{try{sessionStorage.setItem(visited,'yes')}catch{ /* Storage is optional. */ }};
} catch { intro.showModal(); }


const wide=matchMedia('(min-width:880px)');
const expand=()=>document.querySelector('[data-wide]').open=wide.matches;
wide.addEventListener('change',expand);
expand();

export {play} from './steps.mjs';
