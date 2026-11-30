import re
root='/home/claude/nytht/'
h=open(root+'index.html',encoding='utf-8').read()
demo=open('./demo-manual.js',encoding='utf-8').read()
h=h.replace('<script src="demo-backend.js"></script>','<script>'+demo.replace('</script','<\\/script')+'</script>')
h,n=re.subn(r'submitUrl: "https://script\.google\.com[^"]*"','submitUrl: ""',h)
open('./index-demo.html','w',encoding='utf-8').write(h); print(n)
