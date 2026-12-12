// One cartoon Kevin follows you down the page. As you reach each part he hops to the side space, changes his face to
// match what he's saying, and types the comment out. On a phone he peeks up in the corner for a few seconds.
(()=>{
const page=document.body.dataset.page||'about';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// [anchor selector, side, [face while talking, face after] ('look' = glance toward the page), what he says]
const NOTES={
 about:[
  ['.piece','r',['laugh','look'],'blueberry. i never make the same cheesecake twice.'],
  ['#about','l',['smile','look'],'okay, the grown-up version of me is coming up.'],
  ['#p-out','r',['surprised','look'],'20 national parks so far. the road trip page is basically my camera roll.'],
  ['.doors','l',['laugh','look'],'the road trip one has a tiny car. just saying.'],
  ['.foot','r',['surprised','laugh'],'you made it to the bottom! psst: press ` for hacker mode.']],
 work:[
  ['.lede','r',['smile','look'],'five-plus years of turning messy fulfillment into something you can measure.'],
  ['#ex .job:nth-child(1)','l',['surprised','smile'],'one migration: about $250K a year in contract savings. numbers like that make me weirdly happy.'],
  ['#ex .job:nth-child(3)','r',['laugh','smile'],'my startup’s 10,000 tokens sold out in 40 seconds. longest, fastest 40 seconds ever.'],
  ['#pj .pj','l',['laugh','smile'],'hatch.market won a $25,000 DFinity grant. i did a small dance.'],
  ['#sk','r',['laugh','look'],'root-cause analysis is just being nosy, professionally.'],
  ['#rs','l',['drowsy','look'],'the formal version. it’s a PDF. it behaves.'],
  ['.foot','r',['laugh','smile'],'thanks for reading all that. for real.']],
 human:[
  ['#aboutme + p','r',['surprised','smile'],'20 national parks and counting.'],
  ['#faith','l',['smile','look'],'this is the part i care about most.'],
  ['#tm .fh:nth-of-type(2)','r',['smile','look'],'this part is heavy. take your time.'],
  ['#bakes','l',['laugh','smile'],'covid made me a baker. cheesecake was the gateway bake.'],
  ['#makes','r',['surprised','smile'],'3D printing is baking with plastic and a lot more patience.'],
  ['#korner','l',['laugh','look'],'every week. come hungry, bring a friend.'],
  ['#off','r',['annoyed','laugh'],'yes, i do puns. no, i won’t stop.'],
  ['.foot','l',['smile','laugh'],'thanks for reading all of that. genuinely.']]
}[page]||[];
if(!NOTES.length)return;
const IMG=n=>'images/kev/'+n+'.webp';
const el=document.createElement('aside');el.className='sk';el.setAttribute('role','note');el.setAttribute('aria-live','polite');
el.innerHTML='<p class="sk-bub"><span class="g"></span><span class="t"></span></p><div class="sk-face"><img alt="" decoding="async"></div>';
document.body.append(el);
const img=el.querySelector('img'),ghost=el.querySelector('.g'),txt=el.querySelector('.t');
const items=NOTES.map(([sel,side,faces,text])=>({a:document.querySelector(sel),side,faces,text})).filter(i=>i.a);
new Set(items.flatMap(i=>i.faces.concat(['left','right','smile']))).forEach(f=>{if(f!=='look'){const p=new Image();p.src=IMG(f)}});
let cur=-1,tok=0,timers=[];
const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
const clear=()=>{timers.forEach(clearTimeout);timers=[]};
const compact=()=>innerWidth<1100;
const geom=it=>{const m=document.querySelector('main').getBoundingClientRect(),L=m.left+22,R=m.right-22;
 if(compact()){el.classList.add('compact');el.style.left='8px';el.style.width='';el.style.setProperty('--fw','84px');return}
 el.classList.remove('compact');const gw=Math.max(150,Math.min(230,L-24));
 el.style.width=gw+'px';el.style.setProperty('--fw',Math.min(gw,200)+'px');
 el.style.left=(it.side==='l'?Math.max(8,L-gw-16):R+16)+'px'};
const lift=()=>{const open=document.documentElement.classList.contains('kt-open');el.style.bottom=open?(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--kth'))||0)+'px':'0px'};
const frame=(it,f)=>IMG(f==='look'?(it.side==='l'?'right':'left'):f);
const type=(it,my)=>{const full=it.text;ghost.textContent=full;txt.textContent='';
 if(calm){txt.textContent=full;img.src=frame(it,it.faces[1]);return}
 txt.classList.add('typing');let i=0,mouth=false;
 const talk=setInterval(()=>{if(my!==tok){clearInterval(talk);return}mouth=!mouth;img.src=frame(it,mouth?it.faces[0]:(it.faces[0]==='smile'?'look':'smile'))},190);
 const step=()=>{if(my!==tok){clearInterval(talk);return}
  i++;txt.textContent=full.slice(0,i);
  if(i>=full.length){clearInterval(talk);txt.classList.remove('typing');img.src=frame(it,it.faces[1]);if(compact())later(()=>{if(my===tok)el.classList.remove('on')},3800);return}
  const ch=full[i-1];later(step,/[.,!?:]/.test(ch)?240:/\s/.test(ch)?55:32)};
 step()};
const show=(it,my)=>{geom(it);lift();ghost.textContent=it.text;txt.textContent='';txt.classList.remove('typing');img.src=frame(it,it.faces[0]);
 requestAnimationFrame(()=>{el.classList.add('on');later(()=>{if(my===tok)type(it,my)},calm?0:420)})};
const enter=i=>{clear();const my=++tok;const was=el.classList.contains('on');el.classList.remove('on');
 if(i<0)return;later(()=>{if(my===tok)show(items[i],my)},was?300:0)};
const active=()=>{if(!items.length)return -1;
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-6)return items.length-1;
 const line=innerHeight*.55;let k=-1;items.forEach((it,i)=>{if(it.a.getBoundingClientRect().top<=line)k=i});return k};
let raf=0;const update=()=>{raf=0;const i=active();if(i!==cur){cur=i;enter(i)}else if(cur>=0){geom(items[cur]);lift()}};
const queue=()=>{if(!raf)raf=requestAnimationFrame(update)};
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('load',queue);
new MutationObserver(()=>{lift()}).observe(document.documentElement,{attributes:true,attributeFilter:['class','style']});
queue();
})();
