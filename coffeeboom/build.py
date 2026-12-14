import base64, io, re, sys
from PIL import Image
import os; src=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(src+'index.html',encoding='utf-8').read()
def img(m):
    name=m.group(1)
    im=Image.open(src+'img/'+name).convert('RGB')
    if im.width>1200: im=im.resize((1200,round(im.height*1200/im.width)))
    b=io.BytesIO(); im.save(b,'WEBP',quality=80,method=6)
    return 'src="data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+'"'
s=re.sub(r'src="img/([^"]+)"',img,s)
s=s.replace(' loading="lazy"','')
for js in ['three.min.js','fx.js']:
    code=open(src+'js/'+js,encoding='utf-8').read().replace('</script','<\\/script')
    s=s.replace(f'<script src="js/{js}"></script>',f'<script>{code}</script>')
assert 'src="img/' not in s and 'src="js/' not in s
open(src+'coffeeboom.html','w',encoding='utf-8').write(s)
print(len(s)//1024,'KB')
