import glob,subprocess,json,re,os
import xml.etree.ElementTree as ET
out={}
def hidden(el,parents):
    for e in [el]+parents:
        st=(e.get('style') or '')
        if 'display:none' in st.replace(' ','') or e.get('display')=='none' or e.get('visibility')=='hidden': return True
    return False
for f in sorted([x for x in glob.glob('/tmp/pc/ep0[123]/ja/*P0[0-9].svg') if '_fix' not in x]):
    m=re.search(r'E(\d\d)P(\d\d)',f);key=f'ep{m[1]}_p{int(m[2])}'
    tree=ET.parse(f);r=tree.getroot();W=float(r.get('width'));H=float(r.get('height'))
    if H<100: continue
    # 글자 잘림 방지: 글 상자(flowRegion) 높이를 늘려 모든 줄이 그려지게 함
    JP=re.compile('[\u3040-\u30ff\u4e00-\u9fff]')
    for fr in [e for e in r.iter() if e.tag.endswith('flowRoot')]:
        if not JP.search(''.join(fr.itertext())): continue
        for par in [e for e in fr.iter() if list(e)]:
            for fp in list(par):
                if fp.tag.endswith('flowPara'):
                    t=''.join(fp.itertext())
                    if not JP.search(t) and len(re.findall('[A-Za-z]',t))>=3: par.remove(fp)
    for el in r.iter():
        if el.tag.endswith('flowRegion'):
            for c in el:
                if c.tag.endswith('rect') and c.get('height'): c.set('height',str(float(c.get('height'))*2.2))
    for k,v in [('svg','http://www.w3.org/2000/svg'),('xlink','http://www.w3.org/1999/xlink'),('inkscape','http://www.inkscape.org/namespaces/inkscape'),('sodipodi','http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd')]: ET.register_namespace(k,v)
    ET.register_namespace('','http://www.w3.org/2000/svg')
    f2=f.replace('.svg','_fix.svg');tree.write(f2,encoding='utf-8');f=f2
    # 부모 추적
    pm={c:p for p in r.iter() for c in p}
    items=[]
    q=subprocess.run(['inkscape','--query-all',f],capture_output=True,text=True).stdout
    boxes={l.split(',')[0]:list(map(float,l.split(',')[1:5])) for l in q.splitlines() if l.count(',')>=4}
    for el in r.iter():
        tag=el.tag.split('}')[1]
        if tag!='flowRoot': continue
        par=[];x=el
        while x in pm: x=pm[x];par.append(x)
        if hidden(el,par): continue
        paras=[ ''.join(p.itertext()) for p in el.iter() if p.tag.endswith('flowPara')]
        t='\n'.join([p for p in paras if p.strip()])
        if not t.strip(): continue
        b=boxes.get(el.get('id'))
        if not b: continue
        items.append({'t':t,'x':round(b[0]/W*100,1),'y':round(b[1]/H*100,1),'w':round(b[2]/W*100,1),'h':round(b[3]/H*100,1)})
    png=f'/tmp/pcout2/{key}.png'
    subprocess.run(['inkscape',f,'--export-type=png','--export-filename='+png,'--export-width=1000','--export-background=white','--export-background-opacity=1'],capture_output=True)
    out[key]={'w':W,'h':H,'items':items}
    print(key,len(items),os.path.getsize(png) if os.path.exists(png) else 'NOPNG')
json.dump(out,open('/tmp/pcout2/boxes.json','w'),ensure_ascii=False,indent=1)
