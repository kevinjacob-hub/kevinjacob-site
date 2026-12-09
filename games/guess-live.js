/* Guess the Thing, live version. Everyone types a secret word on their own phone. The host's device runs the game:
   for each word, players take turns asking yes/no questions (or guessing) on their phones, and the word's owner answers on theirs. */
import{run,$,$$,esc,shuffle,ls,setView,holdCard}from'./roomkit.js';
const CATS=['Anything','Christmas','Christmas songs','Christmas movies','Christmas food','The Nativity','People','Places','Objects','Food','Animals','Movies & shows','Characters','Songs','Jobs'];
const STUMP=3,SETKEY='kj-guess-live-settings';
const S=Object.assign({limit:20,cat:'Anything'},ls.get(SETKEY)||{});
const pts=(limit,q)=>Math.max(1,Math.round(5*(limit-q+1)/limit));
const board=sc=>Object.values(sc).map(x=>({n:x.n,s:x.s})).sort((a,b)=>b.s-a.s);
const boardHtml=(b,final)=>'<h2>'+(final?'final scores':'scoreboard')+'</h2>'+(b||[]).map((x,i)=>'<div class="row"><span>'+(final&&i===0?'★ ':'')+esc(x.n)+'</span><b class="a">'+N(x.s)+'</b></div>').join('');
const logHtml=l=>'<h2>questions so far</h2><ul class="log">'+((l||[]).slice().reverse().map(x=>'<li>'+esc(x.t)+' <span class="'+(x.k==='yes'||x.k==='correct'?'y':x.k==='no'?'n':'d')+'">'+esc(x.k)+'</span></li>').join('')||'<li class="d">none yet</li>')+'</ul>';
const N=x=>Number(x)||0;
const ANS={yes:'yes',no:'no',maybe:'sort of',right:'right',wrong:'wrong'};

/* ---------- host engine ---------- */
async function beginRound(H){
 const G=H.G,order=G.order,ownerUid=order[G.r];
 const pl=H.PL,ids=Object.keys(pl).filter(u=>pl[u].on!==false&&u!==ownerUid);
 if(!ids.length)throw new Error('no one is online to ask questions.');
 G.owner=ownerUid;G.askers=shuffle(ids);G.ap=0;G.q=0;G.log=[];G.turn=1;G.proc=null;
 const asker=G.askers[0];
 await H.update({status:'playing',reveal:null,votes:null,guesses:null,public:{round:G.r+1,rounds:order.length,limit:G.limit,cat:G.cat,ownerUid,ownerName:G.names[ownerUid],askerUid:asker,askerName:pl[asker].name,turn:1,q:0,pq:null,log:[],board:board(G.scores)}});
 H.saveG();
}
async function nextTurn(H,extra){
 const G=H.G,pl=H.PL;G.ap++;G.turn++;G.proc=null;
 let a=null;
 for(let k=0;k<G.askers.length&&!a;k++){const u=G.askers[(G.ap+k)%G.askers.length];if(pl[u]&&pl[u].on!==false){a=u;G.ap+=k}}
 if(!a)a=G.askers[G.ap%G.askers.length];
 H.saveG();
 await H.update(Object.assign({'public/turn':G.turn,'public/q':G.q,'public/pq':null,'public/askerUid':a,'public/askerName':(pl[a]&&pl[a].name)||'?','public/log':G.log.slice(-12),guesses:null,votes:null},extra||{}));
}
async function endRound(H,gi){
 const G=H.G,o=G.scores[G.owner],word=H.INPUTS[G.owner]||'?';let p=0,msg;
 if(gi==null){o.s+=STUMP;p=STUMP}
 else{p=pts(G.limit,G.q);G.scores[gi].s+=p}
 G.proc='end';H.saveG();
 await H.update({status:'revealed',public:Object.assign({},H.PUB,{pq:null,q:G.q,log:G.log.slice(-12),board:board(G.scores)}),reveal:{word,owner:G.names[G.owner],guesser:gi?G.names[gi]:null,pts:p,q:G.q,stumped:gi==null,limit:G.limit,round:G.r+1,rounds:G.order.length,board:board(G.scores),last:G.r>=G.order.length-1}});
}
/* look at what the phones sent and move the game forward (runs once per turn per step) */
async function process(H){
 const G=H.G,pub=H.PUB;
 if(!G||H.STATUS!=='playing'||pub.turn!==G.turn||G.proc==='end')return;
 const t=G.turn,pl=H.PL;
 if(!pub.pq){
  const m=/^(\d+)\|([qg])\|([\s\S]*)$/.exec(H.GUESSES[pub.askerUid]||'');
  if(!m||+m[1]!==t||G.proc==='a'+t)return;
  G.proc='a'+t;
  await H.update({'public/pq':{k:m[2],t:m[3].trim()||'(asked out loud)',u:pub.askerUid,n:pub.askerName}});
 }else{
  const m=/^(\d+)\|(\w+)$/.exec(H.VOTES[G.owner]||'');
  if(!m||+m[1]!==t||!ANS[m[2]]||G.proc==='b'+t)return;
  const pq=pub.pq,a=m[2];
  if(pq.k==='q'&&!['yes','no','maybe'].includes(a))return;
  if(pq.k==='g'&&!['right','wrong'].includes(a))return;
  G.proc='b'+t;G.q++;
  if(pq.k==='q'){
   G.log.push({k:ANS[a],t:'Q'+G.q+' '+pq.n+': '+pq.t});
   if(G.q>=G.limit)await endRound(H,null);else await nextTurn(H);
  }else if(a==='right'){
   G.log.push({k:'correct',t:'Q'+G.q+' '+pq.n+': guessed '+pq.t});
   await endRound(H,pq.u);
  }else{
   G.log.push({k:'wrong guess',t:'Q'+G.q+' '+pq.n+': '+pq.t});
   if(G.q>=G.limit)await endRound(H,null);else await nextTurn(H);
  }
 }
}

/* ---------- config for the room shell ---------- */
run({
 game:'guess',
 renderSetup(){
  S.limit=Math.min(40,Math.max(5,S.limit|0));
  $('#lv').textContent=S.limit;
  $('#cats').innerHTML=CATS.map(c=>'<button data-c="'+esc(c)+'" aria-pressed="'+(c===S.cat)+'">'+esc(c)+'</button>').join('');
  ls.set(SETKEY,S);
 },
 wireSetup(re){
  $('#lm').onclick=()=>{S.limit-=5;re()};$('#lp').onclick=()=>{S.limit+=5;re()};
  $('#cats').onclick=e=>{const b=e.target.closest('button');if(b){S.cat=b.dataset.c;re()}};
 },
 readSettings(){return{limit:S.limit,cat:S.cat}},
 startLabel:'start the game ▶',
 lobbyTag:(H,u)=>H.INPUTS[u]?' <span class="u">✓ word in</span>':' <span class="d">typing…</span>',
 canStart(H){
  const on=H.online(),w=on.filter(u=>H.INPUTS[u]&&H.INPUTS[u].trim()).length;
  if(on.length<3)return{ok:false,msg:'need at least 3 players ('+on.length+' so far)'};
  if(w<on.length)return{ok:false,msg:w+' of '+on.length+' words are in. waiting for everyone to type one.'};
  return{ok:true,msg:''};
 },
 async start(H){
  const on=H.online().filter(u=>H.INPUTS[u]&&H.INPUTS[u].trim());
  if(on.length<3)throw new Error('need at least 3 players with a word.');
  const st=H.SET.limit?H.SET:{limit:S.limit,cat:S.cat};
  const names={},scores={};on.forEach(u=>{names[u]=H.PL[u].name;scores[u]={n:H.PL[u].name,s:0}});
  H.G={order:shuffle(on),r:0,names,scores,limit:st.limit,cat:st.cat};
  await beginRound(H);
 },
 async hostClick(act,b,H){
  const G=H.G;
  if(act==='skip'){if(G&&H.STATUS==='playing')await nextTurn(H,{'public/pq':null})}
  else if(act==='stump'){if(G&&H.STATUS==='playing'&&confirm('End this word with no winner?'))await endRound(H,null)}
  else if(act==='next'){if(!G)return;if(G.r<G.order.length-1){G.r++;await beginRound(H)}else{await H.update({status:'done',reveal:null,public:Object.assign({},H.PUB,{board:board(G.scores)})})}}
  else if(act==='again'){H.G=null;H.saveG();await H.update({status:'lobby',reveal:null,inputs:null,votes:null,guesses:null,public:{round:0}})}
 },
 hostRender(H,el){
  process(H).catch(H.fail);
  const pub=H.PUB,st=H.STATUS,G=H.G;
  if(st==='done'){
   const b=pub.board||[],top=b.length?b[0].s:0,w=b.filter(x=>x.s===top).map(x=>x.n);
   setView(el,'done','<h1 class="ctr">final scores<span class="a">_</span></h1><p class="ctr" id="hwin"></p><div id="hb"></div><p><button class="btn big" data-act="again">play again (new words)</button></p>');
   $('#hwin').innerHTML=(w.length>1?'tie between ':'winner: ')+'<b class="a">'+esc(w.join(', '))+'</b> with '+N(top)+' points';
   $('#hb').innerHTML=boardHtml(b,true);return;
  }
  if(st==='revealed'&&H.REVEAL){
   const r=H.REVEAL;
   setView(el,'rev'+r.round,'<h1 class="ctr" id="hrt"></h1><p class="ctr" id="hrs"></p><p class="ctr">The word was <b class="a" id="hrw"></b>.</p><div id="hb"></div><p><button class="btn big" data-act="next" id="nx"></button></p>');
   $('#hrt').textContent=r.stumped?'stumped!':'got it!';
   $('#hrs').innerHTML=r.stumped?'Nobody guessed it in '+N(r.limit)+' questions. <b class="a">'+esc(r.owner)+'</b> gets <b class="a">+'+N(r.pts)+'</b>.':'<b class="a">'+esc(r.guesser)+'</b> guessed '+esc(r.owner)+'’s word in '+N(r.q)+' question'+(r.q>1?'s':'')+' and gets <b class="a">+'+N(r.pts)+'</b>.';
   $('#hrw').textContent=r.word;$('#hb').innerHTML=boardHtml(r.board);
   $('#nx').textContent=r.last?'final scores ▶':'next word ▶';
   return;
  }
  setView(el,'play','<p class="ctr d" id="rno"></p><h1 class="ctr" id="own"></h1><p class="ctr"><span class="pill" id="pcat"></span> <span class="pill" id="qno"></span></p><div id="turn" class="ctr"></div><div id="hlog"></div><p class="ctr"><button data-act="skip">skip this turn</button> <button data-act="stump">end word (no winner)</button></p>');
  $('#rno').textContent='word '+(pub.round||1)+' of '+(pub.rounds||'?');
  $('#own').textContent=(pub.ownerName||'')+'’s word';
  $('#pcat').textContent=pub.cat||'';
  $('#qno').textContent='question '+(N(pub.q)+1)+' of '+(pub.limit||'?');
  const pq=pub.pq;
  $('#turn').innerHTML=pq?'<p><b class="u">'+esc(pq.n)+'</b> '+(pq.k==='g'?'guesses':'asks')+': <b>'+esc(pq.t)+'</b></p><p class="d">waiting for '+esc(pub.ownerName)+' to answer…</p>':'<p><b class="u">'+esc(pub.askerName||'')+'</b> is up. Ask a question or make a guess on your phone.</p>';
  $('#hlog').innerHTML=logHtml(pub.log)+boardHtml(pub.board);
 },
 /* ---------- phones ---------- */
 playerRender(P,el){
  const st=P.status,pub=P.pub||{},me=P.uid;
  const list=Object.values(P.players||{});
  if(st===null)return;
  if(st==='lobby'){
   setView(el,'lobby','<h2 id="lcat"></h2><p class="d">Type a secret word that fits the category. Nobody else can see it until it\'s your turn to be guessed.</p><input type="password" id="w" data-enter="lock" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="40" aria-label="Your secret word" data-lpignore="true"><p><label class="d"><input type="checkbox" id="wshow" style="width:auto;margin:0 6px 0 0"> show what I\'m typing</label></p><p><button class="btn big" data-act="lock">lock it in</button></p><p class="u" id="wst"></p><div id="wait" class="ctr d"></div>');
   $('#wshow').onchange=e=>{$('#w').type=e.target.checked?'text':'password'};
   $('#lcat').innerHTML='Category: <span class="a">'+esc((P.settings&&P.settings.cat)||'')+'</span>';
   $('#wst').textContent=P.input?'✓ your word is locked in. you can change it until the game starts.':'';
   $('#wait').innerHTML='<p>'+list.length+' player'+(list.length===1?'':'s')+' in the room: '+list.map(p=>esc(p.name)).join(', ')+'</p><p>Waiting for the host to start.</p>';
   return;
  }
  if(st==='done'){
   setView(el,'done','<h1 class="ctr">final scores<span class="a">_</span></h1><div id="b"></div><p class="d ctr">Waiting for the host to play again.</p>');
   $('#b').innerHTML=boardHtml(pub.board,true);return;
  }
  if(st==='revealed'&&P.reveal){
   const r=P.reveal;
   setView(el,'rev'+r.round,'<h1 class="ctr" id="rt"></h1><p class="ctr" id="rs"></p><p class="ctr">The word was <b class="a" id="rw"></b>.</p><div id="b"></div><p class="d ctr">Waiting for the host to continue.</p>');
   $('#rt').textContent=r.stumped?'stumped!':'got it!';
   $('#rs').innerHTML=r.stumped?'Nobody guessed '+esc(r.owner)+'’s word. They get <b class="a">+'+N(r.pts)+'</b>.':'<b class="a">'+esc(r.guesser)+'</b> got '+esc(r.owner)+'’s word in '+N(r.q)+' and gets <b class="a">+'+N(r.pts)+'</b>.';
   $('#rw').textContent=r.word;$('#b').innerHTML=boardHtml(r.board);return;
  }
  // playing
  const owner=pub.ownerUid===me,asker=pub.askerUid===me,pq=pub.pq,t=pub.turn;
  const head='<p class="d ctr">word '+esc(pub.round)+' of '+esc(pub.rounds)+' · <span class="pill">'+esc(pub.cat)+'</span> <span class="pill">question '+(N(pub.q)+1)+' of '+esc(pub.limit)+'</span></p>';
  if(owner){
   setView(el,'own'+pub.round+'|'+(P.input||''),head+'<h1 class="ctr">your word</h1><div id="wc"></div><div id="act" class="ctr"></div><div id="lg"></div>');
   holdCard($('#wc'),'<div class="h">your word</div><div class="w">'+esc(P.input||'?')+'</div><div class="h">answer the questions truthfully.</div>','Hold to see your word');
  }else{
   setView(el,'oth'+(asker?'a':'o')+pub.round,head+'<h1 class="ctr" id="who"></h1><div id="act" class="ctr"></div><div id="lg"></div>');
  }
  if(!owner)$('#who').textContent=asker?'your turn':pub.ownerName+'’s word';
  const act=$('#act'),akey='t'+t+(pq?'p':'n');
  if(act.dataset.k!==akey){
   act.dataset.k=akey;
   if(owner){
    act.innerHTML=pq?'<p><b class="u">'+esc(pq.n)+'</b> '+(pq.k==='g'?'guesses':'asks')+':</p><p style="font-size:20px"><b>'+esc(pq.t)+'</b></p>'+(pq.k==='g'?'<div class="two"><button class="btn big" data-act="ans" data-v="right">yes, right!</button><button class="btn big" data-act="ans" data-v="wrong" style="background:var(--panel);color:var(--fg);border-color:var(--line)">nope</button></div>':'<div class="ans"><button data-act="ans" data-v="yes">yes</button><button data-act="ans" data-v="no">no</button><button data-act="ans" data-v="maybe">sort of</button></div>'):'<p class="d">waiting for <b>'+esc(pub.askerName)+'</b> to ask…</p>';
   }else if(asker&&!pq){
    act.innerHTML='<p>Ask a yes or no question, or take a guess.</p><input type="text" id="qt" maxlength="70" autocomplete="off" placeholder="your question or guess" aria-label="Your question or guess"><div class="two"><button class="btn big" data-act="ask">ask question</button><button class="btn big" data-act="guess" style="background:var(--panel);color:var(--fg);border-color:var(--line)">make a guess</button></div><p class="warn">a blank question is fine if you asked it out loud.</p>';
   }else if(pq){
    act.innerHTML='<p><b class="u">'+esc(pq.n)+'</b> '+(pq.k==='g'?'guesses':'asks')+':</p><p style="font-size:20px"><b>'+esc(pq.t)+'</b></p><p class="d">waiting for '+esc(pub.ownerName)+' to answer…</p>';
   }else act.innerHTML='<p class="d"><b class="u">'+esc(pub.askerName)+'</b> is asking…</p>';
  }
  $('#lg').innerHTML=logHtml(pub.log)+boardHtml(pub.board);
 },
 async playerClick(act,b,P){
  if(act==='lock'){
   const v=($('#w').value||'').trim();
   if(!v){$('#wst').textContent='type a word first.';return}
   await P.send('inputs',v);$('#w').value='';
  }else if(act==='ask'||act==='guess'){
   const t=P.pub.turn,txt=($('#qt').value||'').trim().slice(0,70);
   if(act==='guess'&&!txt){$('#qt').focus();return}
   await P.send('guesses',t+'|'+(act==='ask'?'q':'g')+'|'+txt);
  }else if(act==='ans'){
   await P.send('votes',P.pub.turn+'|'+b.dataset.v);
  }
 }
});
