import subprocess,glob,re,os,json,numpy as np
SR=44100;out='/home/claude/bf/src/Beat-Foundry-3.0/public-src/sounds';os.makedirs(out,exist_ok=True)
NM={'c':0,'db':1,'d':2,'eb':3,'e':4,'f':5,'gb':6,'g':7,'ab':8,'a':9,'bb':10,'b':11}
def load(f):
 return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float)
def trim(a):
 p=abs(a).max();i=np.argmax(abs(a)>p*.02);return a[max(0,i-60):]
def f0(a,g):  # refine pitch around the named note, testing octaves
 s=a[int(.12*SR):int(.12*SR)+16384];s=s-s.mean();S=abs(np.fft.rfft(s*np.hanning(len(s)),1<<17));fr=SR/(1<<17);best=None
 for o in(-24,-12,0,12):
  for c in np.arange(-60,61,4):
   f=440*2**((g+o+c/100-69)/12);sc=sum(S[int(round(f*k/fr))]/k**.5 for k in range(1,9) if f*k<9000)-.9*sum(S[int(round(f*(k+.5)/fr))] for k in range(0,8) if f*(k+.5)<9000)
   if best is None or sc>best[0]:best=(sc,g+o+c/100,o)
 return best[1],best[2]

for old in glob.glob(out+'/*.mp3'):os.remove(old)
man={};L='/home/claude/bf/lib/'
def save(inst,name,a,sec,root=None,layer=0,kb=80,g=1):
 a=trim(a)[:int(sec*SR)].copy();n=min(len(a),int(.12*SR) if root is not None else int(.03*SR));a[-n:]*=np.linspace(1,0,n);a*=.89*g/max(1e-6,abs(a).max())
 fn=f'{inst}-{name}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',f'{kb}k',f'{out}/{fn}'],input=a.astype('f4').tobytes(),check=True)
 man.setdefault(inst,[]).append({'f':fn,**({'root':round(root,2)} if root is not None else {}),'v':layer})
def tuned(inst,files,sec,base,oct0,layerf=lambda f:0,kb=80):
 rs=[]
 for f in files:
  q=re.match(r'A_(\d+)__',os.path.basename(f))
  if q: rs.append((f,int(q[1]),load(f)));continue
  m=re.search(r'(?:^|_)([A-Ga-g])(#|b)?(-?\d)?(?=[_.])',os.path.basename(f));k=NM[m[1].lower()]+(1 if m[2]=='#' else -1 if m[2]=='b' else 0);o=int(m[3]) if m[3] else base
  rs.append((f,k+12*(o+oct0),load(f)))
 det=[f0(trim(a),g) for _,g,a in rs];oc=max(set(d[1] for d in det),key=[d[1] for d in det].count) if not base else None
 print(inst,'octave votes',[d[1] for d in det])
 seen={}
 for (f,g,a),d in zip(rs,det):
  r=g if 'jRhodes' in f else g+oc+((d[0]-g-d[1]) if d[1]==oc else 0) if oc is not None else d[0]
  l=layerf(f);key=f'{int(round(r))}-{l}-{seen.setdefault((int(round(r)),l),0)}';seen[(int(round(r)),l)]+=1;save(inst,key,a,sec,r,l,kb)
G=lambda p:sorted(glob.glob(L+p))
V='VSCO-2-CE/'
tuned('piano',[f for f in G(V+'Keys/Upright Nr1/*.wav') if not any(x in f for x in('_C1_','_G1_','_G6_'))],3.6,0,1,lambda f:int('_f_' in f))
tuned('rhodes',[f for f in G('jlearman.jRhodes3d/jRhodes3d-mono/*_[24].flac') if 'C7' not in f and 'G6' not in f and 'D6' not in f],3.6,0,1,lambda f:int(f.endswith('_4.flac')))
tuned('guitar',G('karoryfer.shinyguitar/Samples/electric/*vl*_2.wav') or G('karoryfer.shinyguitar/Samples/electric/*vl*.wav'),2.8,0,1,lambda f:int('vl4' in f))
tuned('muted',G('karoryfer.black-and-green-guitars/Samples/black/stac/*rr1.wav'),.8,0,1)
for sec,p in(('Cello Section/susvib','cello'),('Viola Section/susvib','viola'),('Violin Section/susVib','violin')): tuned(p,G(V+'Strings/'+sec+'/*.wav'),4.6,0,1)
tuned('brass',G(V+'Brass/Tenor Trombone/sus/*.wav'),3.2,0,1)
tuned('sax',[f for f in G('karoryfer.weresax/Samples/alto/*_rr1_cnd.wav') if re.search(r'/(a|c|eb|gb)b?\d_',f)],2.6,0,1,lambda f:int('_f_' in f),96)
tuned('upright',G('karoryfer.meatbass/Samples/pizz/*vl3*.wav'),1.8,0,1)
tuned('funk',G('karoryfer.growlybass/sustain/*_f_rr1.wav'),2.4,0,1)
tuned('finger',G('electric-bass-YR/samples/finger/*.flac'),2.6,2,1)
def drums(inst,fs,sec,lay,mix=None):
 for i,f in enumerate(fs):
  a=load(f)
  if mix:
   b=load(mix[0](f));n=max(len(a),len(b));a=np.pad(a/abs(a).max(),(0,n-len(a)))+mix[1]*np.pad(b/abs(b).max(),(0,n-len(b)))
  save(inst,str(i),a,sec,None,lay(f),96)
vl=lambda f:int(re.search(r'_vl?(\d+)',f)[1])
D='virtuosity_drums/Samples/'
drums('kick',G(D+'mid/kick/*.flac'),.6,vl,(lambda f:f.replace('mid','kickmic'),1.2))
drums('snare',G('karoryfer.swirly-drums/Samples/snare_main/*top.wav'),.55,vl,(lambda f:f.replace('_top','_btm'),.45))
drums('hat',G(D+'mid/hh/*closed*.flac'),.22,vl);drums('open',G(D+'mid/hh/*open*.flac'),.8,vl)
drums('shaker',G(V+'VSCO 1 Percussion/varWood/*Shaker/*.wav'),.3,lambda f:0)
for k in('Conga','Quinto','Tumba','Tamb1','Cowbell1','LogDrumLo'): drums(k.lower().rstrip('1'),G(V+f'Percussion/{k}-*.wav')+G(V+f'Percussion/{k}_*.wav'),.6,vl)
for v in man.values():
 ls=sorted({x['v'] for x in v})
 for x in v:x['v']=ls.index(x['v'])
# One file per instrument: notes are joined end to end and bank.json holds where each one starts and stops.
for k,v in man.items():
 blob=b''
 for x in v:
  d=open(f"{out}/{x['f']}",'rb').read();os.remove(f"{out}/{x.pop('f')}");x['at']=[len(blob),len(blob)+len(d)];blob+=d
 open(f'{out}/{k}.mp3','wb').write(blob)
json.dump(man,open(out+'/bank.json','w'),separators=(',',':'))
for k,v in man.items():print(k,len(v),[x.get('root') for x in v][:30])
