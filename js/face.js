// Cartoon Kevin: eyes follow the pointer (by swapping drawings), he blinks, gets bored, yawns, nods off and sleeps when
// you stop moving, and wakes up startled when you come back. Click or tap him for a laugh.
// The drawings are in images/kev/ (smile, left, right, up, down, blink, laugh, yawn, drowsy, asleep, surprised, annoyed, angry, dizzy).
(()=>{
const box=document.getElementById('face'),say=document.getElementById('face-say');
if(!box)return;
const sway=box.querySelector('.ksway'),stack=box.querySelector('.kstack');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAMES=['smile','left','right','blink','laugh','yawn','drowsy','asleep','surprised','annoyed','angry','up','down','dizzy','hacker','hacker_laugh','hacker_surprised'],imgs={};
NAMES.forEach(n=>{let el=stack.querySelector('[data-f="'+n+'"]');if(!el){el=new Image();el.src='images/kev/'+n+'.webp?v=3';el.alt='';el.decoding='async';el.dataset.f=n;stack.append(el)}imgs[n]=el});
box.setAttribute('role','img');box.setAttribute('aria-label','A cartoon of Kevin. Move the pointer and his eyes follow it; leave it alone and he falls asleep.');

const SAY={awake:'hi, i’m kevin.',bored:'…you still there?',yawn:'*yaaaawn*',drowsy:'just resting my eyes…',asleep:'zzz… zzz…',wake:'oh! i’m up! i’m up!',back:'hi again.',dizzy:'whoa… everything’s spinning…'};
let msg='',st='awake',cur='smile',hold=0,pokes=0,pokeAt=0,lastPtr=0,gaze='smile';
imgs.smile.classList.add('on');
const kf=n=>window.kevFrame?window.kevFrame(n):n;
let shown=imgs.smile;
const paint=()=>{const el=imgs[kf(cur)]||imgs[cur];if(el!==shown){shown.classList.remove('on');el.classList.add('on');shown=el}};
const show=n=>{if(n===cur)return;cur=n;paint()};
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['class']});   // hacker mode on/off swaps the drawing
const frameFor=s=>s==='awake'||s==='bored'?gaze:s==='yawn'?'yawn':s==='drowsy'?'drowsy':s==='asleep'?'asleep':s==='wake'?'surprised':s==='laugh'?'laugh':s==='annoyed'?'annoyed':s==='angry'?'angry':s==='dizzy'?'dizzy':'smile';
const apply=s=>{box.dataset.st=s;show(frameFor(s));
 if(say)say.textContent=msg||(SAY[s]||SAY.awake);msg='';
 if(s==='asleep'||s==='drowsy'||s==='yawn'||s==='laugh'||s==='annoyed'||s==='angry'||s==='dizzy')sway.style.transform=''};
const go=(s,ms)=>{if(s===st&&!ms)return;st=s;hold=ms?performance.now()+ms:0;apply(s);document.dispatchEvent(new CustomEvent('kev-state',{detail:s}))};
const want=()=>{const t=KEV.idle();return t<6?'awake':t<12?'bored':t<16?'yawn':t<KEV.SLEEP?'drowsy':'asleep'};

// eyes follow the pointer: left, right, up, down or straight on. he gets dizzy if you shake the mouse back and forth,
// or swing it around so his eyes hop between the four directions twice over, quickly.
let lx=0,ldir=0,revs=[],hops=[],lastDir='',dizzyAt=-1e9;
const look=(x,y)=>{const r=box.getBoundingClientRect(),kx=Math.max(-1,Math.min(1,(x-(r.left+r.width*.5))/(r.width*.9))),ky=Math.max(-1,Math.min(1,(y-(r.top+r.height*.38))/(r.height*.9)));
 const f=Math.abs(ky)>.3&&Math.abs(ky)>=Math.abs(kx)*.7?(ky<0?'up':'down'):kx<-.2?'left':kx>.2?'right':'smile';return{f,kx}};
const spun=(f,now)=>{ // eyes moved to a new one of the four directions; eight hops inside ~2.6s is two laps
 if(f==='smile'||f===lastDir)return false;lastDir=f;hops.push(now);hops=hops.filter(t=>now-t<2600);
 if(hops.length>=8&&now-dizzyAt>6000){hops=[];dizzyAt=now;return true}return false};
const shaken=(x,now)=>{const d=x-lx;if(Math.abs(d)<36)return false;lx=x;const dir=d>0?1:-1;
 if(dir!==ldir){ldir=dir;revs.push(now)}revs=revs.filter(t=>now-t<1100);
 if(revs.length>=7&&now-dizzyAt>6000){revs=[];dizzyAt=now;return true}return false};
const ptr=e=>{const now=performance.now();lastPtr=now;if(st==='asleep'||st==='drowsy'||st==='yawn'||st==='laugh'||st==='dizzy')return;const t=e.touches?e.touches[0]:e;if(!t)return;
 if(!e.touches&&(st==='awake'||st==='bored'||st==='wake')&&shaken(t.clientX,now)){msg='whoa… easy… everything’s spinning…';go('dizzy',2600);return}
 const g=look(t.clientX,t.clientY);
 if(!e.touches&&(st==='awake'||st==='bored'||st==='wake')&&spun(g.f,now)){msg='whoa… my eyes are spinning…';go('dizzy',2600);return}
 gaze=g.f;
 if(st==='awake'||st==='bored')show(gaze);
 if(!calm&&(st==='awake'||st==='bored'||st==='wake'))sway.style.transform='translateX('+(g.kx*5).toFixed(1)+'px) rotate('+(g.kx*1.6).toFixed(2)+'deg)'};
addEventListener('mousemove',ptr,{passive:true});addEventListener('touchmove',ptr,{passive:true});addEventListener('touchstart',ptr,{passive:true});
setInterval(()=>{ // when nobody is pointing he looks around on his own
 if(st!=='awake'&&st!=='bored')return;
 if(performance.now()-lastPtr>(st==='bored'?500:3200)){gaze=['left','smile','right','smile','up','down'][Math.floor(Math.random()*6)];show(gaze)}},1500);
(function blink(){setTimeout(()=>{if((st==='awake'||st==='bored')&&cur==='smile'){show('blink');setTimeout(()=>{if(cur==='blink')show(frameFor(st))},120)}blink()},1800+Math.random()*3400)})();

// the sleep cycle
setInterval(()=>{if(performance.now()<hold)return;const w=want();if(st==='laugh'||st==='wake'||st==='annoyed'||st==='angry'||st==='dizzy'){const grumpy=st==='annoyed'||st==='angry';go('awake');if(say)say.textContent=st==='dizzy'?'okay… the room stopped.':grumpy?'hmph. ok.':SAY.back;return}if(w!==st)go(w)},300);
KEV.onAct(()=>{if(st==='asleep'||st==='drowsy'||st==='yawn'){sway.style.transform='';go('wake',1500)}else if(st==='bored')go('awake')});

// poke him
const poke=e=>{const n=performance.now();pokes=n-pokeAt<3500?pokes+1:1;pokeAt=n;
 const sleepy=st==='asleep'||st==='drowsy'||st==='yawn';let s='laugh';
 if(sleepy){s='annoyed';msg='i was sleeping…'}
 else if(pokes===1)msg='hehe!';else if(pokes===2)msg='that tickles';
 else if(pokes===3){s='annoyed';msg='ok, that’s enough…'}
 else{s='angry';msg=pokes>5?'RIGHT. THAT’S IT. 😤':'i said stop!'}
 go(s,s==='laugh'?1100:1700);if(e.preventDefault)e.preventDefault()};
box.addEventListener('pointerdown',poke);
box.tabIndex=0;box.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')poke(e)});
apply('awake');
})();
