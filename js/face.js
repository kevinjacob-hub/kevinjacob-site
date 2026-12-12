// A hand-drawn Kevin. Eyes follow the pointer, he blinks, gets bored, yawns, nods off and sleeps when you stop moving,
// and wakes up startled when you come back. Click or tap him for a laugh.
// The face is plain SVG: change the colors in the three variables below (or redraw the paths) to make it look more like Kevin.
(()=>{
const svg=document.getElementById('face'),say=document.getElementById('face-say');
if(!svg)return;
const SKIN='#cd8d5e',SHADE='#a9683f',HAIR='#231a16',SUIT='#2b4a9c',SUIT2='#213a7c',INK='#1b1714',ACC='#e4472b',IRIS='#4a2a18';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

svg.setAttribute('viewBox','0 -16 320 366');svg.setAttribute('role','img');svg.setAttribute('aria-label','A hand-drawn cartoon of Kevin. Move the pointer and his eyes follow it; leave it alone and he falls asleep.');
svg.innerHTML=`
<defs><filter id="rough" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence id="turb" type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
<clipPath id="headclip"><path d="M96 136 C96 80 125 52 160 52 C196 52 224 80 224 136 C224 176 214 214 196 236 C184 248 172 254 160 254 C148 254 136 248 124 236 C106 214 96 176 96 136 Z"/></clipPath><clipPath id="clipL"><ellipse cx="134" cy="143" rx="15" ry="14.5"/></clipPath><clipPath id="clipR"><ellipse cx="186" cy="143" rx="15" ry="14.5"/></clipPath></defs>
<g filter="url(#rough)" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
 <g id="body" style="transform-origin:160px 350px">
  <path d="M140 224 L140 268 Q160 282 180 268 L180 224" fill="${SKIN}"/><path d="M140 232 Q160 252 180 232 L180 268 Q160 282 140 268Z" fill="${SHADE}" stroke="none" opacity=".55"/>
  <path d="M124 262 Q160 286 196 262 L200 352 L120 352 Z" fill="#f7f0e4"/>
  <g stroke-width="0"><ellipse cx="140" cy="290" rx="6" ry="3" transform="rotate(30 140 290)" fill="#e39a5c" stroke="none"/><ellipse cx="154" cy="306" rx="6" ry="3" transform="rotate(-40 154 306)" fill="#6f9bc4" stroke="none"/><ellipse cx="168" cy="292" rx="6" ry="3" transform="rotate(60 168 292)" fill="#e39a5c" stroke="none"/><ellipse cx="180" cy="310" rx="6" ry="3" transform="rotate(-20 180 310)" fill="#6f9bc4" stroke="none"/><ellipse cx="146" cy="326" rx="6" ry="3" transform="rotate(70 146 326)" fill="#e39a5c" stroke="none"/><ellipse cx="162" cy="338" rx="6" ry="3" transform="rotate(10 162 338)" fill="#6f9bc4" stroke="none"/><ellipse cx="176" cy="346" rx="6" ry="3" transform="rotate(-50 176 346)" fill="#e39a5c" stroke="none"/><ellipse cx="138" cy="344" rx="6" ry="3" transform="rotate(40 138 344)" fill="#6f9bc4" stroke="none"/><ellipse cx="186" cy="332" rx="6" ry="3" transform="rotate(25 186 332)" fill="#e39a5c" stroke="none"/><ellipse cx="134" cy="310" rx="6" ry="3" transform="rotate(-60 134 310)" fill="#6f9bc4" stroke="none"/><ellipse cx="190" cy="296" rx="6" ry="3" transform="rotate(15 190 296)" fill="#6f9bc4" stroke="none"/><ellipse cx="158" cy="278" rx="6" ry="3" transform="rotate(-10 158 278)" fill="#e39a5c" stroke="none"/></g>
  <path d="M52 352 C54 296 90 268 126 261 L144 304 L130 352 Z" fill="${SUIT}"/>
  <path d="M268 352 C266 296 230 268 194 261 L176 304 L190 352 Z" fill="${SUIT}"/>
  <path d="M52 352 C54 296 74 276 96 266 C80 296 84 322 90 352Z" fill="${SUIT2}" stroke="none" opacity=".6"/>
  <path d="M126 261 L146 290 L134 296 L120 270 Z" fill="#f7f0e4" stroke-width="3"/><path d="M194 261 L174 290 L186 296 L200 270 Z" fill="#f7f0e4" stroke-width="3"/>
  <path d="M126 261 L150 298"/><path d="M194 261 L170 298"/>
 </g>
 <g id="head" style="transform-origin:160px 250px">
  <path d="M98 150 C84 146 84 178 100 186" fill="${SKIN}"/><path d="M222 150 C236 146 236 178 220 186" fill="${SKIN}"/>
  <path d="M93 164 Q88 164 90 172" stroke-width="2.5"/><path d="M227 164 Q232 164 230 172" stroke-width="2.5"/>
  <path d="M96 136 C96 80 125 52 160 52 C196 52 224 80 224 136 C224 176 214 214 196 236 C184 248 172 254 160 254 C148 254 136 248 124 236 C106 214 96 176 96 136 Z" fill="${SKIN}"/>
  <g clip-path="url(#headclip)" stroke="none"><path d="M200 74 C230 96 236 160 214 214 C204 238 184 252 160 256 C190 238 206 196 204 150 C202 112 200 92 200 74Z" fill="${SHADE}" opacity=".5"/><path d="M90 108 C120 100 160 108 230 124 L230 150 C170 128 130 124 90 140Z" fill="${SHADE}" opacity=".32"/></g>
  <path d="M92 136 C80 90 90 48 138 34 C150 20 180 20 194 30 C226 32 248 66 235 132 C231 110 226 98 216 88 C204 102 188 98 174 92 C158 86 132 96 118 110 C106 116 96 124 92 136 Z" fill="${HAIR}"/>
  <path d="M122 44 L114 31 L134 40Z M152 35 L150 22 L168 31Z M184 32 L195 19 L204 36Z" fill="${HAIR}" stroke-width="3"/>
  <path d="M130 52 C148 40 176 38 198 50" stroke="#5e4a3c" stroke-width="2.5"/><path d="M108 90 Q124 70 150 64" stroke="#5e4a3c" stroke-width="2.5"/><path d="M168 74 Q190 70 210 88" stroke="#5e4a3c" stroke-width="2.5"/>
  <path class="brow" id="bl" d="M108 120 Q128 100 156 112 L156 120 Q132 112 112 130 Z" fill="${HAIR}" stroke="${HAIR}" stroke-width="3"/><path class="brow" id="br" d="M164 112 Q192 100 212 120 L208 130 Q188 112 164 120 Z" fill="${HAIR}" stroke="${HAIR}" stroke-width="3"/>
  <g class="eye" id="el" style="transform-origin:134px 143px"><ellipse cx="134" cy="143" rx="15" ry="14.5" fill="#fff"/><g clip-path="url(#clipL)"><g class="pup"><circle cx="134" cy="144" r="10.5" fill="${IRIS}" stroke="none"/><circle cx="134" cy="144" r="5.6" fill="${INK}" stroke="none"/><circle cx="138.5" cy="139.5" r="3.4" fill="#fff" stroke="none"/><circle cx="131.75" cy="149" r="1.6" fill="#fff" stroke="none"/></g></g><path d="M118 141 Q134 124 150 141" stroke-width="5"/></g>
  <g class="eye" id="er" style="transform-origin:186px 143px"><ellipse cx="186" cy="143" rx="15" ry="14.5" fill="#fff"/><g clip-path="url(#clipR)"><g class="pup"><circle cx="186" cy="144" r="10.5" fill="${IRIS}" stroke="none"/><circle cx="186" cy="144" r="5.6" fill="${INK}" stroke="none"/><circle cx="190.5" cy="139.5" r="3.4" fill="#fff" stroke="none"/><circle cx="183.75" cy="149" r="1.6" fill="#fff" stroke="none"/></g></g><path d="M170 141 Q186 124 202 141" stroke-width="5"/></g>
  <g id="shut" opacity="0"><path d="M119 145 Q134 157 149 145"/><path d="M171 145 Q186 157 201 145"/></g>
  <g id="joy" opacity="0"><path d="M119 150 Q134 133 149 150"/><path d="M171 150 Q186 133 201 150"/></g>
  <path d="M159 148 Q148 176 164 183" stroke-width="3.4"/><path d="M153 186 Q160 190 169 186" stroke-width="2.5"/>
  <g id="sml" stroke-width="2.5"><path d="M121 190 Q116 202 123 212"/><path d="M199 190 Q204 202 197 212"/></g>
  <path id="mouth" d="M126 198 Q160 238 194 198 Q160 206 126 198 Z" fill="#fff"/>
  <path id="tongue" d="M149 220 Q160 208 171 220 Q160 234 149 220Z" fill="#e4776b" stroke="none" opacity="0"/>
 </g>
</g>
<g id="fx" font-family="Caveat,cursive" font-weight="700" fill="${INK}" stroke="none">
 <circle id="bub" cx="152" cy="186" r="15" fill="#fff" fill-opacity=".75" stroke="${INK}" stroke-width="2" opacity="0"/>
 <g id="zz" opacity="0"><text class="z" x="240" y="86" font-size="44">z</text><text class="z" x="262" y="56" font-size="34" style="animation-delay:.9s">z</text><text class="z" x="280" y="30" font-size="26" style="animation-delay:1.8s">z</text></g>
 <text id="bang" x="160" y="2" text-anchor="middle" font-size="60" fill="${ACC}" opacity="0">!</text>
 <text id="ques" x="268" y="76" text-anchor="middle" font-size="56" fill="${ACC}" opacity="0">?</text>
</g>`;

const $=s=>svg.querySelector(s),eyes=[$('#el'),$('#er')],pups=svg.querySelectorAll('.pup'),brows=[$('#bl'),$('#br')];
const smile=$('#smile')||null,head=$('#head'),body=$('#body'),mouth=$('#mouth'),tongue=$('#tongue'),shut=$('#shut'),joy=$('#joy'),zz=$('#zz'),bub=$('#bub'),bang=$('#bang'),ques=$('#ques');
const MOUTH={smile:'M126 198 Q160 238 194 198 Q160 206 126 198 Z',flat:'M145 206 Q160 203 175 206',yawn:'M140 190 Q160 248 180 190 Q160 182 140 190 Z',laugh:'M128 192 Q160 184 192 192 Q188 238 160 238 Q132 238 128 192 Z',
 sleep:'M149 203 Q160 215 171 203 Q160 206 149 203 Z',wow:'M152 197 a8 11 0 1 0 16 0 a8 11 0 1 0 -16 0 Z',drowsy:'M144 204 Q160 210 176 204'};
const SAY={awake:'hi, i’m kevin.',bored:'…you still there?',yawn:'*yaaaawn*',drowsy:'just resting my eyes…',asleep:'zzz… zzz…',wake:'oh! i’m up! i’m up!',back:'hi again.'};
const LAUGH=['hehe!','that tickles','ok ok ok…','stahp 😂','are you counting?'];

let st='awake',hold=0,pokes=0,pokeAt=0,li=0,look=[0,0],lastPtr=0,cur=[0,0];
const fx=(el,on)=>{el.setAttribute('opacity',on?1:0)};
const apply=(s)=>{
 const m=s==='laugh'?'laugh':s==='yawn'?'yawn':s==='asleep'?'sleep':s==='wake'?'wow':s==='drowsy'?'drowsy':s==='bored'?'flat':'smile';
 mouth.setAttribute('d',MOUTH[m]);mouth.setAttribute('fill',m==='laugh'||m==='yawn'||m==='sleep'||m==='wow'?'#6f2a2a':m==='smile'?'#fff':'none');
 tongue.setAttribute('opacity',m==='laugh'||m==='yawn'?1:0);fx($('#sml'),m==='smile'||m==='laugh');
 const closed=s==='asleep',happy=s==='laugh';
 eyes.forEach(e=>{e.style.transform='scaleY('+(closed||happy?.02:s==='yawn'?.3:s==='drowsy'?.5:s==='wake'?1.14:1)+')'});
 fx(shut,closed);fx(joy,happy);
 brows.forEach((b,i)=>{b.style.transform=s==='wake'?'translateY(-9px)':s==='bored'?'translateY(2px) rotate('+(i?5:-5)+'deg)':s==='drowsy'||s==='asleep'?'translateY(5px)':s==='laugh'?'translateY(-5px)':'none'});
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
 aim(dx/d*4.6*k,dy/d*3.8*k);if(st==='awake'||st==='bored'||st==='wake'){head.style.transform='rotate('+(dx/d*k*3.5).toFixed(1)+'deg) translate('+(dx/d*k*3).toFixed(1)+'px,'+(dy/d*k*2).toFixed(1)+'px)'}};
const ptr=e=>{lastPtr=performance.now();if(st==='asleep'||st==='drowsy'||st==='yawn')return;const t=e.touches?e.touches[0]:e;if(t)toward(t.clientX,t.clientY)};
addEventListener('mousemove',ptr,{passive:true});addEventListener('touchmove',ptr,{passive:true});addEventListener('touchstart',ptr,{passive:true});
setInterval(()=>{ // idle glances
 if(st==='asleep'||st==='drowsy'||st==='laugh')return;
 if(performance.now()-lastPtr>(st==='bored'?600:3200)){aim((Math.random()-.5)*8,(Math.random()-.3)*6);head.style.transform='rotate('+((Math.random()-.5)*5).toFixed(1)+'deg)'}},1700);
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
