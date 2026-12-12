// small helpers for the paper pages
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const photoGrid=(base,n,alt)=>`<div class="kkp">${Array.from({length:n},(_,i)=>`<figure class="kkph"><img src="${base}${i+1}.jpg" alt="${esc(alt)}, photo ${i+1}" loading="lazy"></figure>`).join('')}</div>`;
const tags=a=>`<div class="tags">${a.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`;
