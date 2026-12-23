'use strict';
(async()=>{
if(new URLSearchParams(location.search).get('vault')!=='1')return;
try{
 const db=await new Promise((res,rej)=>{let r=indexedDB.open('23vm-sound-vault',1);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 const p=await new Promise((res,rej)=>{let r=db.transaction('transfer').objectStore('transfer').get('pending');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 if(!Array.isArray(p)||!p.length)return;
 let loaded=0;
 for(const item of p){const f=new File([item.blob],item.name,{type:item.blob.type});f.vaultRoot=item.root;await importSample(f,item.slot);if(state.samples?.[item.slot]?.name===f.name){state.samples[item.slot].license=item.license;state.samples[item.slot].source=item.source;loaded++}}
 saveLocal();$('sampleStatus').textContent=loaded+' of '+p.length+' vault sounds loaded. Press Generate & play beat. Bass pitch is a starting setting; adjust root if needed.';
 if(loaded===p.length){await new Promise((res,rej)=>{let tx=db.transaction('transfer','readwrite');tx.objectStore('transfer').delete('pending');tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});history.replaceState(null,'','workshop.html')}
 $('sampler').scrollIntoView({behavior:'smooth'})
}catch(e){$('sampleStatus').textContent='Vault transfer failed: '+e.message}
})();
