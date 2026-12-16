# Daily task: make and schedule tomorrow's HR Insider posts

Runs every evening (scheduled Claude task). Posts go live only after Rajat approves them in Supermetrics.

0. **Already done?** If `content/<TOMORROW>/manifest.json` exists, that day is already made and scheduled: don't schedule it again. Just report that and stop.
1. **Setup:** `pip install -q playwright numpy` (Chrome and ffmpeg are already on the machine). Copy `fonts/*.ttf` to `~/.fonts/` and run `fc-cache -f`.
2. **Write** `content/<TOMORROW>/content.json` (tomorrow's date in IST), following the exact schema of `content/2026-12-17/content.json`, with the content rules below.
3. **Render:** `python scripts/render.py brand/config.json content/<TOMORROW>/content.json content/<TOMORROW>`. Look at post.jpg, story.jpg and two carousel slides to check nothing overflows; shorten text and re-render if it does.
4. **Log** the 4 topics in `topics_log.md`, then commit and push to `main`. Note the commit SHA.
5. **Schedule:** `python scripts/schedule_plan.py <TOMORROW> <SHA>` prints three manage_social_media calls (Supermetrics). Make each call exactly as printed. Each returns an approval link; nothing posts until Rajat approves it.
6. **Report:** end with the three approval links, the four topics, and anything that failed. Keep it short; this summary is what Rajat receives.

## Content rules
- Audience: Indian working professionals, job seekers and freshers. Plain, friendly, confident English. Explain any jargon in one line.
- Rotate pillars so the post, carousel and reel use different ones: Interviews, CTC & Payslips, Appraisals, Workplace Policies, Resignation & Notice, Leaves, Workplace Etiquette, Career Growth.
- Never repeat a topic in `topics_log.md`.
- Facts must be generally true and safe. No specific legal or tax figures unless certain and current; say "check your company policy" where rules differ. Never name real companies or people.
- Text must fit the templates: post title ≤ 6 words and 3 points ≤ 12 words each; carousel title ≤ 10 words and exactly 5 slides (heading ≤ 5 words, body ≤ 22 words); story question ≤ 8 words with 2 short options; reel hook ≤ 8 words and exactly 3 scenes (heading ≤ 6 words, body ≤ 18 words). Wrap the key word of each title in <em></em>.
- Every caption ends with the YouTube line (youtube.com/@fluentin15, link in bio) and the Facebook line (The HR Insider, link in bio), then a save/share/comment prompt. 8 to 10 hashtags, starting with #HRInsider.
