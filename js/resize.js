// Resizable layout, like a real IDE: drag the splitter between the explorer and the editor, the one above the terminal,
// any edge or corner of the window, and the map's terminal and info panel. Sizes are remembered; double-click a handle to reset it.
(()=>{
const $=s=>document.querySelector(s);
const KEY='kj-layout';let L={};try{L=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(_){L={}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(L))}catch(_){}};
const clamp=(v,a,b)=>Math.min(Math.max(v,a),Math.max(a,b));
const small=()=>innerWidth<=720;
const win=$('#win'),body=$('.body'),side=$('#files'),main=$('.main'),term=$('.term'),gt=$('#gt'),panel=$('#panel'),pb=$('#pb');
if(!win||!body||!side||!main||!term)return;

function mk(parent,cls,label,orient,before){
 const h=document.createElement('div');h.className='rz '+cls;h.tabIndex=0;h.setAttribute('role','separator');h.setAttribute('aria-orientation',orient);h.setAttribute('aria-label',label);h.title=label+' (drag, or double-click to reset)';
 before?parent.insertBefore(h,before):parent.append(h);return h}
/* drag a handle: move(dx,dy,start) runs while the pointer is down */
function drag(h,start,move,done){
 h.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();const s=start(e);h.setPointerCapture(e.pointerId);h.classList.add('on');document.body.classList.add('rzing');
  const mv=ev=>move(ev.clientX-e.clientX,ev.clientY-e.clientY,s);
  const up=()=>{h.classList.remove('on');document.body.classList.remove('rzing');h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);done&&done()};
  h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)})}
/* arrow keys nudge a handle by 16px: f(dx,dy) */
const keys=(h,f)=>h.addEventListener('keydown',e=>{const d={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key];if(d){e.preventDefault();f(d[0],d[1])}});

/* ---- explorer width ---- */
const setSide=w=>{w=clamp(w,120,Math.min(520,body.clientWidth-300));win.style.setProperty('--side-w',w+'px');L.side=w};
const hs=mk(body,'rzv','Resize the explorer','vertical',main);
drag(hs,()=>side.getBoundingClientRect().width,(dx,_,w0)=>setSide(w0+dx),save);
keys(hs,dx=>{setSide(side.getBoundingClientRect().width+dx);save()});
hs.ondblclick=()=>{win.style.removeProperty('--side-w');delete L.side;save()};

/* ---- terminal height ---- */
const setTerm=h=>{h=clamp(h,64,main.clientHeight-32-120);term.classList.add('sized');win.style.setProperty('--term-h',h+'px');L.term=h};
const ht=mk(main,'rzh','Resize the terminal','horizontal',term);
drag(ht,()=>term.getBoundingClientRect().height,(_,dy,h0)=>setTerm(h0-dy),save);
keys(ht,(_,dy)=>{setTerm(term.getBoundingClientRect().height-dy);save()});
ht.ondblclick=()=>{term.classList.remove('sized');win.style.removeProperty('--term-h');delete L.term;save()};

/* ---- window size (edges and corners) ---- */
const MINW=560,MINH=380,maxW=()=>innerWidth-16,maxH=()=>innerHeight-90;
const setWin=(w,h)=>{win.style.setProperty('--win-w',w+'px');win.style.setProperty('--win-h',h+'px');L.win=[w,h]};
['n','s','e','w','ne','nw','se','sw'].forEach(d=>{
 const h=mk(win,'rzw rzw-'+d,'Resize the window','horizontal');h.removeAttribute('tabindex');h.removeAttribute('role');h.title='Drag to resize the window (double-click to reset)';
 drag(h,()=>{const r=win.getBoundingClientRect();return{w:r.width,h:r.height,p:window.__ide?window.__ide.pos():[0,0]}},(dx,dy,s)=>{
  let w=s.w,hh=s.h,mx=s.p[0],my=s.p[1];
  if(d.includes('e')){w=clamp(s.w+dx,MINW,maxW());mx=s.p[0]+(w-s.w)/2}
  if(d.includes('w')){w=clamp(s.w-dx,MINW,maxW());mx=s.p[0]-(w-s.w)/2}
  if(d.includes('s')){hh=clamp(s.h+dy,MINH,maxH());my=s.p[1]+(hh-s.h)/2}
  if(d.includes('n')){hh=clamp(s.h-dy,MINH,maxH());my=s.p[1]-(hh-s.h)/2}
  setWin(w,hh);if(!window.__ide)return;window.__ide.move(mx,my);
  // keep the title bar on screen
  const r=win.getBoundingClientRect();let ax=0,ay=0;
  if(r.left<0)ax=-r.left;else if(r.right>innerWidth)ax=innerWidth-r.right;
  if(r.top<0)ay=-r.top;
  if(ax||ay)window.__ide.move(mx+ax,my+ay)},save);
 h.ondblclick=()=>{win.style.removeProperty('--win-w');win.style.removeProperty('--win-h');delete L.win;save();if(window.__ide)window.__ide.move(0,0)};
});

/* ---- map terminal (bottom left) ---- */
if(gt){
 const gh=mk(gt,'rzh rzg','Resize the map terminal height','horizontal'),gw=mk(gt,'rzv rzgw','Resize the map terminal width','vertical');
 const setGh=h=>{h=clamp(h,40,innerHeight*0.6);gt.classList.add('sized');gt.style.setProperty('--gt-h',h+'px');(L.gt=L.gt||{}).h=h};
 const setGw=w=>{w=clamp(w,260,innerWidth-20);gt.style.setProperty('--gt-w',w+'px');(L.gt=L.gt||{}).w=w};
 const oh=()=>gt.querySelector('.o').getBoundingClientRect().height;
 drag(gh,oh,(_,dy,h0)=>setGh(h0-dy),save);drag(gw,()=>gt.getBoundingClientRect().width,(dx,_,w0)=>setGw(w0+dx),save);
 keys(gh,(_,dy)=>{setGh(oh()-dy);save()});keys(gw,dx=>{setGw(gt.getBoundingClientRect().width+dx);save()});
 gh.ondblclick=()=>{gt.classList.remove('sized');gt.style.removeProperty('--gt-h');if(L.gt)delete L.gt.h;save()};
 gw.ondblclick=()=>{gt.style.removeProperty('--gt-w');if(L.gt)delete L.gt.w;save()};
}
/* ---- map info panel (top right): left edge for width, bottom edge for height ---- */
if(panel&&pb){
 const pw=mk(panel,'rzv rzpl','Resize the info panel width','vertical'),ph=mk(panel,'rzh rzpb','Resize the info panel height','horizontal');
 const setPw=w=>{w=clamp(w,260,innerWidth-40);panel.style.setProperty('--pn-w',w+'px');(L.pn=L.pn||{}).w=w};
 const setPh=h=>{h=clamp(h,80,innerHeight-180);panel.style.setProperty('--pn-h',h+'px');(L.pn=L.pn||{}).h=h};
 drag(pw,()=>panel.getBoundingClientRect().width,(dx,_,w0)=>setPw(w0-dx),save);drag(ph,()=>pb.getBoundingClientRect().height,(_,dy,h0)=>setPh(h0+dy),save);
 keys(pw,dx=>{setPw(panel.getBoundingClientRect().width-dx);save()});keys(ph,(_,dy)=>{setPh(pb.getBoundingClientRect().height+dy);save()});
 pw.ondblclick=()=>{panel.style.removeProperty('--pn-w');if(L.pn)delete L.pn.w;save()};
 ph.ondblclick=()=>{panel.style.removeProperty('--pn-h');if(L.pn)delete L.pn.h;save()};
}

/* ---- restore saved sizes (desktop only) and keep them on screen ---- */
function apply(){
 if(small()){win.style.removeProperty('--side-w');win.style.removeProperty('--term-h');term.classList.remove('sized');win.style.removeProperty('--win-w');win.style.removeProperty('--win-h');return}
 if(L.side)setSide(L.side);else win.style.removeProperty('--side-w');
 if(L.term)setTerm(L.term);
 if(L.win)setWin(clamp(L.win[0],MINW,maxW()),clamp(L.win[1],MINH,maxH()));
 if(gt&&L.gt){if(L.gt.w)gt.style.setProperty('--gt-w',clamp(L.gt.w,260,innerWidth-20)+'px');if(L.gt.h){gt.classList.add('sized');gt.style.setProperty('--gt-h',clamp(L.gt.h,40,innerHeight*0.6)+'px')}}
 if(panel&&L.pn){if(L.pn.w)panel.style.setProperty('--pn-w',clamp(L.pn.w,260,innerWidth-40)+'px');if(L.pn.h)panel.style.setProperty('--pn-h',clamp(L.pn.h,80,innerHeight-180)+'px')}
}
apply();addEventListener('resize',apply);
})();
