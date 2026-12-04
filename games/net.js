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
  off:()=>D.goOffline(db)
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
/* Joining writes your own player record. It is refused if the room doesn't exist. */
export async function joinRoom(code,name,game){
 const b=await backend(),me='rooms/'+code+'/players/'+b.uid;
 try{await b.set(me,{name,on:true})}catch(e){if(e.denied)throw Object.assign(new Error('no room with that code.'),{noRoom:true});throw e}
 const g=await b.get('rooms/'+code+'/game');
 if(g!==game){await b.remove(me).catch(()=>{});throw Object.assign(new Error(g?'that code is for a different game.':'no room with that code.'),{noRoom:true})}
 b.presence(me+'/on');
}
export async function closeRoom(code){const b=await backend();await b.remove('rooms/'+code)}
export async function leaveRoom(code){const b=await backend();await b.remove('rooms/'+code+'/players/'+b.uid)}

/* close the connection when a page only needed a quick read (the games hub) */
export async function disconnect(){try{const b=await backend();b.off&&b.off()}catch(e){}}
/* top n entries under a path, best first (ordered by child c) */
export async function top(path,c,n){const b=await backend();return b.top(path,c,n)}
