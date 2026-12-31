import sys
from PIL import Image
n=int(sys.argv[1]);I=[Image.open(f'/tmp/r{i}.png') for i in range(n)];w,h=I[0].size;a,b=min(260,w//2),min(330,h);s=Image.new('RGB',(2*a*4,b*((n+3)//4)))
for i,m in enumerate(I): s.paste(m.crop((w//2-a,h-b,w//2+a,h)),(i%4*2*a,i//4*b))
s.save('/tmp/s.png')
