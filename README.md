# HR Insider auto-poster

Daily Instagram content for @hrinsider.official: feed post (9:00 AM IST), story (12:30 PM), carousel (5:00 PM), reel (8:00 PM).

1. A scheduled Claude task writes `content/<date>/content.json` each morning (see `GENERATE.md`).
2. **Render daily content** turns it into branded images and a reel with original music, then opens a *Review* issue.
3. Comment **approve** on the issue (or `approve post reel`, `skip story`). Nothing posts without approval.
4. **Publish to Instagram** posts each approved piece at its time and comments the live link on the issue.
5. **Refresh Instagram token** keeps the access token alive (stored encrypted in `token.enc`).

Secrets: `IG_TOKEN` (Instagram access token), `TOKEN_KEY` (random key for token.enc).
Fonts: Space Grotesk and Inter, SIL Open Font License (see `fonts/`).
