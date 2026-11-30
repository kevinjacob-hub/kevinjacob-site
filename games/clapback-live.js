/* Clapback: a head-to-head comeback game for everyone's phones.
   Each round every player gets two private prompts; every prompt is answered by two players. Then each matchup goes on the
   host's screen and everyone else votes for the funnier answer. A final "last word" prompt is answered by everyone.
   The host's device runs the game; phones only ever see their own prompts. */
import{run,$,esc,shuffle,ls,setView}from'./roomkit.js';
const N=x=>Number(x)||0;
const SETKEY='kj-clapback-live-settings',VOTE_SECS=25,FVOTE_SECS=40,RESULT_MS=7000;
/* original prompts */
const PACKS={
 'Classic':['The least comforting thing to hear from a lifeguard','A terrible name for a gluten-free bakery run by a bully','Little-known fact: the secret ingredient in every gas station sushi is BLANK','What your dog’s search history would show','The worst thing to say right after being sworn in as a witness','A rejected name for a hot-air balloon company','The worst superpower to get from a radioactive bite','What the voice in your GPS argues about at night','A toothpaste flavor that never made it to stores','A terrible place to hide a spare key','The title of the autobiography of the world’s laziest man','What an angry goose is actually saying','The worst thing to discover in your hotel bed','A name for a heavy metal band made up of kindergarten teachers','A bad way to introduce yourself at a retirement party','Something you should never put in a microwave','A passive-aggressive note a ghost would leave on the fridge','The worst first line of your wedding vows','What the last french fry at the bottom of the bag says before it dies','A cologne endorsed by your uncle','A sketchy thing to find in the glovebox of a used car','The real reason the Wi-Fi is always slow','A bad thing to blurt out at a silent meditation retreat','A terrible name for a pet snake','A rejected superhero sidekick: Captain BLANK','What a toddler would do if elected mayor','Something that should never be served in a martini glass','The most awkward thing to hear through a baby monitor','A bad catchphrase for a game show host','The name of the world’s worst food delivery app','What the inventor of the leaf blower was really trying to do','A terrible slogan for a mattress store','Little-known fact: bears have a secret obsession with BLANK','The worst word for autocorrect to swap into your boss’s name','A rejected Olympic sport','The most disappointing thing to unwrap on your birthday','A bad name for a wine: Chateau BLANK','The worst advice a fortune teller could give you','What the guy in the airport bathroom stall is really doing for twenty minutes','The worst hobby to take up at midnight','A terrible theme song for a family road trip','The worst thing for a hotel lobby to smell like','What your car is really complaining about with that noise','A new law that would only benefit raccoons','The worst food to eat on a first date while wearing white','Something you would regret tattooing on your forehead','The best thing about the apocalypse','A sentence that ruins any bedtime story','The coach’s worst halftime speech','A name for a baby born in a Costco parking lot'],
 'Dark mode':['The worst thing to say to a cop who just pulled you over','The pettiest crime you would happily do time for','The worst thing to hear from a doctor who is reading your chart for the first time','What your search history would say at your trial','A terrible last meal request','The worst thing to whisper to a stranger at a wedding','A fake name to give the police that will definitely not work','The most unhinged thing to put in your out-of-office reply','Something you could say to ruin a first date in under a minute','What the guy in the van outside is really doing','A dating profile bio that is technically honest but tragic','The worst thing to find in your Uber driver’s trunk','A bad explanation for the mystery stain','Little-known fact: the real reason your landlord never fixes anything is BLANK','The worst thing to scream while being chased by a bear','A name for a shady business: BLANK & Sons Discount Surgery','The most passive-aggressive thing to write in a retirement card','A reality show that should never be allowed to exist','The worst place to wake up with no memory of last night','What you would do on the one night a year when all laws are suspended','The worst slogan for a pawn shop','A bad thing to say during a roast','The least trustworthy thing a stranger can offer you at a party','Something you should never say to a therapist in the first session','A very bad title for a children’s book written by a bitter divorcee','What your ex tells people about you at parties','A truly petty revenge on a loud neighbor','The worst thing to list under special skills on your résumé','A name for a bar so bad it is probably a front for something','What the inventor of the snooze button knew about you','A great band name for a group of retired hitmen','The worst thing to overhear from your roommate’s room','The worst thing a clown could say to you at a gas station at midnight','An alibi that falls apart immediately','The moment you realized the group chat was about you','The most suspicious thing to buy in bulk','The most ominous thing to hear a toddler whisper to an empty corner','What the villain’s therapist wrote in their notes','The worst tagline for a dating app','A very short horror story that starts: I checked the security camera and BLANK'],
 'Everyday':['A terrible name for a family minivan','The worst thing to find in your sandwich','A rejected slogan for a toothpaste brand','What the dog is really thinking when you leave','A bad thing to say at a job interview','The title of a movie nobody asked for','A weird thing to bring to a potluck','A rule the neighborhood group chat needs','What your cat would put on its resume','A terrible superpower to have on a first date','The worst flavor of ice cream','Something you should never whisper in a library','A bad name for a boat','The real reason the chicken crossed the road','A sign you have been on your phone too long','A surprising thing to find in a time capsule','The worst possible way to start a wedding toast','A bad theme for a kid’s birthday party','What a seagull thinks about all day','An unusual thing to keep in your pockets','The most disappointing superhero origin story','A terrible name for a band','Something that sounds fake but is probably true','A bad reason to call in sick','What the moon says when nobody is looking'],
 'Seattle':['A bad name for a new Seattle coffee shop','What Seattleites say when the sun comes out','The worst thing to forget on a ferry','A rejected slogan for the Space Needle','What the fish at Pike Place would say if they could talk','A new rule for riding the light rail','A terrible Seattle-themed ice cream flavor','What your umbrella is plotting','The real reason Seattle has so many bridges','A bad name for a Seattle sports mascot','What the Fremont Troll does on weekends','A hot take about rain jackets','The worst hiking snack','What people on the ferry are secretly thinking','A sign you have lived in Seattle too long','A tourist’s most embarrassing mistake in Seattle','A name for a Seattle food truck that will never succeed','What a crow in Seattle thinks of you'],
 'School & work':['A bad out-of-office message','What your boss is really thinking in the meeting','A rejected company mission statement','The worst thing to reply-all','A terrible name for a group project','A bad excuse for missing homework','What the office printer wants','An awkward thing to say in an elevator','The worst title for a presentation','A desk item that makes you look suspicious','A bad answer to “where do you see yourself in five years?”','What your calendar is hiding from you','A bad motivational poster','A rejected school mascot','What a substitute teacher dreads most','The title of your first self-help book','A bad team-building exercise','The worst thing to hear during a fire drill'],
 'Wild':['The least reassuring thing a surgeon can say before the operation','A terrible name for a bakery run by a dentist','What the ghost in your house is mad about','The worst thing to find out about your new roommate','A rejected name for the world’s slowest roller coaster','Little-known fact: all squirrels secretly BLANK','The most suspicious thing to search for at 3 a.m.','A scandalous headline from the Senior Citizens’ Bingo Hall','The worst sentence to start a text to your ex','What your phone’s autocorrect is really trying to tell you','A bad title for a sequel to a movie about a haunted toaster','The villain’s weakest motivation: he wants revenge because BLANK','A tiny crime that feels illegal but definitely isn’t','The worst thing to hear your GPS say','What the mascot does after the stadium empties','An unwritten gym rule that nobody follows','The worst place to propose','A bad review of a perfectly good sunset','The first thing aliens would judge us for','What the principal’s secret hobby is','An unconvincing excuse for the dent in the car','The title of a self-help book written by a raccoon','A sports drink flavor that would lose every taste test','A terrible superhero whose power is mildly annoying','What is really in the office microwave','The last thing you want to hear a toddler say in a quiet restaurant','A rejected slogan for a funeral home that is trying too hard','The worst wifi network name to see on an airplane','A conspiracy theory about where the missing socks go','The real reason the party got so quiet'],
 'Food':['A bad name for a restaurant','A terrible pizza topping','The worst thing to hear from the kitchen','What the last slice of pizza is thinking','A rejected cereal mascot','A bad thing to find in the fridge','A food that deserves an apology','The worst dessert to serve on a first date','A terrible name for a food truck','A very bad reason to send food back','What your leftovers say when you ignore them','A secret ingredient that should stay secret','A surprising thing to put on a burger','A bad review of the school cafeteria','A rejected holiday dish','What the toaster dreams about']
};
const FINALS=['The best advice for surviving a Monday','Finish the sentence: the secret to a great party is…','Write the first line of a terrible love song','Describe this group of friends in one sentence','The worst possible way to end a speech','A new holiday we should all celebrate','The motto on this group’s coat of arms','What the group chat would be called if it were honest','A terrible name for a baby in this room','The caption on the worst family photo ever'];
const S=Object.assign({rounds:2,fin:true,secs:60,packs:['Classic'],custom:''},ls.get(SETKEY)||{});
const SECS=[0,45,60,90,120],CUST='Your own prompts';
const fmt=t=>String(t).replace(/["“”]?BLANK["“”]?/g,'_____').trim().slice(0,140);
const customList=()=>[...new Set(String(S.custom||'').split('\n').map(fmt).filter(x=>x.length>=3))].slice(0,200);
let HH=null,busy=false;

/* ---------- helpers ---------- */
const board=sc=>Object.values(sc).map(x=>({n:x.n,s:x.s})).sort((a,b)=>b.s-a.s);
const boardHtml=(b,final)=>'<h2>'+(final?'final scores':'scores')+'</h2>'+(b||[]).map((x,i)=>'<div class="row"><span>'+(final&&i===0?'★ ':'')+esc(x.n)+'</span><b class="a">'+N(x.s)+'</b></div>').join('');
const sub=(H,u,which,rnd,idx)=>{const m=/^(\d+)\|(\d+)\|([\s\S]*)$/.exec((which===0?H.INPUTS:H.GUESSES)[u]||'');return m&&+m[1]===rnd&&+m[2]===idx&&m[3].trim()?m[3].trim():null};
const fsub=(H,u)=>{const m=/^F\|([\s\S]*)$/.exec(H.INPUTS[u]||'');return m&&m[1].trim()?m[1].trim():null};
const mine=(P,idx)=>{const m=/^(\d+)\|(\d+)\|/.exec((idx===0?P.input:P.guess)||'');return m};

/* ---------- host engine ---------- */
const setPhase=async(H,phase,extra,secs)=>{
 const G=H.G;G.step=(G.step||0)+1;G.skip=false;G.deadline=secs?Date.now()+secs*1000:0;
 G.pub=Object.assign({},G.pub,{phase,step:G.step,endsAt:G.deadline||null},extra||{});
 H.saveG();return G.pub;
};
async function beginAnswer(H){
 const G=H.G,ids=G.order,n=ids.length;
 const fresh=G.pool.filter(p=>!G.used.includes(p));const pool=fresh.length>=n?fresh:G.pool;
 const prompts=shuffle(pool).slice(0,n);prompts.forEach(p=>G.used.push(p));
 G.prompts=prompts;
 const upd={status:'playing',votes:null,inputs:null,guesses:null};
 ids.forEach((u,p)=>{const q=(p-1+n)%n;upd['secret/'+u]={r:G.rn+1,l:[{i:p,t:prompts[p]},{i:q,t:prompts[q]}]}});
 Object.keys(H.PL).forEach(u=>{if(!ids.includes(u))upd['secret/'+u]=null});
 const pub=await setPhase(H,'answer',{round:G.rn+1,rounds:G.rounds,mult:G.rn+1,got:0,need:n*2,match:null,res:null,board:board(G.scores)},G.secs);
 upd.public=pub;await H.update(upd);
}
function eligible(H,m){return H.online().filter(u=>u!==m.a.u&&u!==m.b.u)}
async function startVoting(H){
 const G=H.G,n=G.order.length,r=G.rn+1,ms=[];
 for(let i=0;i<n;i++){
  const ua=G.order[i],ub=G.order[(i+1)%n];
  const a=sub(H,ua,0,r,i),b=sub(H,ub,1,r,i);
  if(!a&&!b)continue;
  ms.push({i,q:G.prompts[i],a:{u:ua,t:a||'(no answer)'},b:{u:ub,t:b||'(no answer)'}});
 }
 G.matches=shuffle(ms);G.mi=0;
 if(!G.matches.length){await afterRound(H);return}
 await showMatch(H);
}
async function showMatch(H){
 const G=H.G,m=G.matches[G.mi],id=G.rn+1+'.'+m.i;m.id=id;
 const el=eligible(H,m);
 const pub=await setPhase(H,'vote',{match:{id,n:G.mi+1,of:G.matches.length,q:m.q,a:m.a.t,b:m.b.t},res:null,voted:0,need:el.length,board:board(G.scores)},VOTE_SECS);
 const upd={votes:null,public:pub};
 Object.keys(H.PL).forEach(u=>{upd['secret/'+u]=(u===m.a.u||u===m.b.u)?{mine:id}:null});
 await H.update(upd);
}
async function showResult(H){
 const G=H.G,m=G.matches[G.mi],el=eligible(H,m);let va=0,vb=0;
 el.forEach(u=>{const v=H.VOTES[u];if(v===m.id+'|A')va++;else if(v===m.id+'|B')vb++});
 const mult=G.rn+1,tot=va+vb,sweep=tot>=2&&(va===0||vb===0);
 const pa=va*100*mult+(sweep&&va?100*mult:0),pb=vb*100*mult+(sweep&&vb?100*mult:0);
 G.scores[m.a.u]&&(G.scores[m.a.u].s+=pa);G.scores[m.b.u]&&(G.scores[m.b.u].s+=pb);
 const nm=u=>(G.scores[u]&&G.scores[u].n)||'?';
 const pub=await setPhase(H,'result',{res:{a:{n:nm(m.a.u),t:m.a.t,v:va,p:pa},b:{n:nm(m.b.u),t:m.b.t,v:vb,p:pb},sweep,q:m.q},board:board(G.scores)});
 G.nextAt=Date.now()+RESULT_MS;H.saveG();
 await H.update({public:pub});
}
async function nextMatch(H){
 const G=H.G;G.mi++;
 if(G.mi<G.matches.length)await showMatch(H);else await afterRound(H);
}
async function afterRound(H){
 const G=H.G;
 if(G.rn+1<G.rounds){G.rn++;await beginAnswer(H)}
 else if(G.fin)await beginFinal(H);
 else await finishGame(H);
}
async function beginFinal(H){
 const G=H.G,q=shuffle(FINALS)[0];G.fq=q;
 const upd={votes:null,inputs:null,guesses:null};
 Object.keys(H.PL).forEach(u=>{upd['secret/'+u]=null});
 const pub=await setPhase(H,'fanswer',{round:G.rounds+1,rounds:G.rounds,final:true,q,got:0,need:G.order.length,match:null,res:null,answers:null,board:board(G.scores)},G.secs);
 upd.public=pub;await H.update(upd);
}
async function startFinalVote(H){
 const G=H.G,all=G.order.map(u=>({u,t:fsub(H,u)})).filter(x=>x.t);
 if(all.length<2){await finishGame(H);return}
 G.fans=shuffle(all);
 const upd={votes:null};
 Object.keys(H.PL).forEach(u=>{const k=G.fans.findIndex(x=>x.u===u);upd['secret/'+u]=k>=0?{own:k}:null});
 const pub=await setPhase(H,'fvote',{answers:G.fans.map(x=>x.t),voted:0,need:H.online().length},FVOTE_SECS);
 upd.public=pub;await H.update(upd);
}
async function showFinalResult(H){
 const G=H.G,count=G.fans.map(()=>0);
 H.online().forEach(u=>{const m=/^F\|(\d+)$/.exec(H.VOTES[u]||'');if(!m)return;const k=+m[1];if(k>=0&&k<count.length&&G.fans[k].u!==u)count[k]++});
 const rows=G.fans.map((x,k)=>({n:G.scores[x.u].n,t:x.t,v:count[k],p:count[k]*300}));
 rows.forEach((r,k)=>{G.scores[G.fans[k].u].s+=r.p});
 rows.sort((a,b)=>b.v-a.v);
 const pub=await setPhase(H,'fresult',{fres:rows,board:board(G.scores)});
 G.nextAt=Date.now()+20000;H.saveG();
 await H.update({public:pub});
}
async function finishGame(H){
 const G=H.G;
 const pub=await setPhase(H,'done',{board:board(G.scores),match:null,res:null,answers:null,fres:null});
 await H.update({status:'done',public:pub,votes:null,inputs:null,guesses:null,secret:null});
}
async function engine(H){
 const G=H.G;
 if(!G||H.STATUS!=='playing'||!G.pub||H.PUB.step!==G.step||busy)return;
 const now=Date.now(),up=G.skip||(G.deadline&&now>=G.deadline);
 busy=true;
 try{
  const ph=G.pub.phase;
  if(ph==='answer'){
   const on=G.order.filter(u=>H.PL[u]&&H.PL[u].on!==false),r=G.rn+1,n=G.order.length;
   let got=0;on.forEach(u=>{const p=G.order.indexOf(u);if(sub(H,u,0,r,p))got++;if(sub(H,u,1,r,(p-1+n)%n))got++});
   if(got!==G.pub.got){G.pub.got=got;await H.update({'public/got':got})}
   if(on.length&&got>=on.length*2||up)await startVoting(H);
  }else if(ph==='vote'){
   const m=G.matches[G.mi],el=eligible(H,m),v=el.filter(u=>H.VOTES[u]&&H.VOTES[u].startsWith(m.id+'|')).length;
   if(v!==G.pub.voted){G.pub.voted=v;await H.update({'public/voted':v})}
   if(!el.length||v>=el.length||up)await showResult(H);
  }else if(ph==='result'){
   if(G.skip||now>=G.nextAt)await nextMatch(H);
  }else if(ph==='fanswer'){
   const on=G.order.filter(u=>H.PL[u]&&H.PL[u].on!==false),got=on.filter(u=>fsub(H,u)).length;
   if(got!==G.pub.got){G.pub.got=got;await H.update({'public/got':got})}
   if(on.length&&got>=on.length||up)await startFinalVote(H);
  }else if(ph==='fvote'){
   const on=H.online(),v=on.filter(u=>/^F\|\d+$/.test(H.VOTES[u]||'')).length;
   if(v!==G.pub.voted){G.pub.voted=v;await H.update({'public/voted':v})}
   if(v>=on.length||up)await showFinalResult(H);
  }else if(ph==='fresult'){
   if(G.skip||now>=G.nextAt)await finishGame(H);
  }
 }catch(e){H.fail(e)}finally{busy=false}
}
setInterval(()=>{
 const H=HH;if(!H||!H.G)return;
 engine(H);
 const el=document.getElementById('hcd');
 if(el){const d=H.G.deadline;el.textContent=d&&H.STATUS==='playing'?Math.max(0,Math.ceil((d-Date.now())/1000))+'s':''}
},700);

/* ---------- views ---------- */
const matchCard=(c,t,extra)=>'<div class="tp" style="text-align:left;cursor:default;margin:8px 0"><span class="d">'+c+'</span><br><b style="font-size:20px;white-space:normal">'+esc(t)+'</b>'+(extra||'')+'</div>';

run({
 game:'clapback',
 renderSetup(){
  S.rounds=Math.min(3,Math.max(1,S.rounds|0));
  const cl=customList();
  S.packs=(Array.isArray(S.packs)?S.packs:[]).filter(k=>PACKS[k]||(k===CUST&&cl.length>=3));if(!S.packs.length)S.packs=['Classic'];
  $('#rv').textContent=S.rounds;
  $('#fin').setAttribute('aria-pressed',S.fin);$('#fin').textContent=S.fin?'on':'off';
  $('#secs').innerHTML=SECS.map(v=>'<button class="tp" data-s="'+v+'" aria-pressed="'+(S.secs===v)+'">'+(v?v+' sec':'no timer')+'</button>').join('');
  $('#packs').innerHTML=Object.keys(PACKS).map(k=>'<button class="tp" data-p="'+esc(k)+'" aria-pressed="'+S.packs.includes(k)+'">'+esc(k)+'<small>'+(k==='Dark mode'?'edgy · ':'')+PACKS[k].length+' prompts</small></button>').join('')+(cl.length>=3?'<button class="tp" data-p="'+esc(CUST)+'" aria-pressed="'+S.packs.includes(CUST)+'">'+esc(CUST)+'<small>'+cl.length+' prompts</small></button>':'');
  $('#cprompts').value=S.custom||'';
  ls.set(SETKEY,S);
 },
 wireSetup(re){
  $('#rm').onclick=()=>{S.rounds--;re()};$('#rp').onclick=()=>{S.rounds++;re()};
  $('#cprompts').oninput=e=>{S.custom=e.target.value.slice(0,20000);ls.set(SETKEY,S)};
  $('#cprompts').onchange=()=>re();
  $('#fin').onclick=()=>{S.fin=!S.fin;re()};
  $('#secs').onclick=e=>{const b=e.target.closest('button');if(b){S.secs=+b.dataset.s;re()}};
  $('#packs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.p,i=S.packs.indexOf(k);if(i<0)S.packs.push(k);else if(S.packs.length>1)S.packs.splice(i,1);re()};
 },
 readSettings(){const cl=customList();return{rounds:S.rounds,fin:S.fin,secs:S.secs,packs:S.packs,custom:S.packs.includes(CUST)?cl:null}},
 startLabel:'start the game ▶',
 canStart(H){const n=H.online().length;return n>=3?{ok:true,msg:n>8?'8 players is the most that fits well, but it will work.':''}:{ok:false,msg:'need at least 3 players ('+n+' so far)'}},
 async start(H){
  const on=H.online();if(on.length<3)throw new Error('need at least 3 players online.');
  const st=H.SET.rounds?H.SET:{rounds:S.rounds,fin:S.fin,secs:S.secs,packs:S.packs,custom:customList()};
  const scores={};on.forEach(u=>{scores[u]={n:H.PL[u].name,s:0}});
  const pool=[...new Set((st.packs||['Classic']).filter(k=>PACKS[k]).flatMap(k=>PACKS[k]).concat(Array.isArray(st.custom)?st.custom.map(fmt):[]).map(fmt))].filter(x=>x.length>=3);
  if(pool.length<4)throw new Error('pick a pack with at least 4 prompts.');
  H.G={order:shuffle(on),rn:0,rounds:st.rounds,fin:!!st.fin,secs:st.secs||0,scores,pool,used:[],step:0,pub:{}};
  await beginAnswer(H);
 },
 async hostClick(act,b,H){
  const G=H.G;
  if(act==='skip'){if(G){G.skip=true}}
  else if(act==='again'){H.G=null;H.saveG();await H.update({status:'lobby',reveal:null,inputs:null,votes:null,guesses:null,secret:null,public:{round:0}})}
 },
 hostRender(H,el){
  HH=H;engine(H);
  const p=H.PUB,ph=p.phase,st=H.STATUS;
  const cd='<span class="pill" id="hcd"></span>';
  if(st==='done'||ph==='done'){
   const b=p.board||[],top=b.length?N(b[0].s):0,w=b.filter(x=>N(x.s)===top).map(x=>x.n);
   setView(el,'done','<h1 class="ctr">game over<span class="a">_</span></h1><p class="ctr" id="hw"></p><div id="hb"></div><p><button class="btn big" data-act="again">play again</button></p>');
   $('#hw').innerHTML=(w.length>1?'tie between ':'winner: ')+'<b class="a">'+esc(w.join(', '))+'</b> with '+top+' points';
   $('#hb').innerHTML=boardHtml(b,true);return;
  }
  if(ph==='answer'||ph==='fanswer'){
   setView(el,'ha'+ph+p.round,'<p class="d ctr" id="hr"></p><h1 class="ctr" id="ht"></h1><p class="ctr">'+cd+'</p><p class="ctr" id="hg"></p><p class="ctr d">Answer on your phones. Be funny.</p><div id="hb"></div><p class="ctr"><button data-act="skip">skip to voting</button></p>');
   $('#hr').textContent=p.final?'last word':'round '+N(p.round)+' of '+N(p.rounds)+(N(p.mult)>1?' · x'+N(p.mult)+' points':'');
   $('#ht').textContent=p.final?p.q:'write your answers';
  }
  if(ph==='answer'||ph==='fanswer'){$('#hg').innerHTML='<b class="a">'+N(p.got)+' / '+N(p.need)+'</b> answers in';$('#hb').innerHTML=boardHtml(p.board);return}
  if(ph==='vote'&&p.match){
   const m=p.match;
   setView(el,'hv'+m.id,'<p class="d ctr" id="hr"></p><h1 class="ctr" id="hq"></h1><p class="ctr">'+cd+'</p><div id="hab"></div><p class="ctr" id="hg"></p><p class="ctr"><button data-act="skip">show result now</button></p>');
   $('#hr').textContent='matchup '+N(m.n)+' of '+N(m.of);$('#hq').textContent=m.q;
   $('#hab').innerHTML=matchCard('A',m.a)+matchCard('B',m.b);
  }
  if(ph==='vote'){$('#hg').innerHTML='<b class="a">'+N(p.voted)+' / '+N(p.need)+'</b> votes in. vote on your phones.';return}
  if(ph==='result'&&p.res){
   const r=p.res;
   setView(el,'hres'+(p.match?p.match.id:''),'<h1 class="ctr" id="hq"></h1><div id="hab"></div><p class="ctr a" id="hs"></p><div id="hb"></div><p class="ctr"><button class="btn big" data-act="skip">next ▶</button></p>');
   $('#hq').textContent=r.q;
   const w=N(r.a.v)===N(r.b.v)?'':N(r.a.v)>N(r.b.v)?'a':'b';
   const card=(l,x)=>matchCard(l+' · '+esc(x.n),x.t,'<br><b class="a">'+N(x.v)+' vote'+(N(x.v)===1?'':'s')+' · +'+N(x.p)+'</b>').replace('<div class="tp"','<div class="tp"'+(w===l.toLowerCase()?' aria-pressed="true"':''));
   $('#hab').innerHTML=card('A',r.a)+card('B',r.b);
   $('#hs').textContent=r.sweep?'CLEAN SWEEP! bonus points.':'';
   $('#hb').innerHTML=boardHtml(p.board);return;
  }
  if(ph==='fvote'&&p.answers){
   setView(el,'hfv','<p class="d ctr">last word</p><h1 class="ctr" id="hq"></h1><p class="ctr">'+cd+'</p><div id="hab"></div><p class="ctr" id="hg"></p><p class="ctr"><button data-act="skip">show result now</button></p>');
   $('#hq').textContent=p.q;
   $('#hab').innerHTML=p.answers.map((t,k)=>matchCard(String(k+1),t)).join('');
  }
  if(ph==='fvote'){$('#hg').innerHTML='<b class="a">'+N(p.voted)+' / '+N(p.need)+'</b> votes in. pick your favorite on your phone.';return}
  if(ph==='fresult'){
   setView(el,'hfr','<h1 class="ctr" id="hq"></h1><div id="hab"></div><div id="hb"></div><p class="ctr"><button class="btn big" data-act="skip">final scores ▶</button></p>');
   $('#hq').textContent=p.q;
   $('#hab').innerHTML=(p.fres||[]).map(x=>matchCard(esc(x.n),x.t,'<br><b class="a">'+N(x.v)+' vote'+(N(x.v)===1?'':'s')+' · +'+N(x.p)+'</b>')).join('');
   $('#hb').innerHTML=boardHtml(p.board);return;
  }
 },
 /* ---------- phones ---------- */
 playerRender(P,el){
  const st=P.status,p=P.pub||{},ph=p.phase,me=P.uid,list=Object.values(P.players||{});
  if(st===null)return;
  if(st==='lobby'){
   setView(el,'lobby','<div id="wait" class="ctr d"></div>');
   $('#wait').innerHTML='<p>'+list.length+' player'+(list.length===1?'':'s')+' in the room:</p><p>'+list.map(x=>esc(x.name)).join(', ')+'</p><p>Waiting for the host to start.</p>';return;
  }
  if(st==='done'||ph==='done'){
   setView(el,'done','<h1 class="ctr">game over<span class="a">_</span></h1><div id="b"></div><p class="d ctr">Waiting for the host to play again.</p>');
   $('#b').innerHTML=boardHtml(p.board,true);return;
  }
  if(ph==='answer'){
   const sec=P.secret&&P.secret.r===p.round?P.secret:null;
   if(!sec){setView(el,'noans','<p class="ctr d">You joined mid-game. Sit tight and vote on the matchups.</p>');return}
   setView(el,'ans'+p.round,'<p class="d ctr">round '+N(p.round)+' of '+N(p.rounds)+'</p><h2>prompt 1</h2><p><b id="q0"></b></p><input type="text" id="t0" data-enter="s0" maxlength="60" autocomplete="off" aria-label="Answer 1"><p><button class="btn big" data-act="s0">lock in answer</button> <span class="u" id="s0"></span></p><h2>prompt 2</h2><p><b id="q1"></b></p><input type="text" id="t1" data-enter="s1" maxlength="60" autocomplete="off" aria-label="Answer 2"><p><button class="btn big" data-act="s1">lock in answer</button> <span class="u" id="s1"></span></p>');
   $('#q0').textContent=sec.l[0].t;$('#q1').textContent=sec.l[1].t;
   [0,1].forEach(k=>{const m=mine(P,k);$('#s'+k).textContent=m&&+m[1]===p.round&&+m[2]===sec.l[k].i?'✓ locked in':''});
   return;
  }
  if(ph==='vote'&&p.match){
   const m=p.match,own=P.secret&&P.secret.mine===m.id;
   setView(el,'v'+m.id+(own?'o':''),'<p class="d ctr">matchup '+N(m.n)+' of '+N(m.of)+'</p><h2 id="q"></h2>'+(own?'<p class="ctr">This one has your answer in it. Sit back and watch.</p>':'<p class="d">Which answer is funnier?</p><div class="topics" id="opts"></div><p class="ctr d" id="vs"></p>'));
   $('#q').textContent=m.q;
   if(!own){
    $('#opts').innerHTML=['A','B'].map(l=>'<button class="tp" data-act="vote" data-v="'+l+'" aria-pressed="'+(P.vote===m.id+'|'+l)+'"><b>'+l+'</b><br><span style="white-space:normal">'+esc(l==='A'?m.a:m.b)+'</span></button>').join('');
    $('#vs').textContent=P.vote&&P.vote.startsWith(m.id+'|')?'vote locked in. you can change it until time is up.':'';
   }
   return;
  }
  if(ph==='result'&&p.res){
   const r=p.res;
   setView(el,'res'+(p.match?p.match.id:'')+r.a.v+r.b.v,'<h2 id="q"></h2><div id="ab"></div><p class="ctr a" id="sw"></p><div id="b"></div>');
   $('#q').textContent=r.q;
   $('#ab').innerHTML=matchCard('A · '+esc(r.a.n),r.a.t,'<br><b class="a">'+N(r.a.v)+' vote'+(N(r.a.v)===1?'':'s')+' · +'+N(r.a.p)+'</b>')+matchCard('B · '+esc(r.b.n),r.b.t,'<br><b class="a">'+N(r.b.v)+' vote'+(N(r.b.v)===1?'':'s')+' · +'+N(r.b.p)+'</b>');
   $('#sw').textContent=r.sweep?'CLEAN SWEEP! bonus points.':'';
   $('#b').innerHTML=boardHtml(p.board);return;
  }
  if(ph==='fanswer'){
   setView(el,'fa','<p class="d ctr">last word · everyone answers</p><h2 id="q"></h2><input type="text" id="tf" data-enter="sf" maxlength="60" autocomplete="off" aria-label="Your answer"><p><button class="btn big" data-act="sf">lock in answer</button> <span class="u" id="sfs"></span></p>');
   $('#q').textContent=p.q;$('#sfs').textContent=/^F\|/.test(P.input||'')?'✓ locked in':'';return;
  }
  if(ph==='fvote'&&p.answers){
   const own=P.secret&&typeof P.secret.own==='number'?P.secret.own:-1;
   setView(el,'fv'+own,'<p class="d ctr">last word · pick your favorite</p><h2 id="q"></h2><div class="topics" id="opts"></div><p class="ctr d" id="vs"></p>');
   $('#q').textContent=p.q;
   $('#opts').innerHTML=p.answers.map((t,k)=>'<button class="tp" data-act="fvote" data-v="'+k+'" '+(k===own?'disabled':'')+' aria-pressed="'+(P.vote==='F|'+k)+'"><span style="white-space:normal">'+esc(t)+(k===own?' (yours)':'')+'</span></button>').join('');
   $('#vs').textContent=/^F\|/.test(P.vote||'')?'vote locked in. you can change it until time is up.':'';return;
  }
  if(ph==='fresult'){
   setView(el,'fr','<h2 id="q"></h2><div id="ab"></div><div id="b"></div>');
   $('#q').textContent=p.q;
   $('#ab').innerHTML=(p.fres||[]).map(x=>matchCard(esc(x.n),x.t,'<br><b class="a">'+N(x.v)+' vote'+(N(x.v)===1?'':'s')+' · +'+N(x.p)+'</b>')).join('');
   $('#b').innerHTML=boardHtml(p.board);return;
  }
  setView(el,'wait','<p class="ctr d">get ready…</p>');
 },
 async playerClick(act,b,P){
  const p=P.pub||{};
  if(act==='s0'||act==='s1'){
   const k=+act[1],sec=P.secret;if(!sec||sec.r!==p.round)return;
   const t=($('#t'+k).value||'').trim().slice(0,60);if(!t){$('#t'+k).focus();return}
   await P.send(k===0?'inputs':'guesses',p.round+'|'+sec.l[k].i+'|'+t);
  }else if(act==='vote'){
   if(p.phase!=='vote'||!p.match)return;
   await P.send('votes',p.match.id+'|'+b.dataset.v);
  }else if(act==='sf'){
   const t=($('#tf').value||'').trim().slice(0,60);if(!t){$('#tf').focus();return}
   await P.send('inputs','F|'+t);
  }else if(act==='fvote'){
   if(p.phase!=='fvote')return;
   await P.send('votes','F|'+b.dataset.v);
  }
 }
});
