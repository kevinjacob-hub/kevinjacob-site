// Shared by every page: knows when you're idle, and changes the tab title + icon when you click away or doze off.
(()=>{
const page=document.body.dataset.page||'about';
const BASE={about:'kevin jacob',work:'kevin / work',human:'kevin / human',trip:'kevin / road trip',hacker:'kevin / hacker mode'}[page]||'kevin jacob';
const SLEEP=22; // seconds without a mouse move, key, tap or scroll before Kevin falls asleep

// ---- idle tracking, shared with the face ----
let last=Date.now();const subs=[];
const act=()=>{last=Date.now();subs.forEach(f=>f())};
['mousemove','pointerdown','keydown','scroll','touchstart','wheel'].forEach(t=>addEventListener(t,act,{passive:true}));
window.KEV={idle:()=>(Date.now()-last)/1000,SLEEP,onAct:f=>subs.push(f)};

// ---- tab icon: an emoji drawn as an SVG, so there is nothing to host ----
const fav=e=>{let l=document.querySelector('link[rel~=icon]');if(!l){l=document.createElement('link');l.rel='icon';document.head.append(l)}
 l.type='image/svg+xml';l.href='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="88">'+e+'</text></svg>')};
const set=(t,e)=>{if(document.title!==t)document.title=t;fav(e)};

// ---- messages that change when you leave and come back ----
const AWAY=['come back? 🥺','psst… i’m still here','kevin misses you','left on read 👀','your tab is getting lonely','the cheesecake is getting warm','i’ll just wait here, then…'];
const LONG=['💤 kevin dozed off','zzz… (wake me up)','still waiting… 💤'];
let gone=false,hello=false,timer=0,when=0,n=0,back=0;
const away=()=>{if(gone)return;gone=true;hello=false;when=Date.now();n=0;clearTimeout(back);
 const step=()=>{if(!gone)return;const long=Date.now()-when>45000,L=long?LONG:AWAY;set(L[n++%L.length],long?'😴':'🥺');timer=setTimeout(step,long?4500:2800)};
 clearTimeout(timer);step()};
const here=()=>{if(!gone)return;gone=false;clearTimeout(timer);last=Date.now();hello=true;set('you’re back! 🎉','🎉');
 clearTimeout(back);back=setTimeout(()=>{hello=false;sync()},2200)};
const sync=()=>{if(gone||hello)return;const zz=window.KEV.idle()>=SLEEP;set(zz?'💤 shh… kevin’s asleep':BASE,zz?'😴':'😊')};
document.addEventListener('visibilitychange',()=>document.hidden?away():here());
addEventListener('blur',away);addEventListener('focus',here);
setInterval(sync,1000);sync();

// ---- hacker mode: the full terminal version of this site ----
if(page!=='hacker'&&page!=='trip'){
 const go=()=>{if(document.querySelector('.hkov'))return;
  const o=document.createElement('div');o.className='hkov';o.setAttribute('role','status');document.body.append(o);
  const L=['$ sudo enable hacker-mode','password: ********','[ ok ] loading terminal…','[ ok ] access granted. welcome, visitor.'];
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){location.href='hacker.html';return}
  let i=0;const step=()=>{if(i<L.length){const d=document.createElement('div');d.textContent=L[i++];o.append(d);setTimeout(step,i===2?420:300)}else setTimeout(()=>{location.href='hacker.html'},350)};step()};
 const nav=document.querySelector('.nav');
 if(nav){const b=document.createElement('button');b.type='button';b.className='hk';b.textContent='>_ hacker mode';b.title='Open the command-line version of this site (shortcut: `)';b.onclick=go;nav.append(b)}
 addEventListener('keydown',e=>{const t=e.target,typing=t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable);
  if(e.key==='`'&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();go()}});
}
})();
