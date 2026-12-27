"""23-24 Dec 2026, 1 PM reels. Conflict line first, payoff from second 3. Writes specs/pop_*.json."""
import json, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "specs")
YEL = [255, 210, 63]; BLUE = [27, 53, 214]; BLACK = [14, 14, 18]; WHITE = [255, 255, 255]

pip = {"out": "23 Dec 1 PM - Put on a PIP, first 24 hours.mp4", "beats": [
    {"say": "HR just put you on a P.I.P. Don't reply yet.", "cap": "HR just put you on a PIP. Don't reply yet.",
     "scene": {"type": "hook", "bg": BLACK, "dark": True, "l1": "HR PUT YOU ON A PIP", "l2": "DON'T REPLY YET", "c2": YEL, "cap_y": 1560,
               "card": {"kind": "bubble", "from": "HR", "text": "We're placing you on a performance improvement plan. Please sign today.", "who": "w", "y": 700}}},
    {"say": "First, read the line above the signature. Does it say received, or I agree?",
     "scene": {"type": "card", "title": "1. READ THIS LINE", "sub": "before you sign", "cap_y": 1500, "char": "m",
               "card": {"kind": "doc", "scale": 1.17, "title": "Improvement plan (sample)", "rows": [["Goal", "Improve quality"], ["Review date", "Not set"], ["Signing means", "Received? Agree?"]], "hi": 2, "y": 540}}},
    {"say": "Ask to sign only for receipt.",
     "scene": {"type": "card", "bg": YEL, "title": "SAY THIS", "sub": "word for word", "cap_y": 1500, "char": "m", "char_x": 860,
               "card": {"kind": "bubble", "from": "You", "text": "I'm signing to confirm I received this.", "who": "m", "y": 560}}},
    {"say": "Second, turn vague goals into numbers. How many, and by when?",
     "scene": {"type": "card", "bg": BLUE, "dark": True, "title": "2. GET NUMBERS", "sub": "how many, by when", "cap_y": 1500, "char": "m",
               "card": {"kind": "doc", "scale": 1.17, "title": "Example: vague goal, fixed", "rows": [["They wrote", "Improve quality"], ["You ask for", "Under 2 errors a week"], ["By when", "31 January"]], "hi": 1, "y": 540}}},
    {"say": "But wait. What if the plan is really an exit?",
     "scene": {"type": "rehook", "word": "WAIT.", "sub": "is it really an exit?", "cap_y": 1050, "char": "w"}},
    {"say": "Ask what passing looks like. If nobody can answer, start your job search quietly.",
     "scene": {"type": "card", "title": "ASK THIS", "sub": "then watch the answer", "cap_y": 1500, "char": "w", "char_x": 840,
               "card": {"kind": "bubble", "from": "You", "text": "What exactly would passing this plan look like?", "who": "m", "y": 560}}},
    {"say": "Tonight, email the goals back to HR. Ask for weekly check-ins. And list your past ratings and wins.",
     "scene": {"type": "list", "title": "DO THIS TONIGHT", "cap_y": 1300, "items": ["Email the goals back to HR", "Ask for weekly check-ins", "List past ratings and wins"]}},
    {"say": "Save this. On Friday, I'll post the exact email to copy. Follow HR Insider.",
     "scene": {"type": "cta", "l1": "SAVE THIS", "l2": "Email to copy: Friday", "word": "Needed this today", "reply": "Stay calm", "cap_y": 1480}}]}

Q = {"type": "quiz", "q": "WHO SETS YOUR HIKE?", "cap_y": 1560, "opts": [["A", "Company profit"], ["B", "Only your manager"], ["C", "A budget set first"]]}
tax = {"out": "24 Dec 1 PM - Tax cut for companies, hike for you.mp4", "beats": [
    {"say": "Company tax fell from thirty percent to twenty two. Did your salary go up?", "cap": "Company tax fell from 30% to 22%. Did your salary go up?",
     "scene": {"type": "hook", "bg": BLUE, "dark": True, "l1": "COMPANY TAX WENT DOWN", "l2": "DID YOUR PAY GO UP?", "c2": YEL, "cap_y": 1560,
               "card": {"kind": "compare", "cards": ["Base rate before Sept 2019", "30%", "Base rate after", "22%"], "y": 690}}},
    {"say": "The Prime Minister asked industry the same question last month.",
     "scene": {"type": "card", "title": "THE PM ASKED", "sub": "industry leaders", "cap_y": 1500,
               "card": {"kind": "quote", "text": "Has the industry increased hiring or increased salaries of employees?", "by": "PM Modi, FICCI, 19 Nov 2026", "y": 580}}},
    {"say": "So what sets your hike? A, B, or C?", "gap": 1.2, "scene": {**Q, "q": "WHAT SETS YOUR HIKE?", "timer": True}},
    {"say": "Usually C. Companies set a hike budget first, then split it.",
     "scene": {**Q, "q": "WHAT SETS YOUR HIKE?", "reveal": "C", "stamp": "IT'S C"}},
    {"say": "For twenty twenty seven, that's nine percent on average.", "cap": "For 2027, that's 9% on average.",
     "scene": {"type": "stat", "bg": BLACK, "title": "AVERAGE HIKE, 2027", "count": [0, 9], "fmt": "{}%", "sub": "projected across 1,646 companies", "src": "Source: Marsh survey, Dec 2026", "char": "m", "cap_y": 1560}},
    {"say": "But wait. Average doesn't mean you.",
     "scene": {"type": "rehook", "word": "WAIT.", "sub": "average isn't you", "cap_y": 1050, "char": "w"}},
    {"say": "Same budget, two people. If one gets twelve, the other gets six.", "cap": "Same budget, two people. If one gets 12%, the other gets 6%.",
     "scene": {"type": "card", "title": "SAME 9% BUDGET", "sub": "example: equal salaries", "cap_y": 1500, "char": "m",
               "card": {"kind": "compare", "cards": ["Your teammate", "12%", "You", "6%"], "y": 600}}},
    {"say": "So move before ratings are final. Send your wins, with numbers. Ask where your rating stands. And ask the pay range for your role.",
     "scene": {"type": "list", "title": "BEFORE RATINGS LOCK", "cap_y": 1300, "items": ["Send wins, with numbers", "Ask where your rating stands", "Ask your role's pay range"]}},
    {"say": "Did your last hike beat nine percent? Comment yes or no. Follow HR Insider.", "cap": "Did your last hike beat 9%? Comment yes or no. Follow HR Insider.",
     "scene": {"type": "cta", "l1": "DID YOU BEAT 9%?", "l2": "Comment yes or no", "word": "No, got 6%", "reply": "Same here", "cap_y": 1480}}]}

for n, s in [("dec23_pip", pip), ("dec24_taxhike", tax)]:
    json.dump(s, open(os.path.join(OUT, f"pop_{n}.json"), "w"), indent=1, ensure_ascii=False)
