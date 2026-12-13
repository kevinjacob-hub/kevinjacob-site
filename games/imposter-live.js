/* Guess the Imposter, live version. The host creates a room; everyone else joins on their own phone
   with one QR code or a 4-letter code. Each phone only ever receives its own card. */
import{backend,createRoom,joinRoom,rejoin,watchConnection,closeRoom,leaveRoom,normCode,timeout,gotoGame}from'./net.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N=x=>Number(x)||0;
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const TOPICS=Object.fromEntries(Object.entries(IMP_T).map(([k,v])=>[k,v.split(',')]));
const CUSTOM='Your own words',RANDOM='Random topic',GAME='imposter';
const SKEY='kj-imp-live',SETKEY='kj-imp-live-settings',NAMEKEY='kj-player-name';
const ls={get:k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}},del:k=>{try{localStorage.removeItem(k)}catch(_){}}};

function qrSvg(text){const q=qrcode(0,'M');q.addData(text);q.make();const c=q.getModuleCount(),m=4;let d='';
 for(let r=0;r<c;r++)for(let x=0;x<c;x++)if(q.isDark(r,x))d+='M'+(x+m)+' '+(r+m)+'h1v1h-1z';
 return'<svg viewBox="0 0 '+(c+2*m)+' '+(c+2*m)+'" shape-rendering="crispEdges" role="img" aria-label="QR code to join the game"><rect width="100%" height="100%" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'}

/* ---------- state ---------- */
let B=null,code=null,role=null,G=null;
let unsubs=[],punsubs=[];
let PL={},PUB={},STATUS=null,VOTES=null,INPUTS={},REV=null,CREATED=null;
const S=Object.assign({k:1,mode:'diff',topic:'Animals',custom:''},ls.get(SETKEY)||{});
const SCREENS=['home','pjoin','hsetup','hlobby','hplay'];
const show=id=>{SCREENS.forEach(s=>$('#'+s).hidden=s!==id);scrollTo(0,0)};
const fail=e=>{const m=e&&e.denied?'the game server refused that. the database rules may not be set up yet.':(e&&e.message)||String(e);const el=$('#err');el.textContent=m;el.hidden=false;console.error(e)};
const clearErr=()=>{$('#err').hidden=true};
const joinUrl=()=>location.href.split('#')[0].split('?')[0]+'#j='+code;
const cleanName=s=>(s||'').trim().replace(/\s+/g,' ').slice(0,20);
const save=()=>ls.set(SKEY,{role,code});
const stop=a=>{a.forEach(u=>{try{u()}catch(_){}});a.length=0};

/* ---------- hold-to-reveal card ---------- */
function card(el,p,onShow){
 const hide='<div class="h">hold to reveal</div><div class="h">keep it hidden from everyone</div>';
 const body=p.i&&!p.w?'<div class="w imp">YOU ARE THE IMPOSTER</div><div class="h">blend in. work out the word from everyone’s clues.</div>':'<div class="h">'+esc(p.t)+'</div><div class="w">'+esc(p.w)+'</div><div class="h">give one clue about it without saying it.</div>';
 el.innerHTML='<div class="card" tabindex="0" role="button" aria-label="Hold to reveal your card">'+hide+'</div>';
 const c=el.firstChild;
 const on=()=>{c.classList.add('on');c.innerHTML=body;if(onShow)onShow()},off=()=>{c.classList.remove('on');c.innerHTML=hide};
 c.addEventListener('pointerdown',e=>{e.preventDefault();on()});
 ['pointerup','pointerleave','pointercancel'].forEach(t=>c.addEventListener(t,off));
 c.addEventListener('contextmenu',e=>e.preventDefault());
 c.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();on()}});
 c.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')off()});
 c.addEventListener('blur',off);
}

/* ================= PLAYER VIEW (used on phones, and on the host device if the host plays) ================= */
const P={players:null,status:null,pub:{},secret:null,reveal:null,vote:null,myGuess:null,gKey:null,cardKey:null,seenSent:null};

function mountPlayer(){
 stop(punsubs);Object.assign(P,{players:null,status:null,pub:{},secret:null,reveal:null,vote:null,myGuess:null,gKey:null,cardKey:null,seenSent:null});
 $('#pview').hidden=false;$('#hpwrap').hidden=true;
 const r='rooms/'+code+'/',h=e=>{if(e&&e.denied&&role==='player')lost('the room was closed, or you were removed.',true);else fail(e)};
 punsubs.push(B.on(r+'players',v=>{P.players=v||{};if(role==='player'&&v&&!v[B.uid]&&P.status)lost('you were removed from the room.');renderPlayer()},h));
 punsubs.push(B.on(r+'status',v=>{P.status=v;if(v===null&&P.players!==null&&role==='player')lost('the host closed the room.');renderPlayer()},h));
 punsubs.push(B.on(r+'public',v=>{P.pub=v||{};renderPlayer()},h));
 punsubs.push(B.on(r+'secret/'+B.uid,v=>{P.secret=v;renderPlayer()},h));
 punsubs.push(B.on(r+'reveal',v=>{P.reveal=v;renderPlayer()},h));
 punsubs.push(B.on(r+'votes/'+B.uid,v=>{P.vote=v;renderVote()},h));
 punsubs.push(B.on(r+'inputs/'+B.uid,v=>{P.myGuess=v;renderPlayer()},h));
}

/* A missing record or a refused read is not proof you were thrown out: it can be a dropped connection. Put yourself back; only leave if the room is really gone. */
let heals=[];
async function lost(msg,remount){
 if(role!=='player'||!code)return;
 const now=Date.now();heals=heals.filter(t=>now-t<30000);
 if(heals.length>=3){gone(msg);return}
 heals.push(now);
 const name=cleanName(ls.get(NAMEKEY)||'')||(P.players&&P.players[B.uid]&&P.players[B.uid].name)||'player';
 try{await timeout(rejoin(code,name),8000);if(remount)mountPlayer()}catch(e){if(e&&e.denied||e&&e.noRoom)gone(msg)}
}
function gone(msg){stop(unsubs);stop(punsubs);ls.del(SKEY);code=null;role=null;$('#pview').hidden=true;$('#hpwrap').hidden=false;show('home');fail(new Error(msg))}

function renderPlayer(){
 if(P.players===null)return;
 const me=P.players[B.uid],list=Object.values(P.players),online=list.filter(p=>p.on!==false).length;
 $('#phead').innerHTML='<span class="pill">room <b>'+esc(code)+'</b></span> <span class="pill">'+esc(me?me.name:'')+'</span>';
 const st=P.status,rv=st==='revealed'&&P.reveal;
 const wait=$('#pwait');
 if(!st||st==='lobby'||(st==='playing'&&!P.secret)){
  wait.hidden=false;
  wait.innerHTML='<p>'+(st==='playing'?'Waiting for your card...':'Waiting for the host to start.')+'</p><p class="d">'+online+' player'+(online===1?'':'s')+' in the room:</p><p>'+list.map(p=>esc(p.name)).join(', ')+'</p>';
 }else wait.hidden=true;
 // card
 const showCard=st==='playing'&&P.secret;
 $('#pcard').hidden=!showCard;
 if(showCard){
  const key=P.secret.r+'|'+P.secret.w+'|'+P.secret.i;
  if(key!==P.cardKey){P.cardKey=key;
   const round=P.secret.r;
   card($('#pcard'),{t:P.secret.t,w:P.secret.w,i:!!P.secret.i},()=>{if(P.seenSent!==round){P.seenSent=round;B.update('rooms/'+code+'/players/'+B.uid,{seen:round}).catch(()=>{})}});
  }
 }else P.cardKey=null;
 // vote
 $('#pvote').hidden=!showCard;
 if(showCard)renderVote();
 // the imposter's guess (after the vote, before the word)
 const gs=st==='guessing'&&P.pub.g;
 $('#pguess').hidden=!gs;
 if(gs){const mineImp=(P.pub.g.ids||[]).includes(B.uid),k=P.pub.round+'|'+mineImp+'|'+(P.myGuess||'');if(k!==P.gKey){P.gKey=k;$('#pguess').innerHTML=guessHtml(P.pub.g,mineImp,P.myGuess)}}else P.gKey=null;
 // result
 const res=$('#pres');res.hidden=!rv;
 if(rv)res.innerHTML=resultHtml(P.reveal,true);
}

function renderVote(){
 if($('#pvote').hidden)return;
 const cand=P.pub&&P.pub.cand,others=Object.entries(cand||Object.fromEntries(Object.entries(P.players||{}).map(([u,p])=>[u,p.name]))).filter(([u])=>u!==B.uid).map(([u,n])=>[u,{name:n}]);
 $('#pvlist').innerHTML=others.map(([u,p])=>'<button class="tp" data-u="'+esc(u)+'" aria-pressed="'+(P.vote===u)+'">'+esc(p.name)+'</button>').join('');
 const vn=P.vote&&((P.pub.cand&&P.pub.cand[P.vote])||(P.players[P.vote]&&P.players[P.vote].name));
 $('#pvnote').textContent=P.voteState==='fail'?'Your vote didn’t send. Check your connection and tap again.':P.voteState==='sending'?'Sending your vote...':vn?'Vote locked in for '+vn+'. You can change it until the host reveals.':'Pick who you think the imposter is.';
}

/* the imposter's last chance: after the vote the imposters are named, and they get one guess at the word (said out loud or typed) before it is shown */
const norm=x=>{x=String(x||'').toLowerCase().replace(/[^a-z0-9\u3131-\u318e\uac00-\ud7a3]/g,'');return x.length>3?x.replace(/s$/,''):x};
const tallyHtml=r=>(r.of?'<p class="d">'+N(r.n)+' of '+N(r.of)+' players voted'+(r.missing&&r.missing.length?' (not in: '+esc(r.missing.join(', '))+')':'')+'.</p>':'')+(r.tally&&r.tally.length?'<p>Most votes: <b class="a">'+esc(r.top.join(', ')||'nobody')+'</b> '+(r.top.length?(r.caught?'— caught an imposter!':'— not an imposter.'):'')+'</p><ul class="log">'+r.tally.map(t=>'<li>'+esc(t.n)+' <span class="d">'+N(t.c)+' vote'+(N(t.c)>1?'s':'')+'</span></li>').join('')+'</ul>':'<p class="d">nobody voted.</p>');
const guessHtml=(g,mine,sent)=>{const many=g.imps.length>1;
 return'<h2>the vote is in</h2><p>'+(many?'The imposters were':'The imposter was')+' <b class="a">'+esc(g.imps.join(', '))+'</b>.</p>'+tallyHtml(g)+
 (mine?'<h2>your last chance</h2><p>Guess the word. <b>Say it out loud</b> and the group will check it, or type it here. You get one guess.</p><input type="text" id="pgin" maxlength="40" autocomplete="off" placeholder="the word (optional)" aria-label="Your guess at the word" value="'+esc(sent||'')+'"><p><button class="btn big" data-act="sendguess">'+(sent?'update my guess':'send my guess')+'</button></p>'+(sent?'<p class="d">Guess sent: <b>'+esc(sent)+'</b>. You can still say it out loud.</p>':'')
 :'<p class="ctr">'+(many?'They each':'They')+' get one guess at the word before it’s revealed. Listen up!</p><p class="d ctr">The host will reveal the word next.</p>')};
const outcome=r=>{const got=r.said==='yes';
 if(!r.caught)return{t:'Imposters win: nobody caught them.',s:!r.said?'':(got?'They also guessed the word.':'They didn’t guess the word.')};
 if(!r.said)return{t:'The imposter was caught...',s:'waiting for the host to check their guess.'};
 return got?{t:'Caught, but the imposter guessed the word, so the imposters win!',s:''}:{t:'The crew wins! They caught the imposter and the word stayed safe.',s:''}};
const resultHtml=(r,mine)=>{const o=outcome(r),ig=r.ig||[];
 return'<h2>result</h2><p><b class="a">'+esc(o.t)+'</b>'+(o.s?'<br><span class="d">'+esc(o.s)+'</span>':'')+'</p><p>The word was <b class="a">'+esc(r.word)+'</b>.</p><p>'+(r.imps.length>1?'Imposters':'Imposter')+': <b class="a">'+esc(r.imps.join(', '))+'</b>'+(r.diff?'<br><span class="d">they were given “'+esc(r.diff)+'” instead.</span>':'<br><span class="d">they were given no word.</span>')+'</p>'+
 (ig.length?'<ul class="log">'+ig.map(x=>'<li>'+esc(x.n)+' guessed “'+esc(x.g)+'” <span class="'+(x.ok?'a':'d')+'">'+(x.ok?'✓ right':'✗ not it')+'</span></li>').join('')+'</ul>':'')+
 tallyHtml(r)+(mine?'<p class="d">Waiting for the host to start the next round.</p>':'')};

/* ================= HOST ================= */
function renderSetup(){
 S.k=Math.min(4,Math.max(1,S.k|0));
 $('#kv').textContent=S.k;
 $$('#mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));
 $('#topics').innerHTML=Object.keys(TOPICS).concat([RANDOM,CUSTOM]).map(t=>'<button class="tp" data-t="'+esc(t)+'" aria-pressed="'+(t===S.topic)+'">'+esc(t)+'<small>'+(TOPICS[t]?TOPICS[t].length+' words':t===RANDOM?'surprise me':'type your own')+'</small></button>').join('');
 $('#customwrap').hidden=S.topic!==CUSTOM;$('#custom').value=S.custom;
 $('#create').textContent=code?'save settings':'create room';
 ls.set(SETKEY,S);
}

async function create(){
 if(S.topic===CUSTOM&&S.custom.split(/[,\n]/).map(s=>s.trim()).filter(Boolean).length<2){$('#serr').textContent='add at least two words (separate them with commas).';$('#serr').hidden=false;return}
 $('#serr').hidden=true;clearErr();
 try{
  if(code){await B.set('rooms/'+code+'/settings',{k:S.k,mode:S.mode,topic:S.topic});enterHost(code,true);return}
  $('#create').disabled=true;
  const c=await timeout(createRoom(GAME,{k:S.k,mode:S.mode,topic:S.topic}));
  role='host';code=c;G=null;ls.del('kj-imp-live-host');save();enterHost(c);
 }catch(e){fail(e)}finally{$('#create').disabled=false}
}

function enterHost(c,keep){
 code=c;role='host';$('#hsetup').hidden=true;
 if(!keep){stop(unsubs);
  const r='rooms/'+code+'/',h=e=>fail(e);
  unsubs.push(B.on(r+'players',v=>{PL=v||{};renderHost()},h));
  unsubs.push(B.on(r+'public',v=>{PUB=v||{};renderHost()},h));
  unsubs.push(B.on(r+'status',v=>{STATUS=v;renderHost()},h));
  unsubs.push(B.on(r+'votes',v=>{VOTES=v||{};renderHost()},h));
  unsubs.push(B.on(r+'inputs',v=>{INPUTS=v||{};renderHost()},h));
  unsubs.push(B.on(r+'reveal',v=>{REV=v||null;renderHost()},h));
  G=ls.get('kj-imp-live-host');
 }
 $('#rcode').textContent=code;$('#hcode').textContent=code;
 $('#qr').innerHTML=qrSvg(joinUrl());
 if(PL[B.uid])mountPlayer();
 renderHost();
}

function renderHost(){
 if(role!=='host'||!code)return;
 if($('#hsetup').hidden===false)return;  // editing settings
 const ids=Object.keys(PL),online=ids.filter(u=>PL[u].on!==false);
 if(STATUS==='lobby'||STATUS===null){
  show('hlobby');
  $('#plist').innerHTML=ids.map(u=>'<li><span class="'+(PL[u].on===false?'d':'u')+'">●</span> '+esc(PL[u].name)+(u===B.uid?' <span class="d">(you)</span>':'')+(PL[u].on===false?' <button class="rm" data-rm="'+esc(u)+'" aria-label="Remove '+esc(PL[u].name)+'" title="gone offline: remove">✕</button>':'')+'</li>').join('')||'<li class="d">nobody yet</li>';
  const ok=online.length>=3;$('#start').disabled=!ok;$('#need').hidden=ok;
  $('#need').textContent='need at least 3 players ('+online.length+' so far)';
  $('#hpwrap').hidden=!!PL[B.uid];
 }else{
  show('hplay');
  const rids=G&&G.ids?G.ids:ids,round=PUB.round||0;
  $('#hround').textContent='Round '+round;
  $('#hfirst').textContent=PUB.first||'';
  $('#hseen').textContent=rids.filter(u=>PL[u]&&PL[u].seen===round).length+' / '+rids.length;
  $('#hvotes').textContent=rids.filter(u=>VOTES&&VOTES[u]).length+' / '+rids.length;
  const wait=rids.filter(u=>PL[u]&&!(VOTES&&VOTES[u])).map(u=>esc(PL[u].name)+(PL[u].on===false?' (offline)':''));
  $('#hwait').innerHTML=STATUS==='playing'&&wait.length&&wait.length<rids.length?'still waiting on: '+wait.join(', '):'';
  const rv=STATUS==='revealed'&&REV,gs=STATUS==='guessing'&&PUB.g;
  $('#hreveal').hidden=!!(rv||STATUS==='revealed');$('#hnext').hidden=!rv;
  $('#hreveal').textContent=gs?'reveal the word':'reveal the imposters';
  $('#hres').hidden=!(rv||gs);
  if(gs){const gi=PUB.g.ids||[],typed=gi.filter(u=>INPUTS&&INPUTS[u]);
   $('#hres').innerHTML=guessHtml(PUB.g,false)+'<p class="ctr">'+(typed.length?typed.map(u=>esc((PL[u]&&PL[u].name)||'?')+' typed: <b class="a">'+esc(INPUTS[u])+'</b>').join('<br>'):'Imposter: say your guess out loud. When you’re ready, reveal the word.')+'</p>'}
  else if(rv){$('#hres').innerHTML=resultHtml(REV,false);
   $('#hres').innerHTML+=(REV.caught||!REV.said)?'<div id="hjudge" class="ctr"><p>'+(!REV.said?'Did the imposter say the right word?':'Change the call:')+'</p><button class="btn" data-j="yes">yes, they got it</button> <button class="btn" data-j="no">no, they missed</button></div>':'';}
 }
}

function topicPool(){
 let name=S.topic,list;
 if(name===RANDOM)name=pick(Object.keys(TOPICS));
 if(name===CUSTOM){list=[...new Set(S.custom.split(/[,\n]/).map(s=>s.trim()).filter(Boolean))];name='Custom topic'}
 else list=TOPICS[name];
 return{name,list}
}

async function startRound(){
 clearErr();
 try{
  const pl=(await B.get('rooms/'+code+'/players'))||{};
  const live=new Set(Object.values(pl).filter(p=>p.on!==false).map(p=>String(p.name).toLowerCase()));
  await Promise.all(Object.keys(pl).filter(u=>pl[u].on===false&&live.has(String(pl[u].name).toLowerCase())).map(u=>{const n=pl[u];delete pl[u];return B.remove('rooms/'+code+'/players/'+u).catch(()=>{})}));
  const ids=Object.keys(pl).filter(u=>pl[u].on!==false);
  if(ids.length<3){fail(new Error('need at least 3 players online.'));return}
  const{name,list}=topicPool();
  if(list.length<2){fail(new Error('the topic needs at least two words.'));return}
  const k=Math.min(S.k,Math.max(1,Math.floor((ids.length-1)/2)));
  const secret=pick(list),diff=pick(list.filter(w=>w!==secret));
  const imps=new Set(shuffle(ids).slice(0,k));
  const round=(PUB.round||0)+1;
  const upd={status:'playing',reveal:null,votes:null,inputs:null,public:{round,first:pl[pick(ids)].name,topic:name,k,total:ids.length,cand:Object.fromEntries(ids.map(u=>[u,pl[u].name]))}};
  Object.keys(pl).forEach(u=>{
   if(!ids.includes(u)){upd['secret/'+u]=null;return}
   const imp=imps.has(u);
   upd['secret/'+u]={w:imp?(S.mode==='diff'?diff:''):secret,i:imp&&S.mode==='blank'?1:0,t:name,r:round};
  });
  await timeout(B.update('rooms/'+code,upd));
  G={round,secret,diff:S.mode==='diff'?diff:'',imps:[...imps],ids,topic:name};
  ls.set('kj-imp-live-host',G);
 }catch(e){fail(e)}
}

/* step 1: the vote is counted and the imposters are named, but not the word */
async function endVoting(){
 clearErr();
 try{
  const[pl,votes]=await Promise.all([B.get('rooms/'+code+'/players'),B.get('rooms/'+code+'/votes')]);
  if(!G){fail(new Error('this device lost the round details. start a new round.'));return}
  const names=u=>(pl&&pl[u]&&pl[u].name)||(PUB.cand&&PUB.cand[u])||'?',count={};
  // only votes from this round's players, for this round's players, count (not ghosts, late joiners or people who left)
  const valid=Object.entries(votes||{}).filter(([v,t])=>G.ids.includes(v)&&G.ids.includes(t)&&v!==t);
  valid.forEach(([v,t])=>{count[t]=(count[t]||0)+1});
  const missing=G.ids.filter(u=>!valid.some(([v])=>v===u)).map(names);
  const tally=Object.entries(count).map(([u,c])=>({u,n:names(u),c})).sort((a,b)=>b.c-a.c);
  const max=tally.length?tally[0].c:0,topU=tally.filter(t=>t.c===max).map(t=>t.u);
  G.vote={tally:tally.map(t=>({n:t.n,c:t.c})),top:max?topU.map(names):[],caught:topU.some(u=>G.imps.includes(u)),n:valid.length,of:G.ids.length,missing};ls.set('kj-imp-live-host',G);
  await B.update('rooms/'+code,{status:'guessing','public/g':{imps:G.imps.map(names),ids:G.imps,tally:G.vote.tally,top:G.vote.top,caught:G.vote.caught,n:G.vote.n,of:G.vote.of,missing:G.vote.missing}});
 }catch(e){fail(e)}
}
/* step 2: the word is revealed, with the imposters' typed guesses checked against it. a guess that was only said out loud is judged by the host. */
async function reveal(){
 clearErr();
 try{
  const[pl,inp]=await Promise.all([B.get('rooms/'+code+'/players'),B.get('rooms/'+code+'/inputs')]);
  if(!G||!G.vote){fail(new Error('this device lost the round details. start a new round.'));return}
  const names=u=>(pl&&pl[u]&&pl[u].name)||'?';
  const ig=G.imps.filter(u=>inp&&inp[u]).map(u=>({n:names(u),g:String(inp[u]).slice(0,40),ok:norm(inp[u])===norm(G.secret)}));
  const said=ig.length?(ig.some(x=>x.ok)?'yes':'no'):null;
  const r={word:G.secret,diff:G.diff,imps:G.imps.map(names),tally:G.vote.tally,top:G.vote.top,caught:G.vote.caught,round:G.round,ig,said};
  await B.update('rooms/'+code,{status:'revealed',reveal:r});
 }catch(e){fail(e)}
}
async function judge(v){try{await B.update('rooms/'+code+'/reveal',{said:v})}catch(e){fail(e)}}

async function closeIt(){
 if(!confirm('Close the room? Everyone will be disconnected.'))return;
 try{await closeRoom(code)}catch(e){fail(e);return}
 stop(unsubs);stop(punsubs);ls.del(SKEY);ls.del('kj-imp-live-host');
 code=null;role=null;G=null;PL={};PUB={};STATUS=null;VOTES=null;$('#pview').hidden=true;$('#hpwrap').hidden=false;show('home');
}

/* ================= wiring ================= */
function wire(){
 $('#bhost').onclick=()=>{clearErr();renderSetup();show('hsetup')};
 $('#bjoin').onclick=()=>{clearErr();$('#jc').value='';$('#jn').value=ls.get(NAMEKEY)||'';show('pjoin')};
 $('#sback').onclick=()=>{if(code){$('#hsetup').hidden=true;renderHost()}else show('home')};
 $('#jback').onclick=()=>show('home');
 $('#km').onclick=()=>{S.k--;renderSetup()};$('#kp').onclick=()=>{S.k++;renderSetup()};
 $('#mode').onclick=e=>{const b=e.target.closest('button');if(b){S.mode=b.dataset.m;renderSetup()}};
 $('#topics').onclick=e=>{const b=e.target.closest('button');if(b){S.topic=b.dataset.t;renderSetup()}};
 $('#custom').oninput=e=>{S.custom=e.target.value;ls.set(SETKEY,S)};
 $('#create').onclick=create;
 $('#jc').oninput=e=>{e.target.value=normCode(e.target.value)};
 $('#jgo').onclick=()=>joinFlow(normCode($('#jc').value),cleanName($('#jn').value));
 $('#jn').onkeydown=$('#jc').onkeydown=e=>{if(e.key==='Enter')$('#jgo').click()};
 $('#start').onclick=startRound;
 $('#plist').onclick=e=>{const b=e.target.closest('[data-rm]');if(b&&PL[b.dataset.rm]&&PL[b.dataset.rm].on===false)B.remove('rooms/'+code+'/players/'+b.dataset.rm).catch(fail)};
 $('#hnext').onclick=startRound;
 $('#hreveal').onclick=()=>STATUS==='guessing'?reveal():endVoting();
 $('#hres').onclick=e=>{const b=e.target.closest('[data-j]');if(b)judge(b.dataset.j)};
 $('#pguess').onclick=e=>{const b=e.target.closest('[data-act=sendguess]');if(!b||P.status!=='guessing')return;const t=($('#pgin').value||'').trim().slice(0,40);if(t){P.myGuess=t;B.set('rooms/'+code+'/inputs/'+B.uid,t).catch(fail)}};
 $('#hset').onclick=$('#hset2').onclick=()=>{renderSetup();show('hsetup')};
 $('#close1').onclick=$('#close2').onclick=closeIt;
 $('#hjoin').onclick=async()=>{
  const n=cleanName($('#hn').value);if(!n){fail(new Error('type your name first.'));return}
  clearErr();ls.set(NAMEKEY,n);
  try{await timeout(joinRoom(code,n,GAME));mountPlayer()}catch(e){fail(e)}};
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(joinUrl());$('#copy').textContent='copied';setTimeout(()=>$('#copy').textContent='copy link',1200)}catch(_){$('#copy').textContent='copy failed'}};
 $('#pvlist').onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(P.status!=='playing'){$('#pvnote').textContent='Hold on, the round hasn’t shown up on your phone yet. Reconnecting...';try{B.refresh&&B.refresh()}catch(_){}return}
  const prev=P.vote,u=b.dataset.u;P.vote=u;P.voteState='sending';renderVote();
  try{await timeout(B.set('rooms/'+code+'/votes/'+B.uid,u),8000);P.voteState='ok'}catch(err){P.voteState='fail';P.vote=prev}
  renderVote()};
 $('#pleave').onclick=async()=>{
  try{if(role==='player')await leaveRoom(code)}catch(_){}
  stop(unsubs);stop(punsubs);
  if(role==='host'){$('#pview').hidden=true;P.players=null;$('#hpwrap').hidden=false;renderHost();return}
  ls.del(SKEY);code=null;role=null;$('#pview').hidden=true;show('home')};
}

async function joinFlow(c,name){
 if(c.length!==4){fail(new Error('enter the 4-letter room code.'));return}
 if(!name){fail(new Error('enter your name.'));return}
 clearErr();ls.set(NAMEKEY,name);
 try{
  await timeout(joinRoom(c,name,GAME));
  code=c;role='player';save();SCREENS.forEach(s=>$('#'+s).hidden=true);
  mountPlayer();
 }catch(e){if(gotoGame(e,c)){fail(new Error('that code is for another game. taking you there...'));return}fail(e);show('pjoin')}
}

async function init(){
 wire();
 try{B=await timeout(backend())}catch(e){fail(e);return}
 watchConnection(B);
 const h=location.hash,m=/[#&]j=([A-Za-z]{4})/.exec(h);
 if(m){
  // opened from the QR code
  const c=normCode(m[1]),saved=ls.get(SKEY);
  history.replaceState(null,'',location.pathname+location.search);
  const name=cleanName(ls.get(NAMEKEY)||'');
  const go=/[#&]go=1/.test(h);
   if((go||(saved&&saved.code===c&&saved.role==='player'))&&name){await joinFlow(c,name);return}
  $('#jc').value=c;$('#jn').value=name;show('pjoin');
  if(name)$('#jgo').focus();else $('#jn').focus();
  return;
 }
 const saved=ls.get(SKEY);
 if(saved&&saved.code){
  try{
   if(saved.role==='host'){
    const h=await timeout(B.get('rooms/'+saved.code+'/host'));
    if(h===B.uid){code=saved.code;role='host';enterHost(code);return}
   }else{
    const me=await timeout(B.get('rooms/'+saved.code+'/players/'+B.uid+'/name'));
    if(me){code=saved.code;role='player';SCREENS.forEach(s=>$('#'+s).hidden=true);
     B.presence('rooms/'+code+'/players/'+B.uid+'/on');mountPlayer();return}
   }
  }catch(_){}
  ls.del(SKEY);
 }
 show('home');
}
init();
