/* Wavelength, live version. Each round one player gets a secret number on their phone and types a clue.
   Everyone else guesses the number on their own phone. The host's device runs the rounds and keeps score. */
import{run,$,esc,rnd,pick,shuffle,ls,setView,holdCard}from'./roomkit.js';
import{top,timeout}from'./net.js';
const PACKS=WL_PACKS,CUSTOM='Your own scale',RPACK='Random from selected packs',SETKEY='kj-wavelength-live-settings',PTS=[3,2,1];
const S=Object.assign({rounds:6,packs:['Classic'],topic:RPACK,lo:'',hi:'',pr:''},ls.get(SETKEY)||{});
const N=x=>Number(x)||0;
const pos=n=>((n-1)/9*100)+'%';
function scale(sp,marks){
 let h='<div class="sbar" aria-hidden="true">';
 for(let i=1;i<=10;i++)h+='<i style="left:'+pos(i)+'"></i>';
 (marks||[]).forEach(m=>{h+='<b class="'+m.c+'" style="left:'+pos(m.v)+(m.top?';top:-48px':'')+'">'+esc(m.l)+'</b>'});
 return'<div class="spec"><div class="pr">'+esc(sp.prompt)+'</div>'+h+'</div><div class="ends"><span class="u">1 &middot; '+esc(sp.lo)+'</span><span class="a">10 &middot; '+esc(sp.hi)+'</span></div></div>';
}
const board=sc=>Object.values(sc).map(x=>({n:x.n,s:x.s})).sort((a,b)=>b.s-a.s);
const boardHtml=(b,final)=>'<h2>'+(final?'final scores':'scoreboard')+'</h2>'+(b||[]).map((x,i)=>'<div class="row"><span>'+(final&&i===0?'★ ':'')+esc(x.n)+'</span><b class="a">'+N(x.s)+'</b></div>').join('');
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
 G.giver=giver;G.num=num;G.spec=spec;G.proc=null;G.lastgn=-1;
 const upd={status:'playing',reveal:null,votes:null,guesses:null,inputs:null,public:{round:G.r+1,rounds:G.rounds,phase:'clue',giverUid:giver,giverName:pl[giver].name,spec,clue:null,gn:0,board:board(G.scores)}};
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
  if(!G.scores[u])G.scores[u]={n:pl[u].name,s:0};
  const d=Math.abs(G.num-g),p=PTS[d]||0;rows.push({u,n:(pl[u]&&pl[u].name)||G.scores[u].n,g,p});
 });
 const gp=rows.length?Math.round(rows.reduce((a,r)=>a+r.p,0)/rows.length):0;
 rows.forEach(r=>{G.scores[r.u].s+=r.p});
 if(rows.length){G.gp=(G.gp||0)+rows.reduce((a,r)=>a+r.p,0);G.gmax=(G.gmax||0)+rows.length*3;G.sr=(G.sr||0)+1}
 if(G.scores[G.giver])G.scores[G.giver].s+=gp;
 const avg=rows.length?rows.reduce((a,r)=>a+r.g,0)/rows.length:null;
 G.proc='end';H.saveG();
 await H.update({status:'revealed',reveal:{target:G.num,spec:G.spec,clue:H.PUB.clue,giver:G.scores[G.giver].n,gpts:gp,rows:rows.map(r=>({u:r.u,n:r.n,g:r.g,p:r.p})),avg,round:G.r+1,rounds:G.rounds,board:board(G.scores),last:G.r+1>=G.rounds}});
}
/* end the game and, for games of 3+ scored rounds, save one entry to the hall of fame */
async function finish(H){
 const G=H.G,names=Object.values(G.scores).map(x=>x.n),sr=G.sr||0,pct=G.gmax?Math.round(G.gp/G.gmax*1000)/10:0;
 await H.update({status:'done',reveal:null,'public/board':board(G.scores),'public/pct':pct,'public/sr':sr,'public/pts':G.gp||0,'public/max':G.gmax||0});
 if(!G.saved&&sr>=3&&names.length>=3&&names.length<=12){
  G.saved=true;H.saveG();
  try{await H.B.set('leaderboard/wavelength/'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),{r:Math.round(pct*10)*20+Math.min(sr,15),pct,rounds:Math.min(sr,15),n:names.length,players:names.join(', ').slice(0,120),t:H.B.stamp()})}
  catch(e){console.warn('could not save to the hall of fame',e)}
 }
}
const accHtml=p=>p.sr?'<p class="ctr">Team accuracy: <b class="a">'+N(p.pct)+'%</b> <span class="d">('+N(p.pts)+' of '+N(p.max)+' guess points, '+N(p.sr)+' round'+(p.sr===1?'':'s')+')'+(p.sr>=3?' · saved to the hall of fame':'')+'</span></p>':'';
async function loadFame(){
 const el=$('#lb');if(!el)return;
 try{
  const rows=await timeout(top('leaderboard/wavelength','r',20));
  el.innerHTML=rows.length?'<ol class="log" style="padding-left:24px">'+rows.map(x=>'<li><b class="a">'+esc(x.pct)+'%</b> '+esc(x.players)+' <span class="d">· '+esc(x.rounds)+' rounds · '+esc(new Date(x.t).toLocaleDateString(undefined,{month:'short',day:'numeric'}))+'</span></li>').join('')+'</ol>':'no games saved yet. be the first.';
 }catch(e){el.textContent='the hall of fame isn’t available right now.'}
}
async function process(H){
 const G=H.G,pub=H.PUB;
 if(!G||H.STATUS!=='playing'||pub.round!==G.r+1||G.proc==='end')return;
 if(pub.phase==='clue'){
  const c=(H.INPUTS[G.giver]||'').trim();
  if(!c||G.proc==='c')return;
  G.proc='c';await H.update({'public/phase':'guess','public/clue':c});
 }else if(pub.phase==='guess'){
  const pl=H.PL,gn=Object.keys(G.scores).filter(u=>u!==G.giver&&pl[u]&&pl[u].on!==false&&validG(H.GUESSES[u])).length;
  if(gn!==G.lastgn){G.lastgn=gn;await H.update({'public/gn':gn})}
 }
}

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
  $('#rm').onclick=()=>{S.rounds--;re()};$('#rp').onclick=()=>{S.rounds++;re()};
  $('#packs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.p,i=S.packs.indexOf(k);if(i<0)S.packs.push(k);else if(S.packs.length>1)S.packs.splice(i,1);re()};
  $('#allp').onclick=()=>{S.packs=S.packs.length===Object.keys(PACKS).length?['Classic']:Object.keys(PACKS);re()};
  $('#topics').onclick=e=>{const b=e.target.closest('button');if(b){S.topic=b.dataset.t;re()}};
  $('#clo').oninput=e=>{S.lo=e.target.value;ls.set(SETKEY,S)};$('#chi').oninput=e=>{S.hi=e.target.value;ls.set(SETKEY,S)};$('#cpr').oninput=e=>{S.pr=e.target.value;ls.set(SETKEY,S)};
 },
 readSettings(){
  if(S.topic===CUSTOM&&(!S.lo.trim()||!S.hi.trim()))throw new Error('fill in both ends of your scale.');
  return{rounds:S.rounds,packs:S.packs,topic:S.topic,lo:S.lo.trim(),hi:S.hi.trim(),pr:S.pr.trim()};
 },
 startLabel:'start the game ▶',
 canStart(H){const n=H.online().length;return n>=3?{ok:true,msg:''}:{ok:false,msg:'need at least 3 players ('+n+' so far)'}},
 async start(H){
  const on=H.online();if(on.length<3)throw new Error('need at least 3 players online.');
  const scores={};on.forEach(u=>{scores[u]={n:H.PL[u].name,s:0}});
  H.G={order:shuffle(on),r:0,rounds:(H.SET&&H.SET.rounds)||S.rounds,scores,used:[],num:0};
  await beginRound(H);
 },
 async hostClick(act,b,H){
  const G=H.G;
  if(act==='reveal')await reveal(H);
  else if(act==='skipclue'){if(G&&H.STATUS==='playing'&&H.PUB.phase==='clue'){G.proc='c';await H.update({'public/phase':'guess','public/clue':'(clue said out loud)'})}}
  else if(act==='skipround'){if(G&&H.STATUS==='playing'&&confirm('Skip this round and move to the next clue-giver?')){G.r++;if(G.r>=G.rounds)await finish(H);else await beginRound(H)}}
  else if(act==='next'){if(!G)return;G.r++;if(G.r<G.rounds)await beginRound(H);else await finish(H)}
  else if(act==='again'){
   const on=H.online(),scores={};on.forEach(u=>{scores[u]={n:H.PL[u].name,s:0}});
   H.G=null;H.saveG();await H.update({status:'lobby',reveal:null,inputs:null,votes:null,guesses:null,secret:null,public:{round:0}});
  }
 },
 hostRender(H,el){
  process(H).catch(H.fail);
  const pub=H.PUB,st=H.STATUS;
  if(st==='done'){
   const b=pub.board||[];
   setView(el,'done','<h1 class="ctr">game over<span class="a">_</span></h1><div id="hacc"></div><div id="hb"></div><p><button class="btn big" data-act="again">play again</button></p>');
   $('#hacc').innerHTML=accHtml(pub);$('#hb').innerHTML=boardHtml(b,true);return;
  }
  if(st==='revealed'&&H.REVEAL){
   const r=H.REVEAL;
   setView(el,'rev'+r.round,'<h1 class="ctr" id="hrt"></h1><p class="ctr" id="hrs"></p><div id="hsc"></div><div id="hrows"></div><div id="hb"></div><p><button class="btn big" data-act="next" id="nx"></button></p>');
   $('#hrt').textContent='round '+r.round+' of '+r.rounds;
   $('#hrs').innerHTML='<b class="u">'+esc(r.giver)+'</b> said “'+esc(r.clue||'')+'”. The number was <b class="a">'+N(r.target)+'</b>.';
   $('#hsc').innerHTML=scale(r.spec,[{c:'t',v:r.target,l:'target '+r.target}].concat(r.avg!=null?[{c:'g',v:Math.round(r.avg),l:'avg '+r.avg.toFixed(1),top:Math.round(r.avg)===r.target}]:[]));
   $('#hrows').innerHTML='<ul class="log">'+r.rows.map(x=>'<li>'+esc(x.n)+': '+N(x.g)+' <span class="a">+'+N(x.p)+'</span></li>').join('')+'<li>'+esc(r.giver)+' (clue-giver) <span class="a">+'+N(r.gpts)+'</span></li></ul>';
   $('#hb').innerHTML=boardHtml(r.board);
   $('#nx').textContent=r.last?'final scores ▶':'next round ▶';return;
  }
  setView(el,'play','<p class="d ctr" id="rno"></p><h1 class="ctr" id="gv"></h1><div id="hsp"></div><div id="hclue" class="ctr"></div><div id="hb"></div><p class="ctr"><button class="btn big" data-act="reveal" id="rv2">reveal the number</button></p><p class="ctr"><button data-act="skipclue" id="skc">skip the clue step</button> <button data-act="skipround">skip this round</button></p>');
  $('#rno').textContent='Round '+(pub.round||1)+' of '+(pub.rounds||'?');
  $('#gv').innerHTML='<span class="u">'+esc(pub.giverName||'')+'</span> is the clue-giver';
  $('#hsp').innerHTML=pub.spec?scale(pub.spec):'';
  const g=pub.phase==='guess';
  $('#hclue').innerHTML=g?'<p>Clue: <b>'+esc(pub.clue||'')+'</b></p><p class="d">'+N(pub.gn)+' guess'+(N(pub.gn)===1?'':'es')+' in</p>':'<p class="d">waiting for '+esc(pub.giverName||'')+' to give a clue…</p>';
  $('#rv2').hidden=!g;$('#skc').hidden=g;
  $('#hb').innerHTML=boardHtml(pub.board);
 },
 /* ---------- phones ---------- */
 playerRender(P,el){
  const st=P.status,pub=P.pub||{},me=P.uid,list=Object.values(P.players||{});
  if(st===null)return;
  if(st==='lobby'){
   setView(el,'lobby','<div id="wait" class="ctr d"></div>');
   $('#wait').innerHTML='<p>'+list.length+' player'+(list.length===1?'':'s')+' in the room:</p><p>'+list.map(p=>esc(p.name)).join(', ')+'</p><p>Waiting for the host to start.</p>';return;
  }
  if(st==='done'){
   setView(el,'done','<h1 class="ctr">game over<span class="a">_</span></h1><div id="acc"></div><div id="b"></div><p class="d ctr">Waiting for the host to play again.</p>');
   $('#acc').innerHTML=accHtml(pub);$('#b').innerHTML=boardHtml(pub.board,true);return;
  }
  if(st==='revealed'&&P.reveal){
   const r=P.reveal,mine=r.rows.find(x=>x.u===me);
   setView(el,'rev'+r.round,'<h1 class="ctr" id="rt"></h1><p class="ctr" id="rs"></p><div id="sc"></div><div id="rw"></div><div id="b"></div><p class="d ctr">Waiting for the host to continue.</p>');
   $('#rt').textContent=me===pub.giverUid?'you scored +'+r.gpts:mine?(mine.p===3?'bullseye! +3':'+'+mine.p):'round over';
   $('#rs').innerHTML='<b class="u">'+esc(r.giver)+'</b> said “'+esc(r.clue||'')+'”. The number was <b class="a">'+N(r.target)+'</b>.';
   $('#sc').innerHTML=scale(r.spec,[{c:'t',v:r.target,l:'target '+r.target}].concat(mine?[{c:'g',v:mine.g,l:'you '+mine.g,top:mine.g===r.target}]:[]));
   $('#rw').innerHTML='<ul class="log">'+r.rows.map(x=>'<li>'+esc(x.n)+': '+N(x.g)+' <span class="a">+'+N(x.p)+'</span></li>').join('')+'</ul>';
   $('#b').innerHTML=boardHtml(r.board);return;
  }
  const giver=pub.giverUid===me,phase=pub.phase;
  if(giver){
   setView(el,'g'+pub.round+phase+'|'+(P.secret?P.secret.n:''),'<p class="d ctr" id="rno"></p><h1 class="ctr">you’re the clue-giver</h1><div id="sp"></div><div id="wc"></div><div id="act"></div>');
   $('#rno').textContent='Round '+pub.round+' of '+pub.rounds;
   $('#sp').innerHTML=scale(pub.spec);
   if(P.secret)holdCard($('#wc'),'<div class="h">your secret number</div><div class="n">'+N(P.secret.n)+'</div><div class="h">give a clue that fits this spot on the scale.</div>','Hold to see your number');
   $('#act').innerHTML=phase==='clue'?'<p>Hold the card to see your number, then type a clue.</p><input type="text" id="clue" data-enter="clue" maxlength="70" autocomplete="off" placeholder="your clue" aria-label="Your clue"><p><button class="btn big" data-act="clue">send clue</button></p><p class="warn">Prefer to say it out loud? Leave it blank and send.</p>':'<p class="ctr">Clue sent: <b></b></p><p class="d ctr" id="gn"></p>';
   if(phase!=='clue')$('#act b').textContent=pub.clue||'';
   if(phase!=='clue')$('#gn').textContent=(pub.gn||0)+' guess'+(pub.gn===1?'':'es')+' in';
   return;
  }
  setView(el,'o'+pub.round+phase,'<p class="d ctr" id="rno"></p><h1 class="ctr" id="who"></h1><div id="sp"></div><div id="act"></div>');
  $('#rno').textContent='Round '+pub.round+' of '+pub.rounds;
  $('#who').innerHTML=phase==='clue'?'<span class="u">'+esc(pub.giverName)+'</span> is thinking of a clue…':'make your guess';
  const my=validG(P.guess);
  $('#sp').innerHTML=scale(pub.spec,my?[{c:'g',v:my,l:'guess '+my}]:[]);
  if(phase==='clue'){$('#act').innerHTML='<p class="d ctr">Get ready. The scale is above.</p>';return}
  const k='n'+my;
  const act=$('#act');
  if(act.dataset.k!==k){act.dataset.k=k;
   act.innerHTML='<p class="ctr">Clue: <b class="a" style="font-size:20px"></b></p><div class="nums">'+[...Array(10)].map((_,i)=>'<button data-act="g" data-v="'+(i+1)+'" aria-pressed="'+(my===i+1)+'">'+(i+1)+'</button>').join('')+'</div><p class="ctr d">'+(my?'locked in '+my+'. you can change it until the host reveals.':'tap a number to lock in your guess.')+'</p>';
   act.querySelector('b').textContent=pub.clue||'';
  }
 },
 async playerClick(act,b,P){
  if(act==='clue'){const c=($('#clue').value||'').trim().slice(0,70)||'(clue said out loud)';await P.send('inputs',c)}
  else if(act==='g'){if(P.pub.phase==='guess'&&P.status==='playing')await P.send('guesses',b.dataset.v)}
 }
});

loadFame();
