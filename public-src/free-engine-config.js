'use strict';
// Browser-local arrangement rules. No external service and no artist recordings.
function makeFreeProject(cfg,slots){
 const g=cfg.genre,l=cfg.lane||'',palette=cfg.palette||'custom';
 let style=({'Trap':'Trap','Drill':'Drill','Boom bap':'Boom bap','R&B / Soul':'R&B / Soul','Jazz hip-hop':'Jazz rap','Afrobeats':'Afrobeats','Amapiano':'Amapiano','EDM':'House','Detroit / Flint':'Southern Bounce','Cinematic':'Cinematic hip-hop','Country':'R&B / Soul'})[g]||'Soulful Lowrider';
 if(g==='West Coast')style=/club/i.test(l)?'LA Club Bounce':/Bay/i.test(l)?'Bay Area Hyphy':/cinematic/i.test(l)?'Cinematic hip-hop':/G-funk/i.test(l)?'Soulful Lowrider':'Keys & Drums';
 let tempo=Math.max(60,Math.min(190,Math.round(+cfg.bpm||96))),duration=Math.max(15,Math.min(180,+cfg.duration||90));
 let bars=Math.max(4,Math.min(144,(duration<=15?Math.round(duration*tempo/240):Math.round(duration*tempo/240/4)*4))),key=keys.includes(cfg.key)?cfg.key:['D','F','A','C','G'][cfg.seed%5];
 let mood=/dark|cinematic|melancholic/i.test(cfg.mood)?'Dark':/celebratory|energetic/i.test(cfg.mood)?'Energetic':/dreamy|reflective/i.test(cfg.mood)?'Dreamy':'Warm';
 if(/dark minor/i.test(cfg.harmony))mood='Dark';
 let p=make(style,mood,tempo,key,bars,String(cfg.title||'Untitled beat').slice(0,60),cfg.seed>>>0);
 p.freeMode=cfg.mode;p.freeLowMelody=true;p.samples=slots||Array(6).fill(null);p.vocalRoom=Math.max(0,Math.min(100,+cfg.space||0));p.density=Math.max(27,Math.min(72,Math.round(69-p.vocalRoom*.32)));p.layer=35;p.pocket=75;p.space=17;p.master='clean';
 const kits={street:[5,3,4],bounce:[0,2,7],dust:[7,3,5],dark:[3,4,5],dance:[5,5,4],story:[0,5,7]};
 let tones=kits[palette];if(!tones){if(/Trap|Drill/.test(g))tones=[3,3,5];else if(/Jazz|Boom bap|R&B/.test(g))tones=[7,3,4];else if(g==='West Coast')tones=[5,3,/club/i.test(l)?7:4];else if(g==='Cinematic')tones=[0,4,5];else if(g==='Country')tones=[7,3,4]}
 if(tones){p.channels[3].tone=tones[0];p.channels[4].tone=tones[1];p.channels[5].tone=tones[2]}
 if(p.channels[5].tone===0||p.channels[5].tone===6)p.channels[5].tone=5;
 p.channels[5].volume=Math.min(.36,p.channels[5].volume)*(1-p.vocalRoom/250);
 const leadTones={piano:5,guitar:4,clav:7,high:6,bell:0};
 if(Object.hasOwn(leadTones,cfg.lead))p.channels[5].tone=leadTones[cfg.lead];
 if(cfg.lead==='high'){p.freeHighMelody=true;p.freeLowMelody=false}
 if(cfg.lead==='none')p.channels[5].volume=0;
 p.channels[4].volume=Math.min(.45,p.channels[4].volume);p.channels[2].volume=Math.min(.35,p.channels[2].volume);
 if(/Laid back/i.test(cfg.groove)){p.swing=32;p.human=24}else if(/Tight/i.test(cfg.groove)){p.swing=5;p.human=8}else if(/Syncopated/i.test(cfg.groove)){p.swing=15;p.pocket=88}
 if(/Simple/i.test(cfg.harmony))p.progression=3;else if(/Bright/i.test(cfg.harmony)){p.progression=2;p.mood='Warm'}else if(/Soulful/i.test(cfg.harmony))p.progression=(cfg.seed%2===0)?1:0;
 if(/Minimal/i.test(cfg.hook)){p.density=Math.max(20,p.density-12);p.layer=18}else if(/Big harmonic/i.test(cfg.hook)){p.layer=60;p.density=Math.min(80,p.density+12)}else if(/bass motif/i.test(cfg.hook)){p.channels[3].volume=Math.min(.9,p.channels[3].volume+.09);p.channels[5].volume*=.75}
 // Keep the melodic pocket sparse; vary the base phrase with the seed.
 let hits=p.pattern[5],indices=hits.map((v,i)=>v?i:-1).filter(i=>i>=0);if(p.vocalRoom>=65&&indices.length>3)indices.filter((_,i)=>i%2===1).forEach(i=>hits[i]=false);
 return p;
}
