const fs=require('fs');
module.exports=function(wasm,json,sr){
  const env={_expf:Math.exp,_powf:Math.pow,_sinf:Math.sin,_tanf:Math.tan,_logf:Math.log,_cosf:Math.cos};
  const inst=new WebAssembly.Instance(new WebAssembly.Module(wasm),{env});
  const x=inst.exports,mem=x.memory,N=128;
  const base=json.size, outs=base, b0=outs+16, b1=b0+N*4;
  const I32=new Int32Array(mem.buffer),F32=new Float32Array(mem.buffer);
  I32[outs>>2]=b0;I32[(outs>>2)+1]=b1;
  x.init(0,sr);
  const idx={};(function w(u){u.forEach(k=>{k.items?w(k.items):idx[k.address.split('/').pop()]=k.index})})(json.ui);
  return{set:(n,v)=>x.setParamValue(0,idx[n],v),get:n=>x.getParamValue(0,idx[n]),
    run(sec){const n=Math.ceil(sec*sr/N),L=new Float32Array(n*N),R=new Float32Array(n*N);
      for(let i=0;i<n;i++){x.compute(0,N,0,outs);L.set(F32.subarray(b0>>2,(b0>>2)+N),i*N);R.set(F32.subarray(b1>>2,(b1>>2)+N),i*N)}return[L,R]},pages:mem.buffer.byteLength};
};
