# Made-up rent agreement and repair list as phone photos.
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import textwrap
F="/usr/share/fonts/truetype/dejavu/DejaVuSerif%s.ttf"; f=lambda s,b="":ImageFont.truetype(F%b,s)
def photo(W,H,draw,rot,bg,out):
    p=Image.new("RGB",(W,H),(249,246,236)); draw(ImageDraw.Draw(p)); im=Image.new("RGB",(W+160,H+160),bg)
    p=p.rotate(rot,expand=True,fillcolor=bg,resample=Image.BICUBIC); im.paste(p,((im.width-p.width)//2,(im.height-p.height)//2)); im.filter(ImageFilter.GaussianBlur(.7)).save(out,quality=86)
C=["Rent: Rs 14,000 per month, payable by the 5th. Late fee Rs 200 per day.",
"Security deposit: Rs 84,000, returned within 90 days of vacating.",
"Period: 11 months from 1 February 2027.",
"The Tenant shall not vacate in the first 10 months. If the Tenant leaves early, the full deposit is forfeited.",
"The Owner may ask the Tenant to vacate at any time with 15 days notice.",
"Rent will increase by 10% every 6 months.",
"On vacating, two months rent will be deducted for painting, whatever the condition of the walls.",
"Water, lift and maintenance charges are extra, as decided by the Owner from time to time.",
"No guest shall stay after 9 PM without the Owner's permission.",
"The Owner may enter the flat for inspection at any time without prior notice."]
def rent(d):
    I=(28,28,40); s="RENTAL AGREEMENT"; d.text(((1200-d.textlength(s,font=f(46,"-Bold")))/2,60),s,font=f(46,"-Bold"),fill=I)
    y=150
    for l in textwrap.wrap("Owner: Mr. Sharma. Tenant: Mr. Faizan. Property: Flat 302, second floor, Hyderabad. (Sample, all names made up)",62): d.text((80,y),l,font=f(29),fill=I); y+=42
    y+=24
    for i,c in enumerate(C,1):
        for j,l in enumerate(textwrap.wrap(c,60)): d.text((80 if j==0 else 130,y),(f"{i}. " if j==0 else "")+l,font=f(29),fill=I); y+=42
        y+=18
    d.text((80,y+50),"Owner ____________        Tenant ____________",font=f(29),fill=I)
photo(1200,1500,rent,1.2,(92,58,40),"kiraya/agreement.jpg")
L=[("Engine oil",450),("Chain set",1850),("Clutch plate",1200),("Air filter",350),("Brake shoe",380),("Full service",900),("Misc.",600)]
def rep(d):
    I=(24,40,110); g=lambda s:ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Oblique.ttf",s)
    try: g(20)
    except OSError: g=lambda s:f(s)
    d.text((60,50),"VENKAT BIKE POINT",font=f(48,"-Bold"),fill=(150,30,30)); d.text((60,120),"Faizan bhai   100cc bike   2018",font=g(32),fill=I); d.text((60,170),"Complaint: brake se awaaz",font=g(32),fill=I); y=250
    for a,b in L: d.text((60,y),a,font=g(38),fill=I); d.text((680,y),str(b),font=g(38),fill=I); y+=66
    d.line((60,y,840,y),fill=I,width=3); d.text((60,y+14),"Total",font=f(42,"-Bold"),fill=I); d.text((660,y+14),str(sum(b for _,b in L)),font=f(42,"-Bold"),fill=I)
photo(900,860,rep,-2.5,(70,74,80),"mechanic/list.jpg")
