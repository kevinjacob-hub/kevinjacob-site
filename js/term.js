// The command line: pops up over any page (button in the nav, or press `). Commands take you to the pages of this site.
// Needs js/content.js (the text and data). Open/close state and the transcript follow you from page to page.
(()=>{
const SK='kterm-log',OK='kterm-open',TH='kj-term-theme';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const seg=location.pathname.split('/').filter(Boolean).pop()||'index.html';
const PAGE=/\.html$/.test(seg)?seg:/^(index|work|human|trip)$/.test(seg)?seg+'.html':/^games?$/.test(seg)?'games':'index.html';

// ---- the map of this site (also what `tree`, `ls` and `cd` use) ----
const SITE=[
 {f:'index.html',n:'about',d:'who I am',secs:[['about','hello, again']]},
 {f:'work.html',n:'work',d:'experience, projects, skills, résumé',secs:[['experience'],['projects'],['skills'],['resume','résumé']]},
 {f:'human.html',n:'human',d:'faith, bakes, prints, Kevin’s Korner',secs:[['aboutme','about me'],['faith','testimony'],['bakes'],['makes','3D prints'],['korner','Kevin’s Korner'],['off','off the clock']]},
 {f:'trip.html',n:'road trip',d:'a tiny car on a map of everywhere I’ve been',secs:[]},
 {f:'games/',n:'games',d:'party games for your phone',secs:[]}];
const GAMES=['imposter','wavelength','guess','clapback'];
const NAV={about:'index.html#about',home:'index.html',work:'work.html',experience:'work.html#experience',log:'work.html#experience',projects:'work.html#projects',skills:'work.html#skills',resume:'work.html#resume',cv:'work.html#resume',
 human:'human.html',testimony:'human.html#faith',faith:'human.html#faith',story:'human.html#faith',bakes:'human.html#bakes',cheesecake:'human.html#bakes',cheesecakes:'human.html#bakes',breadspace:'human.html#bakes',bread:'human.html#bakes',
 prints:'human.html#makes','3d':'human.html#makes',designs:'human.html#makes',korner:'human.html#korner',rsvp:'human.html#korner',join:'human.html#korner',kk:'human.html#korner',dinner:'human.html#korner',potluck:'human.html#korner',
 off:'human.html#off',interests:'human.html#off',trip:'trip.html',roadtrip:'trip.html','road-trip':'trip.html',drive:'trip.html',map:'trip.html',games:'games/',party:'games/',imposter:'games/imposter.html',wavelength:'games/wavelength.html',guess:'games/guess.html',clapback:'games/clapback.html'};

// ---- the panel ----
const root=document.createElement('section');root.className='kterm';root.hidden=true;root.setAttribute('aria-label','Command line');
root.innerHTML='<div class="kt-bar"><i></i><i></i><i></i><span class="kt-ttl">kevin@site: ~</span><button type="button" class="kt-x" aria-label="Close the command line" title="Close (Esc)">×</button></div>'
 +'<div class="kt-out" id="kt-out" role="log" aria-live="polite"></div>'
 +'<form class="kt-f" id="kt-f" autocomplete="off"><span class="kt-p" id="kt-p"></span><input id="kt-in" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Command" placeholder="try: help, work, tree, grep migration"></form>'
 +'<div class="kt-chips"></div>';
document.body.append(root);
const out=root.querySelector('#kt-out'),inp=root.querySelector('#kt-in'),prm=root.querySelector('#kt-p'),form=root.querySelector('#kt-f');
let LOG=[];try{LOG=JSON.parse(sessionStorage.getItem(SK)||'[]')}catch(_){}
const save=()=>{try{sessionStorage.setItem(SK,JSON.stringify(LOG.slice(-90)))}catch(_){}};
const href=h=>/^(https?:|mailto:)/.test(h);
const line=(t,c,h,keep)=>{const d=document.createElement('div');if(c)d.className=c;
 if(h){const a=document.createElement('a');a.href=h;a.textContent=t;if(href(h)){a.target='_blank';a.rel='noopener'}d.append(a)}else d.textContent=t;
 out.append(d);out.scrollTop=out.scrollHeight;if(!keep){LOG.push([t,c||'',h||'']);if(LOG.length>200)LOG.shift()}return d};
const say=(t,c)=>line(t,c),sayLink=(t,h,n)=>{const d=line(t,'',h);if(n){const s=document.createElement('span');s.className='d';s.textContent='  '+n;d.append(s)}return d};
const prompt=()=>{prm.textContent='visitor@kevin:~/'+(PAGE==='index.html'?'':PAGE.replace(/\.html$|\/$/,''))+'$ '};
const theme=t=>{root.dataset.theme=t;try{localStorage.setItem(TH,t)}catch(_){}};
try{theme(localStorage.getItem(TH)||'ink')}catch(_){theme('ink')}
const setOpen=on=>{root.hidden=!on;document.documentElement.classList.toggle('kt-open',on);
 if(on){document.documentElement.style.setProperty('--kth',root.offsetHeight+'px');prompt();setTimeout(()=>inp.focus({preventScroll:true}),30);
  if(!out.children.length){boot()}}else{inp.blur()}};
const boot=()=>{say('kevin.sh · type help. every command here takes you somewhere on this site.');say('try: work · human · tree · grep migration · pun · trip','d')};
LOG.forEach(([t,c,h])=>line(t,c,h,true));

// ---- navigation: scroll on this page, or go to another page (the terminal comes with you) ----
const goto=(to,label)=>{const [f,h]=to.split('#');
 const here=(f==='index.html'&&PAGE==='index.html')||f===PAGE;
 if(here&&h){const el=document.getElementById(h);if(el){el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});try{history.replaceState(null,'','#'+h)}catch(_){}say('→ '+to,'d');return}}
 if(here&&!h){scrollTo({top:0,behavior:'smooth'});say('you’re already here. scrolled to the top.','d');return}
 say('→ '+to+(label?'  ('+label+')':''),'d');save();try{sessionStorage.setItem(OK,'1')}catch(_){}
 setTimeout(()=>{location.href=to},260)};
const findNav=a=>{a=(a||'').toLowerCase().replace(/^\.?\/+/,'').replace(/\/$/,'').replace(/\.html$/,'').replace(/^#/,'').replace(/\s+/g,'-');return a==='~'||a==='/'||a===''?'index.html':NAV[a]||NAV[a.replace(/-/g,'')]};

// ---- tree / ls, built from the real section list and the content data ----
const kidsOf={experience:()=>EXPERIENCE.map(e=>e.org+' · '+e.role),projects:()=>PROJECTS.flatMap(g=>g.items.map(x=>x.n)),
 bakes:()=>[...BAKES.cakes.map(c=>c.n),BAKES.bs.n],korner:()=>KK.events.map(v=>(v.title||'KK #'+v.n)+(v.date?' ('+v.date+')':'')),
 skills:()=>[],faith:()=>BAPTISM.map(s=>s.h),off:()=>[]};
const tree=()=>{const L=[['kevin/']];
 const items=[...SITE.map(s=>({s})),{x:'resume.pdf'}];
 items.forEach((it,i)=>{const last=i===items.length-1,pre=last?'└── ':'├── ',pad=last?'    ':'│   ';
  if(it.x){L.push([pre+it.x]);return}
  const s=it.s,here=(s.f===PAGE||(s.f==='index.html'&&PAGE==='index.html'));
  L.push([pre+s.f.padEnd(12)+s.d+(here?'   ← you are here':''),s.f]);
  const subs=s.f==='games/'?GAMES.map(g=>[g+'.html','',g]):s.secs.map(([id,l])=>['#'+id+(l&&l!==id?'  '+l:''),id]);
  subs.forEach(([t,id,g],j)=>{const l2=j===subs.length-1,k=(!g&&kidsOf[id]?kidsOf[id]():[]);
   L.push([pad+(l2?'└── ':'├── ')+t,s.f==='games/'?'games/'+t.split('  ')[0]:s.f+'#'+id]);
   k.forEach((x,m)=>L.push([pad+(l2?'    ':'│   ')+(m===k.length-1?'└── ':'├── ')+x]))})});
 L.forEach(([t,h])=>h?line(t,'pre',h):line(t,'pre'))};
const ls=a=>{if(!a){SITE.forEach(s=>say((s.f.padEnd(12))+s.d,'pre'));say('resume.pdf','pre');say('ls <page> lists its sections. cd <name> goes there.','d');return}
 const s=SITE.find(x=>x.n.replace(/ /g,'-')===a.toLowerCase()||x.f.replace(/\.html$|\/$/,'')===a.toLowerCase());
 if(!s)return say('ls: '+a+': no such page. try ls','d');
 if(s.f==='games/')GAMES.forEach(g=>say(g+'.html','pre'));
 else if(!s.secs.length)say('(no sections: '+s.f+' is one page)','d');
 else s.secs.forEach(([id,l])=>say('#'+id.padEnd(12)+(l||''),'pre'))};

// ---- grep: searches the text of every page of this site ----
let INDEX=null;
const buildIndex=async()=>{if(INDEX)return INDEX;const L=[],add=(f,sec,x)=>{x=String(x||'').replace(/\s+/g,' ').trim();if(x)L.push({f,sec,x})};
 for(const s of SITE.filter(p=>/\.html$/.test(p.f))){
  try{const r=await fetch(s.f,{cache:'no-cache'});if(!r.ok)continue;const doc=new DOMParser().parseFromString(await r.text(),'text/html');
   let sec='top';const main=doc.querySelector('main');if(!main)continue;
   const walk=el=>{for(const c of el.children){if(/^(SCRIPT|STYLE|SVG|NAV|FOOTER)$/i.test(c.tagName))continue;
    if(c.tagName==='H2'){sec=c.id||sec;const h=c.cloneNode(true);h.querySelectorAll('small').forEach(x=>x.remove());add(s.f,sec,h.textContent);continue}
    if(c.tagName==='H1'){add(s.f,'top',c.textContent);continue}
    if(/^(P|LI|FIGCAPTION|SUMMARY)$/.test(c.tagName)){add(s.f,sec,c.textContent);continue}
    walk(c)}};walk(main)}catch(_){}}
 const D=(f,sec,x)=>add(f,sec,x);
 EXPERIENCE.forEach(e=>{D('work.html','experience',e.org+' · '+e.role+' · '+e.when);e.pts.forEach(x=>D('work.html','experience',x))});
 PROJECTS.forEach(g=>g.items.forEach(p=>{D('work.html','projects',p.n+': '+p.d);D('work.html','projects',p.meta)}));
 [...SKILLS.strengths,...SKILLS.tools,SKILLS.languages].forEach(x=>D('work.html','skills',x));
 OFF.forEach(x=>D('human.html','off',x));
 BAPTISM.forEach(s=>{D('human.html','faith',s.h);s.p.forEach(x=>D('human.html','faith',x))});COURT.forEach(x=>D('human.html','faith',x));
 BAKES.cakes.forEach(c=>D('human.html','bakes',[c.n,c.meta,c.d].filter(Boolean).join(' · ')));D('human.html','bakes',BAKES.intro);D('human.html','bakes',BAKES.bs.n+' · '+BAKES.bs.d);BAKES.bs.items.forEach(c=>D('human.html','bakes',c.n+(c.d?': '+c.d:'')));
 D('human.html','korner',KK.tagline);KK.corners.forEach(c=>D('human.html','korner',c));KK.events.forEach(v=>D('human.html','korner',[v.title,v.date,v.menu,v.note].filter(Boolean).join(' · ')));
 PINS.forEach(p=>D('trip.html','',p[1]+' ('+({p:'national park',t:'trail or state park',c:'city'}[p[2]]||'place')+')'));
 VERSES.forEach(v=>D('','',[v.t,v.r,v.n].filter(Boolean).join(' ')));
 const seen=new Set();INDEX=L.filter(e=>{const k=e.f+'#'+e.sec+'|'+e.x.toLowerCase();if(seen.has(k))return false;seen.add(k);return true});return INDEX};
const clip=(s,i,n)=>{const a=Math.max(0,i-38),e=Math.min(s.length,i+n+64);return[(a?'…':'')+s.slice(a,i),s.slice(i,i+n),s.slice(i+n,e)+(e<s.length?'…':'')]};
const grep=async raw=>{let q=(raw||'').trim().split(/\s+/).filter(w=>!/^-[a-zA-Z]+$/.test(w)).join(' ');
 if(!q)return say('usage: grep <word>   e.g. grep migration · grep "cheesecake"','d');
 q=q.replace(/^["']|["']$/g,'');let re;
 try{re=/^\/.+\/$/.test(q)?new RegExp(q.slice(1,-1),'i'):new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i')}catch(_){return say('that isn’t a valid pattern.','d')}
 say('searching every page…','d');const idx=await buildIndex();
 const hits=idx.filter(e=>re.test(e.x));
 if(!hits.length)return say('no matches for “'+q+'”.','d');
 const files=new Set(hits.map(h=>h.f||'verse'));
 hits.slice(0,10).forEach(h=>{const m=re.exec(h.x),[a,b,c]=clip(h.x,m.index,m[0].length),loc=h.f?h.f+(h.sec?'#'+h.sec:''):'verse';
  const d=document.createElement('div');d.className='gr';
  const l=h.f?document.createElement('a'):document.createElement('span');l.className='loc';l.textContent=loc;if(h.f)l.href=h.f+(h.sec?'#'+h.sec:'');
  const t=document.createElement('span');t.append(' ',a);const mk=document.createElement('mark');mk.textContent=b;t.append(mk,c);d.append(l,t);out.append(d);out.scrollTop=out.scrollHeight;
  LOG.push([loc+'  '+a+b+c,'gr',h.f?h.f+(h.sec?'#'+h.sec:''):''])});
 say((hits.length>10?(hits.length-10)+' more. narrow it down. ':'')+hits.length+' match'+(hits.length>1?'es':'')+' in '+files.size+' place'+(files.size>1?'s':'')+'. click a location to go there.','d')};

// ---- the commands ----
let ask=null,punBag=[],verseBag=[];
const send=async(subject,fields)=>{if(!KK.endpoint)return false;const body={_subject:subject,_template:'table',_captcha:'false',_honey:'',...fields};
 if(/@/.test(fields.contact||''))body.email=fields.contact;
 const r=await fetch(KK.endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)});if(!r.ok)return false;
 let j=null;try{j=await r.json()}catch(_){}return !(j&&(j.success===false||j.success==='false'))};
const sendOrDraft=async(subject,fields,okMsg)=>{say('sending…','d');let ok=false;try{ok=await send(subject,fields)}catch(_){}
 if(ok)return say(okMsg);say('couldn’t send that from here, so nothing has been sent yet. you can email it instead:','d');
 sayLink('open an email draft','mailto:'+EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(Object.entries(fields).map(([k,v])=>k+': '+v).join('\n')))};
const askContact=(subject,fields,okMsg)=>{say('add your name or how I can reach you (optional, press enter to skip):','d');
 ask=v=>{const c=v.trim().slice(0,120);if(c.toLowerCase()==='cancel'){say('cancelled. nothing was sent.','d');return}sendOrDraft(subject,{...fields,contact:c||'(none given)'},okMsg)}};
const THEMES=['ink','paper','matrix','amber'];
const CMD={
 help:()=>{[['go','about · work · human · trip · games · home   (or cd <name>)'],['jump to','experience · projects · skills · resume · testimony · bakes · prints · korner · off'],
  ['find','tree · ls [page] · grep <word> · random · stats'],['about me','whoami · neofetch · hire · email · linkedin · instagram'],['faith','verse · pray · church · going · invite'],
  ['fun','pun · bake · print · skin [name] · theme [name] · annyeong · hangul'],['also','history · clear · date · echo · exit (or Esc)']].forEach(([k,v])=>say(k.padEnd(9)+v,'pre'));say('Tab completes. ↑ ↓ recalls what you typed.','d')},
 ls:a=>ls(a),tree:()=>tree(),grep:(a,raw)=>grep(raw),
 cd:a=>{const t=findNav(a);if(!a)return goto('index.html');if(!t)return say('cd: '+a+': no such page or section. try ls or tree','d');goto(t)},
 pwd:()=>say(location.origin+'/'+(PAGE==='index.html'?'':PAGE)),
 whoami:()=>say('visitor. nice to meet you.'),
 neofetch:()=>{say('kevin@seattle','u');say('-------------','d');NEOFETCH.forEach(([k,v])=>say(k.padEnd(9)+v,'pre'))},
 stats:()=>{const by=k=>PINS.filter(p=>p[2]===k).length,projects=PROJECTS.reduce((n,g)=>n+g.items.length,0),nights=KK.events.filter(v=>v.date).length;
  [['pages',SITE.length+' (+ '+GAMES.length+' games)'],['roles on the résumé',EXPERIENCE.length],['projects',projects],['national parks',by('p')],['trails and state parks',by('t')],['cities',by('c')],['pins total',PINS.length],['countries','4 (US, India, China, South Korea)']]
  .concat(nights?[['Kevin’s Korner nights',nights]]:[]).forEach(([k,v])=>say(String(k).padEnd(24)+v,'pre'))},
 hire:()=>{say('Kevin Jacob · Digital Product Manager, Orders & Fulfillment · Seattle, WA');
  say('5+ years across logistics, ecommerce fulfillment, vendor operations and returns. I turn manual, fragmented processes into automated, measurable ones.','d');
  ['MercuryGate migration, ~$250K annual contract savings','ProShip rate shopping, $700K+ estimated annual savings','Digital Branch Orders, ~$500K processed in one month'].forEach(x=>say('[ship] '+x));
  sayLink('resume.pdf',RESUME);CMD.email();CMD.linkedin()},
 email:()=>{sayLink(EMAIL,'mailto:'+EMAIL);try{navigator.clipboard.writeText(EMAIL).then(()=>say('(copied to clipboard)','d'),()=>{})}catch(_){}},
 linkedin:()=>sayLink('linkedin.com/in/kevin--jacob',LINKEDIN),instagram:()=>sayLink('@Kevin_nose_all',INSTAGRAM),
 contact:()=>{say('Seattle, WA');CMD.email();CMD.linkedin();CMD.instagram()},
 random:()=>{const ks=['work.html#experience','work.html#projects','human.html#bakes','human.html#faith','human.html#korner','human.html#off','trip.html','games/'];goto(ks[Math.floor(Math.random()*ks.length)],'random')},
 pun:()=>{if(!punBag.length)punBag=PUNS.map((_,i)=>i).sort(()=>Math.random()-.5);say(PUNS[punBag.pop()])},
 bake:()=>say('preheating to 220°C ... proofing ... done. smells great.'),print:()=>say('slicing ... layer 240/240 ... first layer looked perfect.'),
 verse:()=>{if(!verseBag.length)verseBag=VERSES.map((_,i)=>i).sort(()=>Math.random()-.5);const v=VERSES[verseBag.pop()];if(v.t){say('“'+v.t+'”');say('— '+v.r+' (KJV)','d')}else say(v.r+' (whole chapter)');if(v.n)say(v.n,'d')},
 pray:(a,raw)=>{const go=t=>{t=(t||'').trim().slice(0,1500);if(!t){say('nothing sent.','d');return}askContact('Prayer request',{request:t,sent:new Date().toString()},'sent. I’ll pray for you. 🙏')};
  say('praying for you. if there’s something on your heart, tell me and I’ll pray for it too.');if(raw)return go(raw);
  say('type your prayer request and press enter. it goes to me by email, and nothing is posted on the site. (type cancel to stop)','d');
  ask=v=>{if(v.trim().toLowerCase()==='cancel'){say('cancelled. nothing was sent.','d');return}go(v)}},
 going:()=>{say('love it. tell me your name so I can save you a seat:','d');
  ask=v=>{const n=v.trim().slice(0,60);if(!n||n.toLowerCase()==='cancel'){say('cancelled. nothing was sent.','d');return}
   say('and how can I reach you? (phone or email, optional, press enter to skip)','d');
   ask=w=>{const c=w.trim().slice(0,120);if(c.toLowerCase()==='cancel'){say('cancelled. nothing was sent.','d');return}
    sendOrDraft('Joining you at church this Sunday',{name:n,contact:c||'(none given)',sent:new Date().toString()},'sent. Kevin will send you the details. see you Sunday!')}}},
 church:()=>{const c=CHURCH;say('Join me this Sunday at '+c.name+'!');if(c.when)say('when   '+c.when,'pre');if(c.where)say('where  '+c.where,'pre');
  if(!c.when&&!c.where)say('message me and I’ll send the time and place, and save you a seat.','d');if(c.note)say(c.note);say('coming? type: going','pre');if(c.url)sayLink(c.url.replace(/^https?:\/\//,''),c.url)},
 invite:()=>{say('you’re invited. two ways to join me:');say('1. church, this Sunday   type: church','pre');say('2. Kevin’s Korner dinner   type: korner'+(KK.next&&KK.next.when?'  (next: '+KK.next.when+')':''),'pre');say('come with a friend, or come alone and leave with a few.','d')},
 rm:a=>/^-(rf|fr)\s+sin\/?$/.test(a||'')?(say('rm: cannot remove ‘sin’: Permission denied','pre'),say('only Jesus can do that. (1 John 1:9)','d')):say('rm: permission denied. this site is read-only.','d'),
 annyeong:()=>{say('안녕하세요! 환영합니다!');say('(annyeonghaseyo, hwanyeonghamnida: hello, welcome!)','d');say('the road trip has a big drivable South Korea: type trip','d')},
 hangul:()=>{say('한글 (Hangul), the Korean alphabet. King Sejong made it in 1446.');say('consonants  ㄱ g  ㄴ n  ㄷ d  ㄹ r/l  ㅁ m  ㅂ b  ㅅ s  ㅇ ng  ㅈ j  ㅊ ch  ㅋ k  ㅌ t  ㅍ p  ㅎ h','pre');say('vowels      ㅏ a  ㅓ eo  ㅗ o  ㅜ u  ㅡ eu  ㅣ i','pre');say('stack them in blocks: ㅎ + ㅏ + ㄴ = 한,  ㄱ + ㅡ + ㄹ = 글','d')},
 skin:a=>{const L=window.SKIN?SKIN.list:[];if(!a||a==='list')return say('site themes: '+L.join('  ')+'   (now: '+(window.SKIN?SKIN.get():'?')+')  ·  try: skin christmas');if(!L.includes(a))return say('no such site theme: '+a,'d');SKIN.set(a);say('site theme: '+a+(a==='christmas'?'  🎄 ho ho ho':''))},
 theme:a=>{if(!a||a==='list'||a==='ls')return say('terminal themes: '+THEMES.join('  ')+'   (the current one is '+root.dataset.theme+')');
  if(!THEMES.includes(a))return say('no such theme: '+a+'. try: '+THEMES.join(', '),'d');theme(a);say('theme: '+a)},
 clear:()=>{out.textContent='';LOG=[];save()},
 history:()=>{H.forEach((h,i)=>say(String(i+1).padStart(3)+'  '+h,'pre'))},
 date:()=>say(new Date().toString()),echo:(a,raw)=>say(raw||''),
 sudo:a=>a==='hire'?(say('permission granted.','u'),CMD.hire()):say('nice try.','d'),
 exit:()=>setOpen(false)};
CMD['안녕']=CMD['안녕하세요']=CMD.annyeong;CMD['한글']=CMD.hangul;CMD.quit=CMD.close=CMD.q=CMD.exit;CMD.mail=CMD.email;CMD.insta=CMD.ig=CMD.instagram;CMD.goto=CMD.open=CMD.cd;CMD.find=CMD.grep;CMD.dir=CMD.ls;
Object.keys(NAV).forEach(k=>{if(!CMD[k]){CMD[k]=()=>goto(NAV[k])}});
CMD.about=()=>goto('index.html#about');
CMD.home=()=>goto('index.html');
CMD.resume=()=>{sayLink('resume.pdf',RESUME,'(the PDF)');goto('work.html#resume')};
CMD.cv=CMD.resume;
const NAMES=Object.keys(CMD).filter(k=>/^[a-z0-9-]+$/i.test(k)).sort();

// ---- input ----
const H=[];let hi=0;
const run=raw=>{const t=raw.trim();line('visitor@kevin:~$ '+raw,'u');if(!t)return;H.push(t);hi=H.length;
 const [c,...rest]=t.split(/\s+/),a=rest.join(' ').toLowerCase(),r=rest.join(' ');
 const f=Object.hasOwn(CMD,c.toLowerCase())?CMD[c.toLowerCase()]:null;
 if(!f){say(c+': command not found. type help','d');return}
 try{const x=f(a,r);if(x&&x.catch)x.catch(()=>say('something went wrong with that one.','d'))}catch(e){say('something went wrong with that one.','d')}};
form.addEventListener('submit',e=>{e.preventDefault();const v=inp.value;inp.value='';
 if(ask){const f=ask;ask=null;line('> '+v,'u');f(v);return}run(v)});
inp.addEventListener('keydown',e=>{
 if(e.key==='ArrowUp'){e.preventDefault();if(hi>0)inp.value=H[--hi]||''}
 else if(e.key==='ArrowDown'){e.preventDefault();hi=Math.min(H.length,hi+1);inp.value=H[hi]||''}
 else if(e.key==='Tab'){e.preventDefault();const v=inp.value;if(!v||/\s/.test(v)){const w=v.split(/\s+/).pop();if(/^(cd|open|goto|ls)\s/.test(v)){const m=Object.keys(NAV).filter(k=>k.startsWith(w));if(m.length===1)inp.value=v.slice(0,v.length-w.length)+m[0]}return}
  const m=NAMES.filter(n=>n.startsWith(v.toLowerCase()));if(m.length===1)inp.value=m[0]+' ';else if(m.length>1)say(m.join('  '),'d')}
 else if(e.key==='`'){e.preventDefault();setOpen(false)}});
root.querySelector('.kt-x').onclick=()=>setOpen(false);
const chips=root.querySelector('.kt-chips');
['help','work','human','trip','games','tree','pun','random'].forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.onclick=()=>{run(c);inp.focus({preventScroll:true})};chips.append(b)});
root.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&!href(a.getAttribute('href'))&&!e.metaKey&&!e.ctrlKey){e.preventDefault();
 const u=a.getAttribute('href');goto(u)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!root.hidden){setOpen(false);return}
 const t=e.target,typing=t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable);
 if(e.key==='`'&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();location.href='hacker.html'}});
addEventListener('pagehide',save);
addEventListener('resize',()=>{if(!root.hidden)document.documentElement.style.setProperty('--kth',root.offsetHeight+'px')});

// the button in the nav
const nav=document.querySelector('.nav');
if(nav){const b=document.createElement('button');b.type='button';b.className='hk';b.textContent='>_ hacker mode';b.title='Switch to the original terminal-style site, with me in it (shortcut: `)';b.onclick=()=>{location.href='hacker.html'};nav.append(b)}
window.KTERM={open:()=>setOpen(true),close:()=>setOpen(false),run};
try{if(sessionStorage.getItem(OK)==='1'){sessionStorage.removeItem(OK);setOpen(true)}}catch(_){}
})();
