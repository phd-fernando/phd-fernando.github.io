import json,sys,glob,os
import numpy as np
from PIL import Image
a,b=sys.argv[1],sys.argv[2]
A=json.load(open(a+'/report.json'));B=json.load(open(b+'/report.json'))
for k in A['checks']:
    same=A['checks'][k]==B['checks'].get(k)
    print(('SAME ' if same else 'DIFF ')+k, '' if same else (str(A['checks'][k])[:150],str(B['checks'].get(k))[:150]))
print('signature', A['scene_signature']==B['scene_signature'], A['scene_signature'], B['scene_signature'] if A['scene_signature']!=B['scene_signature'] else '')
for f in sorted(glob.glob(a+'/*.png')):
    g=os.path.join(b,os.path.basename(f))
    if not os.path.exists(g): print('missing',g);continue
    x=np.asarray(Image.open(f).convert('RGB')).astype(int);y=np.asarray(Image.open(g).convert('RGB')).astype(int)
    if x.shape!=y.shape: print(os.path.basename(f),'shape',x.shape,y.shape);continue
    d=np.abs(x-y).max(2);print(f'{os.path.basename(f):32s} max {d.max():3d}  mean {d.mean():.4f}  px>8: {(d>8).mean():.5f}  px>0: {(d>0).mean():.4f}')
