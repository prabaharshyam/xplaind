"""Writes the title, description, chapters and tags for YouTube. python describe.py <lesson> <joined video> <lesson captions> <work folder> -> <joined video>.txt
Chapter times come from the joined video: where each part of the lesson starts, moved by the length of the opening and intro."""
import json, os, re, subprocess, sys
from join_times import caps, parts
L, OUT, V, D = sys.argv[1:5]; M = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lessons", L, "meta.json"), encoding="utf8")); P = json.load(open(f"{D}/plan.json")); front = P["front"]; end = P["end"] / 60
t = lambda s: f"{int(s) // 60:02d}:{int(s) % 60:02d}"; start = parts(L, caps(V)); ch = [("00:00", "Intro")] + [(t(front + (0 if k == "a" else start[k] - .5)), n) for k, n in M["chapters"].items()] + [(t(front + end), "Keep going: roadmaps, interview Q&As, projects")]
text = "\n\n".join([*M["about"], "What you'll learn:\n" + "\n".join("✓ " + x for x in M["learn"]), "Chapters:\n" + "\n".join(f"{a} {b}" for a, b in ch),
    f"Read this lesson, with practice and a quick check:\n{M['link']}", "Keep going on Xplaind: step-by-step roadmaps for AI roles, interview questions with model answers, guided projects, research papers, and an AI mock interview with a detailed report.\nhttps://xplaind.app",
    "I'm Shyam, and I work in AI. My mission is to make AI simple and less intimidating, and to help you move into an AI role. Subscribe to master AI, one lesson at a time.", " ".join(M["hashtags"])])
assert len(M["title"]) <= 100 and len(text) <= 5000 and len(",".join(M["tags"])) <= 500 and not re.search("[<>]", text + M["title"]); g = [int(a[:2]) * 60 + int(a[3:]) for a, _ in ch]; assert all(b - a >= 10 for a, b in zip(g, g[1:])), g
open(OUT[:-4] + ".txt", "w", encoding="utf8").write(f"TITLE\n{M['title']}\n\nDESCRIPTION\n{text}\n\nTAGS\n{', '.join(M['tags'])}\n"); print(len(M["title"]), "letters in the title,", len(text), "in the description")
