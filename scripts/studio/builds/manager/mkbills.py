from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import random
F="/usr/share/fonts/truetype/dejavu/DejaVuSansMono%s.ttf"; f=lambda s,b="":ImageFont.truetype(F%b,s)
R={"Irani chai":20,"Osmania biscuit":5,"Bun maska":40,"Samosa":15,"Cold drink":40}
B=[(101,"Srinu","9:10 AM",[("Irani chai",4),("Osmania biscuit",8)]),(102,"Pooja","10:25 AM",[("Irani chai",2),("Bun maska",2)]),(103,"Sharma ji","11:40 AM",[("Irani chai",6),("Samosa",12)]),(104,"Faizan","1:15 PM",[("Bun maska",5),("Cold drink",6),("Samosa",10)]),(105,"Lakshmi aunty","4:05 PM",[("Irani chai",3),("Osmania biscuit",24)]),(106,"Salma khala","5:20 PM",[("Bun maska",4),("Irani chai",4)]),(107,"David","6:45 PM",[("Cold drink",4),("Samosa",8)]),(108,"Rahul","8:30 PM",[("Irani chai",5),("Osmania biscuit",10),("Bun maska",1)])]
def bill(b,rot,bg,br,out):
    n,who,t,it=b; im=Image.new("RGB",(900,1050),bg); p=Image.new("RGB",(680,860),(250,246,234)); d=ImageDraw.Draw(p); y=30
    for s,z in [("CHICHA KA CAFE",42),("Hyderabad",24)]: d.text(((680-d.textlength(s,font=f(z,"-Bold")))/2,y),s,font=f(z,"-Bold"),fill=(30,28,40)); y+=z+16
    for s in [f"Bill no. {n}",f"{who}   {t}"]: d.text((40,y),s,font=f(30),fill=(30,28,40)); y+=44
    d.line((40,y+6,640,y+6),fill=(30,28,40),width=3); y+=30; tot=0
    for a,q in it: d.text((40,y),a,font=f(30),fill=(30,28,40)); d.text((400,y),f"x{q}",font=f(30),fill=(30,28,40)); v=q*R[a]; tot+=v; s=str(v); d.text((640-d.textlength(s,font=f(30)),y),s,font=f(30),fill=(30,28,40)); y+=58
    d.line((40,y+6,640,y+6),fill=(30,28,40),width=3); y+=30; d.text((40,y),"TOTAL",font=f(38,"-Bold"),fill=(30,28,40)); s=f"Rs {tot}"; d.text((640-d.textlength(s,font=f(38,"-Bold")),y),s,font=f(38,"-Bold"),fill=(30,28,40))
    p=p.rotate(rot,expand=True,fillcolor=bg,resample=Image.BICUBIC); im.paste(p,((900-p.width)//2,(1050-p.height)//2)); im=im.filter(ImageFilter.GaussianBlur(.9)); ImageEnhance.Brightness(im).enhance(br).save(out,quality=86)
wood=(92,58,40); cloth=(60,74,92); g=[(0,2,wood,1),(1,-3,wood,.95),(2,1,cloth,1),(3,3,wood,1),(4,-2,cloth,.9),(5,2,wood,1),(3,-6,cloth,.78),(6,-1,wood,1),(7,3,wood,.92)]
for k,(i,r,c,b) in enumerate(g): bill(B[i],r,c,b,f"bills/IMG_{2101+k}.jpg")
from collections import Counter
c=Counter()
for b in B:
    for a,q in b[3]: c[a]+=q
print(c, sum(q*R[a] for a,q in c.items()))
