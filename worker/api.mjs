const MODELS={ace:{submit:'fal-ai/ace-step',queue:'fal-ai/ace-step',name:'ACE-Step'},mureka:{submit:'mureka/v8/generate/instrumental',queue:'mureka/v8',name:'Mureka 8'}};
const key=env=>env.FAL_KEY||env['Fal-key'];
function json(data,code=200){return Response.json(data,{status:code,headers:{'Cache-Control':'private, no-store'}})}
const validId=id=>/^[a-zA-Z0-9_-]{8,100}$/.test(id);
async function call(env,model,path,options={}){return fetch('https://queue.fal.run/'+model+path,{...options,headers:{Authorization:'Key '+key(env),'Content-Type':'application/json',...(options.headers||{})}})}
async function api(req,env){
 const url=new URL(req.url),path=url.pathname;
 if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Sign in to your private studio.'},401);
 if(path==='/api/music/status'&&req.method==='GET')return json({configured:!!key(env),provider:'fal.ai',models:['ace','mureka']});
 if(!key(env))return json({error:'Music backend not configured. Set FAL_KEY as a server secret.'},503);
 try{
  if(path==='/api/music/generate'&&req.method==='POST'){
    if(req.headers.get('Origin')!==url.origin)return json({error:'Invalid origin'},403);
    if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'Expected JSON'},415);
    const text=await req.text();if(text.length>7000)return json({error:'Request too large'},413);
    const {brief,duration,engine='ace',tags}=JSON.parse(text);if(typeof brief!=='string'||!brief.trim()||brief.length>5000||![15,60,90,120,180].includes(duration)||!Object.hasOwn(MODELS,engine))return json({error:'Invalid beat request'},400);
    if(engine==='mureka'&&duration===15)return json({error:'Use ACE-Step for 15-second previews'},400);
    const input=engine==='ace'?{tags:typeof tags==='string'?tags.slice(0,1500):brief,lyrics:'[inst]',duration,number_of_steps:50,enable_safety_checker:true}:{prompt:brief,num_outputs:1,output_format:'wav',enable_safety_checker:true};
    const q=await call(env,MODELS[engine].submit,'',{method:'POST',body:JSON.stringify(input),headers:{'X-Fal-Max-Queue-Length':'6'}});
    const d=await q.json();if(!q.ok||!validId(d.request_id||''))return json({error:'Music provider rejected request ('+q.status+'). Check credentials and balance.'},502);return json({id:d.request_id,engine},202)
  }
  const m=path.match(/^\/api\/music\/(job|audio)\/([a-zA-Z0-9_-]+)$/);if(!m||req.method!=='GET'||!validId(m[2]))return json({error:'Not found'},404);
  const engine=url.searchParams.get('engine')||'ace';if(!Object.hasOwn(MODELS,engine))return json({error:'Invalid engine'},400);let id=m[2],model=MODELS[engine].queue;
  if(m[1]==='job'){const r=await call(env,model,'/requests/'+id+'/status');if(!r.ok)return json({error:'Unable to check provider job ('+r.status+')'},502);const d=await r.json();return json({status:d.error?'FAILED':d.status})}
  const r=await call(env,model,'/requests/'+id);if(!r.ok)return json({error:'Audio result unavailable'},502);const d=await r.json();const a=new URL(d.wav_audio?.url||d.audio?.url||d.tracks?.[0]?.audio?.url||'');
  if(a.protocol!=='https:'||!(a.hostname==='storage.googleapis.com'||a.hostname.endsWith('.fal.media')||a.hostname==='fal.media'||a.hostname.endsWith('.fal.run')))return json({error:'Unexpected audio host'},502);
  const audio=await fetch(a,{redirect:'error'});if(!audio.ok)return json({error:'Audio file unavailable'},502);return new Response(audio.body,{headers:{'Content-Type':audio.headers.get('Content-Type')||'audio/wav','Cache-Control':'private, no-store'}})
 }catch(e){return json({error:'Music backend request failed. Check provider configuration or job status.'},502)}
}
export {api};
