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
S["pop_day12"]=dict(out="Day 12 - Withdraw up to 90 percent of your PF.mp4", beats=[
 hook("You may soon withdraw up to ninety percent of your PF. Here's the catch.", bg=Y, l1="WITHDRAW 90%", l2="OF YOUR PF?", card=dict(kind="compare", cards=["You must keep now","25%","Approved change","10%"], y=720)),
 *quiz("MIN. PF BALANCE TO KEEP?", [["A","25%"],["B","10%"],["C","Zero"]],
      "How much will you have to keep in your PF? A, B, or C?", "B. Ten percent, down from twenty five. EPFO's board approved it in November.", "B"),
 stat("On a ten lakh eligible balance, that's up to nine lakh you can take out.", "ON "+W+"10 LAKH, WITHDRAW", [750000,900000], W+"{}", "up from "+W+"7.5 lakh", src="EPFO board (CBT), 19 Nov 2026", inr=True, nsize=220, char="w"),
 card("Lost your job? The wait for final PF withdrawal drops from twelve months to two.", "LOST YOUR JOB?", "final PF withdrawal wait", dict(kind="pill", pill=["12 months","2 months"], y=600), char="m"),
 rehook("But wait. It's not in force yet. The government still has to notify it.", "not in force yet", "m"),
 lst("So wait for the official notice, withdraw only for real needs, and keep your UAN KYC updated.", "BEFORE YOU WITHDRAW", ["Wait for the official notice","Withdraw only for real needs","Keep your UAN KYC updated"]),
 cta("Would you withdraw early, or let it grow? Comment below. Follow HR Insider.", "WITHDRAW OR GROW?", "Comment below", "Let it grow", "Same"),
])
S["pop_eve28_senior"]=dict(out="28 Dec 7.30 PM - 1 senior or 2 juniors plus AI.mp4", beats=[
 hook("One senior, or two juniors plus AI? Some companies are doing this maths right now.", bg=BK, dark=True, l1="1 SENIOR =", l2="2 JUNIORS + AI?", c2=Y,
      card=dict(kind="doc", title="Cost plan (example)", rows=[["1 senior",W+"30L"],["2 juniors",W+"20L"],["AI tools",W+"2L"]], hi=0, y=720), char="m"),
 *quiz("WHO GETS CUT FIRST?", [["A","High pay, low impact"],["B","The newest joiner"]],
      "Who's usually first on that list? A or B?", "Often A. High pay, with impact nobody can see.", "A"),
 card("And nobody says layoff. They call it restructuring.", "NOBODY SAYS LAYOFF", "they say restructuring", dict(kind="pill", pill=["Layoff","'Restructuring'"], y=600), char="m"),
 rehook("But wait. You can make the maths work for you.", "make the maths work for you", "w"),
 card("Be the person who uses AI best on your team.", "1. USE AI BEST", "be the multiplier", dict(kind="pill", pill=["Fear AI","Lead with AI"], y=600), char="m", bg=Y, char_x=860),
 lst("Use AI better than anyone, own a number the business cares about, and grow your juniors.", "STAY VALUABLE", ["Use AI better than anyone","Own a business number","Grow your juniors"]),
 cta("Would your company do this maths? Comment yes or no. Follow HR Insider.", "WOULD YOURS?", "Comment yes or no", "Already doing it", "Same"),
])
S["pop_day13"]=dict(out="Day 13 - Appointment letter is now mandatory.mp4", beats=[
 hook("Joined without an appointment letter? Your employer now has to give you one.", bg=Y, l1="NO APPOINTMENT", l2="LETTER?", card=dict(kind="doc", title="Appointment letter", rows=[["Designation","Must show"],["Category","Must show"],["Wages","Must show"]], hi=2, y=720)),
 *quiz("OFFER LETTER = APPOINTMENT?", [["A","Yes, same thing"],["B","No, different"]],
      "Is your offer letter the same as an appointment letter? A or B?", "B. The offer shows what was offered. The appointment letter records your actual terms.", "B"),
 card("Under the new labour codes, every employee must get one, in writing.", "IT'S MANDATORY", "for every employee", dict(kind="pill", pill=["Optional","Mandatory"], y=600), char="m"),
 card("It must show your designation, category, wages and social security benefits.", "IT MUST SHOW", "4 things", dict(kind="doc", title="Your appointment letter", rows=[["Designation","Yes"],["Category of employment","Yes"],["Wages","Yes"],["Social security","Yes"]], hi=2, y=560), char="w", char_x=860, bg=Y),
 rehook("But wait. Don't have one? Here's what to do.", "don't have one?", "m"),
 lst("Ask HR by email, check the pay matches your offer, and keep a signed copy.", "DO THIS", ["Ask HR for it, by email","Check pay matches your offer","Keep a signed copy"]),
 cta("Did you get one when you joined? Comment yes or no. Follow HR Insider.", "DID YOU GET ONE?", "Comment yes or no", "Never got one", "Same"),
])
S["pop_eve29_q1moves"]=dict(out="29 Dec 7.30 PM - 3 career moves before January.mp4", beats=[
 hook("Do these three things before January, or start twenty twenty seven behind.", bg=BL, dark=True, l1="DO THIS BEFORE", l2="JANUARY", c2=Y,
      card=dict(kind="calendar", cal=["1","JANUARY","3 moves first"], y=720)),
 *quiz("WHEN DO MOST SWITCHES START?", [["A","January to March"],["B","Before Diwali"]],
      "When do many job switches start? A or B?", "A. January to March. Seventy one percent of employers plan to hire this quarter.", "A"),
 card("One. Update your CV while you still remember this year's results.", "1. UPDATE YOUR CV", "add this year's results", dict(kind="doc", title="Add to your CV", rows=[["Projects shipped","Add"],["Results, with numbers","Add"],["New tools learned","Add"]], hi=1, y=560), char="m"),
 card("Two. Check your market value against current openings.", "2. CHECK YOUR VALUE", "your pay vs the market", dict(kind="pill", pill=["Your CTC","Market for your role"], y=600), char="m", bg=Y, char_x=860),
 rehook("But wait. Number three is what makes it stick.", "#3 makes it stick", "w"),
 card("Three. Pick one big goal, and tell someone.", "3. SET ONE GOAL", "and tell someone", dict(kind="bubble", **{"from":"Mentor"}, text="What's your one goal for 2027?", who="w", y=600), char="m"),
 cta("What's your one career goal for twenty twenty seven? Comment it. Follow HR Insider.", "YOUR ONE GOAL?", "Comment it below", "Lead a team", "Switch to product"),
])
S["pop_day14"]=dict(out="Day 14 - Salary deductions 50 percent cap.mp4", beats=[
 hook("Big deductions from your salary? There's a legal limit. Fifty percent.", bg=Y, l1="BIG DEDUCTIONS?", l2="50% IS THE LIMIT.", card=dict(kind="doc", title="Payslip deductions", rows=[["Income tax","Allowed"],["PF","Allowed"],["Total","Max 50%"]], hi=2, y=720)),
 *quiz("MAX DEDUCTION IN A MONTH?", [["A","25% of wages"],["B","50% of wages"],["C","No limit"]],
      "What's the most that can be deducted in a month? A, B, or C?", "B. Fifty percent of your wages, under the Code on Wages.", "B"),
 stat("Total deductions in a wage period can't be more than half your wages.", "MAX DEDUCTIONS", [0,50], "{}%", "of your wages, per pay period", src="Code on Wages, 2019 · Section 18(3)", char="w"),
 card("And only deductions the law lists are allowed. Like tax, PF, absence, and loan recovery.", "ONLY THESE", "deductions the law lists", dict(kind="doc", title="Allowed deductions (some)", rows=[["Income tax, PF","Yes"],["Absence from duty","Yes"],["Advances and loans","Yes"]], hi=0, y=560), char="m"),
 rehook("But wait. See one that isn't on the list? Ask why.", "ask why, in writing", "m"),
 lst("Every month, list each deduction, ask about anything unclear, and keep your payslips.", "EVERY MONTH", ["List each deduction","Ask about anything unclear","Keep your payslips"]),
 cta("Save this, and check your next payslip. Follow HR Insider.", "CHECK YOUR PAYSLIP", "Save this for payday", "Checking now", "Same"),
])
S["pop_eve30_replacing"]=dict(out="30 Dec 7.30 PM - 4 signs your company is replacing you.mp4", beats=[
 hook("Four signs your company is replacing you, months before anyone says PIP.", bg=BK, dark=True, l1="4 SIGNS THEY'RE", l2="REPLACING YOU", c2=R,
      card=dict(kind="bubble", **{"from":"Job alert"}, text="New opening: a role that sounds a lot like yours.", who="w", y=720), char="m"),
 *quiz("WHEN DO THE SIGNS START?", [["A","At the PIP"],["B","Months before"]],
      "When do the signs start? A or B?", "B. Months before anyone says PIP.", "B"),
 card("Sign one. A job opening that reads like your role.", "SIGN 1", "an opening like your role", dict(kind="pill", pill=["Your role","New opening"], y=600), char="m"),
 card("Sign two. You're asked to train a backup, just in case.", "SIGN 2", "train a 'backup'", dict(kind="bubble", **{"from":"Manager"}, text="Can you train someone as your backup?", who="w", y=600), char="m", bg=Y, char_x=860),
 rehook("But wait. Sign three is the one nobody notices.", "#3 nobody notices", "w"),
 card("Sign three. Decisions in your area get made without you.", "SIGN 3", "decisions skip you", dict(kind="pill", pill=["Your area","Decided without you"], y=600), char="m"),
 card("Sign four. Nobody talks about your goals for next year.", "SIGN 4", "no talk of your future", dict(kind="pill", pill=["Next year's goals","Silence"], y=600), char="m", bg=BL, dark=True, char_x=820),
 cta("How many have you seen? Comment the number. Follow HR Insider.", "HOW MANY?", "Comment the number", "Two of them", "Three, sadly"),
])
S["pop_day15"]=dict(out="Day 15 - Form 16 is now Form 130.mp4", beats=[
 hook("Form sixteen is going away. Meet Form one thirty.", bg=Y, l1="FORM 16 IS GONE.", l2="MEET FORM 130.", card=dict(kind="compare", cards=["Old name","Form 16","New name","Form 130"], y=720)),
 *quiz("WHEN DO YOU GET FORM 130?", [["A","This filing season"],["B","Next filing season"]],
      "When will you first see Form one thirty? A or B?", "B. Next season. It covers salary from tax year twenty six twenty seven.", "B"),
 card("It comes from the new Income-tax Act, twenty twenty five, in force since April.", "WHY IT CHANGED", "Income-tax Act, 2025", dict(kind="pill", pill=["Act of 1961","Act of 2025"], y=600), char="m"),
 rehook("But wait. More names changed too.", "more names changed", "w"),
 card("Form twenty six AS becomes one sixty eight. And FY and AY become just tax year.", "NEW NAMES", "to know", dict(kind="doc", title="Old name, new name", rows=[["Form 16","Form 130"],["Form 26AS","Form 168"],["FY and AY","Tax year"]], hi=1, y=560), char="m"),
 title("This season, you still use Form sixteen. So don't panic.", [["THIS SEASON?",[255,255,255]],["STILL FORM 16.",[255,210,63]]], bg=BK, y=480, size=130, char="w", char_scale=0.7, cap_y=1000),
 cta("Save this so you're not confused next year. Follow HR Insider.", "SAVE THIS", "for next filing season", "Saved", "Didn't know this"),
])
S["pop_eve31_why40"]=dict(out="31 Dec 7.30 PM - Why 40 is the risky age.mp4", beats=[
 hook("Why forty? It's when your salary and your visible value cross.", bg=BK, dark=True, l1="WHY IS 40", l2="THE RISKY AGE?", c2=Y,
      card=dict(kind="compare", cards=["Your salary","Rises yearly","Visible value","Flat?"], y=720), char="m"),
 *quiz("WHAT MAKES 40 RISKY?", [["A","Age itself"],["B","Pay outgrowing value"]],
      "What makes it risky? A or B?", "B. Not your age. Your pay rising faster than the value people can see.", "B"),
 card("Every year your pay goes up. If your impact looks the same, the gap grows.", "THE GAP", "pay vs visible value", dict(kind="pill", pill=["Pay: up","Impact: same"], y=600), char="m"),
 rehook("But wait. The fix is making your value visible.", "make your value visible", "w"),
 lst("Put numbers on your work, learn one new skill a year, and mentor the next level.", "CLOSE THE GAP", ["Put numbers on your work","Learn one new skill a year","Mentor the next level"]),
 title("At forty, experience is your edge. If people can see it.", [["EXPERIENCE IS",[255,255,255]],["YOUR EDGE.",[255,210,63]],["IF THEY SEE IT.",[235,50,62]]], bg=BL, y=420, size=130, char="m", char_scale=0.7, cap_y=1000),
 cta("Are you near forty? Comment your age band. Follow HR Insider.", "NEAR 40?", "Comment your age band", "35 to 40", "Same"),
])
S["pop_day16"]=dict(out="Day 16 - Salary must be paid by the 7th.mp4", beats=[
 hook("Salary late again? The law says the seventh is the deadline.", bg=Y, l1="SALARY LATE AGAIN?", l2="7TH IS THE DEADLINE.", card=dict(kind="calendar", cal=["7","EVERY MONTH","salary deadline"], y=720)),
 *quiz("WHO DOES THE 7TH RULE COVER?", [["A","Only low earners"],["B","All employees"]],
      "Who does it cover? A or B?", "B. All employees, whatever their salary.", "B"),
 card("The old law applied only up to a wage limit. Now it covers everyone.", "NOW IT'S EVERYONE", "no wage limit", dict(kind="compare", cards=["Old law","Up to a limit","Code on Wages","Everyone"], y=600), char=None),
 rehook("But wait. Leaving your job? It's even faster.", "leaving? even faster", "m"),
 card("When you leave, wages due must be paid in two working days.", "WHEN YOU LEAVE", "2 working days", dict(kind="calendar", cal=["2","WORKING DAYS","final wages"], y=600), char="w", char_x=860),
 lst("If it's late, note the date, email HR politely, and keep your payslips and bank records.", "IF IT'S LATE", ["Note the date it arrived","Email HR, politely","Keep payslips + bank records"]),
 cta("Does your salary arrive on time? Comment yes or no. Follow HR Insider.", "ON TIME?", "Comment yes or no", "Always the 10th", "Same"),
])
S["pop_day17"]=dict(out="Day 17 - 2027 career reset.mp4", beats=[
 hook("New year. Five career moves for your first week back.", bg=BL, dark=True, l1="NEW YEAR.", l2="5 MOVES FOR WEEK 1", c2=Y, card=dict(kind="calendar", cal=["2","JANUARY","week one"], y=720)),
 *quiz("HOW MANY ARE HIRING NOW?", [["A","31% of employers"],["B","71% of employers"]],
      "How many Indian employers plan to hire this quarter? A or B?", "B. Seventy one percent. So be ready.", "B"),
 lst("One, add your wins to your resume. Two, refresh your LinkedIn headline. Three, pick one AI skill.", "WEEK 1, PART 1", ["Add 2026 wins, with numbers","Refresh your LinkedIn headline","Pick one AI skill to learn"]),
 rehook("But wait. Two more most people skip.", "two most people skip", "w"),
 lst("Four, check your UAN and PF nominee. Five, agree your goals with your manager, in writing.", "WEEK 1, PART 2", ["Check your UAN + PF nominee","Agree goals with your manager","Get them in writing"]),
 title("Small steps in January compound by December.", [["SMALL STEPS",[255,255,255]],["IN JANUARY.",[255,210,63]]], bg=BK, y=480, size=140, char="m", char_scale=0.7, cap_y=1000),
 cta("Which one are you doing first? Comment the number. Follow HR Insider.", "WHICH FIRST?", "Comment 1 to 5", "Number 1", "Number 4"),
])
for k,v in S.items(): json.dump(v, open(f"/root/chars/specs/{k}.json","w"), ensure_ascii=False, indent=1)
print(len(S))
