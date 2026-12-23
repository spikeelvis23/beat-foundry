'use strict';
// Original, deterministic arrangement and synthesis. No remote calls or recorded artist material.
const F3_NAMES=['Kick','Snare-clap','Hats','Bass','Harmony','Lead','Sample-chops','Percussion-FX'];
function f3Plan(cfg,slots){
 cfg={...cfg};if(!cfg.chop||cfg.chop==='auto')cfg.chop=/Boom bap|Jazz|R&B/.test(cfg.genre)?'shuffle':'off';
 if(cfg.sampleSource){cfg.key=cfg.sampleSource.key;cfg.mode=cfg.sampleSource.mode;cfg.bpm=cfg.sampleSource.bpm;if(cfg.chop==='off')cfg.chop='straight'}
 const p=makeFreeProject(cfg,slots),r=rng(p.seed),major=p.freeMode==='major'||(p.freeMode!=='minor'&&['Warm','Energetic'].includes(p.mood)),scale=major?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10],root=keys.indexOf(p.key),beat=60/p.bpm,step=beat/4;
 const note=(base,d)=>base+root+scale[(d%7+7)%7]+12*Math.floor(d/7),fold=(n,l,h)=>{while(n<l)n+=12;while(n>h)n-=12;return n},g=cfg.genre,trap=/Trap|Drill/.test(g),drill=g==='Drill',soul=/Boom bap|Jazz|R&B/.test(g),west=g==='West Coast',dance=/EDM|Amapiano/.test(g),afro=g==='Afrobeats',detroit=g==='Detroit / Flint',club=/club|Bay/.test(cfg.lane||''),sparse=cfg.space/100;
 const family=trap?(drill?'drill':'trap'):soul?'soul':west?(club?'club':'west'):dance?'dance':afro?'afro':detroit?'detroit':'organic';
 const progs=major?[[0,4,5,3],[0,3,1,4],[0,5,1,4],[0,3,5,4]]:[[0,5,2,6],[0,3,5,4],[0,6,5,6],[0,4,3,5],[0,2,3,6]];
 let progression=progs[Math.floor(r()*progs.length)];if(/Simple/i.test(cfg.harmony))progression=[0,0,3,3];if(/Dark minor/i.test(cfg.harmony)&&!major)progression=[0,5,6,4];
 const extended=/Soulful/i.test(cfg.harmony)||soul||west,shape=extended?[0,2,4,6]:[0,2,4];
 const chords=[],voiceLead=(deg,previous)=>{let a=shape.map(d=>fold(note(48,deg+d),48,73));if(previous)a=a.map((n,i)=>[n-12,n,n+12].filter(x=>x>=45&&x<=76).reduce((best,x)=>Math.abs(x-previous[i])<Math.abs(best-previous[i])?x:best,n));return a.sort((a,b)=>a-b)};
 for(let i=0;i<4;i++)chords.push(voiceLead(progression[i],chords[i-1]));
 const sections=[];let remaining=p.bars;
 const addSec=(name,bars)=>{let n=Math.min(bars,remaining);if(n>0){sections.push({name,startBar:p.bars-remaining,bars:n});remaining-=n}};
 if(p.bars<=12||cfg.duration<=15){addSec('Verse',Math.max(2,Math.floor(p.bars/2)));addSec('Hook',remaining)}
 else {const outro=4;addSec('Intro',4);
 const hookSize=remaining>=36?8:4,hasBridge=remaining>=24,bridgeSize=hasBridge?4:0,finalSize=remaining>=40?8:4;
 const verseBudget=remaining-outro-hookSize-bridgeSize-finalSize;
 if(cfg.arrangement==='hook-first'){addSec('Hook',hookSize);addSec('Verse',Math.max(4,Math.floor(verseBudget/4)*4));}
 else if(cfg.arrangement==='instrumental'){addSec('Verse',Math.max(4,Math.floor(verseBudget/4)*4));addSec('Hook',hookSize);}
 else{let first=verseBudget>=12?Math.max(8,Math.floor(verseBudget*.6/4)*4):Math.max(4,Math.floor(verseBudget/4)*4);addSec('Verse',first);addSec('Hook',hookSize);if(remaining>outro+bridgeSize+finalSize)addSec('Verse 2',remaining-outro-bridgeSize-finalSize);}
 if(hasBridge&&remaining>outro+finalSize)addSec('Bridge',bridgeSize);if(remaining>outro)addSec('Final hook',remaining-outro);addSec('Outro',remaining);}
 const events=Array.from({length:8},()=>[]),add=(t,n,d,at,v,slide=0,extra={})=>{if(d>0&&at>=0)events[t].push({n,d,at,v,slide,...extra})};
 const patterns={trap:[[0,6,10,14],[8],[0,2,4,6,8,10,12,14]],drill:[[0,3,7,10,14],[6,12],[0,2,5,7,9,12,15]],soul:[[0,7,10],[4,12],[0,2,4,6,8,10,12,14]],west:[[0,3,7,10],[4,12],[0,2,4,6,8,10,12,14]],club:[[0,3,6,10,14],[4,12],[2,6,10,14]],dance:[[0,4,8,12],[4,12],[2,6,10,14]],afro:[[0,6,8,11],[4,10,14],[2,4,7,10,12,15]],detroit:[[0,5,9,11,14],[4,12],[0,3,6,8,11,14]],organic:[[0,7,10],[4,12],[0,2,6,8,10,14]]};
 let groove=/Laid back/i.test(cfg.groove)?.18:/Tight/i.test(cfg.groove)?.025:.09,drive=cfg.drums==='busy'?1.25:cfg.drums==='sparse'?.65:1,baseMotif=[2,4,1,2,0,4,3,1].map((d,i)=>i===0?d:(r()<.3?d+1:d));
 for(let bar=0;bar<p.bars;bar++){const s=sections.find(x=>bar>=x.startBar&&bar<x.startBar+x.bars),part=s.name,local=bar-s.startBar,hook=/hook/i.test(part),intro=part==='Intro',outro=part==='Outro',bridge=part==='Bridge',phrase=bar%4,end=local===s.bars-1,deg=progression[(bridge?phrase+2:phrase)%4],chord=bridge?voiceLead(deg,chords[(phrase+3)%4]):chords[phrase],at=(i,t)=>Math.max(0,(bar*16+i)*step+(i%2?groove*step:0)+(r()-.5)*(t===0?.006:.014)+(t===1&&soul?.010:0));
 let kick=[...patterns[family][0]],snare=[...patterns[family][1]],hat=[...patterns[family][2]];
 if(!intro&&!outro&&!bridge){if(phrase===1&&drive>.8)kick.push(trap?3:14);if(phrase===2&&r()<.7)kick=kick.filter(x=>x!==kick[1]);if(hook&&r()<(/Big harmonic/.test(cfg.hook)?1:.7))kick.push(trap?12:15);if(end)kick=kick.filter(x=>x<15);for(let i of [...new Set(kick)])add(0,0,.22,at(i,0),i===0?1:.82+r()*.12);
 for(let i of snare)add(1,0,.24,at(i,1),.86+r()*.10);
 if(!trap&&drive>.8&&phrase===3)add(1,0,.13,at(11,1),.25);
 if(end&&drive>.8)add(1,0,.12,at(14.5,1),.35);
 for(let i of hat)if(drive>.8||i%4===0||r()<.45)add(2,0,.08,at(i,2),(i%4===0?.64:.37)*(hook?1:.85));
 if(trap&&drive>.8&&(phrase===3||hook&&r()<.45)){let n=drill?3:4;for(let j=0;j<n;j++)add(2,0,.045,at(12+j*2/n,2),.29+j*.07);}
 if(hook||afro||dance||west&&phrase===2)for(let i of (afro?[3,7,11,15]:[6,14]))add(7,0,.11,at(i,7),.28+r()*.12,0,{fx:'perc'});
 // Bass phrased against kick, with a short pickup into the next chord and a tuned glide.
 let bass=[...new Set(kick.filter(i=>i<15))].sort((a,b)=>a-b);if(soul||west)bass=[0,3,7,10,14].filter((v,i)=>i<3||r()<.8);if(bridge)bass=[0,8];
 for(let j=0;j<bass.length;j++){let i=bass[j],next=bass[j+1]??16,d=deg;if(j>0&&!trap){d+=i===14?4:i%4===3?4:0;if(soul&&i>=10)d=deg+2;}if(trap&&i>=10&&phrase===3)d=deg+4;let n=fold(note(36,d),trap?27:34,trap?41:48);add(3,n,step*Math.min(next-i,trap?8:4)*.86,at(i,3)+.011,.85,trap&&i>=10&&phrase===3&&drive>.8?7:0);}
 }else if(bridge){add(3,fold(note(36,deg),32,46),beat*3.6,at(0,3),.58);if(local%2===1)add(1,0,.22,at(12,1),.46);for(let i of [2,6,10,14])add(2,0,.08,at(i,2),.22);}
 let stabs=club?[0,6,10]:afro?[2,6,10,14]:soul?[0,8]:trap?[0,8]:[0,8];if(bridge||intro||outro)stabs=[0];if(hook&&!trap&&r()<.5)stabs=[0,6,12];
 stabs.forEach((i,j)=>chord.forEach((n,k)=>add(4,n,step*(stabs.length===1?14:stabs.length===2?6:3.5),at(i,4)+k*.005,(extended?.37:.46)*(hook?1:.78)*(intro?.82:1))));
 if(cfg.lead!=='none'&&!outro&&(!intro||local>0)&&(!bridge||local%2===0)){
 let motif=hook?(/Minimal/.test(cfg.hook)?[0,8]:/bass motif/i.test(cfg.hook)?[3,11]:[0,3,6,10,13]):[2,7,11];if(sparse>.75&&!hook)motif=[2,10];if(phrase===3)motif=hook?[0,4,8,12]:[2,12];
 motif.forEach((i,j)=>{let d=deg+baseMotif[(j+phrase*2)%baseMotif.length];if(i%4===0)d=deg+[0,2,4][j%3];const high=cfg.lead==='high',n=fold(note(high?60:48,d),high?70:49,high?86:69);add(5,n,step*(hook?2.8:2.1),at(i,5),(.56-sparse*.18)*(hook?1:.75));});}
 if(cfg.chop!=='off'&&cfg.chop&&(!outro)&&(hook||intro||soul&&phrase!==2||bridge)){let order=cfg.chop==='flip'?[2,0,3,1]:cfg.chop==='shuffle'?[0,2,1,3]:[0,1,2,3];let pos=hook?[0,4,8,12]:intro?[0,8]:[2,10];pos.forEach((i,j)=>add(6,0,step*(hook?3.6:5.5),at(i,6),hook?.54:.38,0,{slice:order[(j+phrase)%4],reverse:cfg.chop==='flip'&&j===1}));}
 if(end&&!outro&&p.bars>8)add(7,0,beat*.9,Math.max(0,(bar*16+12)*step),.25,0,{fx:'rise'});
 }
 const bank=cfg.bank||'auto',inst=bank==='auto'?(cfg.palette==='story'?'organ':soul?'rhodes':west?'rhodes':trap?'strings':dance?'analog':afro?'guitar':'piano'):bank;
 if(cfg.bass&&cfg.bass!=='auto')p.channels[3].tone=({sub:0,glide:3,funk:5,finger:7,analog:6})[cfg.bass]??p.channels[3].tone;
 return {p,cfg,major,progression,chords,sections,events,beat,step,inst,root,seconds:p.bars*4*beat+1.1};
}
// Physically-inspired procedural instrument bank: decaying tine partials, plucked
// string resonances, drawbar organ, detuned/filtered analog oscillator and bowed strings.
function f3Instrument(type,n,d,seed,velocity=.7){const f=freq(n),len=Math.ceil((d+.09)*SR),a=new Float32Array(len),rnd=rng(seed),w=2*Math.PI*f/SR;let lp=0,delay=null,head=0;
 if(type==='guitar'){delay=new Float32Array(Math.max(2,Math.round(SR/f)));for(let j=0;j<delay.length;j++)delay[j]=(rnd()*2-1)*.65;}
 const sin=Math.sin,exp=Math.exp,pi=Math.PI;
 for(let i=0;i<len;i++){const x=i/SR,ph=w*i,release=Math.min(1,Math.max(0,(d+.08-x)/.10));let v=0,env=Math.min(1,x/.006)*release;
 switch(type){
 case 'rhodes':{let tine=sin(ph+(.45+velocity*.5)*exp(-x*4.5)*sin(ph*2.002));v=(tine*.66+.18*sin(ph*1.0017)+.09*sin(ph*3.997)*exp(-x*5)+.04*sin(ph*7.01)*exp(-x*15))*exp(-x*1.5);v*=.94+.06*sin(2*pi*4.1*x);break}
 case 'piano':v=(.5*sin(ph)+.23*sin(ph*2.002)*exp(-x*2)+.13*sin(ph*3.009)*exp(-x*4)+.07*sin(ph*4.023)*exp(-x*6)+.035*(rnd()*2-1)*exp(-x*110))*exp(-x*1.5);break;
 case 'organ':v=(.55*sin(ph)+.20*sin(ph*2)+.11*sin(ph*3)+.08*sin(ph*.5)+.045*sin(ph*4))*(.94+.06*sin(2*pi*5*x));env*=Math.min(1,x/.035);break;
 case 'guitar':{let z=delay[head],next=delay[(head+1)%delay.length];delay[head]=(.5*z+.5*next)*.997;head=(head+1)%delay.length;v=z*1.5+.15*sin(ph)*exp(-x*5);break}
 case 'strings':env*=Math.min(1,x/.095);v=(.32*sin(ph+.12*sin(2*pi*5*x))+.25*sin(ph*1.002+.10*sin(2*pi*4.8*x))+.16*sin(ph*.997)+.13*sin(ph*2)+.07*sin(ph*3));break;
 case 'brass':env*=Math.min(1,x/.055);v=.49*sin(ph)+.23*sin(ph*2)+.13*sin(ph*3)+.07*sin(ph*4)+.04*sin(ph*5);break;
 case 'clav':v=(.48*sin(ph)+.24*sin(ph*2)+.15*sin(ph*3)+.07*sin(ph*5))*exp(-x*4);break;
 default:v=.42*sin(ph)+.28*sin(ph*1.003)+.13*sin(ph*2)+.065*sin(ph*3)+.035*sin(ph*4);env*=Math.min(1,x/.025);}
 lp+=(type==='guitar'?.20:.13)*(v-lp);a[i]=Math.tanh(lp*1.2)*env*.78;
 }return a;
}
function f3Source(plan){
 if(plan.cfg.sampleSource){let sourcePlan=f3Plan({...plan.cfg.sampleSource,sampleSource:null},[]),src=f3Source(sourcePlan);if(plan.cfg.sampleSource.sampleFlip){let n=Math.floor(src.length/4),out=new Float32Array(n*4);[2,0,3,1].forEach((k,j)=>{for(let i=0;i<n;i++)out[j*n+i]=src[k*n+(j===1?n-1-i:i)]*Math.min(1,i/220,(n-i)/220)});src=out}let len=Math.round(plan.beat*4*SR);if(src.length!==len){let out=new Float32Array(len);for(let i=0;i<len;i++)out[i]=src[Math.min(src.length-1,Math.floor(i*src.length/len))];src=out}return src}
 let length=Math.round(plan.beat*4*SR),a=new Float32Array(length),v=plan.chords[0];for(let j=0;j<4;j++){let n=v[j%v.length];let q=f3Instrument(plan.inst,n,plan.beat*.86,plan.p.seed+j,.62),start=Math.floor(j*plan.beat*SR);for(let i=0;i<q.length&&start+i<length;i++)a[start+i]+=q[i]*.62;let k=f3Instrument(plan.inst,v[(j+2)%v.length],plan.beat*.65,plan.p.seed+j+991,.5);for(let i=0;i<k.length&&start+i<length;i++)a[start+i]+=k[i]*.32}return a}
function f3Stem(plan,t,source){const {p,events,cfg}=plan,n=Math.ceil(plan.seconds*SR),L=new Float32Array(n),R=new Float32Array(n),cache=new Map(),sampleData=(p.samples||[]).map(x=>x?unpackSample(x):null),pan=[0,.02,.22,0,-.15,.18,-.08,.35][t],level=[.72,.60,.30,.73,.44,.32,.37,.24][t],left=Math.sqrt((1-pan)/2)*level,right=Math.sqrt((1+pan)/2)*level,delay=Math.round(plan.beat*.75*SR);
 for(let e of events[t]){let tag=[t,e.n,Math.round(e.d*1000),e.slide,e.slice,e.reverse,e.fx,Math.round(e.v*4)].join(':'),a=cache.get(tag);if(!a){
 if(t<4)a=hybridVoice(p,t,p.channels[t].tone,e.n,e.d,p.seed+t*719+e.n,e.slide,Math.round(e.v*3),sampleData);
 else if(t===4)a=f3Instrument(plan.inst,e.n,e.d,p.seed+e.n,e.v);
 else if(t===5){let kind=cfg.lead==='guitar'?'guitar':cfg.lead==='clav'?'clav':cfg.lead==='piano'?'piano':null;if(kind)a=f3Instrument(kind,e.n,e.d,p.seed+e.n,e.v);else if(cfg.lead==='high'||cfg.lead==='bell')a=hybridVoice(p,t,p.channels[t].tone,e.n,e.d,p.seed+e.n,0,0,sampleData);else a=f3Instrument(plan.inst==='strings'?'piano':plan.inst,e.n,e.d,p.seed+e.n,e.v);}
 else if(t===6){let slice=Math.floor(source.length/4),len=Math.min(slice,Math.floor(e.d*SR));a=new Float32Array(len);for(let i=0;i<len;i++){let k=e.slice*slice+(e.reverse?slice-1-i:i);a[i]=(source[k]||0)*Math.min(1,i/220,(len-i)/440);}}
 else{let len=Math.ceil(e.d*SR);a=new Float32Array(len);let rr=rng(p.seed+len),lp=0;for(let i=0;i<len;i++){let x=i/len,z=rr()*2-1;lp+=.15*(z-lp);a[i]=e.fx==='rise'?(z-lp)*x*x*Math.min(1,(1-x)*15)*.45:(.4*Math.sin(2*Math.PI*190*i/SR)+.5*(z-lp))*Math.exp(-x*9);}}
 if(cache.size>96)cache.clear();cache.set(tag,a);}
 let start=Math.floor(e.at*SR),wet=t>=4&&t<=6?.10:0;for(let i=0;i<a.length&&start+i<n;i++){let v=a[i]*e.v;if(t===3){let elapsed=i/SR; // let kick transients breathe
 v*=.70+.30*Math.min(1,elapsed/.065);}
 L[start+i]+=v*left;R[start+i]+=v*right;if(wet&&start+i+delay<n){L[start+i+delay]+=v*right*wet;R[start+i+delay]+=v*left*wet*.75}}
 }return {L,R,seconds:plan.seconds};}
function f3Master(plan){const n=Math.ceil(plan.seconds*SR),L=new Float32Array(n),R=new Float32Array(n),source=f3Source(plan);let maxStem=0;for(let t=0;t<8;t++){let b=f3Stem(plan,t,source);for(let i=0;i<n;i++){L[i]+=b.L[i];R[i]+=b.R[i];maxStem=Math.max(maxStem,Math.abs(b.L[i]),Math.abs(b.R[i]));}}
 let peak=0,sq=0;for(let i=0;i<n;i++){peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]));sq+=(L[i]*L[i]+R[i]*R[i])*.5}
 let gain=Math.min(3.2,.84/Math.max(.001,peak,maxStem),.14/Math.max(.005,Math.sqrt(sq/n)));for(let i=0;i<n;i++){L[i]*=gain;R[i]*=gain}return {L,R,seconds:plan.seconds,peak:peak*gain,rms:Math.sqrt(sq/n)*gain,gain};}
function f3StemWav(plan,t,source,gain){let b=f3Stem(plan,t,source);for(let i=0;i<b.L.length;i++){b.L[i]*=gain;b.R[i]*=gain}return wav(b)}
function f3Info(plan){return {sections:plan.sections.map(s=>({...s,start:s.startBar*4*plan.beat,seconds:s.bars*4*plan.beat})),chords:plan.chords.map(a=>a.map(n=>keys[n%12]).join(' · ')),bank:plan.inst,tracks:F3_NAMES.filter((_,i)=>plan.events[i].length>0),mode:plan.major?'major':'minor'}}
