// Christmas theme extras: falling snow and twinkling string lights while data-theme="christmas" (set by the theme command or the 🎄 button).
(()=>{
const root=document.documentElement,KEY='kj-theme',PREV='kj-theme-prev';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let cv,lights,raf=0,flakes=[];
const size=()=>{if(!cv)return;const k=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*k;cv.height=innerHeight*k};
const seed=()=>{flakes=Array.from({length:Math.round(Math.min(110,innerWidth/11))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:1+Math.random()*2.6,v:.35+Math.random()*.9,s:Math.random()*6.28}))};
const draw=()=>{const c=cv.getContext('2d'),k=cv.width/innerWidth;c.clearRect(0,0,cv.width,cv.height);c.fillStyle='rgba(255,255,255,.95)';c.strokeStyle='rgba(60,90,110,.35)';c.lineWidth=1;
 flakes.forEach(f=>{f.y+=f.v;f.s+=.012;f.x+=Math.sin(f.s)*.45;if(f.y>innerHeight+6){f.y=-6;f.x=Math.random()*innerWidth}c.beginPath();c.arc(f.x*k,f.y*k,f.r*k,0,6.283);c.fill();c.stroke()});raf=requestAnimationFrame(draw)};
const on=()=>{
 if(!lights){lights=document.createElement('div');lights.className='xs-lights';lights.setAttribute('aria-hidden','true');const cols=['#ff3b3b','#ffd23f','#2fd37a','#3aa0ff'],n=Math.ceil(innerWidth/46);
  for(let i=0;i<n;i++){const b=document.createElement('i');b.style.left=(i*46+10)+'px';b.style.top=(3+Math.abs(Math.sin(i*1.1))*5)+'px';b.style.setProperty('--c',cols[i%4]);b.style.setProperty('--d',(i%5)*.3+'s');lights.append(b)}document.body.append(lights)}
 if(!cv&&!calm){cv=document.createElement('canvas');cv.className='xs-snow';cv.setAttribute('aria-hidden','true');document.body.append(cv);size();seed();draw()}};
const off=()=>{cancelAnimationFrame(raf);cv&&cv.remove();cv=null;lights&&lights.remove();lights=null};
const sync=()=>root.dataset.theme==='christmas'?on():off();
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});
addEventListener('resize',()=>{if(cv){size();seed()}if(lights){off();on()}});
const btn=document.getElementById('xmasbtn');
if(btn)btn.onclick=()=>{let prev='';try{prev=localStorage.getItem(PREV)||''}catch(_){}
 if(root.dataset.theme==='christmas'){const back=prev&&prev!=='christmas'?prev:'light';root.dataset.theme=back;try{localStorage.setItem(KEY,back)}catch(_){}}
 else{try{localStorage.setItem(PREV,root.dataset.theme||'')}catch(_){}root.dataset.theme='christmas';try{localStorage.setItem(KEY,'christmas')}catch(_){}}
 try{applyTheme()}catch(_){}};
sync();
})();
