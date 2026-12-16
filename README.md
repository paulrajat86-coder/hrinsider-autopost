# HR Insider auto-poster

Daily Instagram content for @hrinsider.official: feed post 9:00 AM, story 12:30 PM, carousel 5:00 PM, reel 8:00 PM (IST).

Each evening a scheduled Claude task follows `DAILY_TASK.md`: it writes the next day's content, renders branded
posters, carousels, a motion story and a reel in the agency motion style (`scripts/motion2.py`, original music
and sound effects from `scripts/music.py` and `scripts/sfx.py`, no emojis), pushes them here, and schedules them
on Instagram through Supermetrics. Every post waits for Rajat's approval in Supermetrics before it goes live.

This repository is public because Instagram downloads media from public links (served via jsDelivr).
Fonts: Space Grotesk and Inter, SIL Open Font License (see `fonts/`).
