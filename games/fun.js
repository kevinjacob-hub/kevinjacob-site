/* Small shared helpers for the party games' lively screens: countdown bars, confetti, count-up numbers. */
/* set innerHTML only when it changed, so animations don't restart on every live update */
export const put=(el,h)=>{if(el&&el._h!==h){el._h=h;el.innerHTML=h}};
/* countdown bar */
export const timerHtml=id=>'<div class="cbt none" id="'+id+'"><div class="tr"><i></i></div><b></b></div>';
export const paintTimer=(el,end,dur,phase)=>{
 if(!el)return -1;
 if(!end||!dur){el.classList.add('none');return -1}
 el.classList.remove('none');
 const ms=end-Date.now(),sec=Math.max(0,Math.ceil(ms/1000)),b=el.querySelector('b'),txt=ms<=0?((phase==='answer'||phase==='fanswer'||phase==='clue')?'time’s up!':'0s'):sec+'s';
 if(b.textContent!==txt)b.textContent=txt;
 el.style.setProperty('--p',Math.max(0,Math.min(1,ms/(dur*1000))).toFixed(3));
 el.classList.toggle('hot',ms>0&&sec<=10);el.classList.toggle('hurry',ms>0&&sec<=5);el.classList.toggle('done',ms<=0);
 return ms<=0?0:sec;
};
/* confetti */
export const confetti=(n=70)=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const box=document.createElement('div');box.className='cfx';
 const cols=['var(--acc)','var(--ok)','#ffd23f','#4cc9f0','#f72585','#fff'];
 for(let i=0;i<n;i++){const c=document.createElement('i');c.style.cssText='left:'+Math.random()*100+'%;background:'+cols[i%cols.length]+';--x:'+(Math.random()*160-80)+'px;--r:'+(360+Math.random()*720)+'deg;--t:'+(1.8+Math.random()*1.6)+'s;--d:'+Math.random()*.5+'s';box.appendChild(c)}
 document.body.appendChild(box);setTimeout(()=>box.remove(),4200);
};

/* the phone works out its own end time when it first sees a phase, so a wrong phone clock can't shorten the timer */
let ENDS={k:null,t:0};
export const endOf=p=>{if(ENDS.k!==p.step){const ms=(p.dur||0)*1000,clock=p.endsAt?p.endsAt-Date.now():0;ENDS.k=p.step;ENDS.t=Date.now()+((clock>0&&clock<ms-4000)?clock:ms-400)}return ENDS.t};
/* numbers that count up from 0 (elements with data-to) */
export const countUp=root=>{
 (root||document).querySelectorAll('[data-to]').forEach(e=>{
  const to=+e.dataset.to||0,dec=+e.dataset.dec||0;delete e.dataset.to;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!to){e.textContent=to.toFixed(dec);return}
  const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/800),v=to*(1-Math.pow(1-k,3));e.textContent=v.toFixed(dec);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);
 });
};
