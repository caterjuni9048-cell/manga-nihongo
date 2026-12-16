import pathlib
s=pathlib.Path('src')
h=(s/'shell.html').read_text()
h=h.replace('/*DATA*/',(s/'data.js').read_text()).replace('/*ART*/',(s/'art.js').read_text()).replace('/*APP*/',(s/'app.js').read_text())
pathlib.Path('index.html').write_text(h)
print(len(h))
