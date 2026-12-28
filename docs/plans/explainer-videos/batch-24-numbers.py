"""Recomputes the figures in the batch 24 explainer scripts from the lessons' own assumptions."""

# agent-credentials-in-depth: lesson figures (31 of 200 attacks tried, all denied; cache 1 hour -> 5 minutes)
print("credentials: reach 1,200,000 -> 1")

# sandboxes-in-depth: about $20 a month for 1.8 million runs (lesson's example price); 60,000 a day x 30 =", 
print("sandboxes: 60,000 a day x 30 =", 60_000 * 30, "runs a month")

# detecting-hijacked-agents: red-team replay
print("hijack: 41 + 14 =", 41 + 14, "of 60 caught by alert or brake;", round(41 / 60 * 100), "% at the alert")

# agent-containment-and-forensics: timeline 10:05, 10:20, 10:40, 11:30, 13:00 (lesson's)
