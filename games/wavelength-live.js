/* Wavelength, live version. Each round one player gets a secret number on their phone and types a clue.
   Everyone else guesses the number on their own phone. The host's device runs the rounds and keeps score. */
import{run,$,esc,rnd,pick,shuffle,ls,setView,holdCard}from'./roomkit.js';
import{top,timeout}from'./net.js';
import{sfx}from'./sfx.js';
import{put,timerHtml,paintTimer,confetti,endOf,countUp}from'./fun.js';
const PACKS=WL_PACKS,CUSTOM='Your own scale',RPACK='Random from selected packs',SETKEY='kj-wavelength-live-settings',PTS=[3,2,1];
const SECS=[0,30,45,60,90],GRACE=3200;
/* GRACE: after the clue timer ends the host waits a few seconds so the clue-giver's phone can send what is typed */
const S=Object.assign({rounds:6,secs:45,packs:['Classic'],topic:RPACK,lo:'',hi:'',pr:''},ls.get(SETKEY)||{});
const N=x=>Number(x)||0;
const pos=n=>((n-1)/9*100)+'%';
function scale(sp,marks){
 let h='<div class="sbar" aria-hidden="true">';
 for(let i=1;i<=10;i++)h+='<i style="left:'+pos(i)+'"></i>';
 (marks||[]).forEach(m=>{h+='<b class="'+m.c+'" style="left:'+pos(m.v)+(m.top?';top:-48px':'')+'">'+esc(m.l)+'</b>'});
 return'<div class="spec"><div class="pr">'+esc(sp.prompt)+'</div>'+h+'</div><div class="ends"><span class="u">1 &middot; '+esc(sp.lo)+'</span><span class="a">10 &middot; '+esc(sp.hi)+'</span></div></div>';
}
/* one shared team score: every guesser's points (3 bullseye, 2 off by one, 1 off by two) go to the whole team */
const teamOf=G=>({pts:G.gp||0,max:G.gmax||0,pct:G.gmax?Math.round(G.gp/G.gmax*1000)/10:0,sr:G.sr||0});
const teamHtml=(t,final)=>t&&t.sr?'<div class="ctr tscore"><div class="d">'+(final?'final team score':'team score')+'</div><div class="a" style="font-size:clamp(34px,11vw,56px);font-weight:700;line-height:1.15"><span data-to="'+N(t.pts)+'">0</span> <span class="d" style="font-size:.4em;font-weight:400">of '+N(t.max)+'</span></div><div class="d"><span data-to="'+N(t.pct)+'" data-dec="1">0</span>% accuracy</div></div>':'<p class="ctr d">team score: 0 so far</p>';
const rowsHtml=(rows,me)=>'<div class="wrows">'+rows.map((x,i)=>'<div class="wr p'+N(x.p)+(x.u===me?' me':'')+'" style="animation-delay:'+i*90+'ms"><span>'+esc(x.n)+'<span class="g">guessed '+N(x.g)+'</span></span><b>+'+N(x.p)+'</b></div>').join('')+'</div>';
const verdict=r=>{const n=r.rows.length,b=r.rows.filter(x=>N(x.p)===3).length;
 if(!n)return{t:'no guesses. awkward.',bad:1};
 if(b===n&&n>1)return{t:'PERFECT! everybody nailed it 🎯',all:1};
 if(b)return{t:'BULLSEYE! 🎯'+(b>1?' x'+b:'')};
 if(!N(r.rp))return{t:'nobody was close. yikes. 😬',bad:1};
 return{t:'so close! +'+N(r.rp)+' for the team'};};
const quips=['Somewhere, a very clever clue is brewing…','Spin up those brain cells.','Mind-reading in progress.','The vibes are being gathered.'];
const validG=v=>{const n=parseInt(v,10);return n>=1&&n<=10&&String(n)===String(v).trim()?n:0};

/* ---------- host engine ---------- */
function specFor(st,G){
 if(st.topic===CUSTOM)return{name:'Custom',prompt:(st.pr||'').trim()||'Give a clue',lo:(st.lo||'').trim(),hi:(st.hi||'').trim()};
 const packs=(st.packs||['Classic']).filter(k=>PACKS[k]),all=(packs.length?packs:['Classic']).flatMap(k=>PACKS[k]);
 let s;
 if(st.topic===RPACK||!all.some(x=>x[0]===st.topic)){const fresh=all.filter(x=>!G.used.includes(x[0]));s=pick(fresh.length?fresh:all);G.used.push(s[0])}
 else s=all.find(x=>x[0]===st.topic);
 return{name:s[0],prompt:s[1],lo:s[2],hi:s[3]};
}
async function beginRound(H){
 const G=H.G,pl=H.PL,n=G.order.length;
 let giver=null;
 for(let k=0;k<n&&!giver;k++){const u=G.order[(G.r+k)%n];if(pl[u]&&pl[u].on!==false)giver=u}
 if(!giver)throw new Error('no one is online.');
 const st=H.SET&&H.SET.rounds?H.SET:{topic:S.topic,packs:S.packs,lo:S.lo,hi:S.hi,pr:S.pr};
 const spec=specFor(st,G);let num;do{num=1+rnd(10)}while(num===G.num);
 G.giver=giver;G.num=num;G.spec=spec;G.proc=null;G.lastgn=-1;G.step=(G.step||0)+1;G.deadline=G.secs?Date.now()+G.secs*1000:0;
 const upd={status:'playing',reveal:null,votes:null,guesses:null,inputs:null,public:{round:G.r+1,rounds:G.rounds,phase:'clue',giverUid:giver,giverName:pl[giver].name,spec,clue:null,gn:0,team:teamOf(G),step:G.step,dur:G.secs||0,endsAt:G.deadline||null,flush:null}};
 Object.keys(pl).forEach(u=>{upd['secret/'+u]=u===giver?{n:num,r:G.r+1}:null});
 H.saveG();
 await H.update(upd);
}
async function reveal(H){
 const G=H.G,pl=H.PL;if(!G||H.STATUS!=='playing')return;
 const rows=[];
 Object.keys(H.GUESSES).forEach(u=>{
  if(u===G.giver||!pl[u])return;
  const g=validG(H.GUESSES[u]);if(!g)return;
  if(!G.scores[u])G.scores[u]={n:pl[u].name};
  const d=Math.abs(G.num-g),p=PTS[d]||0;rows.push({u,n:pl[u].name||G.scores[u].n,g,p});
 });
 const rp=rows.reduce((a,r)=>a+r.p,0);
 if(rows.length){G.gp=(G.gp||0)+rp;G.gmax=(G.gmax||0)+rows.length*3;G.sr=(G.sr||0)+1}
 const avg=rows.length?rows.reduce((a,r)=>a+r.g,0)/rows.length:null;
 G.proc='end';H.saveG();
 await H.update({status:'revealed',reveal:{target:G.num,spec:G.spec,clue:H.PUB.clue,giver:(pl[G.giver]&&pl[G.giver].name)||G.scores[G.giver].n,rp,rows:rows.map(r=>({u:r.u,n:r.n,g:r.g,p:r.p})),avg,round:G.r+1,rounds:G.rounds,team:teamOf(G),last:G.r+1>=G.rounds}});
}
/* end the game and, for games of 3+ scored rounds, save the team's result to the hall of fame (ranked by accuracy, so team size doesn't matter) */
async function finish(H){
 const G=H.G,names=Object.values(G.scores).map(x=>x.n),t=teamOf(G),sr=t.sr;
 await H.update({status:'done',reveal:null,'public/team':t,'public/names':names.join(', ').slice(0,200),'public/rank':null,'public/record':null});
 if(!G.saved&&sr>=3&&names.length>=3&&names.length<=12){
  G.saved=true;H.saveG();
  const r=Math.round(t.pct*10)*20+Math.min(sr,15);let rank=null,record=null;
  try{const rows=await timeout(H.B.top('leaderboard/wavelength','r',20));rank=1+rows.filter(x=>N(x.r)>r).length;if(rank>20)rank=0;record=rows.length?N(rows[0].pct):null}catch(e){}
  try{
   await H.B.set('leaderboard/wavelength/'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),{r,pct:t.pct,rounds:Math.min(sr,15),n:names.length,players:names.join(', ').slice(0,120),t:H.B.stamp()});
   if(rank!=null)await H.update({'public/rank':rank,'public/record':record});
  }catch(e){console.warn('could not save to the hall of fame',e)}
 }
}
const accHtml=p=>{const t=p.team;if(!t||!t.sr)return'';
 const rec=p.record!=null?' <span class="d">(record: '+N(p.record)+'%)</span>':'';
 const m=p.rank>0?(p.rank===1?'<b class="a">★ new top score!</b>':'<b class="a">#'+N(p.rank)+'</b> on the scoreboard'+rec):p.rank===0?'<span class="d">Not in the top 20 yet</span>'+rec:t.sr>=3?'':'<span class="d">Games of 3+ scored rounds go on the scoreboard.</span>';
 return m?'<p class="ctr">'+m+'</p>':''};
/* the top score and the scoreboard on the home page (and the record to beat in the lobby) */
async function loadFame(){
 const el=$('#lb');if(!el)return;
 const tb=$('#topscore'),rc=$('#rec');
 try{
  const rows=await timeout(top('leaderboard/wavelength','r',20)),t=rows[0];
  if(tb)tb.innerHTML=t?'<span class="d">★ top team score</span><br><b class="a" style="font-size:36px">'+esc(t.pct)+'%</b> <span class="d">'+esc(t.players)+' · '+esc(t.rounds)+' rounds</span>':'<span class="d">★ top team score</span><br><b class="a">none yet, be the first</b>';
  if(rc)rc.innerHTML=t?'top score to beat: <b class="a">'+esc(t.pct)+'%</b>':'';
  el.innerHTML=rows.length?'<ol class="log" style="padding-left:24px">'+rows.map(x=>'<li><b class="a">'+esc(x.pct)+'%</b> '+esc(x.players)+' <span class="d">· '+esc(x.rounds)+' rounds · '+esc(new Date(x.t).toLocaleDateString(undefined,{month:'short',day:'numeric'}))+'</span></li>').join('')+'</ol>':'no games saved yet. be the first.';
 }catch(e){if(tb)tb.innerHTML='<span class="d">★ top team score</span><br><span class="d">not available right now</span>';el.textContent='the scoreboard isn’t available right now.'}
}
const tbtn=$('#topbtn');if(tbtn)tbtn.onclick=()=>{const w=$('#lbwrap');w.hidden=!w.hidden;tbtn.setAttribute('aria-expanded',String(!w.hidden));$('#topmore').textContent=w.hidden?'tap for the top 20 ▾':'hide ▴'};
/* clue is in (typed, or said out loud): start the guessing step, with its own timer */
async function toGuess(H,clue){
 const G=H.G;G.proc='c';G.step=(G.step||0)+1;
 const gs=G.secs?Math.max(20,Math.round(G.secs*.75)):0;G.deadline=gs?Date.now()+gs*1000:0;H.saveG();
 await H.update({'public/phase':'guess','public/clue':clue,'public/step':G.step,'public/dur':gs,'public/endsAt':G.deadline||null});
}
/* timers: no clue in time means it was said out loud; guessing out of time reveals the number */
function tick(H){
 const G=H.G,pub=H.PUB;
 if(!G||H.STATUS!=='playing'||pub.round!==G.r+1||G.proc==='end'||!G.deadline)return;
 const now=Date.now();
 if(pub.phase==='clue'&&G.proc!=='c'&&now>=G.deadline+GRACE)toGuess(H,'(clue said out loud)').catch(H.fail);
 else if(pub.phase==='guess'&&now>=G.deadline+1500)reveal(H).catch(H.fail);
}
async function process(H){
 const G=H.G,pub=H.PUB;
 if(!G||H.STATUS!=='playing'||pub.round!==G.r+1||G.proc==='end')return;
 if(pub.phase==='clue'){
  const c=(H.INPUTS[G.giver]||'').trim();
  if(!c||G.proc==='c')return;
  await toGuess(H,c);
 }else if(pub.phase==='guess'){
  const pl=H.PL,gu=Object.keys(G.scores).filter(u=>u!==G.giver&&pl[u]&&pl[u].on!==false&&validG(H.GUESSES[u])),gn=gu.length,gd=gu.map(u=>pl[u].name),k=gn+'|'+gd.join(',');
  if(k!==G.lastgn){G.lastgn=k;await H.update({'public/gn':gn,'public/gd':gd})}
 }
}

/* ---------- lively extras: count-ups, sounds, timers ---------- */
const putc=(el,h)=>{if(el&&el._h!==h){put(el,h);countUp(el)}};
let HH=null,PP=null,seenG=new Set(),sentClue='',hostKey=null,lastGn=0,tickStep=-1,tickSec=-1,phKey=null,buzzed=-1;
function hostSounds(pub,st,rev){
 const key=st+'|'+(pub.round||0)+'|'+pub.phase+'|'+(pub.step||0)+(rev?'|r'+rev.round:'');
 if(hostKey===key){if(N(pub.gn)>lastGn)sfx.play('pop');lastGn=N(pub.gn);return}
 const first=hostKey===null;hostKey=key;lastGn=N(pub.gn);seenG=new Set();
 if(first){if(st==='playing'&&pub.phase==='clue'&&N(pub.round)===1)sfx.play('start');return}
 if(st==='done'){sfx.play('over');confetti(140);return}
 if(st==='revealed'&&rev){const v=verdict(rev);
  if(v.all){sfx.play('sweep');confetti(120)}
  else if(rev.rows.some(x=>N(x.p)===3)){sfx.play('cheer');confetti(70)}
  else if(v.bad)sfx.play('wah');else sfx.play('blip');return}
 if(pub.phase==='clue')sfx.play('start');else if(pub.phase==='guess')sfx.play('reveal');
}
function phoneSounds(pub,st,rev,me){
 if(HH)return; /* the host's own device already plays the big sounds */
 const key=st+'|'+(pub.round||0)+'|'+pub.phase+'|'+(pub.step||0)+(rev?'|r'+rev.round:'');
 if(key===phKey)return;const first=phKey===null;phKey=key;if(first)return;
 if(st==='done'){sfx.play('over');confetti(100);return}
 if(st==='revealed'&&rev){const mine=rev.rows.find(x=>x.u===me);
  if(mine&&N(mine.p)===3){sfx.play('cheer');confetti(60)}else if(mine&&!N(mine.p))sfx.play('wah');else if(pub.giverUid===me&&N(rev.rp)>0)sfx.play('blip');return}
 if(pub.phase==='clue'||pub.phase==='guess')sfx.play('whoosh');
}
/* host: draw the countdown and tick in the last 10 seconds */
setInterval(()=>{
 const H=HH;if(!H||!H.G)return;
 const el=document.getElementById('hcd');if(!el)return;
 const p=H.PUB||{},sec=paintTimer(el,H.STATUS==='playing'?H.G.deadline:0,p.dur,p.phase);
 if(sec<0)return;
 if(tickStep!==p.step){tickStep=p.step;tickSec=-1}
 if(sec!==tickSec){tickSec=sec;if(sec===0)sfx.play('buzzer');else if(sec<=5)sfx.play('hurry');else if(sec<=10)sfx.play('tick')}
},250);
setInterval(()=>{const H=HH;if(H&&H.G)tick(H)},700);
/* phone: draw the countdown; just before it ends send whatever the clue-giver has typed */
const sendDraft=P=>{
 const p=P.pub||{};if(p.phase!=='clue'||p.giverUid!==P.uid)return;
 const e=document.getElementById('clue');if(!e)return;const t=e.value.trim().slice(0,70);
 if(!t||P.input===t||sentClue===p.step+'|'+t)return;
 sentClue=p.step+'|'+t;Promise.resolve(P.send('inputs',t)).catch(()=>{sentClue=''});
};
addEventListener('input',e=>{const t=e.target;if(t&&t.id==='clue'){const c=document.getElementById('cc');if(c){c.textContent=t.value.length+'/70';c.classList.toggle('lo',t.value.length>=60)}}});
setInterval(()=>{
 const P=PP;if(!P||!P.pub)return;
 const p=P.pub,timed=p.dur&&(p.phase==='clue'||p.phase==='guess')&&P.status==='playing',end=timed?endOf(p):0;
 paintTimer(document.getElementById('pcd'),end,p.dur,p.phase);
 if(timed&&end-Date.now()<=1300)sendDraft(P);
 if(timed&&end-Date.now()<=0&&buzzed!==p.step){buzzed=p.step;try{navigator.vibrate&&navigator.vibrate(180)}catch(_){}}
},250);

/* ---------- config for the room shell ---------- */
run({
 game:'wavelength',
 renderSetup(){
  S.rounds=Math.min(15,Math.max(1,S.rounds|0));
  if(!Array.isArray(S.packs))S.packs=[];
  S.packs=S.packs.filter(k=>PACKS[k]);if(!S.packs.length)S.packs=['Classic'];
  const one=S.packs.length===1?PACKS[S.packs[0]]:null;
  if(S.topic!==CUSTOM&&S.topic!==RPACK&&!(one&&one.some(x=>x[0]===S.topic)))S.topic=RPACK;
  $('#rv').textContent=S.rounds;
  if(!SECS.includes(S.secs))S.secs=45;
  $('#secs').innerHTML=SECS.map(v=>'<button class="tp" data-s="'+v+'" aria-pressed="'+(S.secs===v)+'">'+(v?v+' sec':'no timer')+'</button>').join('');
  $('#packs').innerHTML=Object.keys(PACKS).map(k=>'<button class="tp" data-p="'+esc(k)+'" aria-pressed="'+S.packs.includes(k)+'">'+esc(k)+'<small>'+PACKS[k].length+' scales</small></button>').join('');
  $('#allp').textContent=S.packs.length===Object.keys(PACKS).length?'clear (keep Classic)':'select all packs';
  const pool=S.packs.reduce((n,k)=>n+PACKS[k].length,0);
  $('#phint').textContent=S.packs.length+' pack'+(S.packs.length>1?'s':'')+' selected, '+pool+' scales. Tap packs to add or remove them.'+(one?'':' Select just one pack to pick a specific scale.');
  $('#topics').innerHTML=(one?one.map(x=>x[0]):[]).concat([RPACK,CUSTOM]).map(t=>{const x=one&&one.find(y=>y[0]===t);
   return'<button class="tp" data-t="'+esc(t)+'" aria-pressed="'+(t===S.topic)+'">'+esc(t)+'<small>'+(x?esc(x[2])+' → '+esc(x[3]):t===RPACK?'a new scale each round':'make your own')+'</small></button>'}).join('');
  $('#customwrap').hidden=S.topic!==CUSTOM;
  $('#clo').value=S.lo;$('#chi').value=S.hi;$('#cpr').value=S.pr;
  ls.set(SETKEY,S);
 },
 wireSetup(re){
  $('#secs').onclick=e=>{const b=e.target.closest('button');if(b){S.secs=+b.dataset.s;re()}};
  $('#rm').onclick=()=>{S.rounds--;re()};$('#rp').onclick=()=>{S.rounds++;re()};
  $('#packs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.p,i=S.packs.indexOf(k);if(i<0)S.packs.push(k);else if(S.packs.length>1)S.packs.splice(i,1);re()};
  $('#allp').onclick=()=>{S.packs=S.packs.length===Object.keys(PACKS).length?['Classic']:Object.keys(PACKS);re()};
  $('#topics').onclick=e=>{const b=e.target.closest('button');if(b){S.topic=b.dataset.t;re()}};
  $('#clo').oninput=e=>{S.lo=e.target.value;ls.set(SETKEY,S)};$('#chi').oninput=e=>{S.hi=e.target.value;ls.set(SETKEY,S)};$('#cpr').oninput=e=>{S.pr=e.target.value;ls.set(SETKEY,S)};
 },
 readSettings(){
  if(S.topic===CUSTOM&&(!S.lo.trim()||!S.hi.trim()))throw new Error('fill in both ends of your scale.');
  return{rounds:S.rounds,secs:S.secs,packs:S.packs,topic:S.topic,lo:S.lo.trim(),hi:S.hi.trim(),pr:S.pr.trim()};
 },
 startLabel:'start the game ▶',
 canStart(H){const n=H.online().length;return n>=3?{ok:true,msg:''}:{ok:false,msg:'need at least 3 players ('+n+' so far)'}},
 async start(H){
  const on=H.online();if(on.length<3)throw new Error('need at least 3 players online.');
  const scores={};on.forEach(u=>{scores[u]={n:H.PL[u].name}});
  H.G={order:shuffle(on),r:0,rounds:(H.SET&&H.SET.rounds)||S.rounds,secs:H.SET&&H.SET.rounds?(H.SET.secs||0):S.secs,scores,used:[],num:0,step:0,deadline:0};
  await beginRound(H);
 },
 async hostClick(act,b,H){
  const G=H.G;
  if(act==='reveal')await reveal(H);
  else if(act==='skipclue'){if(G&&H.STATUS==='playing'&&H.PUB.phase==='clue')await toGuess(H,'(clue said out loud)')}
  else if(act==='skipround'){if(G&&H.STATUS==='playing'&&confirm('Skip this round and move to the next clue-giver?')){G.r++;if(G.r>=G.rounds)await finish(H);else await beginRound(H)}}
  else if(act==='next'){if(!G)return;G.r++;if(G.r<G.rounds)await beginRound(H);else await finish(H)}
  else if(act==='again'){
   const on=H.online(),scores={};on.forEach(u=>{scores[u]={n:H.PL[u].name,s:0}});
   H.G=null;H.saveG();await H.update({status:'lobby',reveal:null,inputs:null,votes:null,guesses:null,secret:null,public:{round:0}});
  }
 },
 hostRender(H,el){
  HH=H;process(H).catch(H.fail);tick(H);
  const pub=H.PUB,st=H.STATUS;
  hostSounds(pub,st,H.REVEAL);
  if(st==='done'){
   setView(el,'done','<h1 class="ctr">game over<span class="a">_</span></h1><div class="ctr"><span class="crown">🏆</span></div><div id="hacc"></div><div id="hb"></div><p><button class="btn big" data-act="again">play again</button></p>');
   $('#hacc').innerHTML=accHtml(pub);putc($('#hb'),teamHtml(pub.team,true)+'<p class="ctr d">the team: '+esc(pub.names||'')+'</p>');return;
  }
  if(st==='revealed'&&H.REVEAL){
   const r=H.REVEAL,v=verdict(r);
   setView(el,'rev'+r.round,'<h1 class="ctr" id="hrt"></h1><div class="bull" id="hbl"></div><p class="ctr" id="hrs"></p><div id="hsc"></div><div id="hrows"></div><div id="hb"></div><p><button class="btn big" data-act="next" id="nx"></button></p>');
   $('#hrt').textContent='round '+r.round+' of '+r.rounds;
   const bl=$('#hbl');bl.textContent=v.t;bl.classList.toggle('bad',!!v.bad);
   $('#hrs').innerHTML='<b class="u">'+esc(r.giver)+'</b> said “'+esc(r.clue||'')+'”. The number was <b class="a">'+N(r.target)+'</b>.';
   put($('#hsc'),scale(r.spec,[{c:'t',v:r.target,l:'target '+r.target}].concat(r.avg!=null?[{c:'g',v:Math.round(r.avg),l:'avg '+r.avg.toFixed(1),top:Math.round(r.avg)===r.target}]:[])));
   put($('#hrows'),rowsHtml(r.rows)+'<p class="ctr">team this round <b class="a">+'+N(r.rp)+'</b></p>');
   putc($('#hb'),teamHtml(r.team));
   $('#nx').textContent=r.last?'final scores ▶':'next round ▶';return;
  }
  setView(el,'play','<p class="d ctr" id="rno"></p><h1 class="ctr" id="gv"></h1>'+timerHtml('hcd')+'<div id="hsp"></div><div id="hclue" class="ctr"></div><div class="who" id="hw"></div><div id="hb"></div><p class="ctr"><button class="btn big" data-act="reveal" id="rv2">reveal the number</button></p><p class="ctr"><button data-act="skipclue" id="skc">skip the clue step</button> <button data-act="skipround">skip this round</button></p>');
  $('#rno').textContent='Round '+(pub.round||1)+' of '+(pub.rounds||'?');
  $('#gv').innerHTML='<span class="u">'+esc(pub.giverName||'')+'</span> is the clue-giver';
  put($('#hsp'),pub.spec?scale(pub.spec):'');
  const g=pub.phase==='guess';
  put($('#hclue'),g?'<div class="wq"><small>THE CLUE</small>'+esc(pub.clue||'')+'</div><p class="d">'+N(pub.gn)+' guess'+(N(pub.gn)===1?'':'es')+' in</p>':'<div class="wait"><span class="big-e">🤔</span><p class="d">waiting for '+esc(pub.giverName||'')+' to give a clue…</p><div class="dots3"><i></i><i></i><i></i></div></div>');
  const gd=pub.gd||[];
  put($('#hw'),g&&H.G?Object.keys(H.G.scores).filter(u=>u!==H.G.giver&&H.PL[u]&&H.PL[u].on!==false).map(u=>{const n=H.PL[u].name,d=gd.includes(n),nw=d&&!seenG.has(n);return'<span class="'+(d?'dn':'')+(nw?' nw':'')+'">'+esc(n)+'</span>'}).join(''):'');
  gd.forEach(n=>seenG.add(n));
  $('#rv2').hidden=!g;$('#skc').hidden=g;
  putc($('#hb'),teamHtml(pub.team));
 },
 /* ---------- phones ---------- */
 playerRender(P,el){
  PP=P;
  const st=P.status,pub=P.pub||{},me=P.uid,list=Object.values(P.players||{});
  if(st===null)return;
  const myname=P.players&&P.players[me]?P.players[me].name:'';
  phoneSounds(pub,st,P.reveal,me);
  const pcd=timerHtml('pcd');
  if(st==='lobby'){
   setView(el,'lobby','<div class="wait"><span class="big-e">🎯</span><p><b id="wn"></b></p><div class="pchips" id="wl"></div><div class="dots3"><i></i><i></i><i></i></div><p class="d">Waiting for the host to start.</p></div>');
   $('#wn').textContent=list.length+' player'+(list.length===1?'':'s')+' in the room';
   put($('#wl'),list.map(p=>'<span>'+esc(p.name)+'</span>').join(''));return;
  }
  if(st==='done'){
   setView(el,'done','<h1 class="ctr">game over<span class="a">_</span></h1><div class="ctr"><span class="crown">🏆</span></div><div id="acc"></div><div id="b"></div><p class="d ctr">Waiting for the host to play again.</p>');
   $('#acc').innerHTML=accHtml(pub);putc($('#b'),teamHtml(pub.team,true)+'<p class="ctr d">the team: '+esc(pub.names||'')+'</p>');return;
  }
  if(st==='revealed'&&P.reveal){
   const r=P.reveal,mine=r.rows.find(x=>x.u===me),v=verdict(r);
   setView(el,'rev'+r.round,'<h1 class="ctr" id="rt"></h1><div class="bull" id="bl"></div><p class="ctr" id="rs"></p><div id="sc"></div><div id="rw"></div><div id="b"></div><p class="d ctr">Waiting for the host to continue.</p>');
   $('#rt').textContent=me===pub.giverUid?'the team scored +'+N(r.rp):mine?(mine.p===3?'bullseye! +3 for the team':'+'+N(mine.p)+' for the team'):'round over';
   const bl=$('#bl');bl.textContent=v.t;bl.classList.toggle('bad',!!v.bad);
   $('#rs').innerHTML='<b class="u">'+esc(r.giver)+'</b> said “'+esc(r.clue||'')+'”. The number was <b class="a">'+N(r.target)+'</b>.';
   put($('#sc'),scale(r.spec,[{c:'t',v:r.target,l:'target '+r.target}].concat(mine?[{c:'g',v:mine.g,l:'you '+mine.g,top:mine.g===r.target}]:[])));
   put($('#rw'),rowsHtml(r.rows,me));
   putc($('#b'),teamHtml(r.team));return;
  }
  if(!pub.spec||!pub.phase){setView(el,'wait','<div class="wait"><span class="big-e">🎯</span><div class="dots3"><i></i><i></i><i></i></div></div>');return}
  const giver=pub.giverUid===me,phase=pub.phase;
  if(giver){
   setView(el,'g'+pub.round+phase+'|'+(P.secret?P.secret.n:''),pcd+'<p class="d ctr" id="rno"></p><h1 class="ctr">you’re the clue-giver</h1><div id="sp"></div><div id="wc"></div><div id="act"></div>');
   $('#rno').textContent='Round '+pub.round+' of '+pub.rounds;
   $('#sp').innerHTML=scale(pub.spec);
   if(P.secret)holdCard($('#wc'),'<div class="h">your secret number</div><div class="n">'+N(P.secret.n)+'</div><div class="h">give a clue that fits this spot on the scale.</div>','Hold to see your number');
   $('#act').innerHTML=phase==='clue'?'<p>Hold the card to see your number, then type a clue.</p><div class="pin"><input type="text" id="clue" data-enter="clue" maxlength="70" autocomplete="off" placeholder="your clue" aria-label="Your clue"><span class="cc" id="cc">0/70</span></div><p><button class="btn big" data-act="clue">send clue</button></p><p class="warn">Prefer to say it out loud? Leave it blank and send.</p>'+(pub.dur?'<p class="hint">Whatever is in the box is sent automatically when the timer runs out.</p>':''):'<div class="wq"><small>YOUR CLUE</small><span id="cl"></span></div><p class="d ctr" id="gn"></p>';
   if(phase!=='clue'){$('#cl').textContent=pub.clue||'';$('#gn').textContent=(pub.gn||0)+' guess'+(pub.gn===1?'':'es')+' in'}
   return;
  }
  setView(el,'o'+pub.round+phase,pcd+'<p class="d ctr" id="rno"></p><h1 class="ctr" id="who"></h1><div id="sp"></div><div id="act"></div>');
  $('#rno').textContent='Round '+pub.round+' of '+pub.rounds;
  $('#who').innerHTML=phase==='clue'?'<span class="u">'+esc(pub.giverName)+'</span> is thinking of a clue…':'make your guess';
  const my=validG(P.guess);
  $('#sp').innerHTML=scale(pub.spec,my?[{c:'g',v:my,l:'guess '+my}]:[]);
  if(phase==='clue'){$('#act').innerHTML='<div class="wait"><span class="big-e">🤔</span><p class="q">'+esc(pick(quips))+'</p><div class="dots3"><i></i><i></i><i></i></div></div>';return}
  const k='n'+my;
  const act=$('#act');
  if(act.dataset.k!==k){const fixed=act.dataset.k!==undefined;act.dataset.k=k;
   act.innerHTML='<div class="wq"><small>THE CLUE</small><span id="cl"></span></div><div class="nums'+(fixed?' fixed':'')+'">'+[...Array(10)].map((_,i)=>'<button data-act="g" data-v="'+(i+1)+'" aria-pressed="'+(my===i+1)+'">'+(i+1)+'</button>').join('')+'</div><p class="ctr d">'+(my?'locked in '+my+'. you can change it until the host reveals.':'tap a number to lock in your guess.')+'</p>';
   act.querySelector('#cl').textContent=pub.clue||'';
  }
 },
 async playerClick(act,b,P){
  if(act==='clue'){const c=($('#clue').value||'').trim().slice(0,70)||'(clue said out loud)';sentClue=P.pub.step+'|'+c;await P.send('inputs',c);sfx.play('ding')}
  else if(act==='g'){if(P.pub.phase==='guess'&&P.status==='playing'){await P.send('guesses',b.dataset.v);sfx.play('blip');try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}}}
 }
});

loadFame();
