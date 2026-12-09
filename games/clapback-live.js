/* Clapback: a head-to-head comeback game for everyone's phones.
   Each round every player gets two private prompts; every prompt is answered by two players. Then each matchup goes on the
   host's screen and everyone else votes for the funnier answer. A final "last word" prompt is answered by everyone.
   The host's device runs the game; phones only ever see their own prompts. */
import{run,$,esc,shuffle,ls,setView,pick}from'./roomkit.js';
import{sfx}from'./sfx.js';
import{put,timerHtml,paintTimer,confetti,endOf}from'./fun.js';
const N=x=>Number(x)||0;
const SETKEY='kj-clapback-live-settings',VOTE_SECS=25,FVOTE_SECS=40,RESULT_MS=7000,GRACE=3200;
/* GRACE: after the answer timer ends the host waits a few seconds so every phone has time to send what is in its box */
/* original prompts */
const PACKS={
 'Christmas':['A terrible name for a reindeer','What Santa whispers to himself on the roof','A rejected Christmas carol title','The worst thing to find in your stocking','What the Elf on the Shelf is writing in his report','The real reason Rudolph’s nose is red','A bad gift to give your boss','What the Grinch posts on social media','Something you should never put on a Christmas tree','A rejected Hallmark movie title','The worst thing to say while unwrapping a gift','What the fruitcake has been through','What the snowman is thinking as the sun comes up','A bad slogan for an eggnog brand','The worst thing to hear from Santa’s lap','The real reason the Christmas lights are tangled','A terrible slogan for an ugly Christmas sweater','What the Christmas ham would say in its final words','The worst Secret Santa gift of all time','What Mrs. Claus is really thinking at the North Pole','An honest title for your family’s Christmas card','What the star on top of the tree sees all night','The worst thing to wrap and put under the tree','A terrible new rule from the North Pole HR department','What your uncle says after one glass of eggnog','The worst Christmas Eve plan','A bad thing to say to Santa at the mall','What the reindeer talk about when Santa isn’t listening','A rejected extra gift for the twelve days of Christmas','The worst time to realize you forgot to buy a present','What the gingerbread man whispers before being eaten','A one-star Yelp review of a chimney, by Santa','The worst thing to put in a Christmas cookie','What the donkey in the nativity is thinking','A bad Christmas tradition to start in your family','Rudolph’s LinkedIn headline','What the Christmas tree says when it is tossed on the curb in January','The worst moment for your phone to ring during the Christmas Eve service','An elf’s honest complaint to the union','A made-up Christmas carol lyric you have been confidently singing for years','A terrible name for a Christmas tree farm','The real reason Santa only works one night a year','A rejected Christmas superhero','The most passive-aggressive message in a Christmas card'],
 'Christmas party':['A terrible white elephant gift to steal','The worst thing to bring to a Christmas potluck','What the host is really thinking when guests are still here at midnight','A bad toast to give at the Christmas party','What the leftovers are planning','The worst game to suggest at a family party','A terrible karaoke choice for Christmas','What your relative says when they open the gift card','The worst thing to regift','What the sad last cookie on the plate is thinking','What your phone says after you take 400 Christmas photos','A New Year’s resolution that will last until January 2nd','The worst thing to say when someone asks what you got them','A bad name for a Christmas party playlist','The worst place to hide presents','What the dog does to the Christmas tree','What Grandma means by “I’m fine with whatever”','The worst thing to find in your hot cocoa','A line from the toy instructions that makes everything worse','What the neighbor’s over-the-top light display is trying to say','A bad excuse for leaving the party early','The worst possible wrapping paper','A terrible name for a holiday cocktail','What you say when someone asks if you are really going to eat the fifth cookie','The text you send after you realize you left the gift at home','A rejected reality show called Christmas BLANK','What the cat thinks of the tree','The most awkward thing to hear under the mistletoe','A bad thing to yell during a gift swap','The worst song to put on at 3 a.m. at a Christmas party'],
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
const MEDAL=['🥇','🥈','🥉'];
const boardHtml=(b,final)=>{const mx=Math.max(1,...(b||[]).map(x=>N(x.s)));return'<h2>'+(final?'final scores':'scores')+'</h2><div class="sbd">'+(b||[]).map((x,i)=>'<div class="r" style="--w:'+Math.round(N(x.s)/mx*100)+'%;animation-delay:'+i*60+'ms"><span>'+(N(x.s)>0&&MEDAL[i]?MEDAL[i]+' ':'')+esc(x.n)+'</span><b class="a">'+N(x.s)+'</b></div>').join('')+'</div>'};
/* answer cards */
const vcard=(l,t)=>'<div class="cbc '+l.toLowerCase()+'"><span class="lt">'+l+'</span>'+esc(t)+'</div>';
const votes=x=>N(x.v)+' vote'+(N(x.v)===1?'':'s')+' · +'+N(x.p);
const rcard=(l,x,tot,w)=>'<div class="cbc '+l.toLowerCase()+(w===l.toLowerCase()?' win':w?' lose':'')+'"><span class="by"><b>'+esc(x.n)+'</b> wrote</span><span class="lt">'+l+'</span>'+esc(x.t)+'<div class="meter" style="--w:'+(tot?Math.round(N(x.v)/tot*100):0)+'%"><i></i></div><span class="vt">'+votes(x)+'</span></div>';
const winner=r=>N(r.a.v)===N(r.b.v)?'':N(r.a.v)>N(r.b.v)?'a':'b';
const fcards=rows=>{const tot=rows.reduce((a,x)=>a+N(x.v),0),top=rows.length?N(rows[0].v):0;return rows.map((x,k)=>'<div class="cbc num'+(top>0&&N(x.v)===top?' win':'')+'" style="animation-delay:'+k*90+'ms"><span class="by"><b>'+esc(x.n)+'</b> wrote</span>'+esc(x.t)+'<div class="meter" style="--w:'+(tot?Math.round(N(x.v)/tot*100):0)+'%"><i></i></div><span class="vt">'+votes(x)+'</span></div>').join('')};
const QUIPS=['Somewhere, a funny thought is loading…','Warming up the comedy muscles.','Stretch those thumbs.','Rumor has it somebody is about to say something unhinged.','Please remain seated and ridiculous.','The jokes are getting ready backstage.','Hold your applause until prompted.'];
const HOLD=['type something hilarious…','be brave. be weird.','the funnier the better','no pressure (some pressure)','your mom will see this','say the quiet part out loud','make the host spit out a drink','keep it short, keep it spicy'];
const sub=(H,u,which,rnd,idx)=>{const m=/^(\d+)\|(\d+)\|([\s\S]*)$/.exec((which===0?H.INPUTS:H.GUESSES)[u]||'');return m&&+m[1]===rnd&&+m[2]===idx&&m[3].trim()?m[3].trim():null};
const fsub=(H,u)=>{const m=/^F\|([\s\S]*)$/.exec(H.INPUTS[u]||'');return m&&m[1].trim()?m[1].trim():null};
const mine=(P,idx)=>{const m=/^(\d+)\|(\d+)\|/.exec((idx===0?P.input:P.guess)||'');return m};

/* ---------- host engine ---------- */
const setPhase=async(H,phase,extra,secs)=>{
 const G=H.G;G.step=(G.step||0)+1;G.skip=false;G.skipAt=0;G.deadline=secs?Date.now()+secs*1000:0;
 G.pub=Object.assign({},G.pub,{phase,step:G.step,endsAt:G.deadline||null,dur:secs||0,flush:null,dn:null,dk:null},extra||{});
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
 const now=Date.now(),ap=G.pub.phase==='answer'||G.pub.phase==='fanswer',up=G.skip||(G.skipAt&&now>=G.skipAt)||(G.deadline&&now>=G.deadline+(ap?GRACE:0));
 busy=true;
 try{
  const ph=G.pub.phase;
  if(ph==='answer'){
   const on=G.order.filter(u=>H.PL[u]&&H.PL[u].on!==false),r=G.rn+1,n=G.order.length;
   let got=0;const dn=[];on.forEach(u=>{const p=G.order.indexOf(u),a=!!sub(H,u,0,r,p),b=!!sub(H,u,1,r,(p-1+n)%n);if(a)got++;if(b)got++;if(a&&b)dn.push(G.scores[u].n)});
   const dk=got+'|'+dn.join(',');
   if(dk!==G.pub.dk){G.pub.dk=dk;G.pub.got=got;G.pub.dn=dn;await H.update({'public/got':got,'public/dn':dn,'public/dk':dk})}
   if(on.length&&got>=on.length*2||up)await startVoting(H);
  }else if(ph==='vote'){
   const m=G.matches[G.mi],el=eligible(H,m),v=el.filter(u=>H.VOTES[u]&&H.VOTES[u].startsWith(m.id+'|')).length;
   if(v!==G.pub.voted){G.pub.voted=v;await H.update({'public/voted':v})}
   if(!el.length||v>=el.length||up)await showResult(H);
  }else if(ph==='result'){
   if(G.skip||now>=G.nextAt)await nextMatch(H);
  }else if(ph==='fanswer'){
   const on=G.order.filter(u=>H.PL[u]&&H.PL[u].on!==false),dnu=on.filter(u=>fsub(H,u)),got=dnu.length,dn=dnu.map(u=>G.scores[u].n),dk=got+'|'+dn.join(',');
   if(dk!==G.pub.dk){G.pub.dk=dk;G.pub.got=got;G.pub.dn=dn;await H.update({'public/got':got,'public/dn':dn,'public/dk':dk})}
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
setInterval(()=>{const H=HH;if(H&&H.G)engine(H)},700);
let tickStep=-1,tickSec=-1;
setInterval(()=>{
 const H=HH;if(!H||!H.G)return;
 const el=document.getElementById('hcd');if(!el)return;
 const G=H.G,p=G.pub||{},sec=paintTimer(el,H.STATUS==='playing'?G.deadline:0,p.dur,p.phase);
 if(sec<0)return;
 if(tickStep!==p.step){tickStep=p.step;tickSec=-1}
 if(sec!==tickSec){tickSec=sec;if(sec===0){if(p.phase==='answer'||p.phase==='fanswer')sfx.play('buzzer')}else if(sec<=5)sfx.play('hurry');else if(sec<=10)sfx.play('tick')}
},250);
/* host sounds when the game moves on, and a pop for every answer or vote that comes in */
let hostStep=null,lastGot=0,lastVoted=0,seenDone=new Set();
function hostSounds(p,st){
 const key=st+'|'+p.phase+'|'+p.step;
 if(hostStep===key){
  if(N(p.got)>lastGot)sfx.play('pop');
  if(N(p.voted)>lastVoted)sfx.play('blip');
  lastGot=N(p.got);lastVoted=N(p.voted);return;
 }
 const first=hostStep===null;hostStep=key;lastGot=N(p.got);lastVoted=N(p.voted);seenDone=new Set();
 if(first)return;
 const ph=st==='done'?'done':p.phase;
 if(ph==='answer'||ph==='fanswer')sfx.play('start');
 else if(ph==='vote'||ph==='fvote')sfx.play('reveal');
 else if(ph==='result'&&p.res){
  const r=p.res,lo=N(r.a.v)<N(r.b.v)?r.a:r.b,hi=lo===r.a?r.b:r.a;
  if(r.sweep){sfx.play('sweep');confetti(110)}
  else if(N(r.a.v)===N(r.b.v)){sfx.play(N(r.a.v)?'blip':'boo')}
  else{sfx.play('cheer');confetti(60);if(N(lo.v)===0&&N(hi.v)>1)setTimeout(()=>sfx.play('wah'),1500)}
 }
 else if(ph==='fresult'){sfx.play('win');confetti(90)}
 else if(ph==='done'){sfx.play('over');confetti(140)}
}


/* ---------- views ---------- */

/* ---------- phone helpers: countdown, auto-send and sounds ---------- */
let PP=null,buzzed=-1,phKey=null;const sent={};
const secOf=P=>P.secret&&P.pub&&P.secret.r===P.pub.round?P.secret:null;
const lockedText=(P,k,sec)=>{
 if(P.pub.phase==='fanswer'){const m=/^F\|([\s\S]*)$/.exec(P.input||'');return m?m[1].trim():''}
 const m=/^(\d+)\|(\d+)\|([\s\S]*)$/.exec((k===0?P.input:P.guess)||'');
 return m&&sec&&+m[1]===P.pub.round&&+m[2]===sec.l[k].i?m[3].trim():'';
};
function setLk(id,state,timed){
 const e=document.getElementById(id);if(!e||e.dataset.s===state)return;
 e.dataset.s=state;e.textContent=state==='ok'?'✓ locked in':state==='edit'?(timed?'✎ sends when time’s up':'not sent yet: tap lock in'):'';
 e.style.color=state==='edit'?'var(--dim)':'';e.classList.remove('pop');if(state==='ok'){void e.offsetWidth;e.classList.add('pop')}
}
function lockUi(P,sec){
 const p=P.pub||{};
 const one=(inpId,lkId,ccId,k)=>{const inp=document.getElementById(inpId);if(!inp)return;const t=inp.value.trim(),l=lockedText(P,k,sec);
  setLk(lkId,!t?(l?'ok':''):t===l?'ok':'edit',!!p.dur);const c=document.getElementById(ccId);if(c){c.textContent=inp.value.length+'/60';c.classList.toggle('lo',inp.value.length>=50)}};
 if(p.phase==='answer'&&sec){one('t0','s0','c0',0);one('t1','s1','c1',1)}
 else if(p.phase==='fanswer')one('tf','sfs','cf',0);
}
addEventListener('input',e=>{const t=e.target;if(PP&&t&&t.matches&&t.matches('#pbody input[type=text]'))lockUi(PP,secOf(PP))});
/* send whatever is in the boxes (once per change); runs just before the timer ends, and when the host skips ahead */
function flushDrafts(P){
 const p=P.pub||{},send=(kind,full,key,done)=>{if(sent[key]===full)return;sent[key]=full;Promise.resolve(P.send(kind,full)).then(done).catch(()=>{delete sent[key]})};
 if(p.phase==='answer'){
  const sec=secOf(P);if(!sec)return;
  [0,1].forEach(k=>{const e=document.getElementById('t'+k);if(!e)return;const t=e.value.trim().slice(0,60);if(!t)return;
   const full=p.round+'|'+sec.l[k].i+'|'+t;if((k===0?P.input:P.guess)===full)return;
   send(k===0?'inputs':'guesses',full,p.step+'|'+k)})
 }else if(p.phase==='fanswer'){
  const e=document.getElementById('tf');if(!e)return;const t=e.value.trim().slice(0,60);if(!t)return;
  const full='F|'+t;if(P.input===full)return;send('inputs',full,p.step+'|f')
 }
}
setInterval(()=>{
 const P=PP;if(!P||!P.pub)return;
 const p=P.pub,ph=p.phase,timed=p.dur&&(ph==='answer'||ph==='vote'||ph==='fanswer'||ph==='fvote'),end=timed?endOf(p):0;
 paintTimer(document.getElementById('pcd'),end,p.dur,ph);
 if((ph==='answer'||ph==='fanswer')&&(p.flush||(timed&&end-Date.now()<=1300)))flushDrafts(P);
 if(timed&&end-Date.now()<=0&&buzzed!==p.step){buzzed=p.step;try{navigator.vibrate&&navigator.vibrate(180)}catch(_){}}
},250);
function phoneSounds(p,st,name){
 if(HH)return; /* the host's own device already plays the big sounds */
 const key=st+'|'+p.phase+'|'+p.step;if(key===phKey)return;
 const first=phKey===null;phKey=key;if(first)return;
 const ph=st==='done'?'done':p.phase;
 if(ph==='answer'||ph==='vote'||ph==='fanswer'||ph==='fvote')sfx.play('whoosh');
 else if(ph==='result'&&p.res){const r=p.res,w=winner(r),me=r.a.n===name?'a':r.b.n===name?'b':'';
  if(me&&w===me){sfx.play('cheer');confetti(60)}else if(me&&w)sfx.play('wah')}
 else if(ph==='fresult'){const top=(p.fres||[])[0];if(top&&top.n===name&&N(top.v)>0){sfx.play('win');confetti(80)}}
 else if(ph==='done'){const b=p.board||[],top=b.length?N(b[0].s):0;if(top>0&&b.filter(x=>N(x.s)===top).some(x=>x.n===name)){sfx.play('over');confetti(120)}}
}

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
  if(act==='skip'){if(G){const ph=G.pub&&G.pub.phase;if(ph==='answer'||ph==='fanswer'){G.skipAt=Date.now()+1800;G.pub.flush=1;H.saveG();await H.update({'public/flush':1})}else G.skip=true}}
  else if(act==='again'){H.G=null;H.saveG();await H.update({status:'lobby',reveal:null,inputs:null,votes:null,guesses:null,secret:null,public:{round:0}})}
 },
 hostRender(H,el){
  HH=H;engine(H);
  const p=H.PUB,ph=p.phase,st=H.STATUS;
  hostSounds(p,st);
  const cd=timerHtml('hcd');
  if(st==='done'||ph==='done'){
   const b=p.board||[],top=b.length?N(b[0].s):0,w=b.filter(x=>N(x.s)===top).map(x=>x.n);
   setView(el,'done','<h1 class="ctr">game over<span class="a">_</span></h1><div class="ctr"><span class="crown">👑</span></div><p class="banner" id="hw"></p><div id="hb"></div><p><button class="btn big" data-act="again">play again</button></p>');
   $('#hw').innerHTML=(w.length>1?'tie! ':'')+esc(w.join(' & '))+'<br><span class="d" style="font-size:16px;font-weight:400">'+top+' points</span>';
   put($('#hb'),boardHtml(b,true));return;
  }
  if(ph==='answer'||ph==='fanswer'){
   setView(el,'ha'+ph+p.round,'<p class="d ctr" id="hr"></p><div class="cbq" id="ht"></div>'+cd+'<p class="ctr" id="hg"></p><div class="chipsrow" id="hw"></div><p class="ctr d">Answer on your phones. Be funny.</p><div id="hb"></div><p class="ctr"><button data-act="skip">skip to voting</button></p>');
   $('#hr').textContent=p.final?'last word · everyone answers':'round '+N(p.round)+' of '+N(p.rounds)+(N(p.mult)>1?' · x'+N(p.mult)+' points':'');
   $('#ht').textContent=p.final?p.q:'Everybody write something funny ✍️';
   $('#hg').innerHTML='<b class="a">'+N(p.got)+' / '+N(p.need)+'</b> answers in';
   const dn=p.dn||[];
   put($('#hw'),(p.board||[]).map(x=>{const d=dn.includes(x.n),nw=d&&!seenDone.has(x.n);return'<span class="who'+(d?' dn':'')+(nw?' nw':'')+'">'+esc(x.n)+'</span>'}).join(''));
   dn.forEach(n=>seenDone.add(n));
   put($('#hb'),boardHtml(p.board));return;
  }
  if(ph==='vote'&&p.match){
   const m=p.match;
   setView(el,'hv'+m.id,'<p class="d ctr" id="hr"></p><div class="cbq" id="hq"></div>'+cd+'<div class="vsrow" id="hab"></div><p class="ctr" id="hg"></p><p class="ctr"><button data-act="skip">show result now</button></p>');
   $('#hr').textContent='matchup '+N(m.n)+' of '+N(m.of);$('#hq').textContent=m.q;
   put($('#hab'),vcard('A',m.a)+'<div class="vsb">VS</div>'+vcard('B',m.b));
   $('#hg').innerHTML='<b class="a">'+N(p.voted)+' / '+N(p.need)+'</b> votes in. vote on your phones.';return;
  }
  if(ph==='result'&&p.res){
   const r=p.res;
   setView(el,'hres'+(p.match?p.match.id:'')+'.'+p.step,'<div class="cbq" id="hq"></div><div class="vsrow" id="hab"></div><p class="banner" id="hs"></p><div id="hb"></div><p class="ctr"><button class="btn big" data-act="skip">next ▶</button></p>');
   $('#hq').textContent=r.q;
   const w=winner(r),tot=N(r.a.v)+N(r.b.v);
   put($('#hab'),rcard('A',r.a,tot,w)+'<div class="vsb">VS</div>'+rcard('B',r.b,tot,w));
   $('#hs').textContent=r.sweep?'CLEAN SWEEP! 🧹 bonus points':(!tot?'nobody voted. tough crowd.':(!w?'a tie! 🤝':''));
   put($('#hb'),boardHtml(p.board));return;
  }
  if(ph==='fvote'&&p.answers){
   setView(el,'hfv','<p class="d ctr">last word · pick your favorite</p><div class="cbq" id="hq"></div>'+cd+'<div id="hab"></div><p class="ctr" id="hg"></p><p class="ctr"><button data-act="skip">show result now</button></p>');
   $('#hq').textContent=p.q;
   put($('#hab'),p.answers.map((t,k)=>'<div class="cbc num" style="animation-delay:'+k*80+'ms"><span class="lt">'+(k+1)+'</span>'+esc(t)+'</div>').join(''));
   $('#hg').innerHTML='<b class="a">'+N(p.voted)+' / '+N(p.need)+'</b> votes in. pick your favorite on your phone.';return;
  }
  if(ph==='fresult'){
   setView(el,'hfr','<div class="cbq" id="hq"></div><div id="hab"></div><div id="hb"></div><p class="ctr"><button class="btn big" data-act="skip">final scores ▶</button></p>');
   $('#hq').textContent=p.q;
   put($('#hab'),fcards(p.fres||[]));
   put($('#hb'),boardHtml(p.board));return;
  }
 },
 /* ---------- phones ---------- */
 playerRender(P,el){
  PP=P;
  const st=P.status,p=P.pub||{},ph=p.phase,me=P.uid,list=Object.values(P.players||{}),mine_=P.players&&P.players[me]?P.players[me].name:'';
  if(st===null)return;
  phoneSounds(p,st,mine_);
  const pcd=timerHtml('pcd');
  if(st==='lobby'){
   setView(el,'lobby','<div class="wait"><span class="big-e">🎤</span><p><b id="wn"></b></p><div class="pchips" id="wl"></div><div class="dots3"><i></i><i></i><i></i></div><p class="d">Waiting for the host to start.</p></div>');
   $('#wn').textContent=list.length+' player'+(list.length===1?'':'s')+' in the room';
   put($('#wl'),list.map(x=>'<span>'+esc(x.name)+'</span>').join(''));return;
  }
  if(st==='done'||ph==='done'){
   const b=p.board||[],top=b.length?N(b[0].s):0,won=b.length&&top>0&&b.filter(x=>N(x.s)===top).some(x=>x.n===mine_);
   setView(el,'done'+(won?'w':''),'<h1 class="ctr">game over<span class="a">_</span></h1>'+(won?'<div class="ctr"><span class="crown">👑</span></div><p class="banner">you won!</p>':'')+'<div id="b"></div><p class="d ctr">Waiting for the host to play again.</p>');
   put($('#b'),boardHtml(b,true));return;
  }
  if(ph==='answer'){
   const sec=P.secret&&P.secret.r===p.round?P.secret:null;
   if(!sec){setView(el,'noans','<div class="wait"><span class="big-e">🍿</span><p>You joined mid-game.<br>Sit tight and vote on the matchups.</p></div>');return}
   const box=k=>'<div class="pq"><small>PROMPT '+(k+1)+' OF 2</small><span id="q'+k+'"></span></div><div class="pin"><input type="text" id="t'+k+'" data-enter="s'+k+'" maxlength="60" autocomplete="off" aria-label="Answer '+(k+1)+'" placeholder="'+esc(pick(HOLD))+'"><span class="cc" id="c'+k+'">0/60</span></div><p><button class="btn big" data-act="s'+k+'">lock in answer</button><span class="lk" id="s'+k+'"></span></p>';
   setView(el,'ans'+p.round,pcd+'<p class="d ctr">round '+N(p.round)+' of '+N(p.rounds)+'</p>'+box(0)+box(1)+(p.dur?'<p class="hint">Whatever is in the boxes gets sent automatically when the timer runs out.</p>':''));
   $('#q0').textContent=sec.l[0].t;$('#q1').textContent=sec.l[1].t;
   lockUi(P,sec);return;
  }
  if(ph==='vote'&&p.match){
   const m=p.match,own=P.secret&&P.secret.mine===m.id;
   setView(el,'v'+m.id+(own?'o':''),pcd+'<p class="d ctr">matchup '+N(m.n)+' of '+N(m.of)+'</p><div class="cbq" id="q"></div>'+(own?'<div class="wait"><span class="big-e">😬</span><p>This one has your answer in it.<br>Sit back and watch.</p></div>':'<p class="d ctr">Which answer is funnier?</p><div id="opts"></div><p class="ctr d" id="vs"></p>'));
   $('#q').textContent=m.q;
   if(!own){
    const nw=!$('#opts')._h;
    put($('#opts'),['A','B'].map(l=>'<button class="vbtn" data-act="vote" data-v="'+l+'" aria-pressed="'+(P.vote===m.id+'|'+l)+'"'+(nw?'':' style="animation:none"')+'><span class="lt">'+l+'</span>'+esc(l==='A'?m.a:m.b)+'</button>').join(''));
    $('#vs').textContent=P.vote&&P.vote.startsWith(m.id+'|')?'vote locked in. you can change it until time is up.':'';
   }
   return;
  }
  if(ph==='result'&&p.res){
   const r=p.res,w=winner(r),tot=N(r.a.v)+N(r.b.v);
   setView(el,'res'+(p.match?p.match.id:'')+'.'+p.step,'<div class="cbq" id="q"></div><div class="vsrow" id="ab"></div><p class="banner" id="sw"></p><div id="b"></div>');
   $('#q').textContent=r.q;
   put($('#ab'),rcard('A',r.a,tot,w)+rcard('B',r.b,tot,w));
   $('#sw').textContent=r.sweep?'CLEAN SWEEP! 🧹':'';
   put($('#b'),boardHtml(p.board));return;
  }
  if(ph==='fanswer'){
   setView(el,'fa',pcd+'<p class="d ctr">last word · everyone answers</p><div class="pq"><small>LAST WORD</small><span id="q"></span></div><div class="pin"><input type="text" id="tf" data-enter="sf" maxlength="60" autocomplete="off" aria-label="Your answer" placeholder="'+esc(pick(HOLD))+'"><span class="cc" id="cf">0/60</span></div><p><button class="btn big" data-act="sf">lock in answer</button><span class="lk" id="sfs"></span></p>'+(p.dur?'<p class="hint">Whatever is in the box gets sent automatically when the timer runs out.</p>':''));
   $('#q').textContent=p.q;lockUi(P,null);return;
  }
  if(ph==='fvote'&&p.answers){
   const own=P.secret&&typeof P.secret.own==='number'?P.secret.own:-1;
   setView(el,'fv'+own,pcd+'<p class="d ctr">last word · pick your favorite</p><div class="cbq" id="q"></div><div id="opts"></div><p class="ctr d" id="vs"></p>');
   $('#q').textContent=p.q;
   const nw=!$('#opts')._h;
   put($('#opts'),p.answers.map((t,k)=>'<button class="vbtn" data-act="fvote" data-v="'+k+'" '+(k===own?'disabled ':'')+'aria-pressed="'+(P.vote==='F|'+k)+'"'+(nw?'':' style="animation:none"')+'><span class="lt">'+(k+1)+'</span>'+esc(t)+(k===own?' (yours)':'')+'</button>').join(''));
   $('#vs').textContent=/^F\|/.test(P.vote||'')?'vote locked in. you can change it until time is up.':'';return;
  }
  if(ph==='fresult'){
   setView(el,'fr','<div class="cbq" id="q"></div><div id="ab"></div><div id="b"></div>');
   $('#q').textContent=p.q;
   put($('#ab'),fcards(p.fres||[]));
   put($('#b'),boardHtml(p.board));return;
  }
  setView(el,'wait','<div class="wait"><span class="big-e">🎭</span><p class="q">'+esc(pick(QUIPS))+'</p><div class="dots3"><i></i><i></i><i></i></div></div>');
 },
 async playerClick(act,b,P){
  const p=P.pub||{};
  if(act==='s0'||act==='s1'){
   const k=+act[1],sec=P.secret;if(!sec||sec.r!==p.round)return;
   const t=($('#t'+k).value||'').trim().slice(0,60);if(!t){$('#t'+k).focus();return}
   const full=p.round+'|'+sec.l[k].i+'|'+t;sent[p.step+'|'+k]=full;await P.send(k===0?'inputs':'guesses',full);sfx.play('ding');
  }else if(act==='vote'){
   if(p.phase!=='vote'||!p.match)return;
   await P.send('votes',p.match.id+'|'+b.dataset.v);sfx.play('blip');
  }else if(act==='sf'){
   const t=($('#tf').value||'').trim().slice(0,60);if(!t){$('#tf').focus();return}
   sent[p.step+'|f']='F|'+t;await P.send('inputs','F|'+t);sfx.play('ding');
  }else if(act==='fvote'){
   if(p.phase!=='fvote')return;
   await P.send('votes','F|'+b.dataset.v);sfx.play('blip');
  }
 }
});
