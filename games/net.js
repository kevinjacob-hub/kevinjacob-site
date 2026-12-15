/* Shared multiplayer layer for the party games. Wraps Firebase Realtime Database + anonymous auth.
   Tests can swap the backend by defining window.__NET_MOCK__ before this module loads. */
import CONFIG from './firebase-config.js';
const V='10.14.1',CDN='https://www.gstatic.com/firebasejs/'+V+'/';
let P=null;
const wrapErr=e=>{const x=new Error((e&&e.message)||String(e));x.denied=/permission[_ ]denied|PERMISSION_DENIED/i.test(x.message)||(e&&e.code==='PERMISSION_DENIED');x.code=e&&e.code;return x};
export const backend=()=>P||(P=window.__NET_MOCK__?Promise.resolve(window.__NET_MOCK__()):firebase());

async function firebase(){
 const[A,Au,D]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-auth.js'),import(CDN+'firebase-database.js')]);
 const app=A.initializeApp(CONFIG),auth=Au.getAuth(app),db=D.getDatabase(app);
 if(auth.authStateReady)await auth.authStateReady();
 if(!auth.currentUser)await Au.signInAnonymously(auth);
 const R=p=>D.ref(db,p),w=f=>async(...a)=>{try{return await f(...a)}catch(e){throw wrapErr(e)}};
 return{
  uid:auth.currentUser.uid,
  get:w(async p=>(await D.get(R(p))).val()),
  set:w((p,v)=>D.set(R(p),v)),
  update:w((p,o)=>D.update(R(p),o)),
  remove:w(p=>D.remove(R(p))),
  on:(p,cb,err)=>D.onValue(R(p),s=>cb(s.val()),e=>err&&err(wrapErr(e))),
  presence:p=>{const r=R(p);return D.onValue(R('.info/connected'),s=>{if(s.val()){D.onDisconnect(r).set(false);D.set(r,true).catch(()=>{})}})},
  top:w(async(p,c,n)=>{const s=await D.get(D.query(R(p),D.orderByChild(c),D.limitToLast(n)));const o=[];s.forEach(x=>{o.push(x.val())});return o.reverse()}),
  stamp:()=>D.serverTimestamp(),
  off:()=>D.goOffline(db),
  conn:cb=>D.onValue(R('.info/connected'),s=>cb(!!s.val())),
  refresh:()=>{D.goOffline(db);D.goOnline(db)}
 }
}

/* ---- rooms ---- */
const L='ABCDEFGHJKLMNPQRSTUVWXYZ';
export const normCode=s=>(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
export const newCode=()=>Array.from({length:4},()=>L[Math.floor(Math.random()*L.length)]).join('');
export const timeout=(p,ms=12000)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(Object.assign(new Error('can’t reach the game server. check your connection.'),{offline:true})),ms))]);

/* The host claims a code (creation only works if the code is free), then fills in the room. */
export async function createRoom(game,settings){
 const b=await backend();
 for(let k=0;k<10;k++){
  const c=newCode();
  try{await b.set('rooms/'+c+'/host',b.uid)}catch(e){if(e.denied)continue;throw e}
  await b.update('rooms/'+c,{game,status:'lobby',settings,created:b.stamp(),public:{round:0}});
  return c;
 }
 throw new Error('couldn’t create a room. try again.');
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* Joining writes your own player record. It is refused if the room doesn't exist. */
export async function joinRoom(code,name,game){
 const b=await backend(),me='rooms/'+code+'/players/'+b.uid;
 try{await b.set(me,{name,on:true})}catch(e){if(e.denied)throw Object.assign(new Error('no room with that code.'),{noRoom:true});throw e}
 // check it is the right game. an empty or failed read is not proof of a wrong room (slow connection, host still setting up), so retry and never remove yourself over it
 let g=null;
 for(let i=0;i<4&&!g;i++){try{g=await b.get('rooms/'+code+'/game')}catch(e){if(!e.denied)throw e}if(!g)await sleep(300*(i+1))}
 if(g&&g!==game){await b.remove(me).catch(()=>{});throw Object.assign(new Error('that code is for a different game.'),{noRoom:true,wrongGame:g})}
 b.presence(me+'/on');
}
/* If your player record vanished but the room is still there, put it back instead of kicking you out. Throws if the room is gone. */
export async function rejoin(code,name){
 const b=await backend(),me='rooms/'+code+'/players/'+b.uid;
 await b.set(me,{name:(name||'player').slice(0,20),on:true});b.presence(me+'/on');
}
/* A banner when the connection drops, and a forced reconnect when a phone wakes up, because phones kill sockets when they sleep. */
export function watchConnection(b){
 if(!b||!b.conn||window.__connWatch)return;window.__connWatch=1;
 const el=document.createElement('div');el.setAttribute('role','status');
 el.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99;padding:8px 12px;text-align:center;font-size:13px;line-height:1.3;background:#b45309;color:#fff;display:none';
 el.textContent='connection lost. trying to reconnect...';document.body.append(el);
 let t=null;b.conn(on=>{clearTimeout(t);if(on)el.style.display='none';else t=setTimeout(()=>{el.style.display='block'},2500)});
 const kick=()=>{try{b.refresh&&b.refresh()}catch(_){}};
 let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(hid&&Date.now()-hid>4000)kick()});
 addEventListener('online',kick);
}
export async function closeRoom(code){const b=await backend();await b.remove('rooms/'+code)}
export async function leaveRoom(code){const b=await backend();await b.remove('rooms/'+code+'/players/'+b.uid)}

/* close the connection when a page only needed a quick read (the games hub) */
export async function disconnect(){try{const b=await backend();b.off&&b.off()}catch(e){}}
/* top n entries under a path, best first (ordered by child c) */
export async function top(path,c,n){const b=await backend();return b.top(path,c,n)}

/* If a code belongs to another game, send the player to that game's page and join it there (name is already saved). */
export const GAME_PAGES={guess:'guess.html',clapback:'clapback.html',songs:'songs.html',cauldron:'cauldron.html',wavelength:'wavelength.html',imposter:'imposter.html'};
export function gotoGame(e,code){
 const p=e&&e.wrongGame&&GAME_PAGES[e.wrongGame];if(!p)return false;
 location.href=p+'#j='+code+'&go=1';return true}
