// A hand-drawn Kevin. Eyes follow the pointer, he blinks, gets bored, yawns, nods off and sleeps when you stop moving,
// and wakes up startled when you come back. Click or tap him for a laugh.
// The face is plain SVG: change the colors in the three variables below (or redraw the paths) to make it look more like Kevin.
(()=>{
const svg=document.getElementById('face'),say=document.getElementById('face-say');
if(!svg)return;
const SKIN='#d09770',HAIR='#2a2018',SUIT='#3f4fa8',INK='#1f1d1a',ACC='#e4472b',IRIS='#2b180f';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

svg.setAttribute('viewBox','0 0 320 350');svg.setAttribute('role','img');svg.setAttribute('aria-label','A hand-drawn cartoon of Kevin. Move the pointer and his eyes follow it; leave it alone and he falls asleep.');
svg.innerHTML=`
<defs><filter id="rough" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence id="turb" type="fractalNoise" baseFrequency="0.032" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="3.4"/></filter></defs>
<g filter="url(#rough)" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
 <g id="body" style="transform-origin:160px 350px">
  <path d="M140 226 L140 268 Q160 282 180 268 L180 226" fill="${SKIN}"/>
  <path d="M126 262 Q160 284 194 262 L198 352 L122 352 Z" fill="#fffdf8"/>
  <g stroke-width="0"><ellipse cx="140" cy="284" rx="5" ry="2.6" transform="rotate(30 140 284)" fill="#e8832a" stroke="none"/><ellipse cx="152" cy="300" rx="5" ry="2.6" transform="rotate(-40 152 300)" fill="#3d7a5a" stroke="none"/><ellipse cx="166" cy="288" rx="5" ry="2.6" transform="rotate(60 166 288)" fill="#8aa0b5" stroke="none"/><ellipse cx="178" cy="306" rx="5" ry="2.6" transform="rotate(-20 178 306)" fill="#e8832a" stroke="none"/><ellipse cx="146" cy="320" rx="5" ry="2.6" transform="rotate(70 146 320)" fill="#3d7a5a" stroke="none"/><ellipse cx="160" cy="332" rx="5" ry="2.6" transform="rotate(10 160 332)" fill="#8aa0b5" stroke="none"/><ellipse cx="172" cy="342" rx="5" ry="2.6" transform="rotate(-50 172 342)" fill="#e8832a" stroke="none"/><ellipse cx="140" cy="340" rx="5" ry="2.6" transform="rotate(40 140 340)" fill="#8aa0b5" stroke="none"/><ellipse cx="184" cy="330" rx="5" ry="2.6" transform="rotate(25 184 330)" fill="#3d7a5a" stroke="none"/><ellipse cx="134" cy="306" rx="5" ry="2.6" transform="rotate(-60 134 306)" fill="#e8a02a" stroke="none"/><ellipse cx="188" cy="292" rx="5" ry="2.6" transform="rotate(15 188 292)" fill="#3d7a5a" stroke="none"/><ellipse cx="156" cy="274" rx="5" ry="2.6" transform="rotate(-10 156 274)" fill="#e8832a" stroke="none"/></g>
  <path d="M143 272 Q160 288 177 272" stroke="#d9a521" stroke-width="2"/>
  <path d="M52 352 C56 294 90 268 128 262 L142 300 L132 352 Z" fill="${SUIT}"/>
  <path d="M268 352 C264 294 230 268 192 262 L178 300 L188 352 Z" fill="${SUIT}"/>
  <path d="M128 262 L150 292"/><path d="M192 262 L170 292"/>
 </g>
 <g id="head" style="transform-origin:160px 250px">
  <ellipse cx="95" cy="156" rx="11" ry="19" fill="${SKIN}"/><ellipse cx="225" cy="156" rx="11" ry="19" fill="${SKIN}"/>
  <path d="M96 138 C96 80 125 54 160 54 C196 54 224 80 224 138 C224 192 204 248 160 252 C116 248 96 192 96 138 Z" fill="${SKIN}"/>
  <path d="M93 134 C84 76 116 38 164 34 C212 30 244 62 233 130 C229 106 220 94 204 86 C184 74 158 80 136 92 C112 102 98 112 93 134 Z" fill="${HAIR}"/>
  <path d="M140 52 C158 40 184 40 204 52" stroke-width="2.5"/><path d="M196 36 Q214 20 232 30" stroke-width="3"/><path d="M110 84 Q128 66 150 62" stroke-width="2.5"/>
  <g fill="${INK}" fill-opacity=".32" stroke="none"><circle cx="128" cy="206" r="1.3"/><circle cx="136" cy="214" r="1.3"/><circle cx="146" cy="222" r="1.3"/><circle cx="160" cy="228" r="1.3"/><circle cx="174" cy="222" r="1.3"/><circle cx="184" cy="214" r="1.3"/><circle cx="192" cy="206" r="1.3"/><circle cx="122" cy="196" r="1.3"/><circle cx="198" cy="196" r="1.3"/><circle cx="140" cy="232" r="1.3"/><circle cx="152" cy="236" r="1.3"/><circle cx="168" cy="236" r="1.3"/><circle cx="180" cy="232" r="1.3"/><circle cx="132" cy="222" r="1.3"/><circle cx="188" cy="222" r="1.3"/><circle cx="150" cy="200" r="1.3"/><circle cx="170" cy="200" r="1.3"/><circle cx="160" cy="238" r="1.3"/></g>
  <ellipse cx="113" cy="178" rx="11" ry="6" fill="#d9715f" fill-opacity=".3" stroke="none"/><ellipse cx="207" cy="178" rx="11" ry="6" fill="#d9715f" fill-opacity=".3" stroke="none"/>
  <path class="brow" id="bl" d="M113 118 Q132 104 153 114" stroke="${HAIR}" stroke-width="8"/><path class="brow" id="br" d="M167 114 Q188 104 207 118" stroke="${HAIR}" stroke-width="8"/>
  <g class="eye" id="el" style="transform-origin:134px 143px"><ellipse cx="134" cy="143" rx="14" ry="13" fill="#fff"/><g class="pup"><circle cx="134" cy="143" r="8" fill="${IRIS}" stroke="none"/><circle cx="136.6" cy="140.4" r="2.4" fill="#fff" stroke="none"/></g></g>
  <g class="eye" id="er" style="transform-origin:186px 143px"><ellipse cx="186" cy="143" rx="14" ry="13" fill="#fff"/><g class="pup"><circle cx="186" cy="143" r="8" fill="${IRIS}" stroke="none"/><circle cx="188.6" cy="140.4" r="2.4" fill="#fff" stroke="none"/></g></g>
  <g id="shut" opacity="0"><path d="M119 145 Q134 156 149 145"/><path d="M171 145 Q186 156 201 145"/></g>
  <g id="joy" opacity="0"><path d="M119 148 Q134 133 149 148"/><path d="M171 148 Q186 133 201 148"/></g>
  <path d="M160 146 Q150 178 166 182" stroke-width="3.4"/>
  <path id="mouth" d="M132 198 Q160 228 188 198 Q160 204 132 198 Z" fill="#fff"/>
  <path id="tongue" d="M149 218 Q160 208 171 218 Q160 232 149 218Z" fill="#e4776b" stroke="none" opacity="0"/>
 </g>
</g>
<g id="fx" font-family="Caveat,cursive" font-weight="700" fill="${INK}" stroke="none">
 <circle id="bub" cx="152" cy="184" r="15" fill="#fff" fill-opacity=".75" stroke="${INK}" stroke-width="2" opacity="0"/>
 <g id="zz" opacity="0"><text class="z" x="236" y="86" font-size="44">z</text><text class="z" x="258" y="56" font-size="34" style="animation-delay:.9s">z</text><text class="z" x="276" y="30" font-size="26" style="animation-delay:1.8s">z</text></g>
 <text id="bang" x="160" y="26" text-anchor="middle" font-size="60" fill="${ACC}" opacity="0">!</text>
 <text id="ques" x="262" y="76" text-anchor="middle" font-size="56" fill="${ACC}" opacity="0">?</text>
</g>`;

const $=s=>svg.querySelector(s),eyes=[$('#el'),$('#er')],pups=svg.querySelectorAll('.pup'),brows=[$('#bl'),$('#br')];
const head=$('#head'),body=$('#body'),mouth=$('#mouth'),tongue=$('#tongue'),shut=$('#shut'),joy=$('#joy'),zz=$('#zz'),bub=$('#bub'),bang=$('#bang'),ques=$('#ques');
const MOUTH={smile:'M132 198 Q160 228 188 198 Q160 204 132 198 Z',flat:'M145 206 Q160 203 175 206',yawn:'M140 190 Q160 248 180 190 Q160 182 140 190 Z',laugh:'M134 190 Q160 184 186 190 Q182 230 160 230 Q138 230 134 190 Z',
 sleep:'M149 203 Q160 215 171 203 Q160 206 149 203 Z',wow:'M152 197 a8 11 0 1 0 16 0 a8 11 0 1 0 -16 0 Z',drowsy:'M144 204 Q160 210 176 204'};
const SAY={awake:'hi, i’m kevin.',bored:'…you still there?',yawn:'*yaaaawn*',drowsy:'just resting my eyes…',asleep:'zzz… zzz…',wake:'oh! i’m up! i’m up!',back:'hi again.'};
const LAUGH=['hehe!','that tickles','ok ok ok…','stahp 😂','are you counting?'];

let st='awake',hold=0,pokes=0,pokeAt=0,li=0,look=[0,0],lastPtr=0,cur=[0,0];
const fx=(el,on)=>{el.setAttribute('opacity',on?1:0)};
const apply=(s)=>{
 const m=s==='laugh'?'laugh':s==='yawn'?'yawn':s==='asleep'?'sleep':s==='wake'?'wow':s==='drowsy'?'drowsy':s==='bored'?'flat':'smile';
 mouth.setAttribute('d',MOUTH[m]);mouth.setAttribute('fill',m==='laugh'||m==='yawn'||m==='sleep'||m==='wow'?'#6f2a2a':m==='smile'?'#fff':'none');
 tongue.setAttribute('opacity',m==='laugh'||m==='yawn'?1:0);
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
