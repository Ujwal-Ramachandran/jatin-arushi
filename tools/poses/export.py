import pickle,json,os,shutil,numpy as np,glob
from PIL import Image
P='public/paint/'
T=pickle.load(open('/tmp/T.pkl','rb'))
T['M06']=T['M06'][2:]; T['M78']=[T['M78'][i] for i in (0,1,3,4)]
m=Image.open(P+'Motion.webp').convert('RGBA')
inv=json.load(open('src/images.json')); None
def un(a):
    a=a.astype(np.float32)/255; al=np.maximum(a[...,3:],1e-4); a[...,:3]=np.clip(a[...,:3]/al,0,1); return (a*255+.5).astype(np.uint8)
def save(key,a,q=87,sc=1):
    im=Image.fromarray(a,'RGBA'); al=a[...,3]>6; ys=np.where(al.any(1))[0]; xs=np.where(al.any(0))[0]
    b=(max(0,xs[0]-2),max(0,ys[0]-2),min(im.width,xs[-1]+3),min(im.height,ys[-1]+3))
    os.makedirs(os.path.dirname(P+key),exist_ok=True); c=im.crop(b); c=c.resize((max(1,round(c.width*sc)),max(1,round(c.height*sc))),Image.LANCZOS) if sc!=1 else c; c.save(P+key+'.webp',quality=q,method=4,alpha_quality=100)
    inv[key]=[im.width,im.height,int(b[0]),int(b[1]),int(b[2]-b[0]),int(b[3]-b[1])]
fam={'08J':'08/Jatin','08A':'08/Arushi','09J':'09/Jatin','09A':'09/Arushi','07J':'07/Jatin','07A':'07/Arushi','02J':'02/Jatin','02A':'02/Arushi','10J':'10/Jatin','10A':'10/Arushi'}
for k,fr in T.items():
    if k.startswith('cell'): save('M/0'+k[4:],fr[0],84); continue
    if k=='turn': save('M/00',un(fr[0]),92); continue
    if k in('RD','WG'): base='T/'+{'RD':'ring','WG':'greet'}[k]
    elif k[0]=='E': base=f'05/Elephant/{k[1]}-{k[2]}'
    elif k[0]=='P': base=f'07/Peacock/{k[1]}-{k[2]}'
    elif k[0]=='M': base=f'M/{k[1]}-{k[2]}'
    else:
        r=k[3:]; a,b=(r[0],r[1]) if len(r)==2 else (('9','10') if r=='910' else (r[:2],r[2:]))
        base=f'{fam[k[:3]]}/{a}-{b}'
    for i,x in enumerate(fr): save(f'{base}/{i+1}',un(x))
for k in [k for k in inv if k.startswith('07/Peacock/2-3')]: inv.pop(k); os.remove(P+k+'.webp')
json.dump(dict(sorted(inv.items())),open('src/images.json','w'),indent=0)
print(len(inv),sum(os.path.getsize(P+k+'.webp') for k in inv)/1e6,'MB; decoded',sum(np.prod(Image.open(P+k+'.webp').size)*4 for k in inv)/1e6)

import collections;c=collections.Counter()
for k in inv:c[k.split('/')[0]]+=os.path.getsize(P+k+'.webp')/1e6
print({k:round(v,2) for k,v in c.items()})
