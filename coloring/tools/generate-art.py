from PIL import Image,ImageDraw,ImageFont
import json, pathlib
out=pathlib.Path(__file__).resolve().parents[1]
art=[]
N=40
# Original drawings on a 32-unit coordinate system, rasterized directly at 40px.
def design(id,title,cat,bg=None):
    im=Image.new('RGBA',(32,32),bg or (0,0,0,0))
    d=ImageDraw.Draw(im)
    def rect(box,c): d.rectangle(box,fill=c)
    def ell(box,c): d.ellipse(box,fill=c)
    def poly(points,c): d.polygon(points,fill=c)
    def line(points,c,w=1): d.line(points,fill=c,width=w)
    def finish():
        # Lossless palette + one character per pixel. '.' means outside artwork.
        cols=[]; idx={}; chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
        pixels=[]
        for p in im.convert('RGBA').getdata():
            if p[3]==0: pixels.append('.');continue
            col='#%02x%02x%02x'%p[:3]
            if col not in idx: idx[col]=len(cols);cols.append(col)
            pixels.append(chars[idx[col]])
        art.append(dict(id=id,title=title,category=cat,w=32,h=32,palette=cols,pixels=''.join(pixels)))
        return im.copy()
    return rect,ell,poly,line,finish

ink='#293a4c'; white='#fff5de'; pink='#f8b4b8'; blue='#5aafcf'; darkblue='#335b85'; gold='#f8cf64'
previews=[]
def start(*args):
    return design(*args)
# ANIMALS
r,e,p,l,f=start('fox','Little Fox','Animals')
p([(4,6),(14,11),(17,11),(27,6),(25,20),(16,27),(7,20)],ink);p([(6,8),(14,13),(17,13),(25,8),(23,20),(16,25),(9,20)],'#e4793d');p([(7,10),(12,13),(9,16)],'#f5b9a8');p([(25,10),(20,13),(23,16)],'#f5b9a8');p([(9,19),(15,21),(16,25),(17,21),(23,19),(20,25),(16,27),(12,25)],white);r((11,17,12,18),ink);r((20,17,21,18),ink);r((15,21,17,22),ink);previews.append(f())
r,e,p,l,f=start('cat','Cozy Cat','Animals')
p([(5,6),(13,10),(19,10),(27,6),(26,23),(22,27),(10,27),(6,23)],ink);p([(7,8),(13,12),(19,12),(25,8),(24,23),(21,25),(11,25),(8,23)],'#c49c72');p([(8,10),(12,12),(9,15)],pink);p([(24,10),(20,12),(23,15)],pink);e((10,15,13,19),ink);e((19,15,22,19),ink);r((16,20,17,21),pink);l([(13,23),(16,24),(19,23)],ink);l([(4,20),(9,21)],ink);l([(22,21),(28,20)],ink);previews.append(f())
r,e,p,l,f=start('bunny','Garden Bunny','Animals')
e((8,2,14,17),ink);e((18,2,24,17),ink);e((9,3,13,16),white);e((19,3,23,16),white);e((10,6,12,14),pink);e((20,6,22,14),pink);e((5,11,27,28),ink);e((7,13,25,26),white);e((10,17,12,20),ink);e((20,17,22,20),ink);r((15,20,17,22),pink);l([(13,24),(16,25),(19,24)],ink);previews.append(f())
r,e,p,l,f=start('owl','Night Owl','Animals')
p([(6,6),(12,9),(19,9),(25,6),(27,20),(25,27),(7,27),(5,20)],ink);e((7,8,25,27),'#a77a58');e((8,11,17,22),white);e((15,11,24,22),white);e((11,14,15,19),ink);e((17,14,21,19),ink);p([(14,20),(18,20),(16,24)],gold);r((12,27,15,29),gold);r((18,27,21,29),gold);previews.append(f())
r,e,p,l,f=start('penguin','Snow Penguin','Animals')
e((7,3,25,29),ink);e((10,12,22,27),'#f8f5eb');e((10,8,16,15),'#f8f5eb');e((16,8,22,15),'#f8f5eb');r((12,10,13,12),ink);r((19,10,20,12),ink);p([(14,15),(18,15),(16,18)],'#ef9d44');r((9,28,14,29),'#ef9d44');r((18,28,23,29),'#ef9d44');p([(7,13),(3,21),(7,23),(10,18)],darkblue);p([(25,13),(29,21),(25,23),(22,18)],darkblue);previews.append(f())
r,e,p,l,f=start('turtle','Tiny Turtle','Animals')
e((6,11,25,25),ink);e((7,12,24,23),'#50986e');e((10,13,21,22),'#a9ce69');l([(15,13),(12,18),(16,22),(20,18),(15,13)],'#457f56');e((23,12,30,19),'#86ba75');r((28,14,29,15),ink);r((7,23,12,27),'#86ba75');r((19,23,23,27),'#86ba75');p([(6,17),(2,19),(6,21)],'#86ba75');previews.append(f())
r,e,p,l,f=start('butterfly','Butterfly Wings','Animals')
e((2,3,15,17),ink);e((17,3,30,17),ink);e((4,5,14,16),'#d77cae');e((18,5,28,16),'#d77cae');e((5,15,15,27),ink);e((17,15,27,27),ink);e((6,16,14,25),'#e9b868');e((18,16,26,25),'#e9b868');e((9,7,13,11),white);e((19,7,23,11),white);r((15,10,17,25),ink);l([(16,11),(12,5)],ink);l([(16,11),(20,5)],ink);previews.append(f())
r,e,p,l,f=start('bee','Honey Bee','Animals')
e((5,3,15,15),'#bfe7f4');e((16,3,26,15),'#bfe7f4');e((4,10,28,24),ink);e((6,11,26,23),gold);r((11,12,14,22),ink);r((19,12,22,22),ink);e((20,11,28,20),gold);r((25,13,26,15),ink);l([(24,11),(27,7)],ink);p([(4,16),(1,18),(4,19)],ink);previews.append(f())
r,e,p,l,f=start('whale','Blue Whale','Animals')
e((6,10,29,25),darkblue);e((7,11,28,23),blue);p([(7,17),(1,10),(1,21),(7,23)],darkblue);p([(13,23),(17,27),(20,23)],darkblue);r((24,15,25,16),ink);l([(22,20),(24,21),(27,20)],ink);l([(18,9),(17,4)],blue);l([(18,8),(22,4)],blue);r((17,3,18,4),blue);previews.append(f())
r,e,p,l,f=start('fish','Reef Fish','Animals')
p([(7,15),(1,8),(1,24),(7,18)],'#f2a64c');e((6,8,28,25),ink);e((7,9,27,24),'#f2a64c');r((12,10,15,23),white);r((19,10,21,23),white);r((24,13,25,15),ink);p([(15,8),(20,4),(23,9)],'#db793e');previews.append(f())
# NATURE
r,e,p,l,f=start('mountains','Alpine Morning','Nature','#bde4ef')
e((22,3,28,9),gold);p([(0,24),(10,8),(20,24)],'#577c91');p([(10,8),(5,16),(10,14),(14,16)],white);p([(12,24),(23,10),(31,24)],'#3d6b81');p([(23,10),(19,16),(23,14),(26,16)],white);r((0,24,31,31),'#68a28b');l([(0,27),(31,27)],'#b0d59e',2);previews.append(f())
r,e,p,l,f=start('sunset','Ocean Sunset','Nature','#f6bf9b')
r((0,16,31,31),'#5b9daf');e((9,7,23,21),'#ffd76a');r((0,18,31,31),'#4d91a8');l([(6,21),(25,21)],gold,2);l([(10,25),(22,25)],'#f7dba4',2);l([(13,29),(19,29)],'#f7dba4',2);p([(3,9),(7,7),(11,9),(7,8)],ink);previews.append(f())
r,e,p,l,f=start('rainbow','After the Rain','Nature')
for i,c in enumerate(['#e76c73','#f5a95b','#f6d467','#7abf85','#73bfd4','#8979bc']): 
    e((2+i,3+i,29-i,30-i),c)
e((8,9,23,30),(0,0,0,0));r((0,19,31,31),(0,0,0,0))
e((0,18,9,26),white);e((5,15,15,26),white);e((18,17,29,27),white);e((23,19,31,27),white);previews.append(f())
r,e,p,l,f=start('flower','Sunny Daisy','Nature')
r((15,14,17,29),'#5d9762');p([(16,24),(7,21),(8,26),(15,27)],'#7cba72');p([(17,22),(25,18),(25,24),(18,26)],'#7cba72')
for box in [(12,2,20,11),(5,7,14,16),(18,7,27,16),(8,15,16,23),(16,15,24,23)]:e(box,'#f5cc5c')
e((11,9,21,19),'#bd8043');e((13,11,19,17),'#e39c4b');previews.append(f())
r,e,p,l,f=start('cactus','Desert Cactus','Nature')
r((12,7,21,24),'#548e67');e((12,3,21,13),'#548e67');r((5,12,14,17),'#548e67');r((5,8,9,15),'#548e67');r((20,13,27,18),'#6aa876');r((23,8,27,16),'#6aa876');l([(15,8),(15,24)],'#9dc67c',2);r((7,24,25,27),'#d48e67');p([(9,27),(23,27),(21,31),(11,31)],'#b77050');r((20,3,22,5),'#f28b91');previews.append(f())
r,e,p,l,f=start('mushroom','Forest Mushroom','Nature')
r((12,15,20,28),white);p([(10,26),(22,26),(23,29),(9,29)],'#dac4a2');e((3,4,29,22),'#c65b5e');r((3,16,29,22),'#c65b5e');e((7,8,12,13),white);e((18,7,23,12),white);e((23,15,27,18),white);e((13,14,17,17),white);previews.append(f())
r,e,p,l,f=start('tree','Autumn Tree','Nature')
r((14,17,18,29),'#805b47');l([(16,22),(9,15)],'#805b47',3);l([(16,20),(23,13)],'#805b47',3);e((3,4,20,20),'#d88649');e((12,2,29,18),'#e2a64b');e((5,11,25,23),'#c86c45');e((16,9,28,20),'#f4c45f');r((3,29,29,30),'#a6b46b');previews.append(f())
r,e,p,l,f=start('lighthouse','Coastal Light','Nature','#b7deeb')
r((0,25,31,31),'#4b8fa5');p([(4,25),(15,20),(28,25)],'#7eac88');p([(11,24),(13,7),(20,7),(22,24)],white);r((13,11,20,14),'#d36b65');r((12,19,21,21),'#d36b65');r((13,4,20,7),gold);p([(11,4),(16,0),(22,4)],ink);r((15,20,18,24),ink);l([(0,28),(10,28)],'#90cfda');previews.append(f())
# SPACE
r,e,p,l,f=start('rocket','Moon Rocket','Space')
p([(14,2),(18,2),(24,10),(24,23),(20,27),(12,27),(8,23),(8,10)],ink);p([(16,4),(22,11),(22,22),(20,25),(12,25),(10,22),(10,11)],white);p([(16,4),(22,11),(10,11)],'#de7173');e((13,12,19,18),darkblue);e((14,13,18,17),blue);p([(10,19),(4,25),(4,28),(11,26)],'#de7173');p([(22,19),(28,25),(28,28),(21,26)],'#de7173');p([(13,26),(19,26),(16,31)],gold);previews.append(f())
r,e,p,l,f=start('planet','Ringed Planet','Space')
e((6,5,26,25),ink);e((7,6,25,24),'#b193d2');r((8,11,24,13),'#d0b8ed');r((8,19,24,21),'#8974bd');p([(1,17),(6,13),(9,14),(3,18),(7,20),(25,17),(29,12),(31,14),(26,20),(8,23),(1,21)],'#efb668');previews.append(f())
r,e,p,l,f=start('star','Twinkle Star','Space')
p([(16,2),(20,11),(30,12),(22,19),(25,29),(16,23),(7,29),(10,19),(2,12),(12,11)],ink);p([(16,4),(19,13),(27,14),(20,19),(23,26),(16,21),(9,26),(12,19),(5,14),(13,13)],gold);r((12,16,13,18),ink);r((19,16,20,18),ink);l([(14,20),(16,21),(18,20)],ink);previews.append(f())
r,e,p,l,f=start('moon','Lunar Craters','Space','#2b486a')
e((4,4,28,28),'#e4d9b9');e((8,9,14,15),'#bebda8');e((18,5,23,10),'#f6ecca');e((17,18,24,25),'#b6b5a4');e((7,20,11,24),'#bbbca6');r((2,5,3,6),gold);r((28,3,29,4),gold);r((27,27,28,28),gold);r((5,29,6,30),gold);previews.append(f())
# FOOD
r,e,p,l,f=start('watermelon','Melon Slice','Treats')
p([(3,8),(29,8),(27,17),(23,24),(16,28),(9,24),(5,17)],ink);p([(5,10),(27,10),(25,17),(21,23),(16,26),(11,23),(7,17)],'#71ad70');p([(7,11),(25,11),(23,17),(20,21),(16,23),(12,21),(9,17)],'#f6d8ac');p([(8,11),(24,11),(22,17),(19,20),(16,21),(13,20),(10,17)],'#e8767c');r((12,14,13,15),ink);r((19,14,20,15),ink);r((15,18,16,19),ink);previews.append(f())
r,e,p,l,f=start('strawberry','Sweet Strawberry','Treats')
p([(5,8),(13,5),(20,5),(27,8),(28,16),(24,24),(16,29),(8,24),(4,16)],ink);p([(7,9),(14,7),(19,7),(25,9),(26,16),(22,23),(16,27),(10,23),(6,16)],'#db696c');p([(10,4),(15,7),(16,2),(18,7),(24,4),(21,10),(12,10)],'#71a863');r((10,13,11,14),gold);r((20,13,21,14),gold);r((15,17,16,18),gold);r((11,20,12,21),gold);r((20,20,21,21),gold);previews.append(f())
r,e,p,l,f=start('icecream','Ice Cream Cone','Treats')
p([(8,15),(24,15),(16,30)],'#b67a4d');p([(10,16),(22,16),(16,27)],'#e5b676');l([(12,17),(20,22)],'#b67a4d');l([(20,17),(13,23)],'#b67a4d');e((6,3,26,19),'#e49baa');e((8,5,24,17),'#f1b9c5');r((7,13,25,16),'#f1b9c5');r((11,7,15,9),white);previews.append(f())
r,e,p,l,f=start('cupcake','Birthday Cupcake','Treats')
p([(5,15),(27,15),(23,29),(10,29)],'#a96d50');p([(7,17),(25,17),(22,27),(11,27)],'#dca87f');l([(12,18),(14,27)],'#b47857');l([(20,18),(18,27)],'#b47857');e((5,8,27,19),'#b99bdc');e((9,4,23,17),'#b99bdc');e((12,1,20,9),'#e77c93');r((14,2,17,3),white);r((10,12,11,13),gold);r((22,13,23,14),gold);previews.append(f())
# EVERYDAY
r,e,p,l,f=start('house','Little Cottage','Everyday')
r((6,12,26,29),'#d9a87e');p([(3,14),(16,2),(29,14)],'#9f6369');p([(7,12),(16,5),(25,12)],'#d27671');r((13,19,19,29),'#805d50');r((8,16,12,21),'#9dd4e5');r((21,16,25,21),'#9dd4e5');l([(10,16),(10,21)],white);l([(23,16),(23,21)],white);r((17,24,18,25),gold);previews.append(f())
r,e,p,l,f=start('tent','Camping Tent','Everyday')
p([(2,26),(15,5),(30,26)],ink);p([(4,25),(15,7),(28,25)],'#edbd69');p([(15,7),(27,25),(16,25)],'#c88b54');p([(9,25),(15,13),(21,25)],'#4d7d76');l([(2,26),(30,26)],'#88ac7e',2);previews.append(f())
r,e,p,l,f=start('balloon','Hot Air Balloon','Everyday')
e((5,2,27,22),ink);e((6,3,26,21),'#e58a8a');e((11,3,21,21),'#f3c46d');r((14,4,18,20),'#a2cbb9');l([(12,21),(13,27)],ink);l([(20,21),(19,27)],ink);r((12,26,20,30),'#af8158');previews.append(f())
r,e,p,l,f=start('chest','Treasure Chest','Everyday')
r((4,12,28,28),ink);r((5,13,27,27),'#a97551');e((4,5,28,20),ink);e((5,6,27,19),'#cb9461');r((5,13,27,17),'#cb9461');r((5,18,27,20),'#744f3e');r((8,8,10,27),gold);r((22,8,24,27),gold);r((14,16,18,22),gold);r((16,18,16,20),ink);previews.append(f())
r,e,p,l,f=start('robot','Friendly Robot','Everyday')
r((6,6,26,22),ink);r((8,8,24,20),'#8bb4c5');r((10,11,14,15),white);r((18,11,22,15),white);r((12,12,13,14),darkblue);r((19,12,20,14),darkblue);r((12,18,20,19),ink);r((15,2,17,6),ink);e((13,0,19,5),'#e68f85');r((9,23,23,30),darkblue);r((14,25,18,28),gold);previews.append(f())
assert len(art)==31,len(art)
(out/'art-data.js').write_text('window.PIXEL_ARTS = '+json.dumps(art,separators=(',',':'))+';\n',encoding='utf-8')
# visual test montage (scratch only)
canvas=Image.new('RGB',(600,600),'#f4f0e8')
for i,im in enumerate(previews):
 x=(i%6)*100;y=(i//6)*100
 img=im.resize((86,86),Image.Resampling.NEAREST)
 canvas.paste(img,(x+7,y+7),img)
canvas.save(out/'art-preview.png')
# original icon: off-white canvas, multi-color pixel motif on indigo background
for filename,size in [('icon-192.png',192),('icon-512.png',512),('maskable-512.png',512)]:
 im=Image.new('RGB',(512,512),'#382e66');d=ImageDraw.Draw(im)
 d.rounded_rectangle((88,88,424,424),radius=66,fill='#fff5e8')
 colors=['#ed8b92','#efb766','#8ac2b6','#877bb9','#4d94ab']
 for j in range(4):
  for i in range(4):
   d.rounded_rectangle((132+i*63,132+j*63,184+i*63,184+j*63),radius=6,fill=colors[(j*3+i*2)%len(colors)])
 im.resize((size,size),Image.Resampling.LANCZOS).quantize(colors=64).save(out/'icons'/filename,optimize=True)
print('Generated',len(art),'original designs and 3 app icons')
