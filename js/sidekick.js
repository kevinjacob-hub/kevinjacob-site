// Margin notes: as you scroll, a little cartoon Kevin pops up in the side space and comments on what you're reading.
// On a narrow screen there is no side space, so the same notes appear as a small pop-up in the corner instead.
(()=>{
const page=document.body.dataset.page||'about';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// [anchor selector, side, faces (first, then second after a moment), what he says]
const NOTES={
 about:[
  ['.piece','r',['laugh','smile'],'blueberry. i never make the same cheesecake twice.'],
  ['#about','l',['smile'],'okay, the grown-up version of me is coming up.'],
  ['#p-out','r',['surprised','smile'],'20 national parks so far. the road trip page is basically my camera roll.'],
  ['.doors','l',['smile'],'the road trip one has a tiny car. just saying.'],
  ['.foot','r',['laugh','smile'],'you made it to the bottom! psst: press ` for hacker mode.']],
 work:[
  ['.lede','r',['smile'],'five-plus years of turning messy fulfillment into something you can measure.'],
  ['#ex .job:nth-child(1)','l',['surprised','smile'],'one migration: about $250K a year in contract savings. numbers like that make me weirdly happy.'],
  ['#ex .job:nth-child(3)','r',['laugh','smile'],'my startup’s 10,000 tokens sold out in 40 seconds. longest, fastest 40 seconds ever.'],
  ['#pj .pj','l',['smile'],'hatch.market won a $25,000 DFinity grant. i did a small dance.'],
  ['#sk','r',['smile'],'root-cause analysis is just being nosy, professionally.'],
  ['#rs','l',['smile'],'the formal version. it’s a PDF. it behaves.'],
  ['.foot','r',['laugh','smile'],'thanks for reading all that. for real.']],
 human:[
  ['#aboutme + p','r',['laugh','smile'],'20 national parks and counting.'],
  ['#faith','l',['smile'],'this is the part i care about most.'],
  ['#tm .fh:nth-of-type(2)','r',['smile'],'this part is heavy. take your time.'],
  ['#bakes','l',['laugh','smile'],'covid made me a baker. cheesecake was the gateway bake.'],
  ['#makes','r',['smile'],'3D printing is baking with plastic and a lot more patience.'],
  ['#korner','l',['smile'],'every week. come hungry, bring a friend.'],
  ['#off','r',['laugh','smile'],'yes, i do puns. no, i won’t stop.'],
  ['.foot','l',['smile'],'thanks for reading all of that. genuinely.']]
}[page]||[];
if(!NOTES.length)return;
const IMG=n=>'images/kev/'+n+'.webp';
const make=(faces,text)=>{const el=document.createElement('aside');el.className='sk';el.setAttribute('role','note');
 el.innerHTML='<span class="sk-ava"><img alt="" decoding="async"></span><p class="sk-bub"></p>';
 el.querySelector('p').textContent=text;el.querySelector('img').src=IMG(faces[0]);return el};
const layer=document.createElement('div');layer.className='sk-layer';layer.setAttribute('aria-hidden','false');document.body.append(layer);
let wide=false,items=[];
const place=it=>{const a=it.a.getBoundingClientRect(),w=document.querySelector('main').getBoundingClientRect(),
 left=w.left+22,right=w.right-22,gw=Math.min(250,(left-18));
 it.el.style.top=Math.max(0,a.top+scrollY-4)+'px';
 if(it.side==='l'){it.el.style.left=(left-gw-14)+'px';it.el.style.right=''}else{it.el.style.left=(right+14)+'px';it.el.style.right=''}
 it.el.style.width=gw+'px'};
const mode=()=>{wide=innerWidth>=1100;layer.classList.toggle('wide',wide);items.forEach(it=>{it.el.classList.toggle('side',wide);if(wide)place(it)})};
const toast=document.createElement('aside');toast.className='sk sk-toast';toast.setAttribute('role','note');toast.hidden=true;toast.innerHTML='<span class="sk-ava"><img alt="" decoding="async"></span><p class="sk-bub"></p>';document.body.append(toast);
let tt=0;
const showToast=it=>{toast.querySelector('img').src=IMG(it.faces[0]);toast.querySelector('p').textContent=it.text;toast.hidden=false;toast.classList.remove('on');void toast.offsetWidth;toast.classList.add('on');
 if(it.faces[1])setTimeout(()=>{toast.querySelector('img').src=IMG(it.faces[1])},1000);clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),5200)};
const reveal=it=>{if(it.done)return;it.done=true;
 if(wide){place(it);it.el.classList.add('on');if(it.faces[1])setTimeout(()=>{it.el.querySelector('img').src=IMG(it.faces[1])},1000)}
 else showToast(it)};
NOTES.forEach(([sel,side,faces,text])=>{const a=document.querySelector(sel);if(!a)return;
 const el=make(faces,text);layer.append(el);faces.forEach(f=>{const i=new Image();i.src=IMG(f)});items.push({a,side,faces,text,el,done:false})});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const it=items.find(x=>x.a===e.target);if(it)reveal(it)}}),{rootMargin:'0px 0px -14% 0px',threshold:0});
items.forEach(it=>io.observe(it.a));
const atEnd=()=>{if(innerHeight+scrollY>=document.documentElement.scrollHeight-6)items.forEach(it=>{if(!it.done&&it.a.getBoundingClientRect().top<innerHeight)reveal(it)})};
addEventListener('scroll',atEnd,{passive:true});
mode();addEventListener('resize',mode);addEventListener('load',mode);
if(window.ResizeObserver)new ResizeObserver(()=>{if(wide)items.forEach(place)}).observe(document.body);
document.fonts&&document.fonts.ready.then(()=>{if(wide)items.forEach(place)});
// keep the corner pop-up above the command line when it is open
const lift=()=>{toast.style.bottom=(document.documentElement.classList.contains('kt-open')?parseInt(getComputedStyle(document.documentElement).getPropertyValue('--kth'))+12:14)+'px'};
new MutationObserver(lift).observe(document.documentElement,{attributes:true,attributeFilter:['class','style']});lift();
})();
