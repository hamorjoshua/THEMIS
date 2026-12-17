const intro=document.querySelector('#intro'), skip=document.querySelector('#skip');
const art=new Image();
art.onerror=()=>document.documentElement.classList.add('plain');
art.src='./office.webp';
const home=document.querySelector('#cover');
home.onclick=()=>intro.showModal();
intro.querySelector('button').onclick=()=>intro.close();
const visited=location.pathname+'-entered';
try {
  if(!sessionStorage.getItem(visited)) intro.showModal();
  intro.onclose=()=>{try{sessionStorage.setItem(visited,'yes')}catch{ /* Storage is optional. */ }};
} catch { intro.showModal(); }

const wide=matchMedia('(min-width:880px)');
const expand=()=>document.querySelector('[data-wide]').open=wide.matches;
wide.addEventListener('change',expand);
expand();

// Resolve exactly once, including when skipped or reduced motion is enabled.
export function play(stage,resolve) {
  const main=document.querySelector('main');
  if(main.inert)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){resolve();return}
  const pieces=[],animations=[],focus=document.activeElement;
  const animate=(node,frames,duration,delay=0)=>{
    if(node)animations.push(node.animate(frames,{duration,delay,fill:'both',easing:'ease-in-out'}));
  };
  function fly(start,end,html,delay=0,duration=580){
    if(!start||!end)return;
    const a=start.getBoundingClientRect(),b=end.getBoundingClientRect();
    const piece=document.createElement('div');
    piece.className='flying';piece.innerHTML=html;piece.setAttribute('aria-hidden','true');
    document.body.append(piece);pieces.push(piece);
    piece.style.left=a.x+a.width/2-piece.offsetWidth/2+'px';
    piece.style.top=a.y+a.height/2-piece.offsetHeight/2+'px';
    const x=b.x-a.x+(b.width-a.width)/2,y=b.y-a.y+(b.height-a.height)/2;
    animate(piece,[{opacity:0,transform:'translate(0,0)'},{opacity:1,offset:.15},
      {opacity:1,transform:'translate('+x+'px,'+y+'px)',offset:.9},
      {opacity:0,transform:'translate('+x+'px,'+y+'px)'}],duration,delay);
  }
  main.inert=true;skip.hidden=false;skip.focus({preventScroll:true});
  let done=false;
  function finish(){
    if(done)return;
    done=true;skip.hidden=true;main.inert=false;
    animations.forEach(a=>a.cancel());pieces.forEach(n=>n.remove());
    document.removeEventListener('keydown',escape);
    resolve();
    if(focus?.isConnected)focus.focus({preventScroll:true});
  }
  const escape=e=>{if(e.key==='Escape')finish()};
  skip.onclick=finish;document.addEventListener('keydown',escape);
  stage(fly,animate);
  Promise.allSettled(animations.map(a=>a.finished)).then(finish);
}
