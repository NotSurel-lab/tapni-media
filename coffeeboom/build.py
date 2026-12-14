import base64, io, re, sys
from PIL import Image
import os; src=os.path.dirname(os.path.abspath(__file__))+'/'
def build(inp,out):
  s=open(src+inp,encoding='utf-8').read()
  s=re.sub(r'src="img/([^"]+)"',img,s)
  s=s.replace(' loading="lazy"','')
  s=re.sub(r'<script src="js/([^"]+)"></script>',lambda m: inline_js(m),s)
  assert 'src="img/' not in s and 'src="js/' not in s
  open(src+out,'w',encoding='utf-8').write(s)
  print(out,len(s)//1024,'KB')
def img(m):
    name=m.group(1)
    im=Image.open(src+'img/'+name).convert('RGB')
    if im.width>1200: im=im.resize((1200,round(im.height*1200/im.width)))
    b=io.BytesIO(); im.save(b,'WEBP',quality=80,method=6)
    return 'src="data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+'"'
def inline_js(m):
    code=open(src+'js/'+m.group(1),encoding='utf-8').read().replace('</script','<\\/script')
    return '<script>'+code+'</script>'
build('index.html','coffeeboom.html')
build('fonts.html','coffeeboom-fonts.html')
