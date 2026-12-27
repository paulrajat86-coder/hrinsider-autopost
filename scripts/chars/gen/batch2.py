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
S["pop_day06"]=dict(out="Day 6 - 40,000 tech jobs gone in 2026.mp4", beats=[
 hook("Forty thousand tech jobs, gone in twenty twenty six. Is your role next?", bg=BK, dark=True, l1="40,000 TECH JOBS", l2="GONE IN 2026", c2=Y,
      card=dict(kind="stat", value="40,000", label="tech professionals lost jobs, Jan to Nov 2026", y=720), char="m"),
 *quiz("WHICH ROLES ARE AT RISK?", [["A","AI and cloud roles"],["B","QA and support roles"]],
      "Which roles are most at risk? A or B?", "B. Repetitive roles like testing and generic support.", "B"),
 stat("That's about forty thousand people, says a TeamLease Digital study.", "JOBS LOST IN 2026", [0,40000], "{}", "tech professionals, Jan to Nov", src="TeamLease Digital study", inr=True, nsize=240, char="w"),
 card("Demand is moving to AI and cloud skills.", "WHERE IT'S HEADING", "skills, not titles", dict(kind="pill", pill=["Generic support","AI + cloud"], y=600), char="m", bg=BL, dark=True, char_x=820),
 rehook("But wait. Most of these cuts were quiet. No big announcement.", "the cuts were quiet", "w"),
 lst("So learn one AI or cloud skill, keep your resume ready, and build an emergency fund.", "3 MOVES FOR 2027", ["Learn one AI or cloud skill","Keep your resume ready","Build an emergency fund"]),
 cta("Which skill are you learning next? Comment it below. Follow HR Insider.", "YOUR NEXT SKILL?", "Comment it below", "Learning cloud", "Same, AWS"),
])
S["pop_eve22_pushout"]=dict(out="22 Dec 7.28 PM - Sign 1 you're being pushed out.mp4", beats=[
 hook("If your manager says this, you may be on your way out.", bg=BL, dark=True, l1="IF YOUR MANAGER SAYS", l2="THIS, WATCH OUT", c2=Y,
      card=dict(kind="bubble", **{"from":"Manager"}, text="Let's take this project off your plate for now.", who="w", y=720)),
 *quiz("WHAT DOES IT MEAN?", [["A","They want you to rest"],["B","They're moving you out"]],
      "What does it really mean? A or B?", "Often B. Your best work is being moved away from you.", "B"),
 card("First, your best projects go to someone else.", "SIGN 1", "your best work moves", dict(kind="pill", pill=["Your project","Given away"], y=600), char="m"),
 card("Then the invites stop. You're not in the weekly review any more.", "SIGN 2", "meetings vanish", dict(kind="pill", pill=["Weekly review","Not invited"], y=600), char="m", bg=Y, char_x=860),
 rehook("But wait. Don't panic. Get clarity first.", "get clarity first", "w"),
 lst("Ask your manager directly, in writing. Save proof of your work. And update your resume quietly.", "PROTECT YOURSELF", ["Ask your manager, in writing","Save proof of your work","Update your resume quietly"]),
 cta("Has this happened to you? Comment yes or no. Follow HR Insider.", "SEEN THIS?", "Comment yes or no", "Yes, last month", "Same here"),
])
S["pop_day07"]=dict(out="Day 7 - Final salary in 2 working days.mp4", beats=[
 hook("Quit your job? Your final salary is due in two working days. Not two months.", bg=Y, l1="RESIGNED?", l2="PAID IN 2 DAYS.", card=dict(kind="calendar", cal=["2","WORKING DAYS","not 2 months"], y=720)),
 *quiz("FINAL WAGES DUE IN?", [["A","45 to 60 days"],["B","30 days"],["C","2 working days"]],
      "How fast must your final wages be paid? A, B, or C?", "C. Two working days, under the Code on Wages.", "C"),
 stat("Most companies still take forty five to sixty days. The law now says two.", "THE LAW SAYS", [60,2], "{} DAYS", "working days, not 45 to 60", src="Code on Wages, 2019 · Section 17(2)", char="w"),
 card("It applies whether you resign, or are terminated, retrenched or removed.", "IT APPLIES IF", "you leave for any reason", dict(kind="doc", title="Section 17(2) covers", rows=[["Resignation","Yes"],["Termination","Yes"],["Retrenchment","Yes"]], hi=0, y=560), char="m"),
 rehook("But wait. Gratuity and PF follow their own timelines.", "gratuity has its own rules", "m"),
 lst("If it's late, email HR for the date in writing, and keep your relieving documents.", "IF IT'S DELAYED", ["Email HR for the date, in writing","Keep your relieving documents","Save this for your last day"]),
 cta("How long did your last company take? Comment the days. Follow HR Insider.", "HOW LONG DID YOU WAIT?", "Comment the days", "60 days", "90 for me"),
])
S["pop_eve23_hrsees"]=dict(out="23 Dec 8 PM - What HR can see about you.mp4", beats=[
 hook("HR can see more about you than you think. Number three follows you to your next job.", bg=BK, dark=True, l1="HR CAN SEE", l2="MORE THAN YOU THINK", c2=Y,
      card=dict(kind="doc", title="Your employee record", rows=[["Attendance log","Saved"],["Past jobs (BGV)","Checked"],["What you signed","On file"]], hi=1, y=720), char="w", char_x=860),
 *quiz("WHAT FOLLOWS YOU?", [["A","Your lunch breaks"],["B","Your job history"],["C","Your desk photo"]],
      "What follows you to your next job? A, B, or C?", "B. Your job history. Background checks verify your dates.", "B"),
 card("One. Your attendance. Swipe and login records are saved.", "1. ATTENDANCE", "records are saved", dict(kind="pill", pill=["'I was on time'","Swipe log"], y=600), char="m"),
 card("Two. Your job history. If your CV dates don't match, the check flags it.", "2. JOB HISTORY", "dates get verified", dict(kind="bubble", **{"from":"BGV report"}, text="Dates don't match the CV.", who="w", y=600), char="m", bg=Y, char_x=860),
 rehook("But wait. Number three is the one people forget.", "#3 is the one people forget", "w"),
 card("Three. Everything you sign stays on file. Offer letter, bond, policies.", "3. WHAT YOU SIGN", "stays on file", dict(kind="doc", title="Signed by you", rows=[["Offer letter","On file"],["Service bond","On file"],["Policy forms","On file"]], hi=1, y=560), char="m"),
 lst("So keep your CV dates exact, read before you sign, and keep copies.", "DO THIS", ["Keep CV dates exact","Read before you sign","Keep copies of everything"]),
 cta("Which one surprised you? Comment one, two or three. Follow HR Insider.", "WHICH SURPRISED YOU?", "Comment 1, 2 or 3", "Number 3", "Same"),
])
S["pop_day08"]=dict(out="Day 8 - Zero tax up to 12.75 lakh.mp4", beats=[
 hook("Earn twelve point seven five lakh a year? Your income tax can be zero.", bg=Y, l1="EARN "+W+"12.75 LAKH?", l2="PAY ZERO TAX.", card=dict(kind="stat", value=W+"0", label="income tax, new regime", sub="FY 2026-27", y=720)),
 *quiz("HOW IS IT ZERO?", [["A","Rebate + deduction"],["B","A year-end refund"],["C","HRA exemption"]],
      "How is it zero? A, B, or C?", "A. The rebate, plus the standard deduction.", "A"),
 stat("The Section eighty seven A rebate makes tax zero on income up to twelve lakh.", "TAX IS ZERO UP TO", [0,12], W+"{} LAKH", "with the Section 87A rebate", src="New tax regime · FY 2026-27", char="w"),
 card("And salaried people get a seventy five thousand standard deduction on top.", "PLUS", "standard deduction", dict(kind="compare", cards=["Rebate limit",W+"12L","Standard deduction",W+"75K"], y=600), char=None),
 rehook("But wait. On the old regime with big deductions? Compare first.", "compare both regimes", "m"),
 lst("Check which regime your employer applies, compare your tax under both, and declare your choice to HR.", "DO THIS", ["Check your regime","Compare tax under both","Declare your choice to HR"]),
 cta("Which regime are you on? Comment old or new. Follow HR Insider.", "OLD OR NEW?", "Comment your regime", "New regime", "Old, HRA helps"),
])
S["pop_eve24_target"]=dict(out="24 Dec 7.28 PM - The impossible target trap.mp4", beats=[
 hook("Target up forty percent, same team, same budget? It may be a trap.", bg=BL, dark=True, l1="TARGET UP 40%?", l2="IT MAY BE A TRAP", c2=Y,
      card=dict(kind="bubble", **{"from":"Manager"}, text="Target is up 40% this year. Same team, same budget.", who="w", y=720)),
 *quiz("WHAT'S THE TRAP?", [["A","A chance to shine"],["B","A paper trail"]],
      "What's the trap? A or B?", "Often B. A target no one can hit creates a record of failure.", "B"),
 card("Red flag one. A big jump, with no extra people, money or tools.", "RED FLAG 1", "more target, same resources", dict(kind="pill", pill=["+40% target","+0 resources"], y=600), char="m"),
 card("Red flag two. Goals no one can measure, like executive presence.", "RED FLAG 2", "goals you can't measure", dict(kind="pill", pill=["'Executive presence'","Not measurable"], y=600), char="m", bg=Y, char_x=860),
 rehook("But wait. You can push back, politely.", "you can push back", "w"),
 lst("Ask what resources come with it, get the target in writing, and agree how it will be measured.", "PUSH BACK, POLITELY", ["Ask what resources come with it","Get the target in writing","Agree how it'll be measured"]),
 cta("Ever got a target like this? Comment yes. Follow HR Insider.", "EVER GOT ONE?", "Comment yes or no", "Yes, this year", "Me too"),
])
S["pop_day09"]=dict(out="Day 9 - 71 percent of employers hiring.mp4", beats=[
 hook("Seventy one percent of Indian employers plan to hire in January. Is your CV ready?", bg=Y, l1="71% OF EMPLOYERS", l2="ARE HIRING.", card=dict(kind="stat", value="71%", label="plan to add staff, Jan to Mar 2027", sub="ManpowerGroup survey", y=720)),
 *quiz("INDIA VS THE WORLD?", [["A","Below global average"],["B","Highest of all countries"]],
      "How does India's hiring outlook compare? A or B?", "B. India's outlook is the highest of all countries surveyed.", "B"),
 stat("India's net hiring outlook is sixty two percent. The global average is thirty one.", "INDIA'S HIRING OUTLOOK", [0,62], "{}%", "global average: 31%", src="ManpowerGroup · 3,000+ employers", char="w"),
 card("Finance and insurance lead at seventy percent. IT and professional services, fifty seven.", "WHO'S HIRING MOST", "by sector", dict(kind="compare", cards=["Finance and insurance","70%","IT and prof. services","57%"], y=600), char=None),
 rehook("But wait. Hiring starts in January. Your CV has to be ready now.", "get ready now", "m"),
 lst("Add this year's wins to your resume, refresh your LinkedIn headline, and line up two references.", "BEFORE YOU APPLY", ["Add 2026 wins to your CV","Refresh your LinkedIn headline","Line up two references"]),
 cta("Planning a switch? Comment SWITCH. Follow HR Insider.", "SWITCHING IN 2027?", "Comment SWITCH", "SWITCH", "Same plan"),
])
S["pop_eve25_negotiate"]=dict(out="25 Dec 7.30 PM - 3 salary negotiation mistakes.mp4", beats=[
 hook("Stop saying this in salary talks. It costs you money.", bg=BK, dark=True, l1="STOP SAYING THIS", l2="IN SALARY TALKS", c2=Y,
      card=dict(kind="bubble", **{"from":"You"}, text="My expected CTC is 12 lakh.", who="m", y=720), char="w", char_x=860),
 *quiz("WHAT'S WRONG?", [["A","12 lakh is too low"],["B","You said it first"],["C","Should say in-hand"]],
      "What's wrong with it? A, B, or C?", "B. You said your number first. Now that's the ceiling.", "B"),
 card("Mistake one. Ask for their range first.", "1. NUMBER FIRST", "ask their range", dict(kind="bubble", **{"from":"You"}, text="What's the budgeted range for this role?", who="m", y=600), char="m"),
 card("Mistake two. Only looking at fixed pay. Check the variable, bonus and notice buyout too.", "2. ONLY FIXED PAY", "check the full offer", dict(kind="doc", title="The full offer", rows=[["Fixed pay","Check"],["Variable pay","Check"],["Joining bonus","Check"]], hi=1, y=560), char="m", bg=Y, char_x=860),
 rehook("But wait. Mistake three happens on the call.", "#3 happens on the call", "w"),
 card("Mistake three. Saying yes on the call. Ask for it in writing first.", "3. YES ON THE CALL", "get it in writing", dict(kind="pill", pill=["'Yes, done!'","'Send it in writing'"], y=600), char="m"),
 cta("Which mistake have you made? Comment one, two or three. Follow HR Insider.", "WHICH ONE DID YOU MAKE?", "Comment 1, 2 or 3", "Number 1", "Same"),
])
S["pop_day10"]=dict(out="Day 10 - Belated ITR last date 31 Dec.mp4", beats=[
 hook("Missed your tax return? You have till December thirty first.", bg=Y, l1="MISSED YOUR ITR?", l2="LAST DATE: 31 DEC", card=dict(kind="calendar", cal=["31","DECEMBER","belated ITR"], y=720)),
 *quiz("LATE FEE ABOVE "+W+"5 LAKH?", [["A",W+"1,000"],["B",W+"5,000"],["C","No fee"]],
      "Income above five lakh. What's the late fee? A, B, or C?", "B. Five thousand rupees. One thousand if income is up to five lakh.", "B"),
 card("Up to five lakh income, one thousand. Above that, five thousand.", "THE LATE FEE", "for a belated return", dict(kind="compare", cards=["Income up to "+W+"5L",W+"1,000","Above "+W+"5L",W+"5,000"], y=600), char=None),
 rehook("But wait. Filed with a mistake? Revise it by the thirty first too.", "revise by 31 Dec too", "m"),
 card("After that, a revised return carries a fee of up to five thousand rupees.", "AFTER 31 DEC", "revising costs more", dict(kind="pill", pill=["From 1 Jan","Fee up to "+W+"5,000"], y=600), char="w"),
 lst("Download your AIS, match the TDS with your Form sixteen, then file and e-verify.", "DO THIS NOW", ["Download AIS and Form 26AS","Match TDS with Form 16","File, then e-verify in 30 days"]),
 cta("Tag a friend who hasn't filed yet. Follow HR Insider.", "FILED YET?", "Tag a friend who hasn't", "Filed!", "Doing it today"),
])
S["pop_eve26_row40"]=dict(out="26 Dec 7.30 PM - At 40 you are one row in a spreadsheet.mp4", beats=[
 hook("At forty, earning twenty six lakh? In a cost review, you're one row in a spreadsheet.", bg=BK, dark=True, l1="AT 40, ON "+W+"26 LAKH?", l2="YOU'RE ONE ROW.", c2=R,
      card=dict(kind="doc", title="Cost review (example)", rows=[["Employee, 40 yrs",W+"26L"],["Output this year","?"],["Action","Review"]], hi=0, y=720), char="m"),
 *quiz("WHAT DOES THE SHEET SEE?", [["A","Your loyalty"],["B","Your cost vs output"]],
      "What does the spreadsheet see? A or B?", "B. Your cost, against your output. Not your loyalty.", "B"),
 card("Sign one. You're asked to document everything you do.", "SIGN 1", "document everything", dict(kind="bubble", **{"from":"Manager"}, text="Can you write down your full process?", who="w", y=600), char="m"),
 card("Sign two. A junior starts shadowing your work.", "SIGN 2", "someone shadows you", dict(kind="pill", pill=["Your work","Junior shadowing"], y=600), char="m", bg=Y, char_x=860),
 rehook("But wait. Sign three is the quietest.", "sign 3 is the quietest", "w"),
 card("Sign three. Your raises shrink, while your work stays the same.", "SIGN 3", "smaller raises, same work", dict(kind="pill", pill=["Same work","Smaller raise"], y=600), char="m", bg=BL, dark=True, char_x=820),
 lst("So keep your skills current, show your impact in numbers, and keep your network warm.", "STAY OFF THE LIST", ["Keep your skills current","Show your impact in numbers","Keep your network warm"]),
 cta("Seen these signs? Comment which one. Follow HR Insider.", "SEEN THESE?", "Comment 1, 2 or 3", "Sign 2", "Same"),
])
S["pop_day11"]=dict(out="Day 11 - How gratuity is calculated.mp4", beats=[
 hook("Fifty thousand basic, ten years of work? Your gratuity is about two point eight eight lakh.", bg=Y, l1=W+"50K BASIC, 10 YEARS?", l2=W+"2.88 LAKH.", card=dict(kind="compare", cards=["Basic + DA",W+"50,000","Years of service","10"], y=720)),
 *quiz("THE GRATUITY FORMULA?", [["A","Basic x 12 x years"],["B","Basic x 15/26 x years"],["C","CTC x 10%"]],
      "What's the formula? A, B, or C?", "B. Basic plus DA, times fifteen by twenty six, times years.", "B"),
 card("Fifteen days' pay for every year, counting twenty six working days a month.", "THE FORMULA", "15 days' pay per year", dict(kind="doc", title="Gratuity formula", rows=[["Last basic + DA",W+"50,000"],["x 15/26","x 0.577"],["x years","x 10"]], hi=1, y=560), char="m"),
 stat("So fifty thousand, times fifteen by twenty six, times ten. About two lakh eighty eight thousand.", "YOUR GRATUITY", [0,288462], W+"{}", "for 10 years of service", src="Payment of Gratuity formula", inr=True, nsize=220, char="w"),
 rehook("But wait. Who qualifies changed.", "who qualifies changed", "m"),
 card("Permanent staff qualify after five years. Fixed-term employees now after just one.", "WHO QUALIFIES", "permanent vs fixed-term", dict(kind="compare", cards=["Permanent","5 years","Fixed-term","1 year"], y=600), char=None),
 lst("Check your basic pay, your joining date on record, and your gratuity nominee.", "CHECK THESE 3", ["Basic pay on your payslip","Your joining date on record","Your gratuity nominee"]),
 cta("Save this for your next switch. Follow HR Insider.", "SAVE THIS", "for your next job switch", "Saved", "Me too"),
])
S["pop_eve27_appraisal"]=dict(out="27 Dec 7.30 PM - Never say this in your appraisal.mp4", beats=[
 hook("Never say this in your appraisal. It can cost you your hike.", bg=BL, dark=True, l1="NEVER SAY THIS", l2="IN YOUR APPRAISAL", c2=Y,
      card=dict(kind="bubble", **{"from":"You"}, text="I worked really hard this year.", who="m", y=720), char="w", char_x=860),
 *quiz("WHAT'S WRONG?", [["A","It sounds too humble"],["B","No proof, no numbers"]],
      "What's wrong with it? A or B?", "B. Hard work isn't proof. Results are.", "B"),
 card("Say what changed, with a number.", "1. SHOW RESULTS", "not effort", dict(kind="pill", pill=["'I worked hard'","'I cut costs 12%'"], y=600), char="m"),
 card("Line two. That wasn't my fault. Say what you fixed instead.", "2. NO BLAME", "say what you fixed", dict(kind="pill", pill=["'Not my fault'","'What I fixed'"], y=600), char="m", bg=Y, char_x=860),
 rehook("But wait. Line three is the worst.", "line 3 is the worst", "w"),
 card("My friend got more. Compare with market data, not with people.", "3. NO COMPARING", "use market data", dict(kind="pill", pill=["'My friend got more'","Market data"], y=600), char="m", bg=BK, dark=True),
 cta("Which line have you said? Comment one, two or three. Follow HR Insider.", "WHICH ONE?", "Comment 1, 2 or 3", "Number 1", "Guilty"),
])
for k,v in S.items(): json.dump(v, open(f"/root/chars/specs/{k}.json","w"), ensure_ascii=False, indent=1)
print(len(S))
