import json, os
S = [
 dict(bg="k", html="""<h1>HR put you on a <span class=hl>PIP?</span></h1><h2 style="margin-top:26px">Copy this email.</h2>
<div class=card style="width:600px"><p class=sm>To: HR, Manager</p><p style="font-size:38px"><b>PIP discussion: confirming next steps</b></p></div><img class=p src="{MAN}" style="height:760px;right:-70px;z-index:-0">"""),
 dict(bg="c", next="Why it works", html="""<h2>The full email</h2><div class=card style="margin-top:26px;padding:34px 40px">
<p class=sm>Subject: <b>PIP discussion: confirming next steps</b></p><p style="margin-top:16px;font-size:41px">Hi [Name],<br>I confirm I <span class=mark>received</span> the plan on [date], and I want to meet its goals. Please confirm:</p>
<ol style="margin:10px 0"><li style="font-size:41px">The exact target and date for each goal</li><li style="font-size:41px">How it will be measured, and by whom</li><li style="font-size:41px">A weekly 30-minute check-in</li><li style="font-size:41px">The support I'll get: [training, tools]</li></ol>
<p style="font-size:41px">Please also consider my earlier feedback: [rating, client praise].<br>Could you reply by [date]?<br>Thanks, [Your name]</p></div><p style="margin-top:26px;font-size:41px">Screenshot this slide. Fill in the brackets.</p>"""),
 dict(bg="y", html="""<h2>"Received" is not<br>"I agree"</h2><div class=card><p class="lab r">DON'T WRITE</p><p>"I accept all the feedback in this plan."</p></div>
<div class=card><p class="lab g">WRITE</p><p>"I confirm I received the plan on [date]."</p></div><p style="margin-top:44px">Read the line above the signature too. Ask to sign only for receipt.</p>"""),
 dict(bg="b", html="""<h2>Turn vague goals<br>into <span class=hl>numbers</span></h2><div class=card><p class="lab r">VAGUE</p><p>"Improve your communication."</p><p class="lab g" style="margin-top:26px">CLEAR</p><p>"Send an update every Friday."</p></div>
<div class=card><p class="lab r">VAGUE</p><p>"Improve quality."</p><p class="lab g" style="margin-top:26px">CLEAR</p><p>"Under 2 errors a week by 31 Jan."</p></div>"""),
 dict(bg="c", html="""<h2>After every check-in,<br>send <span class=hl>2 lines</span></h2><div class=card><p class=lab>COPY THIS</p><p>"Thanks for today. We agreed that [goal&nbsp;1] is on track and [goal&nbsp;2] needs [action] by [date]. Please correct me if I've missed anything."</p></div>
<p style="margin-top:44px">Now both sides have the same record of your progress.</p>"""),
 dict(bg="k", html="""<h2>Keep these <span class=hl>out</span><br>of the email</h2><div class=card><p><b class=r>&times;</b>&nbsp; "This is unfair and you know it."</p></div><div class=card><p><b class=r>&times;</b>&nbsp; "Fine, I'll resign."</p></div><div class=card><p><b class=r>&times;</b>&nbsp; Names of colleagues who "do worse"</p></div>
<p style="margin-top:44px">Disagree with a fact? Correct it with a date or a number.</p>"""),
 dict(bg="y", html="""<h2>Save this before<br>you need it</h2><p style="margin-top:30px;width:560px">Send it to a friend who's on a PIP right now.</p><div class=card style="width:600px;padding:36px 40px"><p><b style="font-size:36px">Follow @hrinsider.official</b></p><p class=sm>Salary, appraisals, layoffs, BGV</p></div>
<p style="margin-top:34px;font-size:28px;width:480px">General information, not legal advice. Follow your company's data and email rules.</p><img class=p src="{WOMAN}" style="height:830px;right:-40px">"""),
]
json.dump({"slides": S}, open(os.path.join(os.path.dirname(__file__), "dec25_pip_email.json"), "w"), indent=1, ensure_ascii=False)
