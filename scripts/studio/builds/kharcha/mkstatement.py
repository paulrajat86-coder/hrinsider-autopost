# Made-up 3 month bank statement for a made-up person. Same output every run.
import csv, random, datetime as D
random.seed(19); rows=[]; day=D.date(2026,10,1); end=D.date(2026,12,31)
fixed={1:[("UPI/HOUSE RENT",11000)],3:[("AUTOPAY/FITZONE GYM",999)],5:[("AUTOPAY/MOVIEPLUS",299),("EMI/BIKE LOAN",2850)],9:[("AUTOPAY/SONGBOX MUSIC",119)],12:[("BILLPAY/ELECTRICITY",None)],18:[("RECHARGE/MOBILE",299)],21:[("AUTOPAY/PHOTOMAGIC PRO",499)],25:[("AUTOPAY/CLOUDBOX STORAGE",130)]}
while day<=end:
    t=[]
    for n,a in fixed.get(day.day,[]):
        if "PHOTOMAGIC" in n and day.month==10: continue      # free trial turned paid in November
        t.append((n,a or random.randrange(640,980,10),""))
    if day.day==1: t.insert(0,("SALARY/SEPL PVT LTD","",32000))
    for _ in range(random.choice([1,2,2,3])): t.append(("UPI/CHICHA CAFE",20,""))
    if random.random()<.30: t.append(("UPI/"+random.choice(["FOODFLASH","FOODFLASH","TIFFIN CENTRE"]),random.randrange(90,340,5),""))
    if random.random()<.22: t.append(("UPI/PETROL PUMP",random.choice([100,150,200]),""))
    if day.weekday()==6: t.append(("UPI/KIRANA STORE",random.randrange(280,620,10),""))
    if random.random()<.07: t.append(("ATM/CASH",500,""))
    rows+=[(day.isoformat(),*x) for x in t]; day+=D.timedelta(1)
bal=4200
with open("statement.csv","w",newline="") as f:
    w=csv.writer(f); w.writerow(["Date","Details","Debit","Credit","Balance"])
    for d,n,a,c in rows: bal+= (c or 0)-(a or 0); w.writerow([d,n,a,c,bal])
