from PIL import Image
import sys
n=int(sys.argv[1]);I=[Image.open(f'/tmp/r{i}.png') for i in range(n)];w,h=I[0].size;a=min(w//2,270);b=min(330,h);s=Image.new('RGB',(8*a,b*((n+3)//4)))
for i,m in enumerate(I): s.paste(m.crop((w//2-a,h-b,w//2+a,h)),(i%4*2*a,i//4*b))
s.save('/tmp/s.png')
