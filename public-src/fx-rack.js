'use strict';
window.FoundryFX=(()=>{
 const defaults={drive:0,room:0,echo:0,width:100,filter:100};
 const presets={clean:{...defaults},analog:{drive:18,room:4,echo:0,width:100,filter:86},space:{drive:0,room:22,echo:12,width:125,filter:100},club:{drive:12,room:3,echo:0,width:115,filter:100},dust:{drive:24,room:5,echo:4,width:80,filter:48}};
 function create(ac,dest){const input=ac.createGain(),filter=ac.createBiquadFilter(),drive=ac.createWaveShaper(),dry=ac.createGain(),wet=ac.createGain(),sum=ac.createGain(),del=ac.createDelay(1),fb=ac.createGain(),echo=ac.createGain(),conv=ac.createConvolver(),room=ac.createGain(),split=ac.createChannelSplitter(2),merge=ac.createChannelMerger(2),ll=ac.createGain(),lr=ac.createGain(),rl=ac.createGain(),rr=ac.createGain();
  input.channelCount=2;input.channelCountMode='explicit';input.channelInterpretation='speakers';filter.type='lowpass';filter.Q.value=.5;input.connect(filter);filter.connect(dry).connect(sum);filter.connect(drive).connect(wet).connect(sum);drive.oversample='2x';let curve=new Float32Array(2048);for(let i=0;i<curve.length;i++)curve[i]=Math.tanh((i/(curve.length-1)*2-1)*2.3)/Math.tanh(2.3);drive.curve=curve;
  del.delayTime.value=.28;fb.gain.value=.23;sum.connect(del).connect(fb).connect(del);del.connect(echo);
  let n=Math.floor(ac.sampleRate*.65),ir=ac.createBuffer(2,n,ac.sampleRate),seed=19;for(let c=0;c<2;c++){let a=ir.getChannelData(c);for(let i=0;i<a.length;i++){seed=(seed*1664525+1013904223)>>>0;a[i]=(seed/4294967296*2-1)*(1-i/n)**5}}conv.buffer=ir;sum.connect(conv).connect(room);
  sum.connect(split);echo.connect(split);room.connect(split);split.connect(ll,0);split.connect(lr,0);split.connect(rl,1);split.connect(rr,1);ll.connect(merge,0,0);rl.connect(merge,0,0);lr.connect(merge,0,1);rr.connect(merge,0,1);merge.connect(dest);
  function apply(s,bypass){let v=bypass?defaults:{...defaults,...s},w=v.width/100;filter.frequency.value=v.filter===100?ac.sampleRate*.49:180+Math.pow(v.filter/100,2)*18000;dry.gain.value=1-v.drive/100*.65;wet.gain.value=v.drive/100*.65;echo.gain.value=v.echo/100*.45;room.gain.value=v.room/100*.5;ll.gain.value=rr.gain.value=(1+w)/2;lr.gain.value=rl.gain.value=(1-w)/2}
  return {input,apply,disconnect:()=>[input,filter,drive,dry,wet,sum,del,fb,echo,conv,room,split,merge,ll,lr,rl,rr].forEach(n=>n.disconnect())}
 }
 return {defaults,presets,create}
})();
