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
 games:[
  ['.lede','r',['laugh','look'],'game night! everyone plays on their own phone.'],
  ['.gfeat','l',['surprised','laugh'],'new: heist. sneak in answers, rare ones are the big score. match someone and you trip the alarm!'],
  ['.gdoors:nth-of-type(2)','r',['laugh','look'],'imposter gets heated. don’t trust anyone. including me.'],
  ['.how','l',['smile','look'],'no apps, no accounts. just a QR code.'],
  ['.foot','r',['laugh','smile'],'have fun! no mean clapbacks. okay, a few.']],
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
const IMG=n=>(window.KEV_BASE||'')+'images/kev/'+(window.kevFrame?window.kevFrame(n):n)+'.webp?v=3';
const el=document.createElement('aside');el.className='sk';el.setAttribute('role','note');el.setAttribute('aria-live','polite');
el.innerHTML='<p class="sk-bub"><span class="g"></span><span class="t"></span></p><div class="sk-face"><img alt="" decoding="async"></div>';
document.body.append(el);
const img=el.querySelector('img'),ghost=el.querySelector('.g'),txt=el.querySelector('.t');
new MutationObserver(()=>{img.src=IMG('smile')}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});   // hacker mode on/off swaps his drawing (IMG is defined below, it only runs later)
const items=NOTES.map(([sel,side,faces,text])=>({a:document.querySelector(sel),side,faces,text})).filter(i=>i.a);
new Set(items.flatMap(i=>i.faces.concat(['left','right','smile','up','down']))).forEach(f=>{if(f!=='look'){const p=new Image();p.src=IMG(f)}});
let shown=-1,want=-1,busy=false,moving=false;
const wait=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,60):ms));
const compact=()=>innerWidth<1100;
const geom=it=>{const m=document.querySelector('main').getBoundingClientRect(),L=m.left+22,R=m.right-22;
 if(compact()){el.classList.add('compact');el.style.left='8px';el.style.width='';el.style.setProperty('--fw','84px');return}
 el.classList.remove('compact');const gw=Math.max(150,Math.min(230,L-24));
 el.style.width=gw+'px';el.style.setProperty('--fw',Math.min(gw,200)+'px');
 el.style.left=(it.side==='l'?Math.max(8,L-gw-16):R+16)+'px'};
const lift=()=>{const open=document.documentElement.classList.contains('kt-open');el.style.bottom=open?(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--kth'))||0)+'px':'0px'};
// 'look' means he glances at wherever your cursor is (up, down, left, right or straight on); with no cursor (a phone) he glances toward the page
let px=null,py=0;
const lookAt=()=>{if(px===null)return null;const r=img.getBoundingClientRect();if(!r.width||!r.height)return null;
 const kx=(px-(r.left+r.width*.5))/(r.width*.9),ky=(py-(r.top+r.height*.38))/(r.height*.9);
 return Math.abs(ky)>.3&&Math.abs(ky)>=Math.abs(kx)*.7?(ky<0?'up':'down'):kx<-.2?'left':kx>.2?'right':'smile'};
const frame=(it,f)=>IMG(f==='look'?(lookAt()||(it.side==='l'?'right':'left')):f);
// when he's done talking, his eyes keep following the cursor
let pf=0;
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;px=e.clientX;py=e.clientY;
 if(pf)return;pf=requestAnimationFrame(()=>{pf=0;
  if(shown<0||moving||!el.classList.contains('on')||txt.classList.contains('typing'))return;
  const it=items[shown];if(!it)return;
  const f=it.faces[1];if(f==='look'||f==='smile'){const g=lookAt();if(g)img.src=IMG(g)}})},{passive:true});
// one note plays start to finish and is never cut off by scrolling; if you've moved on it just types a bit faster
const play=async it=>{moving=true;
 if(el.classList.contains('on')){el.classList.remove('on');await wait(230)}
 geom(it);lift();ghost.textContent=it.text;txt.textContent='';txt.classList.remove('typing');img.src=frame(it,it.faces[0]);
 await wait(30);el.classList.add('on');await wait(380);moving=false;
 if(calm){txt.textContent=it.text;img.src=frame(it,it.faces[1]);return}
 txt.classList.add('typing');let mouth=false;
 const talk=setInterval(()=>{mouth=!mouth;img.src=frame(it,mouth?it.faces[0]:(it.faces[0]==='smile'?'look':'smile'))},190);
 for(let k=1;k<=it.text.length;k++){txt.textContent=it.text.slice(0,k);const ch=it.text[k-1],f=want!==shown?.5:1;
  await wait((/[.,!?:]/.test(ch)?220:/\s/.test(ch)?50:30)*f)}
 clearInterval(talk);txt.classList.remove('typing');img.src=frame(it,it.faces[1])};
const pump=async()=>{if(busy)return;busy=true;
 while(want!==shown){
  if(want<0){el.classList.remove('on');shown=-1;break}
  const dir=want>shown?1:-1,dist=Math.abs(want-shown),next=dist>4?want-dir*2:shown+dir;
  shown=next;await play(items[next]);
  if(compact()){await wait(want!==shown?500:3600);if(want===shown)el.classList.remove('on')}
  else await wait(want!==shown?450:900)}
 busy=false;if(want!==shown)pump()};
const active=()=>{if(!items.length)return -1;
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-6)return items.length-1;
 const line=innerHeight*.55;let k=-1;items.forEach((it,i)=>{if(it.a.getBoundingClientRect().top<=line)k=i});return k};
let raf=0;const update=()=>{raf=0;want=active();if(shown>=0&&!moving){geom(items[shown]);lift()}pump()};
const queue=()=>{if(!raf)raf=requestAnimationFrame(update)};
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('load',queue);
new MutationObserver(()=>{lift()}).observe(document.documentElement,{attributes:true,attributeFilter:['class','style']});
queue();
})();
