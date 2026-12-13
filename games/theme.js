/* Shares the site theme with the games: reads and saves the same setting as the terminal's `theme` command. */
(()=>{
const TH=['light','dark','dracula','gruvbox','nord','solarized','matrix','batman','christmas'],r=document.documentElement,b=document.getElementById('thm');
const now=()=>r.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
const paint=()=>{if(b)b.textContent='theme: '+now()};
if(b&&!document.getElementById('xmasbtn')){const x=document.createElement('button');x.id='xmasbtn';x.className=b.className;x.textContent='🎄';x.title='Christmas theme on/off';x.setAttribute('aria-label','Toggle the Christmas theme');b.after(x)}
paint();new MutationObserver(paint).observe(r,{attributes:true,attributeFilter:['data-theme']});
if(b)b.onclick=()=>{const n=TH[(TH.indexOf(now())+1)%TH.length];r.dataset.theme=n;try{localStorage.setItem('kj-theme',n)}catch(_){}paint()};
addEventListener('storage',e=>{if(e.key==='kj-theme'&&TH.includes(e.newValue)){r.dataset.theme=e.newValue;paint()}});
})();
