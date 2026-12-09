/* Tiny synthesized sound effects for the party games (no audio files, just the Web Audio API).
   sfx.play('ding') etc. Every sound is quiet by default; the "sound" button in the top bar mutes everything and remembers the choice. */
const KEY='kj-sfx-off',AC=window.AudioContext||window.webkitAudioContext;
let ctx=null,off=false,master=null;
try{off=localStorage.getItem(KEY)==='1'}catch(_){}

const ac=()=>{
 if(off||!AC)return null;
 if(!ctx){try{ctx=new AC();master=ctx.createGain();master.gain.value=.9;master.connect(ctx.destination)}catch(_){return null}}
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 return ctx;
};
/* browsers only allow sound after a tap or click, so wake the audio on the first one */
['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,()=>{if(!off)ac()},{capture:true,passive:true}));

/* one note: frequency f, length d seconds, optional slide to `to`, start offset `at` */
function tone(f,d,o={}){
 const c=ac();if(!c)return;
 const t0=c.currentTime+(o.at||0),v=o.v==null?.12:o.v,a=o.a==null?.006:o.a;
 const osc=c.createOscillator(),g=c.createGain();
 osc.type=o.t||'square';osc.frequency.setValueAtTime(f,t0);
 if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t0+d);
 g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+a);g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
 osc.connect(g);g.connect(master);osc.start(t0);osc.stop(t0+d+.05);
}
/* a burst of filtered noise: whooshes, drum snares, applause */
let nbuf=null;
function noise(d,o={}){
 const c=ac();if(!c)return;
 if(!nbuf){nbuf=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=nbuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const t0=c.currentTime+(o.at||0),src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 src.buffer=nbuf;src.loop=true;
 f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1200,t0);f.Q.value=o.q==null?.8:o.q;
 if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t0+d);
 const v=o.v==null?.1:o.v;
 g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+(o.a||.01));g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
 src.connect(f);f.connect(g);g.connect(master);src.start(t0,Math.random()*.5);src.stop(t0+d+.05);
}
const kick=(at=0,v=.35)=>tone(160,.22,{t:'sine',v,at,to:42});
const snare=(at=0,v=.14)=>{noise(.14,{at,f:1800,q:.5,v});tone(200,.08,{t:'triangle',v:v*.8,at,to:120})};
const clap=(n=36,len=1.6,v=.05)=>{for(let i=0;i<n;i++)noise(.05+Math.random()*.05,{at:Math.random()*len,f:1500+Math.random()*2500,q:.7,v:v*(.5+Math.random())})};
const arp=(notes,step,o={})=>notes.forEach((f,i)=>tone(f,o.d||.18,{t:o.t||'square',v:o.v==null?.1:o.v,at:(o.at||0)+i*step}));
const C5=523.25,E5=659.25,G5=783.99,C6=1046.5,E6=1318.5,G6=1568;

const SFX={
 tick:()=>tone(1000,.04,{v:.05}),
 tock:()=>tone(700,.05,{v:.05}),
 hurry:()=>{tone(1250,.05,{v:.09});tone(1250,.05,{v:.09,at:.09})},
 ding:()=>{tone(988,.12,{t:'triangle',v:.16});tone(1319,.28,{t:'triangle',v:.16,at:.09})},
 pop:()=>tone(420,.09,{t:'sine',v:.22,to:980}),
 blip:()=>{tone(660,.08,{t:'triangle',v:.16});tone(990,.12,{t:'triangle',v:.16,at:.07})},
 whoosh:()=>noise(.5,{f:300,to:3200,q:1.2,v:.12,a:.12}),
 start:()=>{kick();arp([C5,E5,G5,C6],.09,{v:.09});noise(.4,{at:.3,f:6000,type:'highpass',v:.05})},
 reveal:()=>{kick();kick(.18);snare(.36);tone(196,.35,{t:'sawtooth',v:.1,at:.36,to:147})},
 buzzer:()=>{tone(110,.55,{t:'sawtooth',v:.16});tone(117,.55,{t:'sawtooth',v:.14})},
 cheer:()=>{clap(30,1.4,.05);arp([C5,E5,G5,C6],.08,{v:.09,t:'triangle'})},
 win:()=>{kick();arp([G5,G5,G5,C6],.13,{v:.1,d:.2});tone(C6,.5,{v:.1,at:.52,t:'triangle'});clap(46,2.2,.055)},
 sweep:()=>{arp([C5,E5,G5,C6,E6,G6,E6,G6],.065,{v:.08,t:'triangle',d:.14});kick(.55);arp([C6,E6,G6],.12,{at:.6,v:.1,d:.5});clap(70,2.8,.06)},
 wah:()=>{[[311,.28,0],[294,.28,.3],[277,.28,.6]].forEach(([f,d,at])=>tone(f,d,{t:'sawtooth',v:.1,at,to:f*.96}));tone(247,.9,{t:'sawtooth',v:.1,at:.9,to:196})},
 boo:()=>{noise(.9,{f:350,q:.4,v:.09,a:.2})},
 over:()=>{kick();arp([C5,E5,G5,C6,G5,C6,E6,G6],.11,{v:.1,t:'triangle',d:.22});tone(C6,.9,{t:'triangle',v:.1,at:.95});kick(.95);clap(60,3.2,.055)}
};

export const sfx={
 play(name){try{const f=SFX[name];if(f&&!off)f()}catch(_){}},
 get on(){return!off},
 toggle(){off=!off;try{localStorage.setItem(KEY,off?'1':'0')}catch(_){}if(!off){ac();SFX.blip()}paint();return!off}
};
const paint=()=>{const b=document.getElementById('snd');if(b){b.textContent='sound: '+(off?'off':'on');b.setAttribute('aria-pressed',String(!off))}};
paint();
const b=document.getElementById('snd');if(b)b.onclick=()=>sfx.toggle();
