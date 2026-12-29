// Renders the signals with the WebAssembly module and measures them. Run: node test/measure.cjs
const fs=require('fs'),H=require('./host.cjs');const j=require('./params.json');
const rms=a=>Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length),pk=a=>a.reduce((s,v)=>Math.max(s,Math.abs(v)),0),db=v=>20*Math.log10(v);
const W=fs.readFileSync(__dirname+'/../testtones.wasm'),sr=48000;const neu=()=>H(W,j,sr);
let ok=true;const T=(n,c,x)=>{console.log(c?'OK  ':'FAIL',n,x??'');ok=ok&&c};
for(const [s,n] of [[0,'pink'],[1,'sine'],[3,'low']]){const h=neu();h.set('signal',s);h.set('level',-14);h.set('left',1);h.set('right',1);h.set('play',1);h.run(1);const[L]=h.run(30);T('level '+n,Math.abs(db(rms(L))+14)<0.4&&pk(L)<1,db(rms(L)).toFixed(2)+' dBFS RMS, peak '+db(pk(L)).toFixed(2))}
{const h=neu();h.set('signal',0);h.set('left',1);h.set('right',0);h.set('play',1);h.run(2);const[L,R]=h.run(1);T('left only',rms(R)<1e-6&&rms(L)>0.01)}
{const h=neu();h.set('signal',3);h.set('left',1);h.set('right',1);h.set('invert',1);h.set('play',1);h.run(2);const[L,R]=h.run(1);let s=0;for(let i=0;i<L.length;i++)s=Math.max(s,Math.abs(L[i]+R[i]));T('polarity flipped: L + R = 0 (below -90 dBFS)',s<3e-5,s.toExponential(1))}
{const h=neu();h.set('signal',2);h.set('left',1);h.set('time',30);h.set('play',1);h.run(15);T('sweep at 632 Hz after 15 of 30 s',Math.abs(h.get('now')-632.5)<3,h.get('now').toFixed(1));h.run(16);T('sweep ends at 20 kHz',Math.abs(h.get('now')-20000)<5,h.get('now').toFixed(0));h.set('play',0);h.run(.1);T('sweep starts again',h.get('now')<21,h.get('now').toFixed(1))}
{const h=neu();h.set('signal',1);h.set('freq',1000);h.set('left',1);h.set('play',1);h.run(1);const[L]=h.run(1);let z=0;for(let i=1;i<L.length;i++)if(L[i-1]<=0&&L[i]>0)z++;T('1 kHz',Math.abs(z-1000)<=1,z)}
// Spectrum of the pink noise: energy per octave
{const h=neu();h.set('signal',0);h.set('left',1);h.set('level',-20);h.set('play',1);h.run(1);const[L]=h.run(60);const N=8192,b=[63,125,250,500,1000,2000,4000,8000],e=b.map(()=>0);
const w=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));
function fft(re,im){const n=re.length;for(let i=1,k=0;i<n;i++){let bt=n>>1;for(;k&bt;bt>>=1)k^=bt;k^=bt;if(i<k){[re[i],re[k]]=[re[k],re[i]];[im[i],im[k]]=[im[k],im[i]]}}for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=l){let cr=1,ci=0;for(let k=0;k<l/2;k++){const ur=re[i+k],ui=im[i+k],xr=re[i+k+l/2]*cr-im[i+k+l/2]*ci,xi=re[i+k+l/2]*ci+im[i+k+l/2]*cr;re[i+k]=ur+xr;im[i+k]=ui+xi;re[i+k+l/2]=ur-xr;im[i+k+l/2]=ui-xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
for(let s=0;s+N<L.length;s+=N){const re=Float64Array.from({length:N},(_,i)=>L[s+i]*w[i]),im=new Float64Array(N);fft(re,im);for(let k=1;k<N/2;k++){const f=k*sr/N;for(let o=0;o<b.length;o++)if(f>=b[o]/Math.SQRT2&&f<b[o]*Math.SQRT2)e[o]+=re[k]**2+im[k]**2}}
const d=e.map(v=>10*Math.log10(v/e[4]));T('pink noise: same energy in every octave (±1 dB)',d.every(v=>Math.abs(v)<1),d.map(v=>v.toFixed(2)).join(' '))}
console.log(ok?'ALL OK':'NOT OK');process.exit(ok?0:1);
