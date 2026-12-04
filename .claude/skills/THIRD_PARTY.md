# Third-party agent skills for short-form video

Copied on 2026-12-04 from the Zaiphr Labs repository (`.claude/skills/`, where they were installed
and reviewed on 2026-11-27) so Xplaind's Instagram reels pipeline (`marketing/reels/`) can use them.
The Zaiphr review found no network calls, credential access or prompt-injection text; bundled
scripts only inspect local files (ffprobe, Playwright screenshots, text analysis).

| Skills | Source | License |
|---|---|---|
| remotion-* (13 copied; `remotion-best-practices` was already here and is kept as it was) | https://github.com/remotion-dev/skills (official, by the Remotion team) | Remotion's terms. Rendering with Remotion needs a company license for companies of 4+ people: https://www.remotion.dev/license |
| short-form-video, caption-animation | https://github.com/iart-ai/tiktok-video-skills | MIT (LICENSE in each folder) |
| ig-* (13: audit, caption, carousel, comment, dm, human, plan, profile, reel, reply, repurpose, story, viral) | https://github.com/Jakeschincariol/instagram-agent-skill | MIT (LICENSE in each folder) |
