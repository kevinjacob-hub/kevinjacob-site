/* Guess the Song, live version. The host's device plays a short clip of a song out loud (a 30-second preview from the free iTunes Search API);
   everyone picks the right title from four choices on their own phone. Correct answers score more the faster they come in. */
import{run,$,$$,esc,shuffle,ls,setView,rnd}from'./roomkit.js';
import{PACKS,PACK_ORDER}from'./songs-data.js';
const SETKEY='kj-songs-live-settings',CLIPS=[5,10,20,30],ROUNDS=[3,5,8,10,15];
const S=Object.assign({rounds:8,clip:10,pack:'classics'},ls.get(SETKEY)||{});
const N=x=>Number(x)||0;
const winSecs=clip=>Math.max(20,clip+10);
const board=sc=>Object.values(sc).map(x=>({n:x.n,s:x.s})).sort((a,b)=>b.s-a.s);
const boardHtml=(b,final)=>'<h2>'+(final?'final scores':'scoreboard')+'</h2>'+(b||[]).map((x,i)=>'<div class="row"><span>'+(final&&i===0?'★ ':'')+esc(x.n)+'</span><b class="a">'+N(x.s)+'</b></div>').join('');
const LETTERS='ABCD';

/* ---------- finding a clip ---------- */
const BAD=/karaoke|tribute|instrumental|lullaby|made famous|originally performed|in the style of|backing track|ringtone|8-bit|music box|sound-?alike|workout|for babies|for kids|cover version/i;
const norm=s=>String(s||'').toLowerCase().replace(/\(.*?\)|\[.*?\]/g,' ').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim();
async function itunes(term){
 const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),7000);
 try{
  const r=await fetch('https://itunes.apple.com/search?'+new URLSearchParams({term,media:'music',entity:'song',limit:'15',country:'US'}),{signal:ctl.signal});
  if(!r.ok)throw new Error('song search answered '+r.status);
  return(await r.json()).results||[];
 }finally{clearTimeout(t)}
}
/* returns {title,artist,url,art} or null when nothing usable turned up (throws only when the search itself can't be reached) */
async function findClip([title,artist]){
 const tn=norm(title),an=norm(artist).replace(/^the /,'').split(' ')[0];
 const res=await itunes(title+' '+artist);
 const good=res.filter(r=>r.previewUrl&&!BAD.test([r.trackName,r.artistName,r.collectionName].join(' '))&&(norm(r.trackName).includes(tn)||tn.includes(norm(r.trackName))));
 const r=good.find(x=>norm(x.artistName).includes(an))||good[0];
 if(!r)return null;
 return{title,artist:norm(r.artistName).includes(an)?artist:r.artistName,url:r.previewUrl,art:(r.artworkUrl100||'').replace('100x100','300x300')};
}
let chain=Promise.resolve();
/* make sure G.songs has at least n+1 playable songs (or the pack has run out). calls are queued so lookups never overlap. */
function ensure(G,n){
 const job=chain.then(async()=>{
  let fails=0;
  while(G.songs.length<=n&&G.cands.length){
   const c=G.cands.shift();if(G.used.includes(norm(c[0])))continue;
   try{const s=await findClip(c);if(s){G.songs.push(s);G.used.push(norm(c[0]));fails=0}}
   catch(e){if(++fails>=3)throw new Error('can’t reach Apple’s song search from this device ('+(e&&e.message||e)+'). check the connection and try again.')}
  }
 });
 chain=job.catch(()=>{});return job;
}

/* ---------- audio (played from the host's device) ---------- */
const audio=new Audio();audio.preload='auto';window.__songAudio=audio;
const SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
let stopT=0;
const stopAudio=()=>{clearTimeout(stopT);try{audio.pause()}catch(_){}};
// browsers only let a page play sound after a tap; the start button counts, so touch the audio element right then
document.addEventListener('click',e=>{if(e.target.closest('#start')){try{audio.src=SILENT;const p=audio.play();p&&p.catch&&p.catch(function(){})}catch(_){}}},true);
function loadClip(url){return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;audio.oncanplay=audio.onerror=null;res(v)};
 audio.oncanplay=()=>fin(true);audio.onerror=()=>fin(false);setTimeout(()=>fin(!audio.error),7000);audio.src=url;try{audio.load()}catch(_){}})}
async function playClip(off,len){stopAudio();try{audio.currentTime=off}catch(_){}
 try{await audio.play();stopT=setTimeout(stopAudio,len*1000);return true}catch(_){return false}}

/* ---------- host engine ---------- */
let tmr=0,armed='',tick=0;
async function finish(H){
 const G=H.G;stopAudio();clearTimeout(tmr);
 await H.update({status:'done',reveal:null,guesses:null,public:{round:G.rounds,rounds:G.rounds,board:board(G.scores)}});
}
async function beginRound(H){
 const G=H.G,r=G.r;stopAudio();
 let s;
 for(;;){
  await ensure(G,r);s=G.songs[r];
  if(!s){G.rounds=r;H.saveG();if(r===0)throw new Error('couldn’t find any playable clips for that playlist.');await finish(H);return}
  if(await loadClip(s.url))break;
  G.songs.splice(r,1);               // that clip won't load: drop it and take the next song
 }
 const here=norm(s.title),pool=shuffle(PACKS[G.pack].songs.map(x=>x[0]).filter((t,i,a)=>norm(t)!==here&&a.findIndex(y=>norm(y)===norm(t))===i));
 const opts=shuffle([s.title].concat(pool.slice(0,3))).map(t=>({t}));
 const off=G.clip>=30?0:rnd(Math.min(12,30-G.clip)+1),win=winSecs(G.clip);
 G.cur={opts,correct:opts.findIndex(o=>o.t===s.title),off,t0:Date.now(),endsAt:Date.now()+win*1000,ans:{}};G.proc=null;G.early=false;G.blocked=false;
 H.saveG();
 await H.update({status:'playing',reveal:null,guesses:null,public:{round:r+1,rounds:G.rounds,win,clip:G.clip,opts:opts.map(o=>o.t),n:0,board:board(G.scores)}});
 G.blocked=!(await playClip(off,G.clip));H.saveG();
 const b=$('#blk');if(b)b.hidden=!G.blocked;
 ensure(G,r+2).catch(()=>{});          // look up the next songs while this one plays
}
function arm(H){
 const G=H.G;if(!G||!G.cur||H.STATUS!=='playing')return;
 const key=G.r+'|'+G.cur.endsAt;if(armed===key)return;armed=key;clearTimeout(tmr);
 tmr=setTimeout(()=>{if(H.G&&H.G===G&&H.STATUS==='playing')endRound(H).catch(H.fail)},Math.max(0,G.cur.endsAt-Date.now())+300);
}
/* take in the answers that arrived from phones, and end the round early once everyone online has answered */
function process(H){
 const G=H.G;if(!G||!G.cur||H.STATUS!=='playing'||G.proc==='end')return;
 const rn=G.r+1;let changed=false;
 Object.keys(H.GUESSES).forEach(u=>{
  const m=/^(\d+)\|(\d)$/.exec(H.GUESSES[u]||'');
  if(!m||+m[1]!==rn||G.cur.ans[u]||+m[2]>3)return;
  if(!G.scores[u]&&H.PL[u]){G.scores[u]={n:H.PL[u].name,s:0};G.names[u]=H.PL[u].name}   // someone who joined after the start
  if(!G.scores[u])return;
  G.cur.ans[u]={i:+m[2],t:Date.now()};changed=true;
 });
 if(changed){H.saveG();H.update({'public/n':Object.keys(G.cur.ans).length}).catch(()=>{})}
 const on=H.online().filter(u=>G.scores[u]);
 if(on.length&&on.every(u=>G.cur.ans[u])&&!G.early){
  G.early=true;setTimeout(()=>{if(H.G===G&&G.r+1===rn&&G.proc!=='end'&&H.STATUS==='playing')endRound(H).catch(H.fail)},900);
 }
}
async function endRound(H){
 const G=H.G;if(!G||!G.cur||G.proc==='end')return;
 G.proc='end';clearTimeout(tmr);
 const c=G.cur,s=G.songs[G.r],res={},winMs=winSecs(G.clip)*1000;
 Object.keys(G.scores).forEach(u=>{
  const a=c.ans[u],ok=!!a&&a.i===c.correct;let p=0;
  if(ok){const el=Math.min(winMs,Math.max(0,a.t-c.t0));p=Math.round((500+500*(1-el/winMs))/10)*10;G.scores[u].s+=p}
  res[u]={n:G.scores[u].n,ok,p,pick:a?a.i:-1};
 });
 H.saveG();
 await H.update({status:'revealed',public:Object.assign({},H.PUB,{board:board(G.scores)}),
  reveal:{round:G.r+1,rounds:G.rounds,title:s.title,artist:s.artist,art:s.art||'',correct:c.correct,opts:c.opts.map(o=>o.t),res,board:board(G.scores),last:G.r>=G.rounds-1}});
 if(G.clip<30){try{clearTimeout(stopT);audio.play();stopT=setTimeout(stopAudio,12000)}catch(_){}}   // let the song carry on while the answer shows
}

/* ---------- phone side helpers ---------- */
let ptick=0;
const secsLeft=(t0,win)=>Math.max(0,Math.ceil(win-(Date.now()-t0)/1000));

run({
 game:'songs',
 renderSetup(){
  S.rounds=ROUNDS.includes(S.rounds)?S.rounds:8;if(!CLIPS.includes(S.clip))S.clip=10;if(!PACKS[S.pack])S.pack='classics';
  $('#lv').textContent=S.rounds;
  $('#clips').innerHTML=CLIPS.map(c=>'<button data-clip="'+c+'" aria-pressed="'+(c===S.clip)+'">'+c+' sec</button>').join('');
  $('#packs').innerHTML=PACK_ORDER.map(k=>'<button data-pack="'+k+'" aria-pressed="'+(k===S.pack)+'">'+esc(PACKS[k].name)+'</button>').join('');
  ls.set(SETKEY,S);
 },
 wireSetup(re){
  const step=d=>{const i=Math.max(0,Math.min(ROUNDS.length-1,ROUNDS.indexOf(S.rounds)+d));S.rounds=ROUNDS[i];re()};
  $('#lm').onclick=()=>step(-1);$('#lp').onclick=()=>step(1);
  $('#clips').onclick=e=>{const b=e.target.closest('button');if(b){S.clip=+b.dataset.clip;re()}};
  $('#packs').onclick=e=>{const b=e.target.closest('button');if(b){S.pack=b.dataset.pack;re()}};
 },
 readSettings(){return{rounds:S.rounds,clip:S.clip,pack:S.pack}},
 startLabel:'start the game ▶',
 canStart(H){
  const n=H.online().length;
  return n<2?{ok:false,msg:'need at least 2 players ('+n+' so far). the host can join on this device too.'}:{ok:true,msg:'make sure the sound is up on this device before you start.'};
 },
 async start(H){
  const on=H.online();if(on.length<2)throw new Error('need at least 2 players.');
  const st=H.SET.pack?H.SET:S,pack=PACKS[st.pack]||PACKS.classics;
  const names={},scores={};on.forEach(u=>{names[u]=H.PL[u].name;scores[u]={n:H.PL[u].name,s:0}});
  H.G={r:0,rounds:st.rounds,clip:st.clip,pack:PACKS[st.pack]?st.pack:'classics',cands:shuffle(pack.songs.slice()),used:[],songs:[],names,scores,cur:null};
  await beginRound(H);
 },
 async hostClick(act,b,H){
  const G=H.G;
  if(act==='skip'){if(G&&G.cur&&H.STATUS==='playing')await endRound(H)}
  else if(act==='playclip'){if(G&&G.cur){const ok=await playClip(G.cur.off,G.clip);G.blocked=!ok;b.hidden=ok}}
  else if(act==='next'){if(!G)return;if(G.r<G.rounds-1){G.r++;await beginRound(H)}else await finish(H)}
  else if(act==='again'){stopAudio();clearTimeout(tmr);H.G=null;H.saveG();await H.update({status:'lobby',reveal:null,guesses:null,public:{round:0}})}
 },
 hostRender(H,el){
  process(H);arm(H);
  const pub=H.PUB,st=H.STATUS,G=H.G;clearInterval(tick);
  if(st==='done'){
   const b=pub.board||[],top=b.length?b[0].s:0,w=b.filter(x=>x.s===top).map(x=>x.n);
   setView(el,'done','<h1 class="ctr">final scores<span class="a">_</span></h1><p class="ctr" id="hwin"></p><div id="hb"></div><p><button class="btn big" data-act="again">play again</button></p>');
   $('#hwin').innerHTML=(w.length>1?'tie between ':'winner: ')+'<b class="a">'+esc(w.join(', '))+'</b> with '+N(top)+' points';
   $('#hb').innerHTML=boardHtml(b,true);return;
  }
  if(st==='revealed'&&H.REVEAL){
   const r=H.REVEAL,rows=Object.values(r.res||{}).sort((a,b)=>b.p-a.p);
   setView(el,'rev'+r.round,'<p class="ctr d" id="rno"></p><div class="ctr" id="art"></div><h1 class="ctr" id="rt"></h1><p class="ctr d" id="ra"></p><div id="rr"></div><div id="hb"></div><p><button class="btn big" data-act="next" id="nx"></button></p>');
   $('#rno').textContent='song '+r.round+' of '+r.rounds;
   $('#art').innerHTML=r.art?'<img class="sart" src="'+esc(r.art)+'" alt="" width="160" height="160">':'';
   $('#rt').textContent=r.title;$('#ra').textContent=r.artist;
   $('#rr').innerHTML='<h2>this song</h2>'+rows.map(x=>'<div class="row"><span>'+(x.ok?'<b class="u">✓</b> ':'<span class="d">✗</span> ')+esc(x.n)+'</span><b class="'+(x.ok?'a':'d')+'">'+(x.ok?'+'+N(x.p):(x.pick<0?'no answer':'0'))+'</b></div>').join('');
   $('#hb').innerHTML=boardHtml(r.board);
   $('#nx').textContent=r.last?'final scores ▶':'next song ▶';
   return;
  }
  const n=G&&G.cur?Object.keys(G.cur.ans).length:N(pub.n),tot=H.online().length;
  const fresh=setView(el,'play'+(pub.round||0),'<p class="ctr d" id="rno"></p><div class="eq ctr" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><h1 class="ctr">name that song<span class="a">_</span></h1><p class="ctr" style="font-size:clamp(40px,14vw,64px);font-weight:700;margin:0" id="cd"></p><p class="ctr" id="na"></p><p class="ctr"><button class="btn" id="blk" data-act="playclip" hidden>▶ tap to play the clip</button></p><p class="ctr"><button data-act="skip">skip to the answer</button></p><div id="hb"></div>');
  $('#rno').textContent='song '+(pub.round||1)+' of '+(pub.rounds||'?');
  $('#na').textContent=n+' of '+tot+' answered';
  $('#hb').innerHTML=boardHtml(pub.board);
  if(fresh&&G&&G.blocked){const b=$('#blk');if(b)b.hidden=false}
  const cd=()=>{const e=$('#cd');if(!e||!G||!G.cur)return;e.textContent=Math.max(0,Math.ceil((G.cur.endsAt-Date.now())/1000));e.style.color='var(--acc)'};
  cd();tick=setInterval(cd,250);
 },
 /* ---------- phones ---------- */
 playerRender(P,el){
  const st=P.status,pub=P.pub||{},me=P.uid;clearInterval(ptick);
  if(st===null)return;
  const list=Object.values(P.players||{});
  if(st==='lobby'){
   setView(el,'lobby','<p class="ctr d">Get ready to name some songs. The sound plays from the host’s device, not your phone.</p><div id="wait" class="ctr"></div>');
   $('#wait').innerHTML='<p>'+list.length+' player'+(list.length===1?'':'s')+' in the room: '+list.map(p=>esc(p.name)).join(', ')+'</p><p>Waiting for the host to start.</p>';return;
  }
  if(st==='done'){
   setView(el,'done','<h1 class="ctr">final scores<span class="a">_</span></h1><div id="b"></div><p class="d ctr">Waiting for the host to play again.</p>');
   $('#b').innerHTML=boardHtml(pub.board,true);return;
  }
  if(st==='revealed'&&P.reveal){
   const r=P.reveal,mine=(r.res||{})[me];
   setView(el,'rev'+r.round,'<p class="ctr d" id="rno"></p><h1 class="ctr" id="rs"></h1><div class="ctr" id="art"></div><p class="ctr">It was <b class="a" id="rt"></b><br><span class="d" id="ra"></span></p><div id="b"></div><p class="d ctr">Waiting for the host to continue.</p>');
   $('#rno').textContent='song '+r.round+' of '+r.rounds;
   $('#rs').innerHTML=mine?(mine.ok?'<span class="u">correct!</span> <span class="a">+'+N(mine.p)+'</span>':(mine.pick<0?'<span class="d">time’s up</span>':'<span class="d">not this one</span>')):'<span class="d">next one!</span>';
   $('#art').innerHTML=r.art?'<img class="sart" src="'+esc(r.art)+'" alt="" width="140" height="140">':'';
   $('#rt').textContent=r.title;$('#ra').textContent=r.artist;$('#b').innerHTML=boardHtml(r.board);return;
  }
  // playing: four choices
  const rn=N(pub.round),m=/^(\d+)\|(\d)$/.exec(P.guess||''),mine=m&&+m[1]===rn?+m[2]:-1,opts=pub.opts||[];
  const fresh=setView(el,'play'+rn,'<p class="ctr d" id="rno"></p><h1 class="ctr">which song is it?</h1><p class="ctr" style="font-size:44px;font-weight:700;margin:0" id="cd"></p><div id="opts"></div><p class="ctr d" id="lk"></p>');
  if(fresh){el._t0=Date.now();
   $('#rno').textContent='song '+rn+' of '+N(pub.rounds);
   $('#opts').innerHTML=opts.map((t,i)=>'<button class="btn big opt" data-act="pick" data-i="'+i+'"><b>'+LETTERS[i]+'</b> '+esc(t)+'</button>').join('');
  }
  $$('#opts .opt').forEach((b,i)=>{b.classList.toggle('sel',i===mine);b.disabled=mine>=0});
  $('#lk').textContent=mine>=0?'✓ locked in. waiting for everyone else…':'tap the song you hear.';
  const win=N(pub.win)||20,t0=el._t0||Date.now(),cd=()=>{const e=$('#cd');if(!e)return;const s=secsLeft(t0,win);e.textContent=s;e.style.color=s<=5?'var(--acc)':'var(--fg)'};
  cd();ptick=setInterval(cd,250);
 },
 async playerClick(act,b,P){
  if(act==='pick'){
   const rn=N(P.pub.round),m=/^(\d+)\|(\d)$/.exec(P.guess||'');if(m&&+m[1]===rn)return;
   await P.send('guesses',rn+'|'+b.dataset.i);
  }
 }
});
