'use strict';
const foundrySamples=[
 ['fx-rise','Air riser','fx','foundry-fx',1.8,60],['fx-fall','Reverse sweep','fx','foundry-fx',1.8,60],['fx-impact','Sub impact','fx','foundry-fx',1.5,60],['fx-breath','Short air hit','fx','foundry-fx',.55,60],['fx-vinyl','Dust texture','fx','foundry-fx',1.8,60],['fx-drop','Low pitch drop','fx','foundry-fx',1.2,60],['fx-glitch','Digital fill','fx','foundry-fx',.8,60],['fx-reverse','Reverse chord swell','fx','foundry-fx',1.8,60],
 ['keys-rhodes','Soft electric keys C4','chords','foundry-synth',1.8,60],['keys-tape','Tape keys C4','chords','foundry-synth',1.8,60],['bass-funk','Funk bass C2','808','foundry-synth',1.2,36],['bass-sub','Deep sub C2','808','foundry-synth',1.6,36],['pad-warm','Warm analog pad C4','chords','foundry-synth',1.8,60],['lead-stab','Low synth stab C4','melody','foundry-synth',.65,60],['lead-pluck','Muted pluck C4','melody','foundry-synth',.8,60],['keys-organ','Organ keys C4','chords','foundry-synth',1.6,60]
].map(([id,name,type,group,duration,root])=>({id,name,type,group,duration,root,synth:true,filename:id+'.wav',license:'Original synthesized sound',source:'23VM Foundry original synthesis'}));
vaultSamples.push(...foundrySamples);
function synthSample(s){
 const sr=44100,n=Math.floor(sr*s.duration),a=new ArrayBuffer(44+n*2),v=new DataView(a),str=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));str(0,'RIFF');v.setUint32(4,a.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,n*2,true);
 let seed=17,noise=0,phase=0,prev=0,f=440*Math.pow(2,(s.root-69)/12),sin=Math.sin,pi=Math.PI*2;
 for(let i=0;i<n;i++){let t=i/sr,u=i/n,raw=0,env=1;seed=(Math.imul(seed,1664525)+1013904223)>>>0;let white=seed/4294967296*2-1;noise=.91*noise+.09*white;let h=pi*f*t;
 switch(s.id){
 case 'fx-rise':raw=(white-noise)*(.1+.8*u)+.35*sin(pi*(100*t+180*t*t));env=u*u*.7;break;
 case 'fx-fall':raw=(white-noise)*(.15+.65*(1-u))+.3*sin(pi*(410*t-80*t*t));env=(1-u)**2*.75;break;
 case 'fx-impact':phase+=pi*(38+90*Math.exp(-t*10))/sr;raw=.85*sin(phase)+.3*noise;env=Math.exp(-t*4.4);break;
 case 'fx-breath':raw=white-noise;env=Math.sin(Math.PI*u)**2*Math.exp(-t*4)*.65;break;
 case 'fx-vinyl':raw=.15*noise+(Math.abs(white)>.995?white*.7:0);env=.45;break;
 case 'fx-drop':phase+=pi*(35+220*Math.exp(-t*5))/sr;raw=sin(phase)+.12*noise;env=(1-u)**2*.7;break;
 case 'fx-glitch':raw=sin(pi*300*t*(1+Math.floor(u*12)*.13))+.3*white;env=Math.exp(-5*(u*12%1))*(1-u)*.55;break;
 case 'fx-reverse':raw=(sin(h*.5)+sin(h*.749)+sin(h))/3;env=u**2*.75;break;
 case 'keys-rhodes':raw=sin(h+.8*Math.exp(-t*4)*sin(2*h))+.17*sin(2*h);env=Math.exp(-t*2.4);break;
 case 'keys-tape':raw=sin(h+.25*sin(pi*4*t))+.15*sin(2*h)+.08*noise;env=Math.exp(-t*2.5);break;
 case 'bass-funk':raw=.8*sin(h)+.22*sin(2*h)+.1*sin(3*h)+.12*sin(4*h)*Math.exp(-t*12);env=Math.exp(-t*2);break;
 case 'bass-sub':raw=sin(h)+.18*sin(2*h)*Math.exp(-t*4);env=Math.exp(-t*1.8);break;
 case 'pad-warm':raw=(sin(h)+sin(h*1.003)+.25*sin(h*2)+.15*sin(h*3))/2;env=Math.min(1,u*6)*Math.min(1,(1-u)*5)*.65;break;
 case 'lead-stab':raw=.75*sin(h)+.25*sin(h*2)+.08*sin(3*h);env=Math.exp(-t*8);break;
 case 'lead-pluck':raw=sin(h)+.32*sin(2*h)*Math.exp(-t*8)+.15*noise*Math.exp(-t*12);env=Math.exp(-t*6);break;
 case 'keys-organ':raw=.65*sin(h)+.22*sin(2*h)+.11*sin(3*h);env=(.85+.15*sin(pi*5*t))*Math.min(1,(1-u)*7);break;
 }
 let edge=Math.min(1,i/220,(n-1-i)/440),sample=Math.tanh(raw*env*.72)*edge;v.setInt16(44+i*2,Math.round(sample*32767),true)
 }
 return new Blob([a],{type:'audio/wav'})
}
