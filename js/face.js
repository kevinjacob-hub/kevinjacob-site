// A hand-drawn Kevin. Eyes follow the pointer, he blinks, gets bored, yawns, nods off and sleeps when you stop moving,
// and wakes up startled when you come back. Click or tap him for a laugh.
// The face is plain SVG: change the colors in the three variables below (or redraw the paths) to make it look more like Kevin.
(()=>{
const svg=document.getElementById('face'),say=document.getElementById('face-say');
if(!svg)return;
const SKIN='#e9b88d',HAIR='#2a2320',HOODIE='#e4472b',INK='#1f1d1a';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

svg.setAttribute('viewBox','0 0 320 350');svg.setAttribute('role','img');svg.setAttribute('aria-label','A hand-drawn cartoon of Kevin. Move the pointer and his eyes follow it; leave it alone and he falls asleep.');
svg.innerHTML=`
<defs><filter id="rough" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence id="turb" type="fractalNoise" baseFrequency="0.032" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="3.4"/></filter></defs>
<g filter="url(#rough)" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
 <g id="body" style="transform-origin:160px 350px">
  <path d="M139 224 L139 264 Q160 280 181 264 L181 224" fill="${SKIN}"/>
  <path d="M52 352 C56 294 98 264 160 268 C222 264 264 294 268 352 Z" fill="${HOODIE}"/>
  <path d="M122 266 Q160 304 198 266" />
  <path d="M146 290 L143 318"/><path d="M174 290 L177 318"/><circle cx="143" cy="321" r="3.5" fill="${INK}"/><circle cx="177" cy="321" r="3.5" fill="${INK}"/>
 </g>
 <g id="head" style="transform-origin:160px 250px">
  <ellipse cx="91" cy="152" rx="12" ry="19" fill="${SKIN}"/><ellipse cx="229" cy="152" rx="12" ry="19" fill="${SKIN}"/>
  <path d="M91 140 C91 78 123 52 160 52 C198 52 229 78 229 140 C229 202 201 240 160 240 C121 240 91 202 91 140 Z" fill="${SKIN}"/>
  <path d="M89 130 C80 72 118 34 164 36 C210 36 242 72 231 130 C224 102 208 86 190 82 C172 94 142 92 120 84 C104 92 93 108 89 130 Z" fill="${HAIR}"/>
  <path d="M130 52 Q136 40 148 44" stroke-width="3"/><path d="M178 44 Q190 36 198 48" stroke-width="3"/>
  <ellipse cx="112" cy="176" rx="12" ry="7" fill="#e8837a" fill-opacity=".38" stroke="none"/><ellipse cx="208" cy="176" rx="12" ry="7" fill="#e8837a" fill-opacity=".38" stroke="none"/>
  <path class="brow" id="bl" d="M116 114 Q134 104 152 112" stroke-width="4.5"/><path class="brow" id="br" d="M168 112 Q186 104 204 114" stroke-width="4.5"/>
  <g class="eye" id="el" style="transform-origin:134px 142px"><ellipse cx="134" cy="142" rx="15" ry="17" fill="#fff"/><g class="pup"><circle cx="134" cy="143" r="7.5" fill="${INK}" stroke="none"/><circle cx="136.6" cy="140" r="2.3" fill="#fff" stroke="none"/></g></g>
  <g class="eye" id="er" style="transform-origin:186px 142px"><ellipse cx="186" cy="142" rx="15" ry="17" fill="#fff"/><g class="pup"><circle cx="186" cy="143" r="7.5" fill="${INK}" stroke="none"/><circle cx="188.6" cy="140" r="2.3" fill="#fff" stroke="none"/></g></g>
  <g id="shut" opacity="0"><path d="M118 144 Q134 156 150 144"/><path d="M170 144 Q186 156 202 144"/></g>
  <g id="joy" opacity="0"><path d="M118 148 Q134 132 150 148"/><path d="M170 148 Q186 132 202 148"/></g>
  <path d="M160 150 Q153 174 165 178" stroke-width="3.2"/>
  <path id="mouth" d="M136 198 Q160 220 184 198"/>
  <path id="tongue" d="M149 218 Q160 208 171 218 Q160 232 149 218Z" fill="#e4776b" stroke="none" opacity="0"/>
 </g>
</g>
<g id="fx" font-family="Caveat,cursive" font-weight="700" fill="${INK}" stroke="none">
 <circle id="bub" cx="152" cy="180" r="15" fill="#fff" fill-opacity=".75" stroke="${INK}" stroke-width="2" opacity="0"/>
 <g id="zz" opacity="0"><text class="z" x="236" y="86" font-size="44">z</text><text class="z" x="258" y="56" font-size="34" style="animation-delay:.9s">z</text><text class="z" x="276" y="30" font-size="26" style="animation-delay:1.8s">z</text></g>
 <text id="bang" x="160" y="30" text-anchor="middle" font-size="60" fill="${HOODIE}" opacity="0">!</text>
 <text id="ques" x="262" y="76" text-anchor="middle" font-size="56" fill="${HOODIE}" opacity="0">?</text>
</g>`;

const $=s=>svg.querySelector(s),eyes=[$('#el'),$('#er')],pups=svg.querySelectorAll('.pup'),brows=[$('#bl'),$('#br')];
const head=$('#head'),body=$('#body'),mouth=$('#mouth'),tongue=$('#tongue'),shut=$('#shut'),joy=$('#joy'),zz=$('#zz'),bub=$('#bub'),bang=$('#bang'),ques=$('#ques');
const MOUTH={smile:'M136 198 Q160 220 184 198',flat:'M145 206 Q160 203 175 206',yawn:'M140 190 Q160 248 180 190 Q160 182 140 190 Z',laugh:'M134 190 Q160 184 186 190 Q182 230 160 230 Q138 230 134 190 Z',
 sleep:'M149 203 Q160 215 171 203 Q160 206 149 203 Z',wow:'M152 197 a8 11 0 1 0 16 0 a8 11 0 1 0 -16 0 Z',drowsy:'M144 204 Q160 210 176 204'};
const SAY={awake:'hi, i’m kevin.',bored:'…you still there?',yawn:'*yaaaawn*',drowsy:'just resting my eyes…',asleep:'zzz… zzz…',wake:'oh! i’m up! i’m up!',back:'hi again.'};
const LAUGH=['hehe!','that tickles','ok ok ok…','stahp 😂','are you counting?'];

let st='awake',hold=0,pokes=0,pokeAt=0,li=0,look=[0,0],lastPtr=0,cur=[0,0];
const fx=(el,on)=>{el.setAttribute('opacity',on?1:0)};
const apply=(s)=>{
 const m=s==='laugh'?'laugh':s==='yawn'?'yawn':s==='asleep'?'sleep':s==='wake'?'wow':s==='drowsy'?'drowsy':s==='bored'?'flat':'smile';
 mouth.setAttribute('d',MOUTH[m]);mouth.setAttribute('fill',m==='laugh'||m==='yawn'||m==='sleep'||m==='wow'?'#6f2a2a':'none');
 tongue.setAttribute('opacity',m==='laugh'||m==='yawn'?1:0);
 const closed=s==='asleep',happy=s==='laugh';
 eyes.forEach(e=>{e.style.transform='scaleY('+(closed||happy?.02:s==='yawn'?.3:s==='drowsy'?.5:s==='wake'?1.14:1)+')'});
 fx(shut,closed);fx(joy,happy);
 brows.forEach((b,i)=>{b.style.transform=s==='wake'?'translateY(-9px)':s==='bored'?'translateY(2px) rotate('+(i?4:-4)+'deg)':s==='drowsy'||s==='asleep'?'translateY(5px)':s==='laugh'?'translateY(-5px)':'none'});
 body.style.animation=closed&&!calm?'breathe 3.4s ease-in-out infinite':'none';
 head.style.animation=closed&&!calm?'sleephead 3.4s ease-in-out infinite':s==='drowsy'&&!calm?'nod 2.4s ease-in-out infinite':s==='laugh'&&!calm?'shake .5s ease-in-out':'none';
 bub.style.animation=closed&&!calm?'bub 3.6s ease-in-out infinite':'none';fx(bub,closed);fx(zz,closed);
 fx(bang,s==='wake');fx(ques,s==='bored');
 if(s!=='asleep'&&s!=='drowsy')head.style.transform='';
 if(say)say.textContent=s==='laugh'?LAUGH[Math.min(li,LAUGH.length-1)]:(SAY[s]||SAY.awake);
};
const go=(s,ms)=>{if(s===st&&!ms)return;st=s;hold=ms?performance.now()+ms:0;apply(s);document.dispatchEvent(new CustomEvent('kev-state',{detail:s}))};
const want=()=>{const t=KEV.idle();return t<6?'awake':t<12?'bored':t<16?'yawn':t<KEV.SLEEP?'drowsy':'asleep'};

// pupils follow the pointer (or touch); when nobody is pointing they wander a bit
const aim=(dx,dy)=>{cur=[dx,dy];pups.forEach(p=>{p.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)'})};
const toward=(x,y)=>{const r=svg.getBoundingClientRect(),cx=r.left+r.width*.5,cy=r.top+r.height*.43,dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/(r.width*.9));
 aim(dx/d*6.5*k,dy/d*7*k);if(st==='awake'||st==='bored'||st==='wake'){head.style.transform='rotate('+(dx/d*k*3.5).toFixed(1)+'deg) translate('+(dx/d*k*3).toFixed(1)+'px,'+(dy/d*k*2).toFixed(1)+'px)'}};
const ptr=e=>{lastPtr=performance.now();if(st==='asleep'||st==='drowsy'||st==='yawn')return;const t=e.touches?e.touches[0]:e;if(t)toward(t.clientX,t.clientY)};
addEventListener('mousemove',ptr,{passive:true});addEventListener('touchmove',ptr,{passive:true});addEventListener('touchstart',ptr,{passive:true});
setInterval(()=>{ // idle glances
 if(st==='asleep'||st==='drowsy'||st==='laugh')return;
 if(performance.now()-lastPtr>(st==='bored'?600:3200)){aim((Math.random()-.5)*11,(Math.random()-.3)*8);head.style.transform='rotate('+((Math.random()-.5)*5).toFixed(1)+'deg)'}},1700);
(function blink(){setTimeout(()=>{if(st==='awake'||st==='bored'||st==='wake'){eyes.forEach(e=>e.style.transform='scaleY(.06)');setTimeout(()=>{if(st==='awake'||st==='bored'||st==='wake')eyes.forEach(e=>e.style.transform='scaleY('+(st==='wake'?1.14:1)+')')},120)}blink()},1800+Math.random()*3400)})();

// the sleep cycle
setInterval(()=>{if(performance.now()<hold)return;const w=want();if(st==='laugh'||st==='wake'){go('awake');if(say)say.textContent=SAY.back;return}if(w!==st)go(w)},300);
KEV.onAct(()=>{if(st==='asleep'||st==='drowsy'||st==='yawn'){aim(0,0);head.style.transform='';go('wake',1500)}else if(st==='bored')go('awake')});

// poke him
const poke=e=>{const n=performance.now();pokes=n-pokeAt<3500?pokes+1:1;pokeAt=n;li=Math.min(pokes-1,LAUGH.length-1);go('laugh',1100);apply('laugh');aim(0,0);e.preventDefault&&e.preventDefault()};
svg.addEventListener('pointerdown',poke);
svg.tabIndex=0;svg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')poke(e)});

// line-boil: the drawing wobbles a little, like a hand-drawn cartoon
const turb=$('#turb');let seed=2;
if(!calm)setInterval(()=>{if(!document.hidden){seed=seed%5+1;turb.setAttribute('seed',seed)}},st==='asleep'?420:190);
apply('awake');
})();
