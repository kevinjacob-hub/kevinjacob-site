// Site themes. Load in <head> so the saved one applies before first paint; the picker and Christmas extras build on DOM ready.
(()=>{
const KEY='kj-skin',root=document.documentElement;
const SKINS=[['paper','paper','#fdfdfc','#e4472b'],['christmas','christmas 🎄','#c8202f','#17703f'],['midnight','midnight','#12141c','#ff8a5c'],['sakura','sakura','#ffe3ec','#d6457a'],['ocean','ocean','#d4f0f7','#0a7ea4'],['sunset','sunset','#ffe2b8','#e0531f']];
const ids=SKINS.map(s=>s[0]);
const get=()=>{try{return localStorage.getItem(KEY)}catch(_){return null}};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let canvas,lights,raf=0,flakes=[];
const set=(n,save=true)=>{if(!ids.includes(n))n='paper';if(n==='paper')root.removeAttribute('data-skin');else root.dataset.skin=n;
 if(save)try{localStorage.setItem(KEY,n);
  // the party games use their own theme key; share Christmas with them
  if(n==='christmas')localStorage.setItem('kj-theme','christmas');else if(localStorage.getItem('kj-theme')==='christmas')localStorage.removeItem('kj-theme')}catch(_){}
 document.querySelectorAll('.skin-pop button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===n));
 const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content=getComputedStyle(root).getPropertyValue('--bg').trim()||'#fdfdfc';
 if(document.body)xmas(n==='christmas')};
const seed=()=>{const n=Math.round(Math.min(110,innerWidth/11));flakes=Array.from({length:n},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:1+Math.random()*2.6,v:.35+Math.random()*.9,s:Math.random()*6.28}))};
const draw=()=>{const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);const k=canvas.width/innerWidth;
 c.fillStyle='rgba(255,255,255,.95)';c.strokeStyle='rgba(60,90,110,.35)';c.lineWidth=1;
 flakes.forEach(f=>{f.y+=f.v;f.s+=.012;f.x+=Math.sin(f.s)*.45;if(f.y>innerHeight+6){f.y=-6;f.x=Math.random()*innerWidth}
  c.beginPath();c.arc(f.x*k,f.y*k,f.r*k,0,6.283);c.fill();c.stroke()});
 raf=requestAnimationFrame(draw)};
const size=()=>{if(!canvas)return;const k=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*k;canvas.height=innerHeight*k};
const xmas=on=>{
 if(on){
  if(!lights){lights=document.createElement('div');lights.className='xs-lights';lights.setAttribute('aria-hidden','true');
   const cols=['#ff3b3b','#ffd23f','#2fd37a','#3aa0ff'];const n=Math.ceil(innerWidth/46);
   for(let i=0;i<n;i++){const b=document.createElement('i');b.style.left=(i*46+10)+'px';b.style.top=(3+Math.round(Math.sin(i/n*Math.PI*(n/6))*0)+Math.abs(Math.sin(i*1.1))*5)+'px';b.style.setProperty('--c',cols[i%4]);b.style.setProperty('--d',(i%5)*.3+'s');lights.append(b)}
   document.body.append(lights)}
  if(!canvas&&!calm){canvas=document.createElement('canvas');canvas.className='xs-snow';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);size();seed();draw()}
 }else{cancelAnimationFrame(raf);canvas&&canvas.remove();canvas=null;lights&&lights.remove();lights=null}};
addEventListener('resize',()=>{if(canvas){size();seed()}});
set(get()||'paper',false);
window.SKIN={list:ids,set,get:()=>root.dataset.skin||'paper'};
// Hacker mode (the terminal is open): the whole site goes dark-and-mono like the original, and the face puts on sunglasses and a hoodie.
const HK={laugh:'hacker_laugh',surprised:'hacker_surprised',annoyed:0,angry:0,dizzy:0};
window.kevFrame=n=>root.classList.contains('kt-open')?(n in HK?(HK[n]||n):'hacker'):n;
let fontOn=0;new MutationObserver(()=>{if(root.classList.contains('kt-open')&&!fontOn){fontOn=1;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap';document.head.append(l)}}).observe(root,{attributes:true,attributeFilter:['class']});
const build=()=>{const nav=document.querySelector('.nav,.bar');if(!nav||nav.querySelector('.skin'))return;
 const w=document.createElement('div');w.className='skin';
 w.innerHTML='<button type="button" aria-haspopup="true" aria-expanded="false">🎨 theme</button><div class="skin-pop" role="menu">'+SKINS.map(s=>'<button type="button" role="menuitem" data-k="'+s[0]+'"><span class="sw" style="background:linear-gradient(135deg,'+s[2]+' 55%,'+s[3]+' 55%)"></span>'+s[1]+'</button>').join('')+'</div>';
 const hk=nav.querySelector('.hk');hk?nav.insertBefore(w,hk):nav.append(w);
 const b=w.querySelector('button');
 b.onclick=e=>{e.stopPropagation();const o=w.classList.toggle('open');b.setAttribute('aria-expanded',o)};
 w.querySelectorAll('.skin-pop button').forEach(x=>x.onclick=()=>{set(x.dataset.k);w.classList.remove('open');b.setAttribute('aria-expanded','false')});
 addEventListener('click',()=>w.classList.remove('open'));addEventListener('keydown',e=>{if(e.key==='Escape')w.classList.remove('open')});
 set(window.SKIN.get(),false)};
const ready=()=>{build();set(window.SKIN.get(),false)};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',ready):ready();
addEventListener('load',build);
})();
