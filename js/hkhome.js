// Hacker mode on the home page: the README-style intro from the original site (typed greeting, ASCII art, neofetch card), with the face beside it.
(()=>{const box=document.getElementById('hkhome');if(!box||typeof INTRO==='undefined')return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
box.innerHTML='<h1>kevinjacob:$<span class="cur">|</span></h1><div class="hello" id="hk-hello" aria-hidden="true"></div>'
 +'<div class="nf"><pre class="art" aria-hidden="true">'+esc(ART)+'</pre><div class="kv"><div class="rule"><b class="u">kevin</b>@<b class="u">seattle</b></div><div class="rule">-------------</div>'
 +NEOFETCH.map(([k,v])=>'<div class="k">'+esc(k)+'</div><div>'+esc(v)+'</div>').join('')+'</div></div>'
 +'<p class="links"><a href="trip.html" class="cta">▶ ./road-trip</a> <span class="d">a tiny car and a map of the places i’ve been.</span></p>'
 +'<p class="links"><a href="mailto:Kevin.rohan.jacob@gmail.com">email</a><a href="https://linkedin.com/in/kevin--jacob" rel="noopener">linkedin</a><a href="https://www.instagram.com/kevin_nose_all/" rel="noopener">@kevin_nose_all</a></p>';
const hello=document.getElementById('hk-hello');let timer=0;
const done=()=>{clearTimeout(timer);hello.innerHTML=INTRO.map(l=>'<div class="tl">'+esc(l)+'</div>').join('')};
const type=()=>{clearTimeout(timer);hello.innerHTML=INTRO.map(()=>'<div class="tl"></div>').join('');const rows=[...hello.children],ch=INTRO.map(l=>Array.from(l));
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return done();
 let li=0,ci=0;const step=()=>{if(li>=rows.length)return;const r=rows[li];r.classList.add('typing');r.textContent=ch[li].slice(0,++ci).join('');
  if(ci>=ch[li].length){r.classList.remove('typing');li++;ci=0;timer=setTimeout(step,240)}else timer=setTimeout(step,24)};step()};
const root=document.documentElement;let was=false;
const sync=()=>{const on=root.classList.contains('kt-open');box.hidden=!on;if(on&&!was)type();was=on};
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});sync();
})();
