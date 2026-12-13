// TV / remote-control mode. Switches on for smart-TV browsers (or ?tv=1, turn off with ?tv=0) and does nothing otherwise.
// D-pad arrows jump to the nearest link or button in that direction; if nothing is in reach they scroll the pane or page you're in.
// OK/Enter presses the focused thing. Back closes the terminal, a popup, or an input, and otherwise goes back a page.
(()=>{
const KEY='kj-tv';
let on=false;
try{const q=new URLSearchParams(location.search).get('tv');if(q==='1')localStorage.setItem(KEY,'1');if(q==='0')localStorage.removeItem(KEY);on=localStorage.getItem(KEY)==='1'}catch(_){}
if(!on&&/SMART-?TV|SmartTV|Tizen|Web0S|webOS|NetCast|HbbTV|BRAVIA|SonyDTV|AFT[A-Z]+|CrKey|GoogleTV|Android ?TV|Fire ?TV|Roku|VIDAA|OPR\/.*TV|Opera TV|PhilipsTV|AquosBrowser|Hisense|Viera|AppleTV|PlayStation|Xbox|Nintendo|TV Safari|Large Screen/i.test(navigator.userAgent))on=true;
if(!on)return;
const root=document.documentElement;root.classList.add('tv');
const st=document.createElement('style');
st.textContent='html.tv *:focus{outline:4px solid #ffb800!important;outline-offset:3px!important;border-radius:6px}html.tv *:focus:not(:focus-visible){outline:4px solid #ffb800!important}html.tv :focus{scroll-margin:110px}html.tv a,html.tv button,html.tv summary,html.tv [role=button]{min-height:40px}html.tv .nav a,html.tv .nav button{padding-top:8px!important;padding-bottom:8px!important}';
document.head.append(st);

// The old IDE look is a floating window with its own scrolling pane, which TV browsers handle badly (the page itself doesn't scroll).
// In TV mode that page becomes a normal full-width page: the explorer is a sticky left column and the whole page scrolls.
if(document.getElementById('intro')&&document.getElementById('ed')){
 const f=document.createElement('style');
 f.textContent='html.tv,html.tv body{height:auto!important;overflow:visible!important;overflow-x:hidden!important}html.tv #intro{position:static!important;overflow:visible!important;inset:auto!important}html.tv .desk{position:static!important;display:block!important;padding:0!important;height:auto!important;background:var(--bg)!important}html.tv .win{position:static!important;display:block!important;width:100%!important;max-width:none!important;height:auto!important;max-height:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;transform:none!important;overflow:visible!important}html.tv .win .tb,html.tv .dock,html.tv .rz,html.tv .rzw,html.tv .burger,html.tv .empty{display:none!important}html.tv .body{display:flex!important;align-items:flex-start!important;height:auto!important;min-height:0!important}html.tv .side{position:sticky!important;top:0!important;left:auto!important;max-height:100vh!important;width:240px!important;flex:none!important;transform:none!important;overflow:auto!important;z-index:2}html.tv .main{display:block!important;min-width:0!important;flex:1!important}html.tv .ed{overflow:visible!important;height:auto!important;padding:22px 32px 40px!important}html.tv .term,html.tv .term.sized{height:auto!important;overflow:visible!important;display:block!important}html.tv .term .o,html.tv .term.sized .o{max-height:none!important}html.tv .sb{position:sticky!important;bottom:0!important;z-index:5}html.tv .tabs{position:sticky!important;top:0!important;z-index:3}html.tv #game{position:fixed!important;inset:0!important}';
 document.head.append(f);root.classList.add('tv-flat')}

const SEL='a[href],button,input,textarea,select,summary,[tabindex],[data-c],[data-s]';
const gameUp=()=>{const g=document.getElementById('game');return g&&!g.hidden&&getComputedStyle(g).display!=='none'};
const typing=e=>e&&(e.tagName==='TEXTAREA'||(e.tagName==='INPUT'&&!/^(button|submit|checkbox|radio|range|file|reset|image)$/.test(e.type))||e.isContentEditable);
const vis=el=>{if(el.disabled||el.hidden||el.closest('[hidden],[inert]')||el.closest('.sr,.rz,.rzw,[class*="resize"]'))return false;
 if(el.tabIndex<0&&!el.matches('a[href],button,input,textarea,select,summary'))return false;
 const r=el.getBoundingClientRect();if(r.width<4||r.height<4)return false;const cs=getComputedStyle(el);return cs.visibility!=='hidden'&&cs.display!=='none'&&cs.pointerEvents!=='none'};
const cands=()=>[...document.querySelectorAll(SEL)].filter(vis);

// make click-only things (photos, the cartoon face…) reachable: anything with a pointer cursor whose parent isn't already one
let mt=0;const mark=()=>{mt=0;document.querySelectorAll('div,figure,img,li,span,p,section,article,svg,canvas').forEach(el=>{
 if(el.matches(SEL)||el.closest('a,button,[tabindex]')||el.closest('.sr'))return;
 if(getComputedStyle(el).cursor!=='pointer')return;const p=el.parentElement;if(p&&getComputedStyle(p).cursor==='pointer')return;
 el.tabIndex=0;el.setAttribute('role','button')})};
const queueMark=()=>{if(!mt)mt=setTimeout(mark,400)};
new MutationObserver(queueMark).observe(document.body,{childList:true,subtree:true});
addEventListener('load',()=>{queueMark();setTimeout(mark,1500)});queueMark();

const scrollable=el=>{for(let n=el;n&&n!==document.body&&n!==root;n=n.parentElement){const o=getComputedStyle(n).overflowY;if((o==='auto'||o==='scroll')&&n.scrollHeight>n.clientHeight+4)return n}return null};
const scroller=cur=>{let s=cur&&scrollable(cur);if(s)return s;
 if(cur)return document.scrollingElement||root;
 const m=document.elementFromPoint(innerWidth/2,innerHeight/2);s=m&&scrollable(m);if(s)return s;
 const ed=document.getElementById('ed');if(ed&&ed.scrollHeight>ed.clientHeight+4&&ed.offsetParent)return ed;return document.scrollingElement||root};
const box=s=>s===document.scrollingElement||s===root||s===document.body?{top:0,bottom:innerHeight,left:0,right:innerWidth,h:innerHeight}:(r=>({top:Math.max(0,r.top),bottom:Math.min(innerHeight,r.bottom),left:r.left,right:r.right,h:r.height}))(s.getBoundingClientRect());
const inView=(r,b)=>r.bottom>b.top+6&&r.top<b.bottom-6;
const smooth='scrollBehavior' in root.style;
const by=(s,dy)=>{const w=s===document.scrollingElement||s===root||s===document.body;const y=(w?(window.pageYOffset||root.scrollTop):s.scrollTop)+dy;if(smooth)(w?window:s).scrollTo({top:y,behavior:'smooth'});else if(w)window.scrollTo(0,y);else s.scrollTop=y};
const page=(dir,s)=>by(s,dir*Math.round(box(s).h*.6));

const pick=(cur,dir,list)=>{const r=cur.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let best=null,bs=1e12;
 for(const el of list){if(el===cur||cur.contains(el)||el.contains(cur))continue;const q=el.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;
  let main,side,over;
  if(dir==='ArrowDown'){main=q.top-r.bottom+r.height*.5>=-2?y-cy:-1;side=Math.abs(x-cx);over=q.left<r.right&&q.right>r.left}
  else if(dir==='ArrowUp'){main=q.bottom-r.top-r.height*.5<=2?cy-y:-1;side=Math.abs(x-cx);over=q.left<r.right&&q.right>r.left}
  else if(dir==='ArrowRight'){main=x-cx>4?q.left-r.right+r.width*.5>=-2?x-cx:-1:-1;side=Math.abs(y-cy);over=q.top<r.bottom&&q.bottom>r.top}
  else{main=cx-x>4?r.left-q.right+r.width*.5>=-2?cx-x:-1:-1;side=Math.abs(y-cy);over=q.top<r.bottom&&q.bottom>r.top}
  if(main<=4)continue;const sc=main*main+(over?0:side*side*3);if(sc<bs){bs=sc;best=el}}
 return best};

const focus=el=>{el.focus({preventScroll:true});const s=scroller(el),b=box(s),r=el.getBoundingClientRect();
 if(r.top<b.top+80||r.bottom>b.bottom-80){by(s,r.top+r.height/2-(b.top+b.h/2))}
 if(r.left<0||r.right>innerWidth){try{el.scrollIntoView({inline:'nearest',block:'nearest',behavior:'smooth'})}catch(_){}}};

const arrow=(e,dir)=>{const cur=document.activeElement&&document.activeElement!==document.body&&document.activeElement.matches&&document.activeElement.matches(SEL)&&vis(document.activeElement)?document.activeElement:null;
 const list=cands(),vert=dir==='ArrowDown'||dir==='ArrowUp',sgn=dir==='ArrowDown'?1:-1;
 e.preventDefault();
 if(!cur){const s=scroller(null),b=box(s),v=list.filter(el=>inView(el.getBoundingClientRect(),b));
  if(vert&&v.length===0){page(sgn,s);return}
  if(v.length){const f=v.sort((a,c)=>{const p=a.getBoundingClientRect(),q=c.getBoundingClientRect();return Math.round(p.top/20)-Math.round(q.top/20)||p.left-q.left})[0];focus(f)}else if(list[0])focus(list[0]);return}
 const best=pick(cur,dir,list);
 if(vert){const s=scroller(cur),b=box(s),pane=s!==document.scrollingElement&&s!==root;
  // inside a scrolling pane (the editor on the old site) stay in it until it runs out of room, so text between buttons is read, not skipped
  const room=pane?(sgn>0?s.scrollTop<s.scrollHeight-s.clientHeight-4:s.scrollTop>4):true;
  const inner=pane&&room?pick(cur,dir,list.filter(x=>s.contains(x))):best;
  if(inner&&inView(inner.getBoundingClientRect(),b)){focus(inner);return}
  if(pane&&!room){if(best)focus(best);return}
  page(sgn,s);
  if(inner)setTimeout(()=>{if(inView(inner.getBoundingClientRect(),box(s)))focus(inner)},420);
  return}
 if(best)focus(best)};

const back=e=>{const a=document.activeElement;
 if(gameUp()){const x=typeof CMD!=='undefined'&&CMD.exit;if(x){e.preventDefault();x()}return}
 const t=document.querySelector('.kterm:not([hidden])'),bx=document.querySelector('.big,.xs-pop,[aria-modal=true]:not([hidden])');
 if(t||bx){e.preventDefault();document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));if(bx&&bx.classList.contains('big'))bx.click();return}
 if(typing(a)){e.preventDefault();a.blur();return}
 if(history.length>1){e.preventDefault();history.back()}};

const BACK=new Set(['GoBack','BrowserBack','XF86Back','Backspace']);
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key,c=e.keyCode;
 if(BACK.has(k)||c===10009||c===461||c===166){if(k==='Backspace'&&typing(e.target))return;back(e);return}
 if(gameUp())return;
 if(typing(e.target)){if(k==='Escape')e.target.blur();return}
 if(k==='ArrowDown'||k==='ArrowUp'||k==='ArrowLeft'||k==='ArrowRight'){arrow(e,k);return}
 if(k==='PageDown'||k==='ChannelDown'||c===428||c===34||c===417){e.preventDefault();page(1,scroller(document.activeElement));return}
 if(k==='PageUp'||k==='ChannelUp'||c===427||c===33||c===412){e.preventDefault();page(-1,scroller(document.activeElement));return}
 if((k==='Enter'||k===' '||c===13)&&e.target&&e.target.getAttribute&&e.target.getAttribute('role')==='button'&&!e.target.matches('a,button,input')){e.preventDefault();e.target.click()}
});
// Up/Down leave a text box (capture phase so the site's own history keys don't swallow them); Left/Right still move the caret
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||gameUp())return;if((e.key==='ArrowDown'||e.key==='ArrowUp')&&typing(e.target)){e.stopImmediatePropagation();arrow(e,e.key)}},true);
// start with something selected so the first D-pad press doesn't feel dead
addEventListener('load',()=>setTimeout(()=>{if(!gameUp()&&(!document.activeElement||document.activeElement===document.body)){const l=cands();const n=l.find(x=>x.closest('.nav,#files,.side'))||l[0];n&&n.focus({preventScroll:true})}},1800));
})();
