from pathlib import Path
import json,base64
root=Path('.')
d=Path('public-src')
files=[p for p in d.glob('*') if p.suffix in ('.html','.css','.js')]+list((d/'audio').glob('*.mp3'))+list((d/'samples').glob('*.mp3'))+list((d/'sounds').glob('*.mp3'))+[d/'sounds/bank.json']
types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mp3':'audio/mpeg','.json':'application/json'}
assets={}
for p in files:
  assets['/'+str(p.relative_to(d))]=[types[p.suffix],base64.b64encode(p.read_bytes()).decode()]
source=Path('worker/api.mjs').read_text().replace('export {api};','')
code='const assets='+json.dumps(assets,separators=(',',':'))+';\n'+source+'''
export default {async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(path.startsWith('/api/music/'))return api(req,env);
 if(!['GET','HEAD'].includes(req.method))return new Response('Method not allowed',{status:405});
 const asset=assets[path==='/'?'/index.html':path];
 if(!asset)return new Response('Not found',{status:404});
 const bytes=Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0));
 const headers={'Content-Type':asset[0],'Cache-Control':'private, no-cache','Accept-Ranges':'bytes'};
 const range=req.headers.get('Range');
 if(range&&asset[0]==='audio/mpeg'){
  const m=range.match(/^bytes=(\\d+)-(\\d*)$/);if(m){let start=+m[1],end=m[2]?Math.min(+m[2],bytes.length-1):bytes.length-1;if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.length}});return new Response(req.method==='HEAD'?null:bytes.slice(start,end+1),{status:206,headers:{...headers,'Content-Range':'bytes '+start+'-'+end+'/'+bytes.length,'Content-Length':end-start+1}})}
 }
 return new Response(req.method==='HEAD'?null:bytes,{headers:{...headers,'Content-Length':bytes.length}})
}};
'''
d=Path('dist')
(d/'server').mkdir(parents=True,exist_ok=True)
(d/'server/index.js').write_text(code)
# Hosting metadata includes project identity, without static flag.
manifest=json.loads(Path('.openai/hosting.json').read_text());manifest.pop('static',None)
Path('.openai/hosting.json').write_text(json.dumps(manifest,indent=2)+'\n')
(d/'.openai').mkdir(parents=True,exist_ok=True)
(d/'.openai/hosting.json').write_text(json.dumps(manifest,indent=2)+'\n')
