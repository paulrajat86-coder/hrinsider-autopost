"""26 Dec 2026, 1 PM reel: asked to resign. No quiz, payoff from second 3. Writes specs/pop_*.json."""
import json, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "specs")
YEL = [255, 210, 63]; BLUE = [27, 53, 214]; BLACK = [14, 14, 18]

resign = {"out": "26 Dec 1 PM - Resign today or we terminate you.mp4", "beats": [
    {"say": "Resign today, or we terminate you. Don't sign yet.",
     "scene": {"type": "hook", "bg": BLACK, "dark": True, "l1": "RESIGN OR BE FIRED?", "l2": "DON'T SIGN YET", "c2": YEL, "cap_y": 1560,
               "card": {"kind": "bubble", "from": "HR", "text": "Resign today, or we terminate you.", "who": "w", "y": 700}}},
    {"say": "Say this. I'm not resigning. Please share your decision in writing.",
     "scene": {"type": "card", "bg": YEL, "title": "SAY THIS", "sub": "word for word", "cap_y": 1500, "char": "m", "char_x": 860,
               "card": {"kind": "bubble", "from": "You", "text": "I'm not resigning. Please share your decision in writing.", "who": "m", "y": 560}}},
    {"say": "Why? Once you resign, it's presumed to be your choice.",
     "scene": {"type": "card", "bg": BLUE, "dark": True, "title": "WHY IT MATTERS", "sub": "who chose the exit?", "cap_y": 1500, "char": "m",
               "card": {"kind": "doc", "scale": 1.17, "title": "On paper", "rows": [["You resign", "Your choice"], ["They terminate", "Their decision"]], "hi": 0, "y": 560}}},
    {"say": "So a forced exit gets harder to challenge.",
     "scene": {"type": "card", "bg": BLACK, "dark": True, "title": "HARDER TO FIGHT", "sub": "after you sign", "cap_y": 1500, "char": "m", "char_x": 860,
               "card": {"kind": "quote", "text": "Building a strong legal case becomes more difficult.", "by": "KITU union, in Deccan Herald", "y": 560}}},
    {"say": "But wait. What if you already signed?",
     "scene": {"type": "rehook", "word": "WAIT.", "sub": "already signed?", "cap_y": 1050, "char": "w"}},
    {"say": "Object in writing, fast. Staying silent can weaken your case.",
     "scene": {"type": "card", "title": "EMAIL THIS", "sub": "if it's true, send it fast", "cap_y": 1500, "char": "w", "char_x": 840,
               "card": {"kind": "bubble", "from": "You", "text": "HR pressured me to resign on [date]. I did not choose this.", "who": "m", "y": 560}}},
    {"say": "Tonight, write down who said what, and when. Save your payslips and any messages. And ask a labour lawyer before you sign.",
     "scene": {"type": "list", "title": "DO THIS TONIGHT", "cap_y": 1300, "items": ["Note who said what, when", "Save payslips and messages", "Ask a labour lawyer"]}},
    {"say": "Has this happened to you, or a friend? Comment yes or no. Follow HR Insider.",
     "scene": {"type": "cta", "l1": "SEEN THIS HAPPEN?", "l2": "Comment yes or no", "word": "Yes, last year", "reply": "Save this", "cap_y": 1480}}]}

json.dump(resign, open(os.path.join(OUT, "pop_dec26_resign.json"), "w"), indent=1, ensure_ascii=False)
