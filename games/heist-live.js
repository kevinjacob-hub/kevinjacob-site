/* Heist, live version (a "name as many as you can" game). Everyone gets the same prompt and types as many answers as they can
   before the timer ends. Common answers are worth little, rare ones a lot, and if you give the same answer as someone else you split the points ("alarm tripped"). */
import{run,$,esc,shuffle,ls,setView}from'./roomkit.js';
import{sfx}from'./sfx.js';
import{PACKS,PACK_ORDER}from'./heist-data.js';
const SETKEY='kj-heist-live-settings',ROUNDS=[3,5,8],TIMES=[30,45,60],MAXA=12,GRACE=1500;
const S=Object.assign({rounds:5,time:45,pack:'everyday'},ls.get(SETKEY)||{});
const N=x=>Number(x)||0;
const board=sc=>Object.values(sc).map(x=>({n:x.n,s:x.s})).sort((a,b)=>b.s-a.s);
const boardHtml=(b,final)=>'<h2>'+(final?'final scores':'scoreboard')+'</h2>'+(b||[]).map((x,i)=>'<div class="row"><span>'+(final&&i===0?'★ ':'')+esc(x.n)+'</span><b class="a">'+N(x.s)+'</b></div>').join('');

/* ---------- matching answers ---------- */
const TIER={tinsel:{v:1000,e:'🪙',n:'pocket change'},bauble:{v:2000,e:'💵',n:'cash stack'},bell:{v:3000,e:'🏆',n:'gold bars'},star:{v:5000,e:'💎',n:'the diamond'}};
const gn=s=>String(s||'').toLowerCase().replace(/&/g,' and ').replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const stem=w=>w.length>3&&w.endsWith('s')&&!w.endsWith('ss')?w.slice(0,-1):w;
const key=s=>gn(s).replace(/^(a|an|the) /,'').split(' ').map(stem).join(' ');
const lev=(a,b)=>{if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return Math.max(m,n);let p=Array.from({length:n+1},(_,j)=>j);
 for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]};
const tol=n=>n<=8?1:n<=14?2:3;
const same=(a,b)=>a===b||(Math.min(a.length,b.length)>=5&&lev(a,b)<=tol(Math.min(a.length,b.length)));
const tierOf=rank=>rank<3?'tinsel':rank<6?'bauble':'bell';
const entsOf=list=>list.map((s,rank)=>{const al=s.split('/');return{rank,label:al[0],keys:al.map(key)}});
/* turn everyone's typed answers into groups: [{id,t,tier,v,u:[uids],bad}] and the points each player earns */
function results(G){
 const c=G.cur,ents=entsOf(G.prompts[G.r][1]),groups=[],byId={};
 Object.keys(c.ans).forEach(u=>{
  const mine=new Set();
  c.ans[u].forEach(t=>{
   const k=key(t);if(k.length<2)return;
   let e=ents.find(x=>x.keys.some(a=>same(k,a))),g;
   if(e){g=byId['c'+e.rank];if(!g){g=byId['c'+e.rank]={id:'c'+e.rank,t:e.label,tier:tierOf(e.rank),u:[]};groups.push(g)}}
   else{g=groups.find(x=>x.id[0]==='u'&&same(k,x.k));if(!g){g={id:'u'+groups.length,k,t:String(t).trim().slice(0,30),tier:'star',u:[]};groups.push(g)}}
   if(mine.has(g.id))return;mine.add(g.id);g.u.push(u);
  });
 });
 const pts={};
 groups.forEach(g=>{g.v=TIER[g.tier].v;g.bad=!!c.bad[g.id];g.e=g.bad?0:Math.round(g.v/g.u.length/10)*10;delete g.k;if(!g.bad)g.u.forEach(u=>{pts[u]=(pts[u]||0)+g.e})});
 groups.sort((a,b)=>b.e-a.e||b.u.length-a.u.length||(a.t<b.t?-1:1));
 return{groups,pts};
}
function applyScores(G,pts){Object.keys(G.scores).forEach(u=>{G.scores[u].s=N(G.cur.base[u])+N(pts[u])})}

/* ---------- host engine ---------- */
let tick=0,loopKey='',wake=null,sentStart=0;
const sleep=ms=>new Promise(r=>{const t=setTimeout(()=>{wake=null;r()},ms);wake=()=>{clearTimeout(t);wake=null;r()}});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function finish(H){
 const G=H.G;loopKey='';
 await H.update({status:'done',reveal:null,guesses:null,votes:null,public:{round:G.rounds,rounds:G.rounds,board:board(G.scores)}});
}
async function beginRound(H){
 const G=H.G,r=G.r,id=Date.now();loopKey=id;
 const base={};Object.keys(G.scores).forEach(u=>base[u]=G.scores[u].s);
 G.cur={id,endsAt:Date.now()+G.time*1000,ans:{},done:{},seen:{},bad:{},base,over:false};
 H.saveG();
 await H.update({status:'playing',reveal:null,guesses:null,votes:null,public:{round:r+1,rounds:G.rounds,prompt:G.prompts[r][0],psec:G.time,board:board(G.scores)}});
 runRound(H,G,id).catch(H.fail);
}
async function runRound(H,G,id){
 const live=()=>H.G===G&&G.cur&&G.cur.id===id&&!G.cur.over;
 const left=G.cur.endsAt-Date.now();
 if(left>0){await sleep(left);if(!live())return}
 await pause(GRACE);if(!live())return;       // let the last answers arrive
 await finalize(H,G);
}
/* read what phones sent. each answer arrives as "round|number|text", gets recorded, and is acknowledged on votes/<uid> */
function process(H){
 const G=H.G;if(!G||!G.cur||H.STATUS!=='playing'||G.cur.over)return;
 const rn=G.r+1,c=G.cur,fb={};let ch=false;
 Object.keys(H.GUESSES).forEach(u=>{
  const m=/^(\d+)\|(\d+)\|([\s\S]*)$/.exec(H.GUESSES[u]||'');
  if(!m||+m[1]!==rn)return;
  if(!G.scores[u]&&H.PL[u]){G.scores[u]={n:H.PL[u].name,s:0};c.base[u]=0}      // someone who joined after the start
  if(!G.scores[u])return;
  const seq=+m[2];if(seq!==(c.seen[u]||0)+1)return;
  c.seen[u]=seq;const t=m[3].replace(/\|/g,' ').trim().slice(0,30);
  if(t==='#done')c.done[u]=1;
  else if(t){const a=c.ans[u]=c.ans[u]||[];if(a.length<MAXA&&!a.some(x=>key(x)===key(t)))a.push(t)}
  fb['votes/'+u]=rn+'|'+seq+'|ok';ch=true;
 });
 if(!ch)return;
 H.saveG();H.update(fb).catch(()=>{});
 const on=H.online();if(on.length&&on.every(u=>c.done[u])&&wake){c.endsAt=Date.now();wake()}   // everyone pressed done
}
async function finalize(H,G){
 if(!G||!G.cur||G.cur.over)return;
 process(H);G.cur.over=true;if(wake)wake();
 await publish(H,G,'revealed');
}
/* work out the results and put them on the reveal. also used again when the host crosses an answer out. */
async function publish(H,G,status){
 const {groups,pts}=results(G);applyScores(G,pts);H.saveG();
 const names={};Object.keys(G.scores).forEach(u=>names[u]=G.scores[u].n);
 const rv={round:G.r+1,rounds:G.rounds,prompt:G.prompts[G.r][0],groups,names,pts,board:board(G.scores),last:G.r>=G.rounds-1};
 const o={reveal:rv,public:Object.assign({},H.PUB,{board:board(G.scores)})};if(status)o.status=status;
 await H.update(o);
}

/* ---------- phone side ---------- */
const MY={rn:0,list:[],done:false,out:0,t:0};
let ptick=0;
function pump(P){
 const rn=MY.rn;if(!rn)return;
 const a=/^(\d+)\|(\d+)\|ok$/.exec(P.vote||''),acked=a&&+a[1]===rn?+a[2]:0;
 const items=MY.done?MY.list.concat(['#done']):MY.list;
 if(acked>=items.length)return;
 const next=acked+1;
 if(MY.out!==next||Date.now()-MY.t>2500){MY.out=next;MY.t=Date.now();P.send('guesses',rn+'|'+next+'|'+items[acked])}
}
const ackedN=(P,rn)=>{const a=/^(\d+)\|(\d+)\|ok$/.exec(P.vote||'');return a&&+a[1]===rn?+a[2]:0};

run({
 game:'heist',
 renderSetup(){
  if(!ROUNDS.includes(S.rounds))S.rounds=5;if(!TIMES.includes(S.time))S.time=45;if(!PACKS[S.pack]&&S.pack!=='all')S.pack='everyday';
  $('#lv').textContent=S.rounds;
  $('#clips').innerHTML=TIMES.map(t=>'<button data-time="'+t+'" aria-pressed="'+(t===S.time)+'">'+t+' seconds</button>').join('');
  $('#packs').innerHTML=PACK_ORDER.concat('all').map(k=>'<button data-pack="'+k+'" aria-pressed="'+(k===S.pack)+'">'+esc(k==='all'?'Mix (no Christmas)':PACKS[k].name)+'</button>').join('');
  ls.set(SETKEY,S);
 },
 wireSetup(re){
  const step=d=>{const i=Math.max(0,Math.min(ROUNDS.length-1,ROUNDS.indexOf(S.rounds)+d));S.rounds=ROUNDS[i];re()};
  $('#lm').onclick=()=>step(-1);$('#lp').onclick=()=>step(1);
  $('#clips').onclick=e=>{const b=e.target.closest('button');if(b){S.time=+b.dataset.time;re()}};
  $('#packs').onclick=e=>{const b=e.target.closest('button');if(b){S.pack=b.dataset.pack;re()}};
 },
 readSettings(){return{rounds:S.rounds,time:S.time,pack:S.pack}},
 startLabel:'start the game ▶',
 canStart(H){
  const n=H.online().length;
  return n<2?{ok:false,msg:'need at least 2 players ('+n+' so far). the host can join on this device too.'}:{ok:true,msg:''};
 },
 async start(H){
  const on=H.online();if(on.length<2)throw new Error('need at least 2 players.');
  const st=H.SET.pack?H.SET:S,all=st.pack==='all'?PACK_ORDER.filter(k=>k!=='xmas').flatMap(k=>PACKS[k].prompts):(PACKS[st.pack]||PACKS.everyday).prompts;
  const rounds=Math.min(ROUNDS.includes(st.rounds)?st.rounds:5,all.length);
  const scores={};on.forEach(u=>{scores[u]={n:H.PL[u].name,s:0}});
  H.G={r:0,rounds,time:TIMES.includes(st.time)?st.time:45,prompts:shuffle(all.slice()).slice(0,rounds),scores,cur:null};
  await beginRound(H);
 },
 async hostClick(act,b,H){
  const G=H.G;
  if(act==='end'){if(G&&G.cur&&H.STATUS==='playing'&&wake){G.cur.endsAt=Date.now();wake()}}
  else if(act==='bad'){if(G&&G.cur&&H.STATUS==='revealed'){const id=b.dataset.g;G.cur.bad[id]=G.cur.bad[id]?0:1;await publish(H,G)}}
  else if(act==='next'){if(!G)return;if(G.r<G.rounds-1){G.r++;await beginRound(H)}else await finish(H)}
  else if(act==='again'){loopKey='';H.G=null;H.saveG();await H.update({status:'lobby',reveal:null,guesses:null,votes:null,public:{round:0}})}
 },
 hostRender(H,el){
  process(H);
  const pub=H.PUB,st=H.STATUS,G=H.G;clearInterval(tick);
  // the host page was reloaded mid-round: pick the timer back up
  if(st==='playing'&&G&&G.cur&&!G.cur.over&&loopKey!==G.cur.id){loopKey=G.cur.id;runRound(H,G,G.cur.id).catch(H.fail)}
  if(st==='done'){
   const b=pub.board||[],top=b.length?b[0].s:0,w=b.filter(x=>x.s===top).map(x=>x.n);
   if(setView(el,'done','<h1 class="ctr">final scores<span class="a">_</span></h1><p class="ctr" id="hwin"></p><div id="hb"></div><p><button class="btn big" data-act="again">play again</button></p>'))sfx.play('win');
   $('#hwin').innerHTML=(w.length>1?'tie between ':'winner: ')+'<b class="a">'+esc(w.join(', '))+'</b> with '+N(top)+' points';
   $('#hb').innerHTML=boardHtml(b,true);return;
  }
  if(st==='revealed'&&H.REVEAL){
   const r=H.REVEAL,fresh=setView(el,'rev'+r.round,'<p class="ctr d" id="rno"></p><h1 class="ctr" id="rq"></h1><p class="ctr d">tap an answer to cross it out if it doesn’t count.</p><div id="gr"></div><div id="rb"></div><div id="hb"></div><p><button class="btn big" data-act="next" id="nx"></button></p>');
   $('#rno').textContent='round '+r.round+' of '+r.rounds;$('#rq').textContent=r.prompt;
   $('#gr').innerHTML=r.groups.length?r.groups.map((g,i)=>{const T=TIER[g.tier],who=g.u.map(u=>esc(r.names[u]||'?')).join(', ');
    return'<div class="row'+(fresh?' cb-pop':'')+'" data-act="bad" data-g="'+esc(g.id)+'" style="'+(fresh?'animation-delay:'+Math.min(i,24)*70+'ms;':'')+'cursor:pointer;'+(g.bad?'opacity:.5;text-decoration:line-through':'')+'">'
     +'<span><b>'+T.e+' '+esc(g.t)+'</b> <span class="d">'+T.n+(g.u.length>1?' · alarm tripped':'')+'<br>'+who+'</span></span><b class="a">'+(g.bad?'✗':'+'+g.e)+'</b></div>'}).join(''):'<p class="ctr d">nobody wrote anything!</p>';
   const pl=Object.keys(r.names).filter(u=>r.pts[u]).sort((a,b)=>r.pts[b]-r.pts[a]);
   $('#rb').innerHTML=pl.length?'<h2>this round</h2>'+pl.map(u=>'<div class="row"><span>'+esc(r.names[u])+'</span><b class="a">+'+N(r.pts[u])+'</b></div>').join(''):'';
   $('#hb').innerHTML=boardHtml(r.board);$('#nx').textContent=r.last?'final scores ▶':'next round ▶';
   if(fresh){sfx.play('reveal');if(r.groups.some(g=>g.tier==='star'&&!g.bad))setTimeout(()=>sfx.play('ding'),600);if(r.groups.some(g=>g.u.length>1&&!g.bad))setTimeout(()=>sfx.play('hurry'),1100)}   // alarm blips when somebody matched
   return;
  }
  // writing
  const fresh=setView(el,'play'+(pub.round||0),'<p class="ctr d" id="rno"></p><h1 class="ctr" id="hq"></h1><div class="cbt" id="tm"><span class="tr"><i></i></span><b></b></div><div class="pchips" id="pc"></div><p class="ctr"><button data-act="end">call it in</button></p><div id="hb"></div>');
  $('#rno').textContent='round '+(pub.round||1)+' of '+(pub.rounds||'?');$('#hq').textContent=pub.prompt||'';
  const c=G&&G.cur,on=H.online();
  $('#pc').innerHTML=on.map(u=>{const n=c?(c.ans[u]||[]).length:0,d=c&&c.done[u];return'<span>'+esc((H.PL[u]||{}).name||'?')+' · '+n+(d?' ✓':'')+'</span>'}).join('');
  $('#hb').innerHTML=boardHtml(pub.board);
  if(fresh){sentStart=0;sfx.play('start')}
  let last=-1;
  const cd=()=>{if(!c)return;const left=Math.max(0,(c.endsAt-Date.now())/1000),s=Math.ceil(left),t=$('#tm');if(!t)return;
   t.style.setProperty('--p',Math.min(1,left/N(G.time||pub.psec||45)));t.querySelector('b').textContent=s;t.classList.toggle('hot',s<=10);t.classList.toggle('hurry',s<=5&&s>0);
   if(s!==last){last=s;if(s>0&&s<=5)sfx.play('hurry');else if(s>0&&s<=10)sfx.play('tick');else if(s===0&&left<=0)sfx.play('buzzer')}};
  cd();tick=setInterval(cd,250);
 },
 /* ---------- phones ---------- */
 playerRender(P,el){
  const st=P.status,pub=P.pub||{},me=P.uid;clearInterval(ptick);
  if(st===null)return;
  const list=Object.values(P.players||{});
  if(st==='lobby'){
   setView(el,'lobby','<p class="ctr d">You’re on the crew. Each job has a question and a timer, and you sneak in as many answers as you can. Answers nobody else thinks of are the big scores, but if someone gives the same answer, you trip the alarm and split the take.</p><div id="wait" class="ctr"></div>');
   $('#wait').innerHTML='<p>'+list.length+' player'+(list.length===1?'':'s')+' in the room: '+list.map(p=>esc(p.name)).join(', ')+'</p><p>Waiting for the host to start.</p>';return;
  }
  if(st==='done'){
   setView(el,'done','<h1 class="ctr">final scores<span class="a">_</span></h1><div id="b"></div><p class="d ctr">Waiting for the host to play again.</p>');
   $('#b').innerHTML=boardHtml(pub.board,true);return;
  }
  if(st==='revealed'&&P.reveal){
   const r=P.reveal,fresh=setView(el,'rev'+r.round,'<p class="ctr d" id="rno"></p><h1 class="ctr" id="rq"></h1><h1 class="ctr a" id="rt"></h1><div id="mine"></div><div id="b"></div><p class="d ctr">Waiting for the host to continue.</p>');
   $('#rno').textContent='round '+r.round+' of '+r.rounds;$('#rq').textContent=r.prompt;
   const mine=r.groups.filter(g=>g.u.includes(me));
   $('#rt').textContent=(r.pts[me]?'+'+N(r.pts[me]):'+0');
   $('#mine').innerHTML=mine.length?mine.map((g,i)=>{const T=TIER[g.tier],oth=g.u.filter(u=>u!==me).map(u=>esc(r.names[u]||'?'));
    return'<div class="row'+(fresh?' cb-pop':'')+'" style="'+(fresh?'animation-delay:'+Math.min(i,14)*80+'ms;':'')+(g.bad?'opacity:.5;text-decoration:line-through':'')+'"><span><b>'+T.e+' '+esc(g.t)+'</b> <span class="d">'+T.n+'<br>'+(g.bad?'crossed out':oth.length?'tripped the alarm with '+oth.join(', '):'only you!')+'</span></span><b class="a">'+(g.bad?'✗':'+'+g.e)+'</b></div>'}).join(''):'<p class="ctr d">You didn’t write any answers this round.</p>';
   $('#b').innerHTML=boardHtml(r.board);
   if(fresh)sfx.play(r.pts[me]?'cheer':'boo');
   return;
  }
  // writing
  const rn=N(pub.round);
  if(MY.rn!==rn){MY.rn=rn;MY.list=[];MY.done=false;MY.out=0;MY.t=0}
  const fresh=setView(el,'play'+rn,'<p class="ctr d" id="rno"></p><h1 class="ctr" id="pq"></h1><div class="cbt" id="tm"><span class="tr"><i></i></span><b></b></div><div class="nm"><input type="text" id="at" data-enter="add" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sneak in an answer (press enter)" aria-label="Your answer"><button data-act="add" id="ab">add</button></div><p class="hint ctr" id="cnt"></p><div id="mine"></div><p class="ctr"><button data-act="done" id="dn">I’m done</button></p>');
  if(fresh){el._pt=Date.now();const i=$('#at');i&&i.focus()}
  $('#rno').textContent='round '+rn+' of '+N(pub.rounds);$('#pq').textContent=pub.prompt||'';
  const ak=ackedN(P,rn),over=Date.now()-(el._pt||Date.now())>=N(pub.psec)*1000;
  $('#mine').innerHTML=MY.list.slice().reverse().map((t,i)=>{const idx=MY.list.length-1-i;return'<div class="row"><span>'+esc(t)+'</span><span class="'+(idx<ak?'u':'d')+'">'+(idx<ak?'✓':'…')+'</span></div>'}).join('');
  $('#cnt').textContent=MY.done?'you’re out! the others are still inside…':over?'the job is over! waiting for the count…':MY.list.length+' of '+MAXA+' answers';
  const dis=MY.done||over;$('#at').disabled=dis;$('#ab').disabled=dis||MY.list.length>=MAXA;$('#dn').disabled=dis;
  pump(P);
  const cd=()=>{const t=$('#tm');if(!t)return;const left=Math.max(0,N(pub.psec)-(Date.now()-(el._pt||Date.now()))/1000),s=Math.ceil(left);
   t.style.setProperty('--p',Math.min(1,left/N(pub.psec||45)));t.querySelector('b').textContent=s;t.classList.toggle('hot',s<=10);t.classList.toggle('hurry',s<=5&&s>0);
   if(left<=0&&!el._over){el._over=1;$('#at').disabled=true;$('#ab').disabled=true;$('#dn').disabled=true;$('#cnt').textContent='the job is over! waiting for the count…';sfx.play('buzzer')}
   pump(P)};
  el._over=over?1:0;cd();ptick=setInterval(cd,500);
 },
 async playerClick(act,b,P){
  const rn=N(P.pub.round);
  if(act==='add'){
   const inp=$('#at'),t=(inp.value||'').replace(/\|/g,' ').trim().slice(0,30);
   if(!t){inp.focus();return}
   if(MY.done||MY.list.length>=MAXA)return;
   inp.value='';inp.focus();
   if(MY.list.some(x=>key(x)===key(t))){sfx.play('boo');return}      // already wrote that one
   MY.list.push(t);sfx.play('pop');
   const m=$('#mine');if(m){const ak=ackedN(P,rn);m.innerHTML=MY.list.slice().reverse().map((x,i)=>{const idx=MY.list.length-1-i;return'<div class="row"><span>'+esc(x)+'</span><span class="'+(idx<ak?'u':'d')+'">'+(idx<ak?'✓':'…')+'</span></div>'}).join('')}
   const c=$('#cnt');if(c)c.textContent=MY.list.length+' of '+MAXA+' answers';
   pump(P);
  }else if(act==='done'){MY.done=true;pump(P);const d=$('#dn');if(d)d.disabled=true;const i=$('#at');if(i)i.disabled=true;const a=$('#ab');if(a)a.disabled=true;const c=$('#cnt');if(c)c.textContent='you’re out! the others are still inside…'}
 }
});
