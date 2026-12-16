# Pepper&Carrot 데이터 만들기: python3 tools/pc_build.py /tmp/pcout
import sys,json,os,re
from PIL import Image
sys.path.insert(0,'tools');from pc_src import EPI,WORDS
src=sys.argv[1];os.makedirs('pc',exist_ok=True)
boxes=json.load(open(os.path.join(src,'boxes.json')))
out=[]
def norm(t):return t.replace('\n','').strip()
for e in EPI:
    pages=[]
    # 제목 그림
    for key,bl in [('p0',[])]+e['pages']:
        k=f"ep{e['n']}_{key}"
        im=Image.open(os.path.join(src,k+'.png')).convert('RGB')
        fn=f"pc/{e['id']}_{key}.jpg";im.save(fn,quality=76,optimize=True)
        items=boxes[k]['items'];used=set();bs=[]
        for b in bl:
            xs=[];
            for m in b['m']:
                hit=next((i for i,it in enumerate(items) if i not in used and norm(it['t']).startswith(norm(m))),None)
                if hit is None: raise SystemExit(f'못 찾음 {k} {m}')
                used.add(hit);xs.append(items[hit])
            x0=min(i['x'] for i in xs);y0=min(i['y'] for i in xs);x1=max(i['x']+i['w'] for i in xs);y1=max(i['y']+i['h'] for i in xs)
            px=2.5;py=px*im.width/im.height
            d={k2:b[k2] for k2 in ('s','t','ko','w','g') if k2 in b}
            d.update(x=round(max(0,x0-px),1),y=round(max(0,y0-py),1),bw=round(min(100,x1+px)-max(0,x0-px),1),bh=round(min(100,y1+py)-max(0,y0-py),1))
            bs.append(d)
        pages.append({'img':fn,'ar':round(im.width/im.height,4),'b':bs})
    out.append({'id':e['id'],'lv':e['lv'],'kind':'pc','title':e['title'],'ko':e['ko'],'panels':pages})
js='// 자동 생성: tools/pc_build.py (Pepper&Carrot, David Revoy, CC BY 4.0)\nObject.assign(W,'+json.dumps(WORDS,ensure_ascii=False)+');\nconst PCEP='+json.dumps(out,ensure_ascii=False)+';\n'
open('src/pc.js','w').write(js)
tot=sum(os.path.getsize('pc/'+f) for f in os.listdir('pc'))
print('ok',[ (e['id'],sum(len(p['b']) for p in e['panels'])) for e in out],'images KB',tot//1024)
