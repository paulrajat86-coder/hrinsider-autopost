import json
Y=[255,210,63]; BL=[27,53,214]; BK=[14,14,18]; CR=[250,246,236]; NV=[11,26,107]; R=[235,50,62]
def quiz(q, opts, say1, say2, rv):
    return [dict(say=say1, gap=1.4, scene=dict(type="quiz", q=q, timer=True, cap_y=1560, opts=opts)),
            dict(say=say2, scene=dict(type="quiz", q=q, reveal=rv, stamp="IT'S "+rv, cap_y=1560, opts=opts))]
def rehook(say, sub, char="m"): return dict(say=say, scene=dict(type="rehook", word="WAIT.", sub=sub, cap_y=1100, char=char))
def lst(say, title, items): return dict(say=say, scene=dict(type="list", title=title, items=items, cap_y=1300))
def cta(say, l1, l2, word, reply): return dict(say=say, scene=dict(type="cta", l1=l1, l2=l2, word=word, reply=reply, cap_y=1480))
def card(say, title, sub, c, char="m", **kw):
    s=dict(type="card", title=title, sub=sub, card=c, cap_y=1500); 
    if char: s["char"]=char
    s.update(kw); return dict(say=say, scene=s)
def stat(say, title, count, fmt, sub, src=None, **kw):
    s=dict(type="stat", title=title, count=count, fmt=fmt, sub=sub, cap_y=1180)
    if src: s["src"]=src
    s.update(kw); return dict(say=say, scene=s)
def hook(say, **kw):
    if kw.get("card",{}).get("kind") in ("doc","stat"): kw["card"]["scale"]=1.3
    return dict(say=say, scene=dict(type="hook", **kw))
def title(say, lines, **kw): return dict(say=say, scene=dict(type="title", lines=lines, **kw))
W="\u20b9"
S={}
S["pop_day18"]=dict(out="Day 18 - Which tax slab are you in.mp4", beats=[
 hook("Earning sixteen lakh? Your top tax rate is lower than you think.", bg=Y, l1="EARNING "+W+"16 LAKH?", l2="YOUR SLAB IS 15%.", card=dict(kind="doc", title="New regime, tax year 2026-27", rows=[[W+"12-16 lakh","15%"],[W+"16-20 lakh","20%"],["Above "+W+"24 lakh","30%"]], hi=0, y=720)),
 *quiz("TAX ON THE FIRST "+W+"4 LAKH?", [["A","5%"],["B","Nil"],["C","10%"]],
      "What's the tax on your first four lakh? A, B, or C?", "B. Nil. Then five percent from four to eight lakh.", "B"),
 card("Four to eight, five percent. Eight to twelve, ten. Twelve to sixteen, fifteen.", "THE LOWER SLABS", "new regime", dict(kind="doc", title="Slabs", rows=[["Up to "+W+"4L","Nil"],[W+"4-8L","5%"],[W+"8-12L","10%"],[W+"12-16L","15%"]], hi=3, y=560), char="m"),
 card("Sixteen to twenty, twenty percent. Twenty to twenty four, twenty five. Above that, thirty.", "THE TOP SLABS", "new regime", dict(kind="doc", title="Slabs", rows=[[W+"16-20L","20%"],[W+"20-24L","25%"],["Above "+W+"24L","30%"]], hi=2, y=560), char="w", char_x=860, bg=Y),
 rehook("But wait. Up to twelve point seven five lakh, you may pay nothing.", "you may pay nothing", "m"),
 stat("With the rebate and the standard deduction, salary up to twelve point seven five lakh pays no tax.", "ZERO TAX UP TO", [0,12.75], W+"{} LAKH", "salaried, new regime", src="Budget 2026 kept slabs unchanged", dec=2, nsize=240, char="w"),
 cta("Which slab are you in? Comment it below. Follow HR Insider.", "YOUR SLAB?", "Comment it below", "15% slab", "Same"),
])
S["pop_day19"]=dict(out="Day 19 - HRA 50 percent in 4 more cities.mp4", beats=[
 hook("Live in Bengaluru, Hyderabad, Pune or Ahmedabad? Your HRA limit just went up.", bg=Y, l1="BENGALURU? PUNE?", l2="YOUR HRA WENT UP.", card=dict(kind="compare", cards=["Before","40%","From April 2026","50%"], y=720)),
 *quiz("WHICH CITY IS NEW ON THE 50% LIST?", [["A","Jaipur"],["B","Pune"],["C","Lucknow"]],
      "Which city now gets the fifty percent limit? A, B, or C?", "B. Pune. Plus Bengaluru, Hyderabad and Ahmedabad.", "B"),
 card("Eight cities now get fifty percent. All others, forty.", "50% HRA CITIES", "8 cities now", dict(kind="doc", title="50% HRA limit", rows=[["Delhi, Mumbai","Yes"],["Chennai, Kolkata","Yes"],["Bengaluru, Hyderabad","New"],["Pune, Ahmedabad","New"]], hi=2, y=560), char="m"),
 rehook("But wait. This only helps on the old regime.", "old regime only", "w"),
 lst("And you must now disclose if your landlord is a relative. Keep rent receipts and the agreement.", "REMEMBER", ["HRA: old regime only","Disclose landlord relationship","Keep receipts + rent agreement"]),
 cta("Does your city make the list? Comment your city. Follow HR Insider.", "YOUR CITY?", "Comment your city", "Pune, finally", "Bengaluru"),
])
S["pop_day20"]=dict(out="Day 20 - Tax-free perks raised.mp4", beats=[
 hook("Your tax-free meal limit just went from fifty rupees to two hundred.", bg=Y, l1="MEAL VOUCHERS:", l2=W+"50 TO "+W+"200.", card=dict(kind="compare", cards=["Tax-free per meal, before",W+"50","Now",W+"200"], y=720)),
 *quiz("TAX-FREE GIFTS A YEAR, NOW?", [["A",W+"5,000"],["B",W+"10,000"],["C",W+"15,000"]],
      "How much in gifts is tax-free now? A, B, or C?", "C. Fifteen thousand a year, up from five.", "C"),
 card("Gifts went from five thousand to fifteen thousand a year.", "GIFTS", "non-cash, per year", dict(kind="pill", pill=[W+"5,000",W+"15,000"], y=600), char="m"),
 card("Children's education allowance, from one hundred to three thousand a month. Hostel, from three hundred to nine thousand.", "KIDS' ALLOWANCES", "per child, per month", dict(kind="doc", title="Per child, per month", rows=[["Education",W+"100 to "+W+"3,000"],["Hostel",W+"300 to "+W+"9,000"]], hi=0, y=560), char="w", char_x=860, bg=Y),
 rehook("But wait. The kids' allowances work only on the old regime.", "old regime only", "m"),
 title("Ask payroll if your salary structure uses these.", [["ASK PAYROLL:",[255,255,255]],["DO WE USE THESE?",[255,210,63]]], bg=BK, y=480, size=120, char="m", char_scale=0.7, cap_y=1000),
 cta("Which perk does your company offer? Comment below. Follow HR Insider.", "YOUR PERKS?", "Comment below", "Meal vouchers", "None, sadly"),
])
S["pop_day21"]=dict(out="Day 21 - Employer NPS 14 percent.mp4", beats=[
 hook("On the new tax regime, one deduction still works. Most people ignore it.", bg=BK, dark=True, l1="NEW REGIME?", l2="1 DEDUCTION LEFT.", c2=Y, card=dict(kind="stat", value="14%", label="of basic + DA, employer NPS", sub="deductible in the new regime", y=720), char="m"),
 *quiz("WHICH ONE STILL WORKS?", [["A","HRA"],["B","Employer NPS"],["C","80C"]],
      "Which one still works on the new regime? A, B, or C?", "B. Your employer's NPS contribution.", "B"),
 stat("Up to fourteen percent of your basic plus DA is deductible.", "EMPLOYER NPS", [0,14], "{}%", "of basic + DA, deductible", src="New tax regime", char="w"),
 card("On ten lakh basic, that's one point four lakh out of your taxable salary.", "EXAMPLE", "on "+W+"10 lakh basic + DA", dict(kind="compare", cards=["Basic + DA",W+"10L","Off taxable pay",W+"1.4L"], y=600), char=None),
 rehook("But wait. Your company has to offer it.", "your company must offer it", "m"),
 lst("Ask HR: do we offer corporate NPS, can part of my CTC go into it, and what's the lock-in?", "ASK HR", ["Do we offer corporate NPS?","Can my CTC go into it?","What's the lock-in?"]),
 cta("Does your company offer NPS? Comment yes or no. Follow HR Insider.", "NPS AT WORK?", "Comment yes or no", "Yes, using it", "Asking HR"),
])
S["pop_day22"]=dict(out="Day 22 - ITR-U fix missed income.mp4", beats=[
 hook("Forgot to report some income? You can still fix it. For a price.", bg=Y, l1="MISSED SOME INCOME?", l2="FIX IT WITH ITR-U.", card=dict(kind="stat", value="48 months", label="to file an updated return", sub="after the assessment year ends", y=720)),
 *quiz("CAN ITR-U GET YOU A REFUND?", [["A","Yes"],["B","No"]],
      "Can you use ITR-U to claim a refund? A or B?", "B. No. It's only for paying tax you missed.", "B"),
 card("The longer you wait, the more extra tax you pay.", "THE EXTRA TAX", "on top of the tax due", dict(kind="doc", title="Filed within", rows=[["1 year","25%"],["2 years","50%"],["3 years","60%"],["4 years","70%"]], hi=0, y=560), char="m"),
 rehook("But wait. That's on top of the tax you owe.", "on top of the tax", "w"),
 title("So fix it early. Twenty five percent beats seventy.", [["FIX IT EARLY.",[255,255,255]],["25% BEATS 70%.",[255,210,63]]], bg=BK, y=480, size=130, char="m", char_scale=0.7, cap_y=1000),
 cta("Save this and share it with a friend. Follow HR Insider.", "SAVE THIS", "share with a friend", "Saved", "Didn't know"),
])
S["pop_day23"]=dict(out="Day 23 - Maternity benefit 26 weeks.mp4", beats=[
 hook("Twenty six weeks of paid maternity leave. Do you qualify?", bg=BL, dark=True, l1="26 WEEKS PAID", l2="MATERNITY LEAVE", c2=Y, card=dict(kind="stat", value="26 weeks", label="paid maternity leave", sub="Code on Social Security, 2020", y=720), char="w"),
 *quiz("DAYS OF WORK TO QUALIFY?", [["A","30 days"],["B","80 days"],["C","1 year"]],
      "How many days must you have worked? A, B, or C?", "B. Eighty days, in the twelve months before the expected delivery.", "B"),
 card("Up to eight of those weeks can be taken before delivery.", "BEFORE DELIVERY", "up to 8 weeks", dict(kind="pill", pill=["26 weeks","Up to 8 before"], y=600), char="w"),
 rehook("But wait. There's more after the leave.", "more after the leave", "m"),
 card("Work from home after leave, if the work allows and both agree. And a crèche at fifty plus employees.", "AFTER THE LEAVE", "WFH + crèche", dict(kind="doc", title="Also covered", rows=[["Work from home","If agreed"],["Crèche","50+ employees"],["Or allowance",W+"500+ a month"]], hi=1, y=560), char="w", char_x=860, bg=Y),
 cta("Share this with someone who needs it. Follow HR Insider.", "SHARE THIS", "with someone who needs it", "Sent to my sister", "Shared"),
])
S["pop_day24"]=dict(out="Day 24 - Leave encashment tax 25 lakh.mp4", beats=[
 hook("Leave encashment up to twenty five lakh, tax free. But there's a catch.", bg=Y, l1="LEAVE ENCASHMENT", l2=W+"25 LAKH TAX-FREE", card=dict(kind="stat", value=W+"25 lakh", label="tax-free limit, private sector", sub="on resignation or retirement", y=720)),
 *quiz("THE "+W+"25 LAKH LIMIT IS?", [["A","Per employer"],["B","Lifetime, all employers"]],
      "Is that limit per employer, or for your whole career? A or B?", "B. It's a lifetime limit, across all your employers.", "B"),
 card("Use some at one job, and you have less left for the next.", "LIFETIME LIMIT", "across all employers", dict(kind="pill", pill=["Job 1 + Job 2 + ...",W+"25L total"], y=600), char="m"),
 rehook("But wait. Encash while you're still working? Fully taxed.", "encash while working = taxed", "w"),
 card("Only encashment when you resign or retire gets the exemption.", "WHEN IT'S TAX-FREE", "only when you leave", dict(kind="compare", cards=["While working","Taxed","On leaving","Tax-free*"], y=600), char=None),
 cta("Save this for your last working day. Follow HR Insider.", "SAVE THIS", "for your last day", "Saved", "Good to know"),
])
S["pop_day25"]=dict(out="Day 25 - POSH Act rights.mp4", beats=[
 hook("Harassed at work? You have three months to complain. Here's what the law says.", bg=BK, dark=True, l1="HARASSED AT WORK?", l2="3 MONTHS TO ACT.", c2=Y, card=dict(kind="calendar", cal=["3","MONTHS","to complain"], y=720), char="w"),
 *quiz("WHICH OFFICES NEED A COMMITTEE?", [["A","100+ employees"],["B","10+ employees"]],
      "Which offices must have an Internal Committee? A or B?", "B. Any office or branch with ten or more employees.", "B"),
 card("Led by a woman, with an external member.", "INTERNAL COMMITTEE", "10+ employees", dict(kind="doc", title="POSH Act, 2013", rows=[["Committee","10+ staff"],["Led by","A woman"],["Includes","External member"]], hi=0, y=560), char="w"),
 stat("Complain in writing within three months. The inquiry must finish in ninety days.", "INQUIRY DONE IN", [0,90], "{} DAYS", "after the complaint", src="POSH Act, 2013", char="w"),
 rehook("But wait. Proof matters. Start keeping it now.", "keep proof now", "m"),
 lst("Write down dates and details, save messages and emails, and complain in writing.", "IF IT HAPPENS", ["Write down dates + details","Save messages and emails","Complain in writing"]),
 cta("Share this. Someone may need it. Follow HR Insider.", "SHARE THIS", "someone may need it", "Shared", "Thank you"),
])
S["pop_day26"]=dict(out="Day 26 - ESOPs are taxed twice.mp4", beats=[
 hook("Got stock options? You can be taxed on them twice.", bg=Y, l1="GOT ESOPs?", l2="TAXED TWICE.", card=dict(kind="compare", cards=["When you exercise","Tax 1","When you sell","Tax 2"], y=720)),
 *quiz("FIRST TAX HITS WHEN YOU?", [["A","Get the grant"],["B","Exercise"],["C","Sell"]],
      "When does the first tax hit? A, B, or C?", "B. When you exercise. Before you've sold anything.", "B"),
 card("Market value minus what you paid is taxed as salary. Your employer deducts TDS.", "1. ON EXERCISE", "taxed as salary", dict(kind="doc", title="On exercise (example)", rows=[["Market value",W+"500"],["You paid",W+"100"],["Taxed as salary",W+"400"]], hi=2, y=560), char="m"),
 card("When you sell, any rise above that value is taxed as capital gains.", "2. ON SALE", "capital gains", dict(kind="pill", pill=["Rise after exercise","Capital gains"], y=600), char="w", char_x=860, bg=Y),
 rehook("But wait. At eligible startups, the first tax can wait.", "startups can defer", "m"),
 lst("Before you exercise, check the value, keep cash ready for TDS, and track your holding period.", "BEFORE YOU EXERCISE", ["Check the exercise-date value","Keep cash ready for TDS","Track your holding period"]),
 cta("Do you have ESOPs? Comment yes. Follow HR Insider.", "GOT ESOPs?", "Comment yes or no", "Yes, unvested", "Same"),
])
S["pop_day27"]=dict(out="Day 27 - EPF interest 8.25 percent.mp4", beats=[
 hook("Your PF interest has been credited. Did you check it?", bg=BL, dark=True, l1="PF INTEREST IS IN.", l2="DID YOU CHECK?", c2=Y, card=dict(kind="stat", value="8.25%", label="EPF interest, FY 2025-26", sub="credited", y=720), char="m"),
 *quiz("SAME RATE FOR HOW LONG?", [["A","First year"],["B","Third year running"]],
      "Is eight point two five new? A or B?", "B. Same rate, for the third year in a row.", "B"),
 stat("Eight point two five percent, for twenty twenty five twenty six.", "EPF INTEREST", [0,8.25], "{}%", "FY 2025-26, credited", src="EPFO", dec=2, char="w"),
 rehook("But wait. Missing deposits are common. Check yours.", "check for missing months", "m"),
 lst("Log in to the EPFO passbook, check each employer's deposits, and match them with your payslips.", "CHECK IN 2 MINUTES", ["Log in to the EPFO passbook","Check each employer's deposits","Match with your payslips"]),
 title("Missing a month? Ask HR in writing. List the months.", [["MISSING A MONTH?",[255,255,255]],["ASK HR, IN WRITING.",[255,210,63]]], bg=BK, y=480, size=120, char="m", char_scale=0.7, cap_y=1000),
 cta("Checked yours? Comment done. Follow HR Insider.", "CHECKED?", "Comment DONE", "DONE", "All there"),
])
S["pop_day28"]=dict(out="Day 28 - EPF wage ceiling 25000.mp4", beats=[
 hook("Earning under twenty five thousand a month? PF may soon be mandatory for you.", bg=Y, l1="EARN UNDER "+W+"25K?", l2="PF IS COMING.", card=dict(kind="compare", cards=["EPF wage ceiling, old",W+"15,000","New",W+"25,000"], y=720)),
 *quiz("HOW MANY MORE GET PF COVER?", [["A","5 lakh"],["B","51 lakh"],["C","5 crore"]],
      "How many more workers come under PF? A, B, or C?", "B. About fifty one lakh more workers.", "B"),
 stat("About fifty one lakh more workers come under mandatory PF and pension cover.", "MORE WORKERS COVERED", [0,51], "{} LAKH", "under PF and pension", src="Union Cabinet, Sept 2026", char="w"),
 rehook("But wait. It applies once it's implemented.", "once it's implemented", "m"),
 lst("Check PF on your next payslip, activate your UAN, and update your KYC and nominee.", "WHAT TO DO", ["Check PF on your payslip","Activate your UAN","Update KYC and nominee"]),
 cta("Share this with someone it applies to. Follow HR Insider.", "SHARE THIS", "with someone it helps", "Shared", "Sent to my team"),
])
S["pop_day29"]=dict(out="Day 29 - Fixed-term employees benefits.mp4", beats=[
 hook("On a fixed-term contract? You get the same benefits as permanent staff.", bg=BL, dark=True, l1="ON A CONTRACT?", l2="SAME BENEFITS.", c2=Y, card=dict(kind="compare", cards=["Permanent","PF, gratuity","Fixed-term","Same"], y=720), char="m"),
 *quiz("GRATUITY FOR FIXED-TERM AFTER?", [["A","5 years"],["B","3 years"],["C","1 year"]],
      "When do fixed-term employees get gratuity? A, B, or C?", "C. After one year of continuous service. Not five.", "C"),
 stat("One year, down from five.", "GRATUITY AFTER", [5,1], "{} YEAR", "for fixed-term employees", src="Code on Social Security, 2020", char="w"),
 rehook("But wait. Check your contract for three things.", "check your contract", "m"),
 lst("The end date, PF and ESI deductions, and gratuity when it ends.", "CHECK YOUR CONTRACT", ["The end date","PF and ESI deductions","Gratuity when it ends"]),
 cta("Tag a friend on a contract. Follow HR Insider.", "ON A CONTRACT?", "Tag a friend who is", "Tagged", "Me!"),
])
S["pop_day30"]=dict(out="Day 30 - Health insurance tax deduction.mp4", beats=[
 hook("Paying for health insurance? It can cut up to seventy five thousand from your taxable income.", bg=Y, l1="HEALTH INSURANCE?", l2="CUT YOUR TAX.", card=dict(kind="compare", cards=["You + family",W+"25,000","Senior parents",W+"50,000"], y=720)),
 *quiz("WHICH REGIME ALLOWS THIS?", [["A","Old regime"],["B","New regime"]],
      "Which regime lets you claim it? A or B?", "A. Only the old regime.", "A"),
 card("Up to twenty five thousand for you, your spouse and kids. Fifty thousand more for senior parents.", "THE LIMITS", "Section 80D", dict(kind="doc", title="Section 80D (old regime)", rows=[["Self, spouse, kids",W+"25,000"],["Senior parents",W+"50,000"],["Health check-ups",W+"5,000*"]], hi=1, y=560), char="m"),
 rehook("But wait. Paid in cash? It won't count.", "cash won't count", "w"),
 lst("Keep premium receipts, a policy in your family's name, and pay by any mode except cash.", "KEEP READY", ["Premium receipts","Policy in your family's name","Pay by any mode but cash"]),
 cta("Do you claim this? Comment yes or no. Follow HR Insider.", "DO YOU CLAIM IT?", "Comment yes or no", "Yes, for parents", "Will now"),
])
S["pop_day31"]=dict(out="Day 31 - Tax dates before March 31.mp4", beats=[
 hook("Three tax dates before March thirty first. Miss one and it costs you.", bg=BK, dark=True, l1="3 TAX DATES", l2="BEFORE 31 MARCH", c2=Y, card=dict(kind="calendar", cal=["31","MARCH","last date"], y=720), char="m"),
 *quiz("LAST ADVANCE TAX DATE?", [["A","15 March"],["B","31 March"]],
      "When's the last advance tax instalment? A or B?", "A. March fifteenth, if you owe ten thousand or more beyond TDS.", "A"),
 card("One. March fifteenth. Advance tax, if you owe ten thousand or more beyond TDS.", "1. 15 MARCH", "advance tax", dict(kind="calendar", cal=["15","MARCH","advance tax"], y=600), char="m"),
 card("Two. March thirty first. Last date to revise your return. A fee applies.", "2. 31 MARCH", "revised return", dict(kind="pill", pill=["Revise ITR","Fee applies"], y=600), char="w", char_x=860, bg=Y),
 rehook("But wait. Number three is for the old regime.", "#3: old regime", "m"),
 card("Three. Tax-saving investments must be made by March thirty first.", "3. 31 MARCH", "tax-saving investments", dict(kind="pill", pill=["Invest by 31 Mar","Counts this year"], y=600), char="m"),
 cta("Save this and set reminders. Follow HR Insider.", "SET REMINDERS", "save this now", "Saved", "Reminder set"),
])
for k,v in S.items(): json.dump(v, open(f"/root/chars/specs/{k}.json","w"), ensure_ascii=False, indent=1)
print(len(S))
