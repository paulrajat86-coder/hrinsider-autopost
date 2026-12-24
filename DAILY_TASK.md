# Daily task: make and schedule tomorrow's HR Insider posts (Instagram + Facebook Page)

Runs every evening (scheduled Claude task). Nothing is scheduled until Rajat replies "ready", and then each post still needs their approval in Supermetrics.

0. **Already done?** If `content/<TOMORROW>/manifest.json` exists, that day is already made and scheduled: don't schedule it again. Just report that and stop.
0b. **Check the other content plan first.** Another thread runs a separate plan at 1 PM IST (23 to 30 Dec) and 7:30 PM IST (18 to 31 Jan): https://claude.ai/artifact/LQk6C1FFdJag18MZkW3H28, files in /mnt/project-files/hr-insider/plan-dec23-jan31/, plus evening reels in /mnt/project-files/hr-insider/hook-style-reels/captions_and_schedule.md (7:30 PM from 25 Dec). Before writing, list the live schedule in Supermetrics (manage_social_media status, state scheduled) and, from 29 Dec, in Buffer (list_posts; see /mnt/project-files/hr-insider/new-template-batch-dec/buffer_move_plan.md). Do not remind Rajat to subscribe to Supermetrics: Buffer replaces it from 29 Dec and read that plan. Never repeat its topics, and never put our posts within 30 minutes of its slots.
1. **Setup:** `pip install -q playwright numpy` (Chrome and ffmpeg are already on the machine). Copy `fonts/*.ttf` to `~/.fonts/` and run `fc-cache -f`.
2. **Write** `content/<TOMORROW>/content.json` (tomorrow's date in IST), following the exact schema of `content/2026-12-18/content.json`, with the content rules below.
3. **Render:** `python scripts/render.py brand/config.json content/<TOMORROW>/content.json content/<TOMORROW>`. Look at post.jpg, story.jpg and two carousel slides to check nothing overflows; shorten text and re-render if it does.
4. **Log** the 4 topics in `topics_log.md`, then commit and push to `main`. Then run `scripts/publish_media.sh <DATE>`: it pushes that day's media to its own small branch and prints the SHA to use for the media links (the file CDN refuses snapshots over 50 MB, so never use the `main` SHA for media).
5. **Preview, don't schedule yet:** post the previews and captions to Rajat in the thread and ask them to reply **ready** whenever they are free, any time until 8:30 AM IST. Nothing is sent to Supermetrics at this step.

## When Rajat replies "ready" (or "approve")
- Run `python scripts/schedule_plan.py <DATE> <SHA>` and make each printed manage_social_media call (Supermetrics): three for Instagram (ds_id IGI) and three for the Facebook Page "The HR Insider" (ds_id FB), same media and times, with Facebook captions pointing to Instagram. Leave out any piece whose time is less than 15 minutes away or already past, and say which.
- Send them all six approval links exactly as returned, grouped as Instagram and Facebook; they last about 30 minutes. If they miss them, they reply "ready" again and you make fresh calls for whatever is still unapproved (check with `status` on each approval_ref first, so nothing is scheduled twice).
- If they ask for changes first, edit `content.json`, re-render, push, and show the new previews.

## Content rules
- Audience: Indian working professionals, job seekers and freshers. Plain, friendly, confident English. Explain any jargon in one line.
- **Standing style (approved by Rajat, 16 Dec 2026): agency motion graphics, no emojis anywhere.** Everything is built by `scripts/motion2.py` (render with `python3 scripts/render.py brand/config.json content/<date>/content.json content/<date>`): masked kinetic type with yellow highlight bars, parallax grid and glows, 3D-tilted white UI mockups (chat, offer/table card, email with optional WAIT stamp, checklist), animated cursor and typing, layered diagonal wipes, keyhole logo sting, original music plus synced original sound effects (scripts/sfx.py). Never use emojis (not in visuals, not in captions), cartoon characters or stock illustrations, and never Rajat's photo. Copy `content/2026-12-20/content.json` as the schema reference:
  - `post`: `pillar`, `title_lines` (3–4 short lines, one `[[highlight]]` word), `sub` (≤ 14 words), `mock` (one UI mockup), `caption`, `hashtags`.
  - `carousel`: `pillar`, `title_lines`, 5 `slides` each with `h_lines` (≤ 15 chars per line, one `[[highlight]]`) and `b` (one short sentence).
  - `story` (8 s video plus still): `kicker`, `q_lines` (≤ 15 chars per line), 2 `options`, `cta` (≤ 32 chars).
  - `reel` (~23 s): `pillar`, `hook_lines` (≤ 11 chars per line), `hook_sub`, `step_label` (e.g. Mistake, Tip, Rule), 3 `scenes` each with `h_lines`, `fix` (≤ 14 words) and a `mock`. Mock types: `chat` {from, q, a}, `offer` {title, rows [[label, value, false|true|"tag text"]], tag}, `email` {to, subject, button, typed, stamp ("" to hide)}, `list` {title, items, cross}. Vary the mockups across the day.
  - After rendering, check frames from the reel and the stills with an ffmpeg contact sheet before sending the preview. Text must never overflow or overlap.
- Rotate pillars so the post, carousel and reel use different ones: Interviews, CTC & Payslips, Appraisals, Workplace Policies, Resignation & Notice, Leaves, Workplace Etiquette, Career Growth.
- Never repeat a topic in `topics_log.md`.
- Facts must be generally true and safe. No specific legal or tax figures unless certain and current; say "check your company policy" where rules differ. Never name real companies or people.
- Text must fit the templates: post title ≤ 8 words and sub ≤ 14 words; carousel title ≤ 9 words and exactly 5 slides (heading ≤ 5 words, body ≤ 10 words); story question ≤ 7 words with 2 short options; reel hook ≤ 8 words and exactly 3 scenes (heading ≤ 5 words, fix ≤ 14 words). Mark the key word of each title with [[double brackets]].
- **AI disclosure (Rajat's standing rule, 16 Dec 2026):** every post, carousel, story and reel carries the "Made with AI" badge on the visual (built into motion2). Rajat does not want an AI line in the captions. Supermetrics can't set Meta's own AI info label for Instagram or Facebook.
- Every caption ends with the YouTube line (youtube.com/@fluentin15, link in bio) and the Facebook line (The HR Insider, link in bio), then a save/share/comment prompt. 8 to 10 hashtags, starting with #HRInsider.
