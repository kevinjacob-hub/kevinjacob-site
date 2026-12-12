// The hero piece: a bake taped to the page. Poke it, drag across it, or tap it and it wobbles like a cheesecake.
(()=>{
const pol=document.getElementById('pol');if(!pol)return;
const img=pol.querySelector('img'),count=document.getElementById('pc-count'),say=document.getElementById('pc-say'),next=document.getElementById('pc-next');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PIECES=[
 {src:'images/cheesecake-1.jpg',name:'blueberry cheesecake',alt:'A blueberry cheesecake with blueberries piled in one corner'},
 {src:'images/cheesecake-3.jpg',name:'baked cheesecake with a crispy topping',alt:'A baked cheesecake on a picnic table with a big knife next to it'},
 {src:'images/breadspace-item-1.jpg',name:'salt bread and friends',alt:'Salt bread rolls in a basket next to a garlic bread and a yellow bun'}];
const SAYS=['i baked this. go on, give it a jiggle.','wobble wobble','a good wobble means it set properly','okay okay, it’s not going anywhere','still delicious. keep going.','you can stop now. (please don’t)'];
let i=0,n=0;
// damped spring: angle and squish
let a=0,va=0,s=0,vs=0,run=false,base=-1.6,px=null;
const draw=()=>{pol.style.transform='rotate('+(base+a).toFixed(2)+'deg) scale('+(1+s*.6).toFixed(3)+','+(1-s).toFixed(3)+')'};
const loop=()=>{const dt=1/60;va+=(-130*a-5*va)*dt;a+=va*dt;vs+=(-190*s-7*vs)*dt;s+=vs*dt;draw();
 if(Math.abs(a)+Math.abs(va)+Math.abs(s)+Math.abs(vs)>.003)requestAnimationFrame(loop);else{run=false;a=va=s=vs=0;draw()}};
const kick=(da,ds)=>{if(calm)return;va+=da;vs+=ds;if(!run){run=true;requestAnimationFrame(loop)}};
const bump=()=>{n++;say.textContent=SAYS[Math.min(SAYS.length-1,Math.floor(n/4))]};
pol.addEventListener('pointerdown',e=>{px=e.clientX;kick((Math.random()<.5?-1:1)*(18+Math.random()*10),1.4);bump()});
pol.addEventListener('pointermove',e=>{const dx=px!==null?e.clientX-px:(e.movementX||0);px=e.clientX;if(Math.abs(dx)>2){kick(Math.max(-30,Math.min(30,dx*.9)),Math.min(.5,Math.abs(dx)*.02));if(Math.random()<.08)bump()}});
pol.addEventListener('pointerleave',()=>{px=null});pol.addEventListener('pointerup',()=>{px=null});
const show=()=>{const p=PIECES[i];img.src=p.src;img.alt=p.alt;count.textContent=String(i+1).padStart(2,'0')+' / '+String(PIECES.length).padStart(2,'0')+' · '+p.name;say.textContent=SAYS[0];n=0;kick(-26,1.1)};
next.onclick=()=>{i=(i+1)%PIECES.length;show()};
img.addEventListener('error',()=>{if(PIECES.length>1){PIECES.splice(i,1);i%=PIECES.length;show()}else pol.hidden=true});
show();
})();
