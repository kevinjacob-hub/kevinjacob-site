/* Guess the Imposter, live version. The host creates a room; everyone else joins on their own phone
   with one QR code or a 4-letter code. Each phone only ever receives its own card. */
import{backend,createRoom,joinRoom,closeRoom,leaveRoom,normCode,timeout}from'./net.js';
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
let PL={},PUB={},STATUS=null,VOTES=null,CREATED=null;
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
const P={players:null,status:null,pub:{},secret:null,reveal:null,vote:null,cardKey:null,seenSent:null};

function mountPlayer(){
 stop(punsubs);Object.assign(P,{players:null,status:null,pub:{},secret:null,reveal:null,vote:null,cardKey:null,seenSent:null});
 $('#pview').hidden=false;$('#hpwrap').hidden=true;
 const r='rooms/'+code+'/',h=e=>{if(e&&e.denied&&role==='player')gone('the room was closed, or you were removed.');else fail(e)};
 punsubs.push(B.on(r+'players',v=>{P.players=v||{};if(role==='player'&&v&&!v[B.uid]&&P.status)gone('you were removed from the room.');renderPlayer()},h));
 punsubs.push(B.on(r+'status',v=>{P.status=v;if(v===null&&P.players!==null&&role==='player')gone('the host closed the room.');renderPlayer()},h));
 punsubs.push(B.on(r+'public',v=>{P.pub=v||{};renderPlayer()},h));
 punsubs.push(B.on(r+'secret/'+B.uid,v=>{P.secret=v;renderPlayer()},h));
 punsubs.push(B.on(r+'reveal',v=>{P.reveal=v;renderPlayer()},h));
 punsubs.push(B.on(r+'votes/'+B.uid,v=>{P.vote=v;renderVote()},h));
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
 // result
 const res=$('#pres');res.hidden=!rv;
 if(rv)res.innerHTML=resultHtml(P.reveal,true);
}

function renderVote(){
 if($('#pvote').hidden)return;
 const others=Object.entries(P.players||{}).filter(([u])=>u!==B.uid);
 $('#pvlist').innerHTML=others.map(([u,p])=>'<button class="tp" data-u="'+esc(u)+'" aria-pressed="'+(P.vote===u)+'">'+esc(p.name)+'</button>').join('');
 $('#pvnote').textContent=P.vote&&P.players[P.vote]?'You voted for '+P.players[P.vote].name+'. You can change your vote until the host reveals.':'Pick who you think the imposter is.';
}

const resultHtml=(r,mine)=>'<h2>result</h2><p>The word was <b class="a">'+esc(r.word)+'</b>.</p><p>'+(r.imps.length>1?'Imposters':'Imposter')+': <b class="a">'+esc(r.imps.join(', '))+'</b>'+(r.diff?'<br><span class="d">they were given “'+esc(r.diff)+'” instead.</span>':'<br><span class="d">they were given no word.</span>')+'</p>'+
 (r.tally&&r.tally.length?'<p>Most votes: <b class="a">'+esc(r.top.join(', ')||'nobody')+'</b> '+(r.top.length?(r.caught?'— caught an imposter!':'— not an imposter.'):'')+'</p><ul class="log">'+r.tally.map(t=>'<li>'+esc(t.n)+' <span class="d">'+N(t.c)+' vote'+(N(t.c)>1?'s':'')+'</span></li>').join('')+'</ul>':'<p class="d">nobody voted.</p>')+(mine?'<p class="d">Waiting for the host to start the next round.</p>':'');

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
  unsubs.push(B.on(r+'reveal',v=>{if(v)$('#hres').innerHTML=resultHtml(v,false);renderHost()},h));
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
  $('#plist').innerHTML=ids.map(u=>'<li><span class="'+(PL[u].on===false?'d':'u')+'">●</span> '+esc(PL[u].name)+(u===B.uid?' <span class="d">(you)</span>':'')+'</li>').join('')||'<li class="d">nobody yet</li>';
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
  const rv=STATUS==='revealed';
  $('#hreveal').hidden=rv;$('#hnext').hidden=!rv;
  $('#hres').hidden=!rv;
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
  const ids=Object.keys(pl).filter(u=>pl[u].on!==false);
  if(ids.length<3){fail(new Error('need at least 3 players online.'));return}
  const{name,list}=topicPool();
  if(list.length<2){fail(new Error('the topic needs at least two words.'));return}
  const k=Math.min(S.k,Math.max(1,Math.floor((ids.length-1)/2)));
  const secret=pick(list),diff=pick(list.filter(w=>w!==secret));
  const imps=new Set(shuffle(ids).slice(0,k));
  const round=(PUB.round||0)+1;
  const upd={status:'playing',reveal:null,votes:null,public:{round,first:pl[pick(ids)].name,topic:name,k,total:ids.length}};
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

async function reveal(){
 clearErr();
 try{
  const[pl,votes]=await Promise.all([B.get('rooms/'+code+'/players'),B.get('rooms/'+code+'/votes')]);
  if(!G){fail(new Error('this device lost the round details. start a new round.'));return}
  const names=u=>(pl&&pl[u]&&pl[u].name)||'?',count={};
  Object.values(votes||{}).forEach(t=>{count[t]=(count[t]||0)+1});
  const tally=Object.entries(count).map(([u,c])=>({u,n:names(u),c})).sort((a,b)=>b.c-a.c);
  const max=tally.length?tally[0].c:0,topU=tally.filter(t=>t.c===max).map(t=>t.u);
  const r={word:G.secret,diff:G.diff,imps:G.imps.map(names),tally:tally.map(t=>({n:t.n,c:t.c})),top:max?topU.map(names):[],caught:topU.some(u=>G.imps.includes(u)),round:G.round};
  await B.update('rooms/'+code,{status:'revealed',reveal:r});
 }catch(e){fail(e)}
}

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
 $('#hnext').onclick=startRound;
 $('#hreveal').onclick=reveal;
 $('#hset').onclick=$('#hset2').onclick=()=>{renderSetup();show('hsetup')};
 $('#close1').onclick=$('#close2').onclick=closeIt;
 $('#hjoin').onclick=async()=>{
  const n=cleanName($('#hn').value);if(!n){fail(new Error('type your name first.'));return}
  clearErr();ls.set(NAMEKEY,n);
  try{await timeout(joinRoom(code,n,GAME));mountPlayer()}catch(e){fail(e)}};
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(joinUrl());$('#copy').textContent='copied';setTimeout(()=>$('#copy').textContent='copy link',1200)}catch(_){$('#copy').textContent='copy failed'}};
 $('#pvlist').onclick=e=>{const b=e.target.closest('button');if(!b||P.status!=='playing')return;P.vote=b.dataset.u;renderVote();B.set('rooms/'+code+'/votes/'+B.uid,b.dataset.u).catch(fail)};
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
 }catch(e){fail(e);show('pjoin')}
}

async function init(){
 wire();
 try{B=await timeout(backend())}catch(e){fail(e);return}
 const m=/[#&]j=([A-Za-z]{4})/.exec(location.hash);
 if(m){
  // opened from the QR code
  const c=normCode(m[1]),saved=ls.get(SKEY);
  history.replaceState(null,'',location.pathname+location.search);
  const name=cleanName(ls.get(NAMEKEY)||'');
  if(saved&&saved.code===c&&saved.role==='player'&&name){await joinFlow(c,name);return}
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
