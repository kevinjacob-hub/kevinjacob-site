// Cartoon Kevin: eyes follow the pointer (by swapping drawings), he blinks, gets bored, yawns, nods off and sleeps when
// you stop moving, and wakes up startled when you come back. Click or tap him for a laugh.
// The drawings are in images/kev/ (smile, left, right, blink, laugh, yawn, drowsy, asleep, surprised).
(()=>{
const box=document.getElementById('face'),say=document.getElementById('face-say');
if(!box)return;
const sway=box.querySelector('.ksway'),stack=box.querySelector('.kstack');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAMES=['smile','left','right','blink','laugh','yawn','drowsy','asleep','surprised','annoyed','angry'],imgs={};
NAMES.forEach(n=>{let el=stack.querySelector('[data-f="'+n+'"]');if(!el){el=new Image();el.src='images/kev/'+n+'.webp';el.alt='';el.decoding='async';el.dataset.f=n;stack.append(el)}imgs[n]=el});
box.setAttribute('role','img');box.setAttribute('aria-label','A cartoon of Kevin. Move the pointer and his eyes follow it; leave it alone and he falls asleep.');

const SAY={awake:'hi, i’m kevin.',bored:'…you still there?',yawn:'*yaaaawn*',drowsy:'just resting my eyes…',asleep:'zzz… zzz…',wake:'oh! i’m up! i’m up!',back:'hi again.'};
let msg='',st='awake',cur='smile',hold=0,pokes=0,pokeAt=0,lastPtr=0,gaze='smile';
imgs.smile.classList.add('on');
const show=n=>{if(n===cur)return;imgs[cur].classList.remove('on');imgs[n].classList.add('on');cur=n};
const frameFor=s=>s==='awake'||s==='bored'?gaze:s==='yawn'?'yawn':s==='drowsy'?'drowsy':s==='asleep'?'asleep':s==='wake'?'surprised':s==='laugh'?'laugh':s==='annoyed'?'annoyed':s==='angry'?'angry':'smile';
const apply=s=>{box.dataset.st=s;show(frameFor(s));
 if(say)say.textContent=msg||(SAY[s]||SAY.awake);msg='';
 if(s==='asleep'||s==='drowsy'||s==='yawn'||s==='laugh'||s==='annoyed'||s==='angry')sway.style.transform=''};
const go=(s,ms)=>{if(s===st&&!ms)return;st=s;hold=ms?performance.now()+ms:0;apply(s);document.dispatchEvent(new CustomEvent('kev-state',{detail:s}))};
const want=()=>{const t=KEV.idle();return t<6?'awake':t<12?'bored':t<16?'yawn':t<KEV.SLEEP?'drowsy':'asleep'};

// eyes follow the pointer: look left, right or straight on
const ptr=e=>{lastPtr=performance.now();if(st==='asleep'||st==='drowsy'||st==='yawn'||st==='laugh')return;const t=e.touches?e.touches[0]:e;if(!t)return;
 const r=box.getBoundingClientRect(),dx=t.clientX-(r.left+r.width*.5),k=Math.max(-1,Math.min(1,dx/(r.width*.9)));
 gaze=k<-.2?'left':k>.2?'right':'smile';
 if(st==='awake'||st==='bored')show(gaze);
 if(!calm&&(st==='awake'||st==='bored'||st==='wake'))sway.style.transform='translateX('+(k*5).toFixed(1)+'px) rotate('+(k*1.6).toFixed(2)+'deg)'};
addEventListener('mousemove',ptr,{passive:true});addEventListener('touchmove',ptr,{passive:true});addEventListener('touchstart',ptr,{passive:true});
setInterval(()=>{ // when nobody is pointing he looks around on his own
 if(st!=='awake'&&st!=='bored')return;
 if(performance.now()-lastPtr>(st==='bored'?500:3200)){gaze=['left','smile','right','smile'][Math.floor(Math.random()*4)];show(gaze)}},1500);
(function blink(){setTimeout(()=>{if((st==='awake'||st==='bored')&&cur==='smile'){show('blink');setTimeout(()=>{if(cur==='blink')show(frameFor(st))},120)}blink()},1800+Math.random()*3400)})();

// the sleep cycle
setInterval(()=>{if(performance.now()<hold)return;const w=want();if(st==='laugh'||st==='wake'||st==='annoyed'||st==='angry'){const grumpy=st==='annoyed'||st==='angry';go('awake');if(say)say.textContent=grumpy?'hmph. ok.':SAY.back;return}if(w!==st)go(w)},300);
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
