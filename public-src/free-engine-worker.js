'use strict';
importScripts('app.js','free-engine-config.js','producer-engine-v3.js');
self.onmessage=async e=>{try{
 const {config,slots,action='master',gain}=e.data,plan=f3Plan(config,slots),info=f3Info(plan);
 if(action==='stems'){const source=f3Source(plan),entries=[];for(let t=0;t<8;t++){if(!plan.events[t].length)continue;self.postMessage({progress:'Rendering '+F3_NAMES[t]+'…'});entries.push([F3_NAMES[t]+'.wav',f3StemWav(plan,t,source,gain)])}
 entries.push(['Arrangement.json',new TextEncoder().encode(JSON.stringify({bpm:plan.p.bpm,key:plan.p.key+' '+info.mode,...info,normalizationGain:gain,format:'44.1 kHz 16-bit stereo WAV; summed stems recreate original free master before WAV rounding'},null,2))]);let blob=zip(entries);self.postMessage({ok:true,blob});return}
 if(action==='sample'){let src=f3Source(plan),b={L:src,R:src};if(config.sampleFlip){let n=Math.floor(src.length/4),out=new Float32Array(n*4);[2,0,3,1].forEach((k,j)=>{for(let i=0;i<n;i++)out[j*n+i]=src[k*n+(j===1?n-1-i:i)]*Math.min(1,i/220,(n-i)/220)});b={L:out,R:out}}let bytes=wav(b);self.postMessage({ok:true,bytes:bytes.buffer,seconds:src.length/SR,key:plan.p.key,mode:info.mode,bpm:plan.p.bpm},[bytes.buffer]);return}
 let b=f3Master(plan),bytes=wav(b);self.postMessage({ok:true,bytes:bytes.buffer,bpm:plan.p.bpm,key:plan.p.key,mode:info.mode,seconds:b.seconds,genre:plan.p.genre,peak:b.peak,rms:b.rms,gain:b.gain,info},[bytes.buffer]);
 }catch(err){self.postMessage({ok:false,error:err.message||'Local render failed'})}};
