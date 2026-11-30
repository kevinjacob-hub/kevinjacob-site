// Kevin's Korner carousel, shared by the page section and the map panel.
// One night at a time. Photos are requested only for the night on screen and the next one.
const kkTitle=v=>v.title||'KK #'+v.n;
const kkCarHtml=()=>{
 const evs=KK.events;
 if(!evs.length)return'<p class="d">The first night is coming soon.</p>';
 const slides=evs.map((v,i)=>`<article class="pj kkev kkslide" data-i="${i}" aria-label="${esc(kkTitle(v))}"><h3>${esc(kkTitle(v))}${v.date?` <span class="d">${esc(v.date)}</span>`:''}</h3>${v.menu?`<p>${esc(v.menu)}</p>`:''}${v.note?`<p class="d">${esc(v.note)}</p>`:''}<div class="kkpw"></div></article>`).join('');
 return`<div class="kkcar"><div class="kkbar"><button type="button" class="kkb kkprev" aria-label="Newer night">&larr; newer</button><span class="d kkpos" role="status" aria-live="polite"></span><button type="button" class="kkb kknext" aria-label="Older night">older &rarr;</button></div><div class="kktrack" tabindex="0" aria-label="Past nights. Swipe, drag or use the arrow keys.">${slides}</div></div>`;
};
let kkDrag=null;
addEventListener('pointermove',e=>{const d=kkDrag;if(!d)return;const dx=e.clientX-d.x;
 if(!d.moved&&Math.abs(dx)>6){d.moved=true;d.t.dataset.moved='1';d.t.classList.add('drag');d.t.style.scrollSnapType='none'}
 if(d.moved)d.t.scrollLeft=d.l-dx});
addEventListener('pointerup',()=>{const d=kkDrag;kkDrag=null;if(d&&d.moved){d.t.classList.remove('drag');d.t.style.scrollSnapType='';d.done()}});
const kkCarInit=root=>{
 const car=root.querySelector('.kkcar');if(!car||car.dataset.init)return;car.dataset.init='1';
 const evs=KK.events,track=car.querySelector('.kktrack'),cards=[...track.children],pos=car.querySelector('.kkpos'),prev=car.querySelector('.kkprev'),next=car.querySelector('.kknext');let cur=-1;
 const load=i=>{const c=cards[i];if(!c||c.dataset.l)return;c.dataset.l='1';const v=evs[i];c.querySelector('.kkpw').innerHTML=photoGrid('images/kk-'+v.n+'-',8,kkTitle(v))};
 const at=()=>Math.min(cards.length-1,Math.max(0,Math.round(track.scrollLeft/Math.max(1,track.clientWidth))));
 const sync=()=>{const i=at();if(i===cur)return;cur=i;load(i);load(i+1);pos.textContent=kkTitle(evs[i])+' · '+(i+1)+' of '+cards.length;prev.disabled=i===0;next.disabled=i===cards.length-1};
 const go=i=>track.scrollTo({left:Math.min(cards.length-1,Math.max(0,i))*track.clientWidth,behavior:'smooth'});
 let raf=0;track.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(sync)},{passive:true});
 prev.onclick=()=>go(at()-1);next.onclick=()=>go(at()+1);
 track.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();go(at()-1)}else if(e.key==='ArrowRight'){e.preventDefault();go(at()+1)}});
 // mouse: click and drag to scroll (touch already swipes natively)
 track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;kkDrag={t:track,x:e.clientX,l:track.scrollLeft,moved:false,done:()=>go(at())}});
 track.addEventListener('click',e=>{if(track.dataset.moved){e.stopPropagation();e.preventDefault();delete track.dataset.moved}},true);
 sync();
};
