/* Guess the Song, live version. The host's device plays a tiny clip of a song out loud (from a 30-second preview on the free iTunes Search API),
   then a longer one, then a longer one, until somebody types the right title on their phone. The earlier the clip, the more the win is worth. */
import{run,$,$$,esc,shuffle,ls,setView,rnd}from'./roomkit.js';
import{PACKS,PACK_ORDER}from'./songs-data.js';
const SETKEY='kj-songs-live-settings',STARTS=[1,2,3],ROUNDS=[3,5,8,10,15],GAP=5;
const S=Object.assign({rounds:8,start:2,pack:'classics'},ls.get(SETKEY)||{});
const N=x=>Number(x)||0;
const board=sc=>Object.values(sc).map(x=>({n:x.n,s:x.s})).sort((a,b)=>b.s-a.s);
const boardHtml=(b,final)=>'<h2>'+(final?'final scores':'scoreboard')+'</h2>'+(b||[]).map((x,i)=>'<div class="row"><span>'+(final&&i===0?'★ ':'')+esc(x.n)+'</span><b class="a">'+N(x.s)+'</b></div>').join('');
/* clip lengths in seconds, growing until the full 30-second preview */
const lensFor=s=>{const a=[1,1.6,2.6,4,6,9,13].map(m=>Math.min(30,Math.max(1,Math.round(s*m))));a.push(30);return a.filter((x,i)=>a.indexOf(x)===i).sort((x,y)=>x-y)};
const pointsFor=i=>Math.max(300,1000-100*i);
/* typed answers: forgiving about case, punctuation, a leading "the", the bracketed part of a title, and small typos */
const gnorm=s=>String(s||'').toLowerCase().replace(/&/g,' and ').replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const lev=(a,b)=>{if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return Math.max(m,n);let p=Array.from({length:n+1},(_,j)=>j);
 for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]};
function variants(title){
 const out=new Set(),add=s=>{const n=gnorm(s);if(!n)return;out.add(n);if(n.startsWith('the '))out.add(n.slice(4));if(n.startsWith('a '))out.add(n.slice(2))};
 add(title);add(title.replace(/\(.*?\)|\[.*?\]/g,' '));(title.match(/\((.*?)\)/g)||[]).forEach(p=>add(p.slice(1,-1)));
 const w=gnorm(title.replace(/\(.*?\)/g,' ')).split(' ');                         // "Let It Snow! Let It Snow! Let It Snow!" -> "let it snow"
 [2,3].forEach(k=>{if(w.length%k)return;const n=w.length/k,seg=w.slice(0,n).join(' ');let ok=true;for(let j=1;j<k;j++)if(w.slice(j*n,(j+1)*n).join(' ')!==seg)ok=false;if(ok)add(seg)});
 return Array.from(out);
}
const tol=n=>n<=4?0:n<=8?1:n<=14?2:3;
const isMatch=(guess,title)=>{const g=gnorm(guess);return g.length>=2&&variants(title).some(v=>g===v||lev(g,v)<=tol(v.length))};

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
   const c=G.cands.shift(),vs=variants(c[0]);if(vs.some(v=>G.used.includes(v)))continue;   // never two versions of the same song in one game
   
   try{const s=await findClip(c);if(s){G.songs.push(s);G.used.push(...vs);fails=0}}
   catch(e){if(++fails>=3)throw new Error('can’t reach Apple’s song search from this device ('+(e&&e.message||e)+'). check the connection and try again.')}
  }
 });
 chain=job.catch(()=>{});return job;
}

/* ---------- audio (played from the host's device) ---------- */
const audio=new Audio();audio.preload='auto';window.__songAudio=audio;
const SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
let stopT=0;
const stopAudio=()=>{clearTimeout(stopT);audio.loop=false;try{audio.pause()}catch(_){}};
// browsers only let a page play sound after a tap; the start button counts, so touch the audio element right then
document.addEventListener('click',e=>{if(e.target.closest('#start')){try{audio.src=SILENT;const p=audio.play();p&&p.catch&&p.catch(function(){})}catch(_){}}},true);
function loadClip(url){return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;audio.oncanplay=audio.onerror=null;res(v)};
 audio.oncanplay=()=>fin(true);audio.onerror=()=>fin(false);setTimeout(()=>fin(!audio.error),7000);audio.src=url;try{audio.load()}catch(_){}})}
async function playClip(off,len){stopAudio();try{audio.currentTime=off}catch(_){}
 try{await audio.play();stopT=setTimeout(stopAudio,len*1000);return true}catch(_){return false}}

/* ---------- host engine ---------- */

/* ---------- host engine ---------- */
let tick=0,loopKey='',wake=null;
const sleep=ms=>new Promise(r=>{const t=setTimeout(()=>{wake=null;r()},ms);wake=()=>{clearTimeout(t);wake=null;r()}});
async function finish(H){
 const G=H.G;stopAudio();loopKey='';
 await H.update({status:'done',reveal:null,guesses:null,votes:null,public:{round:G.rounds,rounds:G.rounds,board:board(G.scores)}});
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
 const id=Date.now();loopKey=id;
 G.cur={id,lens:lensFor(G.start),stage:0,phase:'play',phaseEnds:0,seen:{},feed:[]};G.proc=null;G.blocked=false;
 H.saveG();
 await H.update({status:'playing',reveal:null,guesses:null,votes:null,public:{round:r+1,rounds:G.rounds,stage:1,stages:G.cur.lens.length,len:G.cur.lens[0],phase:'play',psec:G.cur.lens[0],feed:[],board:board(G.scores)}});
 runStages(H,G,id).catch(H.fail);
 ensure(G,r+2).catch(()=>{});          // look up the next songs while this one plays
}
/* play the clip, let people guess, play a longer one, and so on. stops quietly as soon as the round ends or something else took over. */
async function runStages(H,G,id){
 const live=()=>H.G===G&&G.cur&&G.cur.id===id&&G.proc!=='end';
 for(let i=G.cur.stage;i<G.cur.lens.length;i++){
  if(!live())return;
  const len=G.cur.lens[i];G.cur.stage=i;G.cur.phase='play';G.cur.phaseEnds=Date.now()+len*1000;H.saveG();
  await H.update({'public/stage':i+1,'public/len':len,'public/phase':'play','public/psec':len}).catch(()=>{});
  const ok=await playClip(0,len);if(!live())return;
  G.blocked=!ok;const b=$('#blk');if(b)b.hidden=ok;
  await sleep(len*1000);if(!live())return;
  stopAudio();
  if(i===G.cur.lens.length-1)break;
  G.cur.phase='gap';G.cur.phaseEnds=Date.now()+GAP*1000;H.saveG();
  await H.update({'public/phase':'gap','public/psec':GAP}).catch(()=>{});
  await sleep(GAP*1000);if(!live())return;
 }
 if(live()){await sleep(GAP*1000);if(live())await endRound(H,null)}       // after the full clip, one last chance, then nobody got it
}
/* read the guesses that phones sent: right one ends the round, wrong ones go on the feed */
function process(H){
 const G=H.G;if(!G||!G.cur||H.STATUS!=='playing'||G.proc==='end')return;
 const rn=G.r+1,title=G.songs[G.r].title,cur=G.cur;let feedChanged=false,winner=null;const fb={};
 Object.keys(H.GUESSES).forEach(u=>{
  const m=/^(\d+)\|(\d+)\|([\s\S]*)$/.exec(H.GUESSES[u]||'');
  if(!m||+m[1]!==rn||+m[2]<=(cur.seen[u]||0))return;
  if(!G.scores[u]&&H.PL[u]){G.scores[u]={n:H.PL[u].name,s:0};G.names[u]=H.PL[u].name}   // someone who joined after the start
  if(!G.scores[u])return;
  cur.seen[u]=+m[2];const t=m[3].trim().slice(0,40);if(!t)return;
  if(isMatch(t,title)){if(!winner)winner=u}
  else{cur.feed.push({n:G.scores[u].n,t});cur.feed=cur.feed.slice(-6);feedChanged=true;fb['votes/'+u]=rn+'|'+m[2]+'|no'}
 });
 if(winner){H.saveG();endRound(H,winner).catch(H.fail);return}
 if(feedChanged){H.saveG();H.update(Object.assign({'public/feed':cur.feed},fb)).catch(()=>{})}
}
async function endRound(H,winner){
 const G=H.G;if(!G||!G.cur||G.proc==='end')return;
 G.proc='end';if(wake)wake();
 const c=G.cur,s=G.songs[G.r],p=winner?pointsFor(c.stage):0;
 if(winner)G.scores[winner].s+=p;
 H.saveG();
 await H.update({status:'revealed',public:Object.assign({},H.PUB,{board:board(G.scores)}),
  reveal:{round:G.r+1,rounds:G.rounds,title:s.title,artist:s.artist,art:s.art||'',win:winner||null,winner:winner?G.scores[winner].n:null,stage:c.stage+1,len:c.lens[c.stage],pts:p,board:board(G.scores),last:G.r>=G.rounds-1}});
 try{clearTimeout(stopT);audio.loop=true;audio.play()}catch(_){}   // the song keeps playing (and loops) on the answer screen until the host moves on
}

/* ---------- phone side helpers ---------- */
let ptick=0;
const nextSeq=(g,rn)=>{const m=/^(\d+)\|(\d+)\|/.exec(g||'');return m&&+m[1]===rn?+m[2]+1:1};

run({
 game:'songs',
 renderSetup(){
  S.rounds=ROUNDS.includes(S.rounds)?S.rounds:8;if(!STARTS.includes(S.start))S.start=2;if(!PACKS[S.pack])S.pack='classics';
  $('#lv').textContent=S.rounds;
  $('#clips').innerHTML=STARTS.map(c=>'<button data-start="'+c+'" aria-pressed="'+(c===S.start)+'">'+c+' second'+(c>1?'s':'')+'</button>').join('');
  $('#packs').innerHTML=PACK_ORDER.map(k=>'<button data-pack="'+k+'" aria-pressed="'+(k===S.pack)+'">'+esc(PACKS[k].name)+'</button>').join('');
  ls.set(SETKEY,S);
 },
 wireSetup(re){
  const step=d=>{const i=Math.max(0,Math.min(ROUNDS.length-1,ROUNDS.indexOf(S.rounds)+d));S.rounds=ROUNDS[i];re()};
  $('#lm').onclick=()=>step(-1);$('#lp').onclick=()=>step(1);
  $('#clips').onclick=e=>{const b=e.target.closest('button');if(b){S.start=+b.dataset.start;re()}};
  $('#packs').onclick=e=>{const b=e.target.closest('button');if(b){S.pack=b.dataset.pack;re()}};
 },
 readSettings(){return{rounds:S.rounds,start:S.start,pack:S.pack}},
 startLabel:'start the game ▶',
 canStart(H){
  const n=H.online().length;
  return n<2?{ok:false,msg:'need at least 2 players ('+n+' so far). the host can join on this device too.'}:{ok:true,msg:'make sure the sound is up on this device before you start.'};
 },
 async start(H){
  const on=H.online();if(on.length<2)throw new Error('need at least 2 players.');
  const st=H.SET.pack?H.SET:S,pack=PACKS[st.pack]||PACKS.classics;
  const names={},scores={};on.forEach(u=>{names[u]=H.PL[u].name;scores[u]={n:H.PL[u].name,s:0}});
  H.G={r:0,rounds:st.rounds,start:STARTS.includes(st.start)?st.start:2,pack:PACKS[st.pack]?st.pack:'classics',cands:shuffle(pack.songs.slice()),used:[],songs:[],names,scores,cur:null};
  await beginRound(H);
 },
 async hostClick(act,b,H){
  const G=H.G;
  if(act==='skip'){if(G&&G.cur&&H.STATUS==='playing')await endRound(H,null)}
  else if(act==='more'){if(G&&G.cur&&H.STATUS==='playing'&&wake)wake()}      // jump straight to the next, longer clip
  else if(act==='playclip'){if(G&&G.cur){const ok=await playClip(0,G.cur.lens[G.cur.stage]);G.blocked=!ok;b.hidden=ok}}
  else if(act==='next'){if(!G)return;if(G.r<G.rounds-1){G.r++;await beginRound(H)}else await finish(H)}
  else if(act==='again'){stopAudio();loopKey='';H.G=null;H.saveG();await H.update({status:'lobby',reveal:null,guesses:null,votes:null,public:{round:0}})}
 },
 hostRender(H,el){
  process(H);
  const pub=H.PUB,st=H.STATUS,G=H.G;clearInterval(tick);
  // the host page was reloaded mid-song: pick the clips back up where they were
  if(st==='playing'&&G&&G.cur&&G.proc!=='end'&&loopKey!==G.cur.id){loopKey=G.cur.id;runStages(H,G,G.cur.id).catch(H.fail)}
  if(st==='done'){
   const b=pub.board||[],top=b.length?b[0].s:0,w=b.filter(x=>x.s===top).map(x=>x.n);
   setView(el,'done','<h1 class="ctr">final scores<span class="a">_</span></h1><p class="ctr" id="hwin"></p><div id="hb"></div><p><button class="btn big" data-act="again">play again</button></p>');
   $('#hwin').innerHTML=(w.length>1?'tie between ':'winner: ')+'<b class="a">'+esc(w.join(', '))+'</b> with '+N(top)+' points';
   $('#hb').innerHTML=boardHtml(b,true);return;
  }
  if(st==='revealed'&&H.REVEAL){
   const r=H.REVEAL;
   setView(el,'rev'+r.round,'<p class="ctr d" id="rno"></p><div class="ctr" id="art"></div><h1 class="ctr" id="rt"></h1><p class="ctr d" id="ra"></p><p class="ctr" id="rw"></p><div id="hb"></div><p><button class="btn big" data-act="next" id="nx"></button></p>');
   $('#rno').textContent='song '+r.round+' of '+r.rounds;
   $('#art').innerHTML=r.art?'<img class="sart" src="'+esc(r.art)+'" alt="" width="160" height="160">':'';
   $('#rt').textContent=r.title;$('#ra').textContent=r.artist;
   $('#rw').innerHTML=r.winner?'<b class="a">'+esc(r.winner)+'</b> got it on clip '+N(r.stage)+' ('+N(r.len)+'s) and gets <b class="a">+'+N(r.pts)+'</b>':'<span class="d">nobody got it this time.</span>';
   $('#hb').innerHTML=boardHtml(r.board);
   $('#nx').textContent=r.last?'final scores ▶':'next song ▶';
   return;
  }
  const fresh=setView(el,'play'+(pub.round||0),'<p class="ctr d" id="rno"></p><div class="eq ctr" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><h1 class="ctr">name that song<span class="a">_</span></h1><p class="ctr d" id="ci"></p><p class="ctr" style="font-size:clamp(34px,11vw,56px);font-weight:700;margin:0;min-height:1.2em" id="cd"></p><p class="ctr d">type the title on your phone. the clip gets longer until someone gets it.</p><div id="feed"></div><p class="ctr"><button class="btn" id="blk" data-act="playclip" hidden>▶ tap to play the clip</button></p><p class="ctr"><button data-act="more">longer clip now</button> <button data-act="skip">skip to the answer</button></p><div id="hb"></div>');
  $('#rno').textContent='song '+(pub.round||1)+' of '+(pub.rounds||'?');
  $('#ci').textContent='clip '+N(pub.stage)+' of '+N(pub.stages)+' · '+N(pub.len)+' second'+(N(pub.len)===1?'':'s')+' · worth '+pointsFor(N(pub.stage)-1);
  $('#feed').innerHTML=(pub.feed&&pub.feed.length?'<h2>guesses so far</h2>':'')+(pub.feed||[]).slice().reverse().map(x=>'<div class="row"><span>'+esc(x.n)+'</span><span class="d">'+esc(x.t)+' ✗</span></div>').join('');
  $('#hb').innerHTML=boardHtml(pub.board);
  if(fresh&&G&&G.blocked){const b=$('#blk');if(b)b.hidden=false}
  const cd=()=>{const e=$('#cd');if(!e||!G||!G.cur)return;const left=Math.max(0,Math.ceil((G.cur.phaseEnds-Date.now())/1000));
   if(G.cur.phase==='gap'){e.textContent='next clip in '+left;e.style.color='var(--acc)'}else{e.textContent='♪ listening…';e.style.color='var(--fg)'}};
  cd();tick=setInterval(cd,250);
 },
 /* ---------- phones ---------- */
 playerRender(P,el){
  const st=P.status,pub=P.pub||{},me=P.uid;clearInterval(ptick);
  if(st===null)return;
  const list=Object.values(P.players||{});
  if(st==='lobby'){
   setView(el,'lobby','<p class="ctr d">Get ready to name some songs. You\'ll type the title when you recognize it. The sound plays from the host’s device, not your phone.</p><div id="wait" class="ctr"></div>');
   $('#wait').innerHTML='<p>'+list.length+' player'+(list.length===1?'':'s')+' in the room: '+list.map(p=>esc(p.name)).join(', ')+'</p><p>Waiting for the host to start.</p>';return;
  }
  if(st==='done'){
   setView(el,'done','<h1 class="ctr">final scores<span class="a">_</span></h1><div id="b"></div><p class="d ctr">Waiting for the host to play again.</p>');
   $('#b').innerHTML=boardHtml(pub.board,true);return;
  }
  if(st==='revealed'&&P.reveal){
   const r=P.reveal;
   setView(el,'rev'+r.round,'<p class="ctr d" id="rno"></p><h1 class="ctr" id="rs"></h1><div class="ctr" id="art"></div><p class="ctr">It was <b class="a" id="rt"></b><br><span class="d" id="ra"></span></p><div id="b"></div><p class="d ctr">Waiting for the host to continue.</p>');
   $('#rno').textContent='song '+r.round+' of '+r.rounds;
   $('#rs').innerHTML=r.win===me?'<span class="u">you got it!</span> <span class="a">+'+N(r.pts)+'</span>':r.winner?'<span class="d">'+esc(r.winner)+' got it first</span>':'<span class="d">nobody got it</span>';
   $('#art').innerHTML=r.art?'<img class="sart" src="'+esc(r.art)+'" alt="" width="140" height="140">':'';
   $('#rt').textContent=r.title;$('#ra').textContent=r.artist;$('#b').innerHTML=boardHtml(r.board);return;
  }
  // playing: type the title
  const rn=N(pub.round);
  const fresh=setView(el,'play'+rn,'<p class="ctr d" id="rno"></p><h1 class="ctr">what\'s the song?</h1><p class="ctr d" id="ci"></p><p class="ctr" style="font-size:34px;font-weight:700;margin:0;min-height:1.3em" id="cd"></p><input type="text" id="gt" data-enter="guess" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="type the song title" aria-label="Your guess"><p></p><button class="btn big" data-act="guess" id="gb">guess</button><p class="ctr" id="fb"></p><div id="feed"></div>');
  if(fresh){el._pk='';el._lastSent=0}
  $('#rno').textContent='song '+rn+' of '+N(pub.rounds);
  $('#ci').textContent='clip '+N(pub.stage)+' of '+N(pub.stages)+' · worth '+pointsFor(N(pub.stage)-1);
  const m=/^(\d+)\|(\d+)\|(\w+)$/.exec(P.vote||''),g=/^(\d+)\|(\d+)\|/.exec(P.guess||''),mineSeq=g&&+g[1]===rn?+g[2]:0;
  const waiting=mineSeq&&!(m&&+m[1]===rn&&+m[2]===mineSeq);
  $('#fb').innerHTML=waiting?'<span class="d">checking…</span>':(m&&+m[1]===rn&&+m[2]===mineSeq?'<span class="a">✗ not it. keep trying!</span>':'<span class="d">guess as many times as you like.</span>');
  $('#feed').innerHTML=(pub.feed&&pub.feed.length?'<h2>guesses so far</h2>':'')+(pub.feed||[]).slice().reverse().map(x=>'<div class="row"><span>'+esc(x.n)+'</span><span class="d">'+esc(x.t)+' ✗</span></div>').join('');
  const pk=N(pub.stage)+'|'+pub.phase;if(el._pk!==pk){el._pk=pk;el._pt=Date.now()}
  const cd=()=>{const e=$('#cd');if(!e)return;const left=Math.max(0,Math.ceil(N(pub.psec)-(Date.now()-(el._pt||Date.now()))/1000));
   if(pub.phase==='gap'){e.textContent='next clip in '+left;e.style.color='var(--acc)'}else{e.textContent='♪ listening…';e.style.color='var(--fg)'}};
  cd();ptick=setInterval(cd,250);
 },
 async playerClick(act,b,P){
  if(act==='guess'){
   const inp=$('#gt'),t=(inp.value||'').trim().slice(0,40),rn=N(P.pub.round);
   if(!t){inp.focus();return}
   const el=$('#pbody');if(Date.now()-(el._lastSent||0)<900)return;el._lastSent=Date.now();   // a short pause between guesses
   inp.value='';inp.focus();                                   // clear first so anything typed while it sends isn't wiped
   try{await P.send('guesses',rn+'|'+nextSeq(P.guess,rn)+'|'+t)}catch(e){if(!inp.value)inp.value=t;throw e}
  }
 }
});
