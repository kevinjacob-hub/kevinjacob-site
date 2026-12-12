// Fills the work and human pages from js/content.js. Anything not on the current page is skipped.
const put=(id,html)=>{const el=document.getElementById(id);if(el)el.innerHTML=html;return el};
const note=s=>s?` <span class="d">${esc(s)}</span>`:'';

// work
put('ex',EXPERIENCE.map(e=>`<article class="job"><div class="when">${esc(e.when)}</div><div><h3>${esc(e.org)}<span>${esc(e.role)}</span></h3><ul>${e.pts.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></div></article>`).join(''));
put('pj',PROJECTS.map(g=>`<p class="sub">${esc(g.g)}</p>`+g.items.map(p=>`<article class="pj"><h3>${esc(p.n)}</h3>${p.meta?`<div class="d">${esc(p.meta)}</div>`:''}<p>${esc(p.d)}${note(p.note&&!/^\/\/ (add|see)/.test(p.note)?p.note:'')}</p></article>`).join('')).join(''));
put('sk',`<p class="sub">what i’m good at</p>${tags(SKILLS.strengths)}<p class="sub">tools</p>${tags(SKILLS.tools)}<p class="sub">languages</p><p>${esc(SKILLS.languages)}</p>`);
put('rs',`<div class="btnrow"><a class="btn" href="${RESUME}" target="_blank" rel="noopener">open resume.pdf</a><button id="rsv" class="btn" type="button">preview here</button></div><div id="rsp"></div>`);
const rsv=document.getElementById('rsv');
if(rsv)rsv.onclick=()=>{const p=document.getElementById('rsp');if(p.firstChild){p.textContent='';rsv.textContent='preview here';return}
 p.innerHTML=`<object class="pdf" data="${RESUME}#view=FitH" type="application/pdf"><p class="d">Your browser can’t show the PDF inline. Use “open resume.pdf” instead.</p></object>`;rsv.textContent='hide preview'};

// human
put('of',tags(OFF));
put('tm',`<p class="d">faith is a big part of my life. this is my story, in my own words.</p>`+BAPTISM.map(s=>`<h3 class="fh">${esc(s.h)}</h3>`+s.p.map(p=>`<p class="fp">${esc(p)}</p>`).join('')).join('')+`<details class="court"><summary>my statement in court <span class="d">(a heavy read: the accident and my recovery)</span></summary>`+COURT.map(p=>`<p class="fp">${esc(p)}</p>`).join('')+`</details>`);

// bakes, taped up like prints with a handwritten caption. A photo that isn't there just drops out.
const real=t=>t&&!/^(flavor|add )/i.test(t);
const prints=[
 ...BAKES.cakes.map((c,i)=>[c.img||'images/cheesecake-'+(i+1)+'.jpg',c.n.toLowerCase()+(real(c.meta)?' · '+c.meta:''),c.n]),
 ...BAKES.bs.items.map((c,i)=>[c.img||'images/breadspace-item-'+(i+1)+'.jpg',c.n.toLowerCase(),c.n]),
 ['images/bakery-1.jpg','the breadspace popup','The Breadspace popup']];
const bk=put('bk',`<p>${esc(BAKES.intro)}</p><div class="pols">${prints.map(([src,cap,alt])=>`<figure class="pol"><i class="tape"></i><img src="${src}" alt="${esc(alt)}" loading="lazy"><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div><p class="d" style="margin-top:22px">${esc(BAKES.bs.d)}</p>`);
if(bk){bk.addEventListener('error',e=>{if(e.target.tagName==='IMG'){const f=e.target.closest('.pol');if(f)f.remove()}},true);
 bk.addEventListener('click',e=>{const f=e.target.closest('.pol');if(f)f.classList.toggle('big')})}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.pol.big').forEach(f=>f.classList.remove('big'))});
