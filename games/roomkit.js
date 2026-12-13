/* Shared room shell for the live party games (Guess the Thing, Wavelength).
   Handles: host/join screens, QR + room code lobby, player list, reconnecting, closing the room.
   Each game supplies a config with its own settings, host screen and phone screen. */
import{backend,createRoom,joinRoom,rejoin,watchConnection,closeRoom,leaveRoom,normCode,timeout,gotoGame}from'./net.js';
export const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
export const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
export const ls={get:k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}},del:k=>{try{localStorage.removeItem(k)}catch(_){}}};
/* set innerHTML only when the view key changes, so typing in an input isn't wiped by live updates */
export const setView=(el,key,html)=>{if(el.dataset.k===key)return false;el.dataset.k=key;el.innerHTML=html;return true};

export function qrSvg(text){const q=qrcode(0,'M');q.addData(text);q.make();const c=q.getModuleCount(),m=4;let d='';
 for(let r=0;r<c;r++)for(let x=0;x<c;x++)if(q.isDark(r,x))d+='M'+(x+m)+' '+(r+m)+'h1v1h-1z';
 return'<svg viewBox="0 0 '+(c+2*m)+' '+(c+2*m)+'" shape-rendering="crispEdges" role="img" aria-label="QR code to join the game"><rect width="100%" height="100%" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'}

export async function run(cfg){
 const GAME=cfg.game,SKEY='kj-'+GAME+'-live',HKEY=SKEY+'-host',NAMEKEY='kj-player-name';
 const SCREENS=['home','pjoin','hsetup','hlobby','hplay'];
 let B=null,code=null,role=null,unsubs=[],punsubs=[];
 /* H: what the host sees. P: what a player's phone sees. Games read these and call the helpers. */
 const H={SET:{},PL:{},PUB:{},STATUS:null,REVEAL:null,INPUTS:{},VOTES:{},GUESSES:{},G:null,
  get B(){return B},get code(){return code},
  set:(p,v)=>B.set('rooms/'+code+'/'+p,v),update:o=>B.update('rooms/'+code,o),get:p=>B.get('rooms/'+code+'/'+p),
  saveG:()=>ls.set(HKEY,H.G),fail:e=>fail(e),online:()=>Object.keys(H.PL).filter(u=>H.PL[u].on!==false)};
 const P={settings:{},players:null,status:null,pub:{},secret:null,reveal:null,input:null,guess:null,vote:null,
  get B(){return B},get code(){return code},get uid(){return B.uid},
  send:(kind,v)=>B.set('rooms/'+code+'/'+kind+'/'+B.uid,v).catch(fail),fail:e=>fail(e),
  online:()=>Object.values(P.players||{}).filter(p=>p.on!==false)};
 const show=id=>{SCREENS.forEach(s=>$('#'+s).hidden=s!==id);scrollTo(0,0)};
 const fail=e=>{const m=e&&e.denied?'the game server refused that. the database rules may not be set up yet.':(e&&e.message)||String(e);const el=$('#err');el.textContent=m;el.hidden=false;console.error(e)};
 const clearErr=()=>{$('#err').hidden=true};
 const joinUrl=()=>location.href.split('#')[0].split('?')[0]+'#j='+code;
 const cleanName=s=>(s||'').trim().replace(/\s+/g,' ').slice(0,20);
 const save=()=>ls.set(SKEY,{role,code});
 const stop=a=>{a.forEach(u=>{try{u()}catch(_){}});a.length=0};

 /* ---------- player side ---------- */
 function mountPlayer(){
  stop(punsubs);Object.assign(P,{settings:{},players:null,status:null,pub:{},secret:null,reveal:null,input:null,guess:null,vote:null});
  $('#pbody').dataset.k='';
  $('#pview').hidden=false;$('#hpwrap').hidden=true;
  const r='rooms/'+code+'/',h=e=>{if(e&&e.denied&&role==='player')lost('the room was closed, or you were removed.',true);else fail(e)};
  const on=(p,f)=>punsubs.push(B.on(r+p,v=>{f(v);renderPlayer()},h));
  on('players',v=>{P.players=v||{};if(role==='player'&&v&&!v[B.uid]&&P.status)lost('you were removed from the room.')});
  on('status',v=>{P.status=v;if(v===null&&P.players!==null&&role==='player')lost('the host closed the room.')});
  on('public',v=>{P.pub=v||{}});
  on('settings',v=>{P.settings=v||{}});
  on('secret/'+B.uid,v=>{P.secret=v});
  on('reveal',v=>{P.reveal=v});
  on('inputs/'+B.uid,v=>{P.input=v});
  on('guesses/'+B.uid,v=>{P.guess=v});
  on('votes/'+B.uid,v=>{P.vote=v});
 }
 /* A missing record or a refused read is not proof you were thrown out: it can be a dropped connection. Try to put yourself back; only leave if the room is really gone. */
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
  if(P.players===null||P.status===undefined)return;
  const me=P.players[B.uid];
  $('#phead').innerHTML='<span class="pill">room <b>'+esc(code)+'</b></span> <span class="pill">'+esc(me?me.name:'')+'</span>';
  cfg.playerRender(P,$('#pbody'));
 }

 /* ---------- host side ---------- */
 function renderSetup(){cfg.renderSetup();$('#create').textContent=code?'save settings':'create room'}
 async function create(){
  let s;try{s=cfg.readSettings()}catch(e){$('#serr').textContent=e.message;$('#serr').hidden=false;return}
  $('#serr').hidden=true;clearErr();
  try{
   if(code){await B.set('rooms/'+code+'/settings',s);enterHost(code,true);return}
   $('#create').disabled=true;
   const c=await timeout(createRoom(GAME,s));
   role='host';code=c;H.G=null;ls.del(HKEY);save();enterHost(c);
  }catch(e){fail(e)}finally{$('#create').disabled=false}
 }
 function enterHost(c,keep){
  code=c;role='host';$('#hsetup').hidden=true;
  if(!keep){stop(unsubs);
   const r='rooms/'+code+'/',h=e=>fail(e),on=(p,f)=>unsubs.push(B.on(r+p,v=>{f(v);renderHost()},h));
   on('players',v=>{H.PL=v||{}});on('settings',v=>{H.SET=v||{}});on('public',v=>{H.PUB=v||{}});on('status',v=>{H.STATUS=v});on('reveal',v=>{H.REVEAL=v});
   on('inputs',v=>{H.INPUTS=v||{}});on('votes',v=>{H.VOTES=v||{}});on('guesses',v=>{H.GUESSES=v||{}});
   H.G=ls.get(HKEY);
  }
  $('#rcode').textContent=code;$('#hcode').textContent=code;
  $('#qr').innerHTML=qrSvg(joinUrl());
  if(H.PL[B.uid])mountPlayer();
  renderHost();
 }
 let hostBusy=false;
 /* people who rejoin from another browser leave an offline copy of their name behind. drop offline entries that share a name with someone online. */
 async function cleanGhosts(){
  const names=new Set(Object.values(H.PL).filter(p=>p.on!==false).map(p=>String(p.name).toLowerCase()));
  const ghosts=Object.keys(H.PL).filter(u=>H.PL[u].on===false&&names.has(String(H.PL[u].name).toLowerCase()));
  await Promise.all(ghosts.map(u=>B.remove('rooms/'+code+'/players/'+u).catch(()=>{})));
 }
 function renderHost(){
  if(role!=='host'||!code)return;
  if($('#hsetup').hidden===false)return;
  const ids=Object.keys(H.PL);
  if(H.STATUS==='lobby'||H.STATUS===null){
   show('hlobby');
   $('#plist').innerHTML=ids.map(u=>'<li><span class="'+(H.PL[u].on===false?'d':'u')+'">●</span> '+esc(H.PL[u].name)+(u===B.uid?' <span class="d">(you)</span>':'')+(cfg.lobbyTag?cfg.lobbyTag(H,u):'')+(H.PL[u].on===false?' <button class="rm" data-rm="'+esc(u)+'" aria-label="Remove '+esc(H.PL[u].name)+'" title="gone offline: remove">✕</button>':'')+'</li>').join('')||'<li class="d">nobody yet</li>';
   const c=cfg.canStart(H);$('#start').disabled=!c.ok;$('#need').hidden=c.ok&&!c.msg;$('#need').textContent=c.msg||'';
   $('#start').textContent=cfg.startLabel||'start';
   $('#hpwrap').hidden=!!H.PL[B.uid];
  }else{
   show('hplay');
   cfg.hostRender(H,$('#hbody'));
  }
 }
 async function startGame(){
  if(hostBusy)return;hostBusy=true;clearErr();
  try{await cleanGhosts();await cfg.start(H)}catch(e){fail(e)}finally{hostBusy=false}
 }
 async function closeIt(){
  if(!confirm('Close the room? Everyone will be disconnected.'))return;
  try{await closeRoom(code)}catch(e){fail(e);return}
  stop(unsubs);stop(punsubs);ls.del(SKEY);ls.del(HKEY);
  code=null;role=null;H.G=null;H.PL={};H.PUB={};H.STATUS=null;H.REVEAL=null;H.INPUTS={};H.VOTES={};H.GUESSES={};
  $('#pview').hidden=true;$('#hpwrap').hidden=false;show('home');
 }

 /* ---------- wiring ---------- */
 function wire(){
  cfg.wireSetup&&cfg.wireSetup(renderSetup);
  $('#bhost').onclick=()=>{clearErr();renderSetup();show('hsetup')};
  $('#bjoin').onclick=()=>{clearErr();$('#jc').value='';$('#jn').value=ls.get(NAMEKEY)||'';show('pjoin')};
  $('#sback').onclick=()=>{if(code){$('#hsetup').hidden=true;renderHost()}else show('home')};
  $('#jback').onclick=()=>show('home');
  $('#create').onclick=create;
  $('#jc').oninput=e=>{e.target.value=normCode(e.target.value)};
  $('#jgo').onclick=()=>joinFlow(normCode($('#jc').value),cleanName($('#jn').value));
  $('#jn').onkeydown=$('#jc').onkeydown=e=>{if(e.key==='Enter')$('#jgo').click()};
  $('#start').onclick=startGame;
  $('#plist').onclick=e=>{const b=e.target.closest('[data-rm]');if(b&&H.PL[b.dataset.rm]&&H.PL[b.dataset.rm].on===false)B.remove('rooms/'+code+'/players/'+b.dataset.rm).catch(fail)};
  $('#hset').onclick=()=>{renderSetup();show('hsetup')};
  $('#close1').onclick=$('#close2').onclick=closeIt;
  $('#hbody').onclick=e=>{const b=e.target.closest('[data-act]');if(b&&cfg.hostClick)Promise.resolve(cfg.hostClick(b.dataset.act,b,H)).catch(fail)};
  $('#hbody').oninput=e=>cfg.hostInput&&cfg.hostInput(e,H);
  $('#pbody').onclick=e=>{const b=e.target.closest('[data-act]');if(b&&cfg.playerClick)Promise.resolve(cfg.playerClick(b.dataset.act,b,P)).catch(fail)};
  $('#pbody').onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input[data-enter]')){e.preventDefault();const b=$('#pbody [data-act="'+e.target.dataset.enter+'"]');b&&b.click()}};
  $('#hjoin').onclick=async()=>{
   const n=cleanName($('#hn').value);if(!n){fail(new Error('type your name first.'));return}
   clearErr();ls.set(NAMEKEY,n);
   try{await timeout(joinRoom(code,n,GAME));mountPlayer()}catch(e){fail(e)}};
  $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(joinUrl());$('#copy').textContent='copied';setTimeout(()=>$('#copy').textContent='copy link',1200)}catch(_){$('#copy').textContent='copy failed'}};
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
}

/* hold-to-reveal card (same look as the Imposter card) */
export function holdCard(el,bodyHtml,label){
 const hide='<div class="h">hold to reveal</div><div class="h">keep it hidden from everyone</div>';
 el.innerHTML='<div class="card" tabindex="0" role="button" aria-label="'+esc(label||'Hold to reveal')+'">'+hide+'</div>';
 const c=el.firstChild;
 const on=()=>{c.classList.add('on');c.innerHTML=bodyHtml},off=()=>{c.classList.remove('on');c.innerHTML=hide};
 c.addEventListener('pointerdown',e=>{e.preventDefault();on()});
 ['pointerup','pointerleave','pointercancel'].forEach(t=>c.addEventListener(t,off));
 c.addEventListener('contextmenu',e=>e.preventDefault());
 c.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();on()}});
 c.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')off()});
 c.addEventListener('blur',off);
}
