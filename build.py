import pathlib,json,datetime
s=pathlib.Path('src')
ver=pathlib.Path('VERSION').read_text().strip()
date=datetime.date.today().isoformat()
h=(s/'shell.html').read_text()
h=h.replace('/*DATA*/',(s/'data.js').read_text()).replace('/*PC*/',(s/'pc.js').read_text()).replace('/*ART*/',(s/'art.js').read_text()).replace('/*APP*/',(s/'app.js').read_text())
h=h.replace('/*VER*/',ver).replace('/*DATE*/',date)
pathlib.Path('index.html').write_text(h)
pathlib.Path('version.json').write_text(json.dumps({'ver':ver,'date':date}))
sw=pathlib.Path('sw.js').read_text()
import re
sw=re.sub(r"const C='manga-nihongo-[^']*'","const C='manga-nihongo-"+ver+"'",sw)
pathlib.Path('sw.js').write_text(sw)
print(ver,date,len(h))
