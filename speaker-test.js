/* Speaker test. Signals: Faust (testtones.dsp), as WebAssembly in an AudioWorklet. Without AudioWorklet it falls back to plain Web Audio nodes. MIT License, Akari Events, Berlin */
function akLautsprecher(R,EN){
const T=(d,e)=>EN?e:d,L=EN?'en-GB':'de-DE',q=s=>R.querySelector(s),nf=(n,k)=>n.toLocaleString(L,{minimumFractionDigits:k||0,maximumFractionDigits:k||0});
const st={m:'lr',ch:'b',f:1000,b:50,v:-30,inv:false,on:false};let ctx=null,syn=null,uhr=null;
const M={
 lr:{t:T('Links und rechts','Left and right'),h:T('Stell dich in die Mitte. Kommt „Links“ wirklich von links? Ist eine Seite leiser oder dumpfer, prüf Kabel, Pegel und Hochtöner.','Stand in the centre. Does “Left” really come from the left? If one side is quieter or duller, check cable, level and tweeter.')},
 rosa:{t:T('Rosa Rauschen','Pink noise'),h:T('Rosa Rauschen hat in jeder Oktave gleich viel Energie. Geh damit durch den Raum: Wo wird es dumpf, wo dröhnt es? Beide Seiten müssen gleich klingen.','Pink noise carries the same energy in every octave. Walk the room with it: where does it get dull, where does it boom? Both sides should sound the same.')},
 ton:{t:T('Testton','Test tone'),h:T('Ein reiner Ton. Klirrt oder schnarrt etwas mit, liegt es an der Box, am Stativ oder an losen Teilen im Raum.','A pure tone. If something rattles or buzzes along, it is the speaker, the stand or a loose part in the room.')},
 sweep:{t:'Sweep',h:T('Der Ton läuft in 30 Sekunden von 20 Hz bis 20 kHz. Er sollte ohne Sprünge und Aussetzer durchlaufen. Ganz unten und ganz oben hörst du nichts, das ist normal.','The tone runs from 20 Hz to 20 kHz in 30 seconds. It should pass without jumps or dropouts. You will hear nothing at the very bottom and top, that is normal.')},
 bass:{t:T('Bass-Test','Bass test'),h:T('Geh Schritt für Schritt nach unten. Wo der Ton deutlich leiser wird, endet deine Anlage. Kleine Boxen hören meist zwischen 60 und 100 Hz auf, gute Subwoofer erst um 40 Hz oder tiefer.','Go down step by step. Where the tone gets clearly quieter, your system ends. Small speakers usually stop between 60 and 100 Hz, good subwoofers only around 40 Hz or lower.')},
 pol:{t:T('Polung','Polarity'),h:T('Stell beide Boxen nah zusammen und schalte um. „Normal“ muss mehr Bass haben. Klingt „Gedreht“ voller, sind bei einer Box Plus und Minus vertauscht.','Put both speakers close together and switch. “Normal” must have more bass. If “Flipped” sounds fuller, plus and minus are swapped on one speaker.')}};
q('[data-seg=m]').innerHTML=Object.keys(M).map(k=>'<button type="button" data-val="'+k+'">'+M[k].t+'</button>').join('');
/* ---- Klangquelle ---- */
async function starteFaust(){
 const code='class A extends AudioWorkletProcessor{constructor(o){super();try{const p=o.processorOptions,env={_expf:Math.exp,_powf:Math.pow,_sinf:Math.sin,_tanf:Math.tan};this.x=new WebAssembly.Instance(new WebAssembly.Module(p.w),{env}).exports;this.o=p.size;const I=new Int32Array(this.x.memory.buffer);this.a=p.size+16;this.b=this.a+512;I[this.o>>2]=this.a;I[(this.o>>2)+1]=this.b;this.x.init(0,sampleRate);this.F=new Float32Array(this.x.memory.buffer);this.n=0;this.k=p.now;this.port.onmessage=e=>this.x.setParamValue(0,e.data[0],e.data[1]);this.port.postMessage("bereit")}catch(f){this.x=null;this.port.postMessage("fehler")}}process(i,u){if(!this.x)return false;const o=u[0],n=o[0].length;this.x.compute(0,n,0,this.o);o[0].set(this.F.subarray(this.a>>2,(this.a>>2)+n));if(o[1])o[1].set(this.F.subarray(this.b>>2,(this.b>>2)+n));if(++this.n%32==0)this.port.postMessage(this.x.getParamValue(0,this.k));return true}}registerProcessor("ak-testtones",A)';
 const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
 await ctx.audioWorklet.addModule(url);URL.revokeObjectURL(url);
 const roh=Uint8Array.from(atob(AK_FAUST.wasm),c=>c.charCodeAt(0));
 const n=new AudioWorkletNode(ctx,'ak-testtones',{numberOfInputs:0,outputChannelCount:[2],processorOptions:{w:roh.buffer,size:AK_FAUST.size,now:AK_FAUST.idx.now}});
 await new Promise((ja,nein)=>{const z=setTimeout(nein,1500);n.onprocessorerror=nein;n.port.onmessage=e=>{if(e.data=='bereit'){clearTimeout(z);ja()}else if(e.data=='fehler')nein()}});
 const s={art:'faust',now:20,set:(k,v)=>n.port.postMessage([AK_FAUST.idx[k],v])};n.port.onmessage=e=>{s.now=e.data};
 n.connect(ctx.destination);return s}
function starteErsatz(){
 const sr=ctx.sampleRate,N=sr*8,buf=ctx.createBuffer(1,N,sr),d=buf.getChannelData(0);let a=0,b=0,c=0,q2=0;
 for(let i=0;i<N;i++){const w=Math.random()*2-1;a=.99765*a+w*.099046;b=.963*b+w*.2965164;c=.57*c+w*1.0526913;d[i]=a+b+c+w*.1848;q2+=d[i]*d[i]}
 const k=1/Math.sqrt(q2/N);for(let i=0;i<N;i++)d[i]*=k;
 const G=v=>{const g=ctx.createGain();g.gain.value=v;return g},amp=G(0),l=G(0),r=G(0),mg=ctx.createChannelMerger(2);amp.connect(l);amp.connect(r);l.connect(mg,0,0);r.connect(mg,0,1);mg.connect(ctx.destination);
 const nb=ctx.createBufferSource();nb.buffer=buf;nb.loop=true;nb.start();const lp=ctx.createBiquadFilter();lp.frequency.value=250;const o=ctx.createOscillator();o.start();
 const g=[G(0),G(0),G(0),G(0)];nb.connect(g[0]);o.connect(g[1]);o.connect(g[2]);nb.connect(lp);lp.connect(g[3]);g.forEach(x=>x.connect(amp));
 const p={signal:0,level:-30,left:0,right:0,invert:0,freq:1000,play:0};let t0=0;const z=(x,v)=>x.setTargetAtTime(v,ctx.currentTime,.03);
 const s={art:'webaudio',get now(){return Math.min(20000,20*Math.pow(1000,(ctx.currentTime-t0)/30))},set(k,v){p[k]=v;z(l.gain,p.left);z(r.gain,p.right*(1-2*p.invert));z(amp.gain,p.play*Math.pow(10,p.level/20));g.forEach((x,i)=>z(x.gain,i==p.signal?[1,1.414,1.414,1.6][i]:0));
  if(k=='freq'&&p.signal!=2)o.frequency.setTargetAtTime(v,ctx.currentTime,.02);if((k=='play'&&v)||k=='signal'){o.frequency.cancelScheduledValues(0);if(p.signal==2){t0=ctx.currentTime;o.frequency.setValueAtTime(20,t0);o.frequency.exponentialRampToValueAtTime(20000,t0+30)}else o.frequency.setValueAtTime(p.freq,ctx.currentTime)}}};return s}
function sende(){if(!syn)return;const s={lr:0,rosa:0,ton:1,sweep:2,bass:1,pol:3}[st.m];
 syn.set('signal',s);syn.set('freq',st.m=='bass'?st.b:st.f);syn.set('level',st.v);
 syn.set('left',st.m!='lr'||st.ch!='r'?1:0);syn.set('right',st.m!='lr'||st.ch!='l'?1:0);syn.set('invert',st.m=='pol'&&st.inv?1:0)}
async function an(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();try{syn=await starteFaust()}catch(e){syn=starteErsatz()}R.dataset.klang=syn.art}
 if(ctx.state!='running')await ctx.resume();st.on=true;sende();syn.set('time',30);syn.set('play',0);setTimeout(()=>{if(st.on)syn.set('play',1)},30);zeig()}
function aus(){st.on=false;if(syn)syn.set('play',0);zeig()}
/* ---- Anzeige ---- */
function hz(f){return f<1000?nf(Math.round(f))+'\u00a0Hz':nf(f/1000,f<10000?1:0)+'\u00a0kHz'}
function zeig(){const m=M[st.m];
 R.querySelectorAll('[data-seg]').forEach(s=>[...s.children].forEach(b=>b.setAttribute('aria-pressed',String(st[s.dataset.seg])==b.dataset.val)));
 R.querySelectorAll('[data-nur]').forEach(e=>e.hidden=!e.dataset.nur.split(' ').includes(st.m));
 q('[data-v=h]').textContent=m.h;q('[data-v=vol]').textContent=nf(st.v).replace('-','−')+'\u00a0dB';
 const f=st.m=='bass'?st.b:st.m=='sweep'?(syn&&st.on?syn.now:20):st.f;
 q('[data-v=hz]').textContent=hz(f);const w=343/f;q('[data-v=wl]').textContent=T('Wellenlänge ','Wavelength ')+(w>=1?nf(w,1)+'\u00a0m':nf(w*100,w<.1?1:0)+'\u00a0cm');
 const k=q('[data-act=play]');k.textContent=st.on?T('Stopp','Stop'):T('Ton starten','Start sound');k.classList.toggle('on',st.on);k.setAttribute('aria-pressed',st.on);
 clearInterval(uhr);if(st.on&&st.m=='sweep')uhr=setInterval(()=>{const n=syn.now;q('[data-v=hz]').textContent=hz(n);const w=343/n;q('[data-v=wl]').textContent=T('Wellenlänge ','Wavelength ')+(w>=1?nf(w,1)+'\u00a0m':nf(w*100,w<.1?1:0)+'\u00a0cm');if(n>=19990)aus()},120)}
R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.act=='play'){st.on?aus():an();return}
 const s=b.closest('[data-seg]');if(!s)return;let v=b.dataset.val;const k=s.dataset.seg;if(k=='inv')v=v=='true';if(k=='b'||k=='fx')v=+v;
 if(k=='fx'){st.f=v;q('[data-in=f]').value=Math.log(v/20)/Math.log(1000)*1000}else st[k]=v;
 if(k=='m'&&st.on){syn.set('play',0);sende();setTimeout(()=>{if(st.on)syn.set('play',1)},40)}else sende();zeig()});
q('[data-in=f]').addEventListener('input',function(){const f=20*Math.pow(1000,this.value/1000);st.f=f<100?Math.round(f):f<1000?Math.round(f/5)*5:Math.round(f/50)*50;sende();zeig()});
q('[data-in=v]').addEventListener('input',function(){st.v=+this.value;sende();zeig()});
q('[data-in=f]').value=Math.log(1000/20)/Math.log(1000)*1000;q('[data-in=v]').value=st.v;zeig();
return{st,an,aus,get syn(){return syn},get ctx(){return ctx}}}
function akLautsprecherHTML(EN,id){const T=(d,e)=>EN?e:d;return `
<div class="akpa-box"><span class="akpa-k">${T('Lautsprecher-Test','Speaker test')}</span>
<p class="akpa-h">${T('Sind deine Lautsprecher in Ordnung?','Are your speakers all right?')}</p>
<div class="akpa-row"><div class="akpa-seg" data-seg="m"></div></div>
<p class="ak-hin" data-v="h"></p>
<div class="akpa-row" data-nur="lr"><div class="akpa-seg" data-seg="ch"><button type="button" data-val="l">${T('Links','Left')}</button><button type="button" data-val="r">${T('Rechts','Right')}</button><button type="button" data-val="b">${T('Beide','Both')}</button></div></div>
<div class="akpa-row" data-nur="pol"><div class="akpa-seg" data-seg="inv"><button type="button" data-val="false">Normal</button><button type="button" data-val="true">${T('Gedreht','Flipped')}</button></div></div>
<div class="akpa-row" data-nur="bass"><div class="akpa-seg" data-seg="b">${[120,100,80,60,50,40,30].map(f=>`<button type="button" data-val="${f}">${f} Hz</button>`).join('')}</div></div>
<div class="akpa-row ak-hz" data-nur="ton sweep bass"><span class="akpa-num" data-v="hz"></span><span class="ak-kl" data-v="wl"></span></div>
<div class="akpa-row" data-nur="ton"><input type="range" min="0" max="1000" step="1" data-in="f" id="${id}f" aria-label="${T('Frequenz','Frequency')}"><div class="akpa-seg" data-seg="fx" style="margin-top:8px">${[50,100,440,1000,4000,10000].map(f=>`<button type="button" data-val="${f}">${f<1000?f+'\u00a0Hz':f/1000+'\u00a0kHz'}</button>`).join('')}</div></div>
<div class="ak-start"><button type="button" class="akpa-btn ak-play" data-act="play"></button><label>${T('Lautstärke','Volume')} <span class="ak-kl" data-v="vol"></span><input type="range" min="-50" max="-14" step="1" data-in="v" id="${id}v"></label></div>
<p class="akpa-note">${T('Dreh den Verstärker erst leise und dann langsam auf. Laute hohe Töne können Hochtöner zerstören und deinem Gehör schaden. Auf dem iPhone muss der Stummschalter aus sein.','Start with the amplifier turned down and raise it slowly. Loud high tones can destroy tweeters and harm your hearing. On an iPhone, switch silent mode off.')}</p></div>`}
