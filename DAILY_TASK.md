# Daily task: make and schedule tomorrow's HR Insider posts (Instagram + Facebook Page)

Runs every evening (scheduled Claude task). Nothing is scheduled until Rajat replies "ready", and then each post still needs their approval in Supermetrics.

0. **Already done?** If `content/<TOMORROW>/manifest.json` exists, that day is already made and scheduled: don't schedule it again. Just report that and stop.
1. **Setup:** `pip install -q playwright numpy` (Chrome and ffmpeg are already on the machine). Copy `fonts/*.ttf` to `~/.fonts/` and run `fc-cache -f`.
2. **Write** `content/<TOMORROW>/content.json` (tomorrow's date in IST), following the exact schema of `content/2026-12-18/content.json`, with the content rules below.
3. **Render:** `python scripts/render.py brand/config.json content/<TOMORROW>/content.json content/<TOMORROW>`. Look at post.jpg, story.jpg and two carousel slides to check nothing overflows; shorten text and re-render if it does.
4. **Log** the 4 topics in `topics_log.md`, then commit and push to `main`. Note the commit SHA.
5. **Preview, don't schedule yet:** post the previews and captions to Rajat in the thread and ask them to reply **ready** whenever they are free, any time until 8:30 AM IST. Nothing is sent to Supermetrics at this step.

## When Rajat replies "ready" (or "approve")
- Run `python scripts/schedule_plan.py <DATE> <SHA>` and make each printed manage_social_media call (Supermetrics): three for Instagram (ds_id IGI) and three for the Facebook Page "The HR Insider" (ds_id FB), same media and times, with Facebook captions pointing to Instagram. Leave out any piece whose time is less than 15 minutes away or already past, and say which.
- Send them all six approval links exactly as returned, grouped as Instagram and Facebook; they last about 30 minutes. If they miss them, they reply "ready" again and you make fresh calls for whatever is still unapproved (check with `status` on each approval_ref first, so nothing is scheduled twice).
- If they ask for changes first, edit `content.json`, re-render, push, and show the new previews.

## Content rules
- Audience: Indian working professionals, job seekers and freshers. Plain, friendly, confident English. Explain any jargon in one line.
- **Motion first (Rajat's standing preference):** reels and stories are motion-graphics videos with animated 3D characters, kinetic text and transitions (scripts/motion.py). Never use Rajat's photo. Set `reel.anim`, every reel scene `anim` and `story.anim` to a name from `assets/lottie/index.json` (Google Noto Animated Emoji, CC BY 4.0, credit is on every video).
- **Visual first:** every piece carries a large illustration and little text. Pick a fitting Fluent Emoji name (https://github.com/microsoft/fluentui-emoji, kebab-case, e.g. `briefcase`, `money-bag`, `handshake`) for `post.icon`, `carousel.icon`, every carousel slide `icon`, `story.icon`, `reel.icon` and every reel scene `icon`. The post has a one-line `sub` (≤ 12 words) instead of bullet points; the detail goes in the caption.
- Rotate pillars so the post, carousel and reel use different ones: Interviews, CTC & Payslips, Appraisals, Workplace Policies, Resignation & Notice, Leaves, Workplace Etiquette, Career Growth.
- Never repeat a topic in `topics_log.md`.
- Facts must be generally true and safe. No specific legal or tax figures unless certain and current; say "check your company policy" where rules differ. Never name real companies or people.
- Text must fit the templates: post title ≤ 7 words and sub ≤ 12 words; carousel title ≤ 9 words and exactly 5 slides (heading ≤ 5 words, body ≤ 10 words); story question ≤ 7 words with 2 short options; reel hook ≤ 8 words and exactly 3 scenes (heading ≤ 5 words, body ≤ 9 words). Wrap the key word of each title in <em></em>.
- Every caption ends with the YouTube line (youtube.com/@fluentin15, link in bio) and the Facebook line (The HR Insider, link in bio), then a save/share/comment prompt. 8 to 10 hashtags, starting with #HRInsider.
