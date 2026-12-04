"""
Xplaind season 1 captions: one per reel, the reel carries the hook, the first line survives the
"... more" cut, one ask, the reel's list repeated in text so the save is useful later, search
phrases written into the body, at most five hashtags. Run through ig-human before use.

    python3 marketing/reels/s1/post.py      # lints every caption with ig-caption/caption.py

Captions are written after the owner approves the plan (IG-1).
"""
TAGS = {
    "BASICS": "#LearnAI #AIExplained #ArtificialIntelligence #AIForBeginners #Xplaind",
    "PROMPTS": "#PromptEngineering #ChatGPTPrompts #AITools #StudyWithAI #Xplaind",
    "CAREER": "#AICareer #FreshersJobs #PlacementPrep #AIJobsIndia #Xplaind",
    "BUILD": "#BuildWithAI #PythonForAI #AIProjects #LearnToCode #Xplaind",
}

# n: (caption body, "search phrase 1,search phrase 2", pillar[, custom hashtags])
CAPTIONS = {}

def full(n):
    e = CAPTIONS[n]
    tags = e[3] if len(e) > 3 else TAGS[e[2]]
    return f"{e[0]}\n\n{tags}"


if __name__ == "__main__":
    import pathlib
    import subprocess
    import tempfile

    lint = pathlib.Path(__file__).resolve().parents[3] / ".claude/skills/ig-caption/caption.py"
    for n in sorted(CAPTIONS):
        text = full(n)
        assert "—" not in text and "–" not in text, f"dash in {n}"
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as f:
            f.write(text)
        r = subprocess.run(["python3", str(lint), f.name, "--keywords", CAPTIONS[n][1]], capture_output=True, text=True)
        v = [x.strip() for x in r.stdout.splitlines() if ("FAIL" in x or "WARN" in x or "VERDICT" in x)]
        print(f"{n:>2}: {len(text):4d} | " + " | ".join(v[-5:]))
