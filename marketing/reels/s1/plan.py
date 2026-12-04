"""
Xplaind season 1: 30 reels, 50 to 60 seconds, one a day from Monday 7 Dec 2026 (start date to be
confirmed by the owner). Built the way Zaiphr Labs season 2 was: same beat format, same renderer.

Formats picked from research (Dec 2026) on what earns saves, sends and completions for AI-education
reels: numbered listicles with a visible chapter counter, copy-this prompts, fill-in templates,
step-by-step walkthroughs, myth vs fact, decision frameworks, "explained in 60 seconds" concept
breakdowns and before/after. Every reel ends on one ask.

Audience: students, freshers and working professionals in India learning AI. Plain English, every
term explained the first time it appears, Indian examples where natural.

Each reel has 3 to 5 hook options, each tagged with its formula number from
.claude/skills/ig-reel/hooks.json. `python3 plan.py` scores them with the ig-reel scorer and keeps
the best one. The first frame is the hook card.

Each beat: vo (spoken), on (on-screen headline, 6 words max, "" keeps the previous one),
viz (the animated motif on the stage) and optional ch (chapter number for the progress rail).

Honesty rules: no invented stats, results or testimonials. Named books, papers, courses and tools
are real and listed in `sources`. Illustrative numbers carry "eg": True, which renders an
"Example numbers" tag. No prices or free-tier limits are stated in any reel (they change; RM-6).
Xplaind itself is never called "free" (SE-8) and the voice is calm: no hype, no exclamation marks.
"""
import datetime
import pathlib
import sys

START = datetime.date(2026, 12, 7)  # next Monday; owner to confirm

PILLARS = {"BASICS": "AI basics explained", "PROMPTS": "Prompts & tools", "CAREER": "AI career & study", "BUILD": "Build with AI"}


def B(vo, on, viz, ch=None):
    b = {"vo": vo, "on": on, "viz": viz}
    if ch:
        b["ch"] = ch
    return b


def end(cta, kind="save"):
    return {"m": "end", "cta": cta, "kind": kind}


def H(formula, spoken, onscreen, promise):
    return {"formula": formula, "spoken": spoken, "onscreen": onscreen, "promise": promise}


# Hook formula names, from .claude/skills/ig-reel/hooks.json
FORMULAS = {
    2: "Negative command", 3: "Nobody tells you", 5: "Time collapse", 7: "Wrong way, right way", 9: "The steal",
    10: "If this, then watch", 11: "Numbered with a favourite", 12: "The objection", 13: "Before and after",
    14: "The callout", 16: "The verbatim question", 17: "Head to head", 18: "Cold open demo", 20: "Permission",
    22: "Contrarian flip", 24: "The reveal", 26: "The superlative",
}

STACK = ["Python basics", "Data + statistics", "Machine learning", "LLMs + prompting", "RAG + agents", "Projects + interviews"]
LOOP = ["Read the goal", "Plan a step", "Use a tool", "Check the result"]

REELS = [
    # 1 ─────────────────────────────────────────────────────────────────────────
    dict(
        title="ChatGPT explained in 60 seconds", pillar="BASICS", fmt="Explained in 60 seconds", chapters=4,
        hooks=[
            H(3, "Nobody tells you this about ChatGPT. It doesn't look up answers. It predicts them, one word at a time.", "IT PREDICTS. IT DOESN'T KNOW.", "How it really works, in 4 steps"),
            H(16, "\"How does ChatGPT actually know things?\" Here's the honest answer in 60 seconds.", "HOW DOES CHATGPT KNOW THINGS?", "The 60-second answer"),
            H(24, "This is what's really happening when you press enter on ChatGPT.", "WHAT HAPPENS WHEN YOU PRESS ENTER", "4 steps, in order"),
        ],
        beats=[
            B("Step one. Your message is cut into small pieces called tokens. A token is a word or part of a word.", "1. CUT INTO TOKENS",
              {"m": "chunks", "doc": "Explain UPI to my dad", "n": 6}, 1),
            B("Step two. Each token becomes a list of numbers, so the model can do maths on meaning.", "2. WORDS BECOME NUMBERS",
              {"m": "formula", "parts": ["\"UPI\"", "→", "[0.12, -0.8, 0.33 ...]"]}, 2),
            B("Step three. The model looks at all of them together, and scores every possible next token.", "3. SCORE EVERY NEXT WORD",
              {"m": "bars", "bars": [["payments", 62], ["apps", 21], ["banks", 9]], "unit": "%", "highlight": 0, "eg": True}, 3),
            B("Step four. It picks one, adds it to the text, and repeats. Hundreds of times, in a few seconds.", "4. PICK, ADD, REPEAT",
              {"m": "loops", "labels": ["Read text", "Score words", "Pick one", "Add it"], "active": 3}, 4),
            B("That's why it can sound sure and still be wrong. It writes what is likely, not what is checked.", "LIKELY IS NOT CHECKED",
              {"m": "vs", "left": ["Likely", "what it writes"], "right": ["True", "what you check"], "win": "right"}),
            B("So use it to draft and explain, and check facts that matter.", "DRAFT WITH IT. CHECK FACTS.",
              {"m": "check", "items": ["Draft emails", "Explain concepts", "Check facts yourself"], "done": 3}),
            B("Follow for one AI idea explained simply, every day.", "", end("Follow for daily AI", "follow")),
        ],
        sources=["Vaswani et al., Attention Is All You Need (2017), arxiv.org/abs/1706.03762",
                 "3Blue1Brown, Neural networks series, chapter on large language models (youtube.com/@3blue1brown)"],
    ),
    # 2 ─────────────────────────────────────────────────────────────────────────
    dict(
        title="5 prompts for placement prep", pillar="PROMPTS", fmt="Copy-this prompts", chapters=5,
        hooks=[
            H(9, "Steal these five prompts for placement season. Copy them word for word.", "5 PLACEMENT PROMPTS. COPY THESE.", "#4 is the one nobody uses"),
            H(11, "Five AI prompts for placement prep. Number four is the one nobody uses.", "5 PROMPTS FOR PLACEMENTS", "#4 is the one nobody uses"),
            H(14, "Final year students, this is the prep you've been ignoring. Five prompts.", "FINAL YEARS, COPY THESE 5", "Word for word"),
        ],
        beats=[
            B("Prompt one, the job decoder. Paste a job description and ask: list the five skills this role tests most, and how each is tested in interviews.",
              "1. THE JOB DECODER", {"m": "prompt", "label": "Prompt 1 · Job decoder", "text": "List the 5 skills this role tests most, and how each one is tested in interviews."}, 1),
            B("Prompt two, the project explainer. Explain my project to a non-technical HR in three sentences: the problem, what I built, the result.",
              "2. THE PROJECT EXPLAINER", {"m": "prompt", "label": "Prompt 2 · Project explainer", "text": "Explain my project to a non-technical HR in 3 sentences: the problem, what I built, the result."}, 2),
            B("Prompt three, the mock interviewer. Ask me one interview question at a time for this role. Wait for my answer, then score it out of ten.",
              "3. THE MOCK INTERVIEWER", {"m": "prompt", "label": "Prompt 3 · Mock interviewer", "text": "Ask me one interview question at a time for this role. Wait for my answer, then score it out of 10."}, 3),
            B("Prompt four, the one nobody uses. The weak spot finder. Based on my answers so far, what are my three weakest topics, and what should I revise first?",
              "4. THE WEAK SPOT FINDER", {"m": "prompt", "label": "Prompt 4 · Weak spot finder", "text": "Based on my answers so far, what are my 3 weakest topics, and what should I revise first?"}, 4),
            B("Prompt five, the HR round. Give me three honest ways to answer: why should we hire you, using only my real experience.",
              "5. THE HR ROUND", {"m": "prompt", "label": "Prompt 5 · HR round", "text": "Give me 3 honest ways to answer 'Why should we hire you?' using only my real experience."}, 5),
            B("Use your real details every time. A generic prompt gives you a generic answer.", "REAL DETAILS IN, REAL ANSWERS OUT",
              {"m": "vs", "left": ["Generic prompt", "generic answer"], "right": ["Your details", "your answer"], "win": "right"}),
            B("Save this for placement season, and send it to your study group.", "", end("Save the 5 prompts")),
        ],
        sources=[],
    ),
    # 3 ─────────────────────────────────────────────────────────────────────────
    dict(
        title="AI engineer roadmap from zero", pillar="CAREER", fmt="Step-by-step roadmap", chapters=6, xplaind="/roadmap/ai-engineer",
        hooks=[
            H(10, "If you're starting AI from zero in 2027, follow this order. Six stages.", "AI FROM ZERO: THE ORDER", "Stage 5 is where jobs are"),
            H(2, "Stop starting AI with a random course. Follow this order instead.", "STOP STARTING WITH RANDOM COURSES", "6 stages, in order"),
            H(7, "You're learning AI in the wrong order, and it's not your fault. Here's the right one.", "YOU'RE LEARNING AI OUT OF ORDER", "The right order, 6 stages"),
            H(20, "You don't need a maths degree to become an AI engineer. You need this order.", "NO MATHS DEGREE NEEDED", "6 stages, in order"),
        ],
        beats=[
            B("Stage one. Python basics. Variables, loops, functions, and reading a file. Four to six weeks.", "1. PYTHON BASICS",
              {"m": "stack3d", "layers": STACK, "active": 0}, 1),
            B("Stage two. Data and statistics. Pandas tables, averages, and how to spot a misleading chart.", "2. DATA + STATISTICS",
              {"m": "stack3d", "layers": STACK, "active": 1}, 2),
            B("Stage three. Machine learning. How a model learns from examples, and how you test it honestly.", "3. MACHINE LEARNING",
              {"m": "stack3d", "layers": STACK, "active": 2}, 3),
            B("Stage four. Large language models. Tokens, prompts, and calling a model from your own code.", "4. LLMs + PROMPTING",
              {"m": "stack3d", "layers": STACK, "active": 3}, 4),
            B("Stage five. RAG and agents. Making AI answer from your documents, and use tools. This is where most AI engineering jobs sit today.", "5. RAG + AGENTS",
              {"m": "stack3d", "layers": STACK, "active": 4}, 5),
            B("Stage six. Two or three real projects you can explain, then interview practice.", "6. PROJECTS + INTERVIEWS",
              {"m": "stack3d", "layers": STACK, "active": 5}, 6),
            B("Skip a stage and you'll feel it later. Most people jump straight to stage five.", "DON'T SKIP STAGES",
              {"m": "strike", "text": "Start with agents"}),
            B("The full roadmap, with a lesson for every step, is on xplaind.in.", "THE FULL MAP: XPLAIND.IN",
              {"m": "stack3d", "layers": STACK, "active": -1, "glow": [0, 4]}),
            B("Save this, and open the AI engineer roadmap at xplaind.in.", "", end("Roadmap at xplaind.in", "visit")),
        ],
        sources=["Xplaind AI engineer roadmap, xplaind.in/roadmap/ai-engineer"],
    ),
    # 4 ─────────────────────────────────────────────────────────────────────────
    dict(
        title="Call an AI model from Python in 5 steps", pillar="BUILD", fmt="Build it in 5 steps", chapters=5,
        hooks=[
            H(18, "Watch what ten lines of Python can do. Your first AI app, in five steps.", "YOUR FIRST AI APP: 5 STEPS", "Step 4 keeps your key safe"),
            H(20, "You don't need a big project to start building with AI. You need ten lines of Python.", "10 LINES. YOUR FIRST AI APP.", "5 steps, start to finish"),
            H(5, "Your first AI app used to feel like a month of work. It's an evening, in five steps.", "FIRST AI APP IN ONE EVENING", "5 steps, start to finish"),
        ],
        beats=[
            B("Step one. Install Python and open a terminal. Make a new folder for the project.", "1. PYTHON + A FOLDER",
              {"m": "terminal", "lines": ["$ mkdir first-ai-app", "$ cd first-ai-app", "$ python3 --version", "  Python 3.12"]}, 1),
            B("Step two. Get an API key from a model provider. An API key is a password that lets your code use their model.", "2. GET AN API KEY",
              {"m": "rules", "items": ["One key per project", "Never paste it in code", "Set a spending limit"], "active": 0}, 2),
            B("Step three. Install the provider's Python library with pip.", "3. INSTALL THE LIBRARY",
              {"m": "terminal", "lines": ["$ pip install <provider-sdk>", "  Successfully installed"]}, 3),
            B("Step four. Store the key in an environment variable, not in your code. That's how keys leak on GitHub.", "4. KEY IN ENV, NOT CODE",
              {"m": "vs", "left": ["In your code", "leaks on GitHub"], "right": ["In .env", "stays private"], "win": "right"}, 4),
            B("Step five. Send a message, print the reply. Ask it to explain recursion with a cricket example.", "5. SEND, PRINT, DONE",
              {"m": "terminal", "lines": ["$ python3 app.py", "> Explain recursion with cricket", "  Think of a run-out review that", "  replays the clip inside itself..."]}, 5),
            B("Now change one thing at a time. The prompt, the model, then add a loop so it remembers the chat.", "THEN CHANGE ONE THING",
              {"m": "list", "items": ["Change the prompt", "Try another model", "Add chat memory"], "active": -1}),
            B("Save this, and build it this weekend.", "", end("Save the 5 steps")),
        ],
        sources=["Xplaind lesson: Your first LLM API call, xplaind.in/stop/first-llm-api-call"],
    ),
    # 5 ─────────────────────────────────────────────────────────────────────────
    dict(
        title="5 AI myths freshers believe", pillar="BASICS", fmt="Myth vs fact", chapters=5,
        hooks=[
            H(2, "Stop believing these five AI myths. Number three is costing freshers interviews.", "STOP BELIEVING THESE 5 MYTHS", "Myth #3 costs interviews"),
            H(22, "Learn AI, and you'll never need to code? Wrong. Five myths, five facts.", "5 AI MYTHS, 5 FACTS", "Myth #3 costs interviews"),
            H(11, "Five AI myths freshers believe. Number three is the one that costs interviews.", "5 MYTHS FRESHERS BELIEVE", "Myth #3 costs interviews"),
        ],
        beats=[
            B("Myth one. You need a maths PhD. Fact. To build with AI, school-level maths and clear thinking get you started.", "1. 'YOU NEED A PhD'",
              {"m": "vs", "left": ["Myth", "maths PhD first"], "right": ["Fact", "school maths to start"], "win": "right"}, 1),
            B("Myth two. AI tools mean you don't need to code. Fact. The people who get hired can read and fix the code AI writes.", "2. 'NO NEED TO CODE'",
              {"m": "vs", "left": ["Myth", "AI writes it all"], "right": ["Fact", "you fix what it writes"], "win": "right"}, 2),
            B("Myth three. Certificates get you shortlisted. Fact. Projects you can explain do. A certificate is a bonus, not the proof.", "3. 'CERTIFICATES = JOBS'",
              {"m": "vs", "left": ["Myth", "10 certificates"], "right": ["Fact", "2 real projects"], "win": "right"}, 3),
            B("Myth four. It's too late to start. Fact. Most AI engineering roles today use tools that are only a few years old. Everyone is still learning.", "4. 'TOO LATE TO START'",
              {"m": "vs", "left": ["Myth", "too late"], "right": ["Fact", "the tools are new"], "win": "right"}, 4),
            B("Myth five. AI is always right. Fact. It predicts likely words, so it can be confidently wrong. Checking is a skill.", "5. 'AI IS ALWAYS RIGHT'",
              {"m": "vs", "left": ["Myth", "always right"], "right": ["Fact", "confidently wrong"], "win": "right"}, 5),
            B("Which one did you believe? Tell me in the comments.", "WHICH ONE DID YOU BELIEVE?",
              {"m": "list", "items": ["Need a PhD", "No need to code", "Certificates = jobs", "Too late to start", "AI is always right"], "active": 2}),
            B("Share this with a friend who's starting out.", "", end("Share with a friend", "share")),
        ],
        sources=[],
    ),
    # 6 ─────────────────────────────────────────────────────────────────────────
    dict(
        title="The 4-part prompt formula", pillar="PROMPTS", fmt="Before / after", chapters=4,
        hooks=[
            H(7, "You're prompting AI wrong, and it's not your fault. Use these four parts.", "YOU'RE PROMPTING WRONG", "4 parts. Before and after."),
            H(13, "This prompt gets a boring answer. This one gets a useful one. Here's the difference.", "BORING PROMPT vs USEFUL PROMPT", "The 4 parts that change it"),
            H(2, "Stop typing one-line prompts. Use this four-part formula instead.", "STOP ONE-LINE PROMPTS", "The 4-part formula"),
        ],
        beats=[
            B("Here's the usual prompt. Explain machine learning. You get a textbook paragraph you'll forget in a minute.", "THE USUAL PROMPT",
              {"m": "prompt", "label": "Before", "text": "Explain machine learning."}),
            B("Part one. A role. You are a patient teacher for first-year B.Tech students.", "1. A ROLE",
              {"m": "template", "parts": ["Role", "Patient teacher for 1st-year B.Tech", "Context", "", "Task", "", "Format", ""], "fill": 1}, 1),
            B("Part two. Context. I know Python basics, and my exam is in two weeks.", "2. YOUR CONTEXT",
              {"m": "template", "parts": ["Role", "Patient teacher for 1st-year B.Tech", "Context", "I know Python basics, exam in 2 weeks", "Task", "", "Format", ""], "fill": 2}, 2),
            B("Part three. The task. Explain machine learning using a Swiggy delivery time example.", "3. THE TASK",
              {"m": "template", "parts": ["Role", "Patient teacher for 1st-year B.Tech", "Context", "I know Python basics, exam in 2 weeks", "Task", "Explain ML with a Swiggy delivery-time example", "Format", ""], "fill": 3}, 3),
            B("Part four. The format. Five bullet points, then three quiz questions with answers hidden at the end.", "4. THE FORMAT",
              {"m": "template", "parts": ["Role", "Patient teacher for 1st-year B.Tech", "Context", "I know Python basics, exam in 2 weeks", "Task", "Explain ML with a Swiggy delivery-time example", "Format", "5 bullets + 3 quiz questions"], "fill": 4}, 4),
            B("Same question. Now you get an answer made for you, and a way to test yourself.", "SAME QUESTION. BETTER ANSWER.",
              {"m": "vs", "left": ["One line", "textbook answer"], "right": ["4 parts", "made for you"], "win": "right"}),
            B("Role, context, task, format. Save this and use it on your next prompt.", "",
              end("Save the formula")),
        ],
        sources=[],
    ),
    # 7 ─────────────────────────────────────────────────────────────────────────
    dict(
        title="7 places to learn AI properly at no cost", pillar="CAREER", fmt="Numbered listicle", chapters=7,
        hooks=[
            H(11, "Seven places to learn AI properly without paying a rupee. Number six is the one nobody finishes.", "7 PLACES TO LEARN AI, NO FEE", "#6 is the one nobody finishes"),
            H(20, "You don't need a costly course to learn AI. These seven are free and excellent.", "NO COSTLY COURSE NEEDED", "7 free, excellent places"),
            H(26, "The best AI courses on the internet cost nothing. Here are seven.", "THE BEST AI COURSES COST ₹0", "7, in the order to take them"),
        ],
        beats=[
            B("One. Elements of AI, from the University of Helsinki. The big picture, no code, at your own pace.", "1. ELEMENTS OF AI",
              {"m": "book", "title": "Elements of AI", "author": "University of Helsinki · MinnaLearn"}, 1),
            B("Two. Google's Machine Learning Crash Course. Short lessons with exercises.", "2. GOOGLE ML CRASH COURSE",
              {"m": "book", "title": "Machine Learning Crash Course", "author": "Google for Developers"}, 2),
            B("Three. Kaggle Learn. Tiny Python, pandas and machine learning courses that run in your browser.", "3. KAGGLE LEARN",
              {"m": "book", "title": "Kaggle Learn", "author": "Kaggle"}, 3),
            B("Four. 3Blue1Brown's neural network videos. The clearest pictures of how networks learn.", "4. 3BLUE1BROWN",
              {"m": "book", "title": "Neural Networks", "author": "3Blue1Brown · YouTube"}, 4),
            B("Five. Practical Deep Learning by fast.ai. Build first, theory after.", "5. FAST.AI",
              {"m": "book", "title": "Practical Deep Learning for Coders", "author": "fast.ai"}, 5),
            B("Six. Andrej Karpathy's Zero to Hero. You build a small GPT from scratch. Few people finish it. The ones who do understand LLMs.", "6. KARPATHY: ZERO TO HERO",
              {"m": "book", "title": "Neural Networks: Zero to Hero", "author": "Andrej Karpathy"}, 6),
            B("Seven. The Hugging Face course. Using real open models and datasets.", "7. HUGGING FACE COURSE",
              {"m": "book", "title": "LLM Course", "author": "Hugging Face"}, 7),
            B("Don't start all seven. Pick one, finish it, then the next.", "PICK ONE. FINISH IT.",
              {"m": "list", "items": ["Elements of AI", "Google ML Crash Course", "Kaggle Learn", "3Blue1Brown", "fast.ai", "Zero to Hero", "Hugging Face"], "active": -1}),
            B("Save this list so you don't lose it.", "", end("Save the 7")),
        ],
        sources=["Elements of AI, University of Helsinki and MinnaLearn, elementsofai.com",
                 "Machine Learning Crash Course, developers.google.com/machine-learning/crash-course",
                 "Kaggle Learn, kaggle.com/learn",
                 "3Blue1Brown, Neural networks (3blue1brown.com/topics/neural-networks)",
                 "Practical Deep Learning for Coders, course.fast.ai",
                 "Andrej Karpathy, Neural Networks: Zero to Hero, karpathy.ai/zero-to-hero.html",
                 "Hugging Face LLM Course, huggingface.co/learn"],
        check="Re-check before posting that each course is still open at no cost. AI for Everyone was dropped: Coursera replaced audit with a one-module preview in 2025.",
    ),
    # 8 ─────────────────────────────────────────────────────────────────────────
    dict(
        title="Which AI role fits you", pillar="CAREER", fmt="Decision framework", chapters=4, xplaind="/start",
        hooks=[
            H(10, "If you want an AI job but don't know which one, answer these four questions.", "WHICH AI ROLE FITS YOU?", "4 questions decide it"),
            H(16, "\"Which AI role should I go for?\" I get this every week. Four questions decide it.", "\"WHICH AI ROLE SHOULD I PICK?\"", "4 questions decide it"),
            H(14, "Freshers who want an AI job, this is the question you've been skipping.", "FRESHERS: PICK YOUR AI ROLE", "4 questions decide it"),
        ],
        beats=[
            B("Question one. Do you enjoy writing code for hours? If yes, look at AI engineer or machine learning engineer.", "1. LOVE WRITING CODE?",
              {"m": "flow", "nodes": ["Love coding?", "Yes", "AI engineer · ML engineer"], "active": 2}, 1),
            B("Question two. Do you enjoy talking to users and deciding what to build? Look at AI product manager.", "2. LOVE THE 'WHAT' AND 'WHY'?",
              {"m": "flow", "nodes": ["Users + decisions?", "Yes", "AI product manager"], "active": 2}, 2),
            B("Question three. Do you like fixing slow, boring processes at work? Look at AI automation specialist.", "3. LOVE FIXING PROCESSES?",
              {"m": "flow", "nodes": ["Fix processes?", "Yes", "AI automation specialist"], "active": 2}, 3),
            B("Question four. Do rules, risk and fairness interest you? Look at AI governance and compliance.", "4. CARE ABOUT RULES + RISK?",
              {"m": "flow", "nodes": ["Rules + risk?", "Yes", "AI governance"], "active": 2}, 4),
            B("More than one yes is normal. Pick the one you'd happily practise on a Sunday.", "PICK YOUR SUNDAY ROLE",
              {"m": "matrix", "x": "Coding", "y": "People", "dots": [["AI engineer", 0.82, 0.3], ["ML engineer", 0.88, 0.2], ["AI PM", 0.25, 0.85], ["Automation", 0.5, 0.55], ["Governance", 0.18, 0.62]]}),
            B("Then find your level. Xplaind has a two-minute level check that suggests where to start.", "THEN FIND YOUR LEVEL",
              {"m": "gauge", "label": "Level check", "value": 0.6, "text": "2 minutes"}),
            B("Comment your role below, and take the level check at xplaind.in.", "", end("Level check: xplaind.in", "visit")),
        ],
        sources=["Xplaind roadmaps for each role, xplaind.in/paths", "Xplaind level check, xplaind.in/start"],
    ),
    # 9 ─────────────────────────────────────────────────────────────────────────
    dict(
        title="RAG explained in 60 seconds", pillar="BASICS", fmt="Explained in 60 seconds", chapters=3,
        hooks=[
            H(24, "This is how AI answers from your own notes. It's called RAG, and it's three steps.", "RAG, EXPLAINED IN 3 STEPS", "The idea behind most AI apps"),
            H(16, "\"What is RAG?\" Every AI interview asks it. Here's the answer in 60 seconds.", "\"WHAT IS RAG?\" IN 60 SECONDS", "3 steps you can explain"),
            H(3, "Nobody tells you that most AI apps aren't smart. They just look things up first.", "MOST AI APPS LOOK THINGS UP", "It's called RAG. 3 steps."),
        ],
        beats=[
            B("A model only knows what it saw in training. It hasn't seen your college syllabus or your company's leave policy.", "THE MODEL DOESN'T KNOW YOURS",
              {"m": "strike", "text": "It already knows my notes"}),
            B("RAG means retrieval augmented generation. Find the right text first, then answer from it.", "FIND FIRST, THEN ANSWER",
              {"m": "formula", "parts": ["Retrieve", "+", "Generate", "=", "RAG"]}),
            B("Step one. Split your documents into small chunks, a paragraph or so each.", "1. SPLIT INTO CHUNKS",
              {"m": "chunks", "doc": "Leave policy.pdf", "n": 6}, 1),
            B("Step two. When a question comes in, search for the chunks closest in meaning.", "2. SEARCH BY MEANING",
              {"m": "flow", "nodes": ["How many sick days?", "Search", "Top 3 chunks"], "active": 2}, 2),
            B("Step three. Give those chunks to the model with the question, and ask it to answer only from them, with the source.", "3. ANSWER FROM SOURCES",
              {"m": "rules", "items": ["Answer only from these chunks", "Show the source", "Say 'not found' if missing"], "active": 2}, 3),
            B("That's it. Fewer made-up answers, and you can check where each one came from.", "FEWER MADE-UP ANSWERS",
              {"m": "vs", "left": ["Plain model", "guesses"], "right": ["With RAG", "cites the page"], "win": "right"}),
            B("Save this for your next interview.", "", end("Save for interviews")),
        ],
        sources=["Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (2020), arxiv.org/abs/2005.11401"],
    ),
    # 10 ────────────────────────────────────────────────────────────────────────
    dict(
        title="Study with AI without fooling yourself", pillar="PROMPTS", fmt="Rules / checklist", chapters=4,
        hooks=[
            H(2, "Stop asking AI to explain everything. Make it test you instead. Four rules.", "STOP ASKING AI TO EXPLAIN", "4 rules for real studying"),
            H(3, "Nobody tells you that reading AI answers feels like learning. It mostly isn't.", "READING AI ANSWERS ISN'T LEARNING", "4 rules that fix it"),
            H(7, "You're studying with AI the wrong way, and it's not your fault. Four rules.", "YOU'RE STUDYING WITH AI WRONG", "4 rules that fix it"),
        ],
        beats=[
            B("Rule one. Try first. Attempt the question for five minutes before you ask AI anything.", "1. TRY FIRST, ASK SECOND",
              {"m": "clock", "label": "5 minutes alone first"}, 1),
            B("Rule two. Ask for hints, not answers. Give me one hint, not the solution.", "2. HINTS, NOT ANSWERS",
              {"m": "prompt", "label": "Hint prompt", "text": "I'm stuck on this. Give me one hint, not the solution."}, 2),
            B("Rule three. Explain it back. I'll explain this concept. Point out what I got wrong or missed.", "3. EXPLAIN IT BACK",
              {"m": "chat", "msgs": [["out", "Overfitting is when the model is too simple..."], ["in", "Close. It's the opposite: too closely fitted to the training data."]], "brand": "Study chat"}, 3),
            B("Rule four. Make it quiz you later. Ask for five questions on this topic, and answer them three days from now.", "4. QUIZ YOURSELF LATER",
              {"m": "calendar", "weeks": 1, "rows": ["Mon", "Tue", "Wed", "Thu", "Fri"], "mark": "fill"}, 4),
            B("Effort is what makes it stick. Researchers call it retrieval practice.", "EFFORT MAKES IT STICK",
              {"m": "book", "title": "Make It Stick", "author": "Brown, Roediger & McDaniel"}),
            B("Send this to the friend who studies the night before.", "", end("Send to your study buddy", "share")),
        ],
        sources=["Brown, Roediger and McDaniel, Make It Stick: The Science of Successful Learning (Harvard University Press, 2014)"],
    ),
    # 11 ────────────────────────────────────────────────────────────────────────
    dict(
        title="AI vs ML vs deep learning vs GenAI", pillar="BASICS", fmt="Explained in 60 seconds", chapters=4,
        hooks=[
            H(17, "AI, machine learning, deep learning, generative AI. Same thing? No. Here's the difference in 60 seconds.", "AI, ML, DL OR GENAI?", "4 circles, inside each other"),
            H(16, "\"Is machine learning the same as AI?\" Here's the clean answer.", "\"IS ML THE SAME AS AI?\"", "4 circles, inside each other"),
            H(7, "You're mixing up AI and machine learning, and it's not your fault. Here's the picture.", "YOU'RE MIXING THESE UP", "4 circles, inside each other"),
        ],
        beats=[
            B("Think of four circles, one inside the other.", "4 CIRCLES",
              {"m": "nest", "outer": "AI", "inner": "ML"}),
            B("The biggest circle is AI. Any computer doing a task that needs some intelligence, even a rule-based chess program.", "1. AI: THE BIG CIRCLE",
              {"m": "nest", "outer": "AI", "inner": "Rules, search, ML ..."}, 1),
            B("Inside it, machine learning. Instead of writing rules, you give examples and it learns the pattern. Like a spam filter.", "2. ML: LEARNS FROM EXAMPLES",
              {"m": "nest", "outer": "AI", "inner": "Machine learning"}, 2),
            B("Inside that, deep learning. Machine learning with neural networks of many layers. Face unlock on your phone uses it.", "3. DEEP LEARNING: MANY LAYERS",
              {"m": "nest", "outer": "Machine learning", "inner": "Deep learning"}, 3),
            B("And inside that, generative AI. Deep learning models that create new text, images or audio. ChatGPT lives here.", "4. GENAI: IT CREATES",
              {"m": "nest", "outer": "Deep learning", "inner": "Generative AI"}, 4),
            B("So every generative AI tool is machine learning. But not all machine learning is generative.", "NOT ALL ML IS GENERATIVE",
              {"m": "vs", "left": ["Spam filter", "ML, not GenAI"], "right": ["ChatGPT", "ML and GenAI"], "win": "right"}),
            B("Save this, and send it to someone who mixes them up.", "", end("Save + send", "share")),
        ],
        sources=["Goodfellow, Bengio and Courville, Deep Learning (MIT Press, 2016), deeplearningbook.org, chapter 1"],
    ),
    # 12 ────────────────────────────────────────────────────────────────────────
    dict(
        title="6 AI projects that get freshers noticed", pillar="CAREER", fmt="Numbered listicle", chapters=6,
        hooks=[
            H(11, "Six AI projects that get freshers noticed. Number five is the one recruiters ask about.", "6 AI PROJECTS FOR FRESHERS", "#5 gets asked about"),
            H(2, "Stop building another movie recommender. Build one of these six instead.", "STOP BUILDING MOVIE RECOMMENDERS", "6 projects worth building"),
            H(12, "\"I don't have any project ideas.\" Fine. Here are six that stand out.", "\"I HAVE NO PROJECT IDEAS\"", "6 that stand out"),
        ],
        beats=[
            B("One. A chat with your college notes app. Upload PDFs, ask questions, get answers with page numbers.", "1. CHAT WITH YOUR NOTES",
              {"m": "phone", "app": "Notes Q&A", "msgs": [["out", "What is normalisation? (DBMS unit 3)"], ["in", "Normalisation organises tables to cut repeated data... (Unit 3, page 14)"]]}, 1),
            B("Two. A resume and job description matcher that lists the missing skills.", "2. RESUME vs JD MATCHER",
              {"m": "metrics", "items": [["Python", "✓"], ["SQL", "✓"], ["Docker", "✗"], ["RAG", "!"]], "active": -1, "flag": [2]}, 2),
            B("Three. An expense tracker that reads UPI SMS messages and sorts them into categories.", "3. UPI EXPENSE SORTER",
              {"m": "buckets", "cols": ["Food", "Travel", "Bills", "Other"], "items": [], "upto": 0}, 3),
            B("Four. A model that predicts delivery time or house prices, with an honest test score.", "4. A PREDICTION MODEL",
              {"m": "curve", "label": "Predicted vs actual"}, 4),
            B("Five. An agent that does one real task, like booking a slot or filling a form, with a person approving each step. This is the one interviewers ask about.", "5. AN AGENT WITH APPROVAL",
              {"m": "loops", "labels": LOOP, "active": 2}, 5),
            B("Six. A tool for one real person you know. A shop owner, a teacher, your hostel.", "6. ONE REAL USER",
              {"m": "slam", "text": "ONE REAL USER", "sub": "beats a hundred tutorials"}, 6),
            B("For each one, write a short README. The problem, how it works, what you'd improve.", "WRITE THE README",
              {"m": "doc", "title": "README.md", "lines": ["Problem: ...", "How it works: ...", "What I'd improve: ..."]}),
            B("Save this, and comment which one you're building.", "", end("Save the 6")),
        ],
        sources=[],
    ),
    # 13 ────────────────────────────────────────────────────────────────────────
    dict(
        title="Answer 'tell me about your project'", pillar="CAREER", fmt="Step-by-step answer", chapters=4, xplaind="/interview",
        hooks=[
            H(16, "\"Tell me about your project.\" Every interview asks it. Here's a four-step answer.", "\"TELL ME ABOUT YOUR PROJECT\"", "A 4-step answer"),
            H(7, "You're answering 'tell me about your project' wrong, and it's not your fault. Four steps.", "YOUR PROJECT ANSWER IS TOO LONG", "4 steps, 90 seconds"),
            H(2, "Stop listing tech stacks when they ask about your project. Do this instead.", "STOP LISTING YOUR TECH STACK", "4 steps, 90 seconds"),
        ],
        beats=[
            B("Step one. The problem, in one sentence. Students in my hostel couldn't find answers in long PDF notes.", "1. THE PROBLEM",
              {"m": "template", "parts": ["Problem", "Hostel students lost in long PDF notes", "Built", "", "Hard part", "", "Result", ""], "fill": 1}, 1),
            B("Step two. What you built and why. A notes search app using RAG, because it shows the page it answers from.", "2. WHAT + WHY",
              {"m": "template", "parts": ["Problem", "Hostel students lost in long PDF notes", "Built", "Notes search with RAG, shows the page", "Hard part", "", "Result", ""], "fill": 2}, 2),
            B("Step three. The hard part. Answers were wrong for tables, so I changed how I split the documents.", "3. THE HARD PART",
              {"m": "template", "parts": ["Problem", "Hostel students lost in long PDF notes", "Built", "Notes search with RAG, shows the page", "Hard part", "Tables broke answers; fixed chunking", "Result", ""], "fill": 3}, 3),
            B("Step four. The result, honestly. Twelve friends used it in exams. I tested it on thirty questions and fixed the wrong ones.", "4. THE RESULT",
              {"m": "template", "parts": ["Problem", "Hostel students lost in long PDF notes", "Built", "Notes search with RAG, shows the page", "Hard part", "Tables broke answers; fixed chunking", "Result", "12 users, tested on 30 questions"], "fill": 4, "eg": True}, 4),
            B("Keep it under ninety seconds. Then stop, and let them ask.", "UNDER 90 SECONDS",
              {"m": "clock", "label": "90 seconds, then stop"}),
            B("The hard part is what they remember. It shows how you think.", "THE HARD PART WINS",
              {"m": "slam", "text": "SHOW HOW YOU THINK"}),
            B("Practise it out loud. Xplaind's AI mock interview asks follow-ups and gives you a report.", "PRACTISE IT OUT LOUD",
              {"m": "phone", "app": "Mock interview", "msgs": [["in", "Why did tables break your answers?"], ["out", "The splitter cut rows in half, so..."]]}),
            B("Save this, and try a mock interview at xplaind.in.", "", end("Mock interview: xplaind.in", "visit")),
        ],
        sources=["Xplaind AI mock interview, xplaind.in/interview"],
    ),
    # 14 ────────────────────────────────────────────────────────────────────────
    dict(
        title="Your first automation in 5 steps", pillar="BUILD", fmt="Build it in 5 steps", chapters=5,
        hooks=[
            H(5, "Copying form replies into a sheet and emailing everyone used to take an hour. Automate it in five steps.", "AUTOMATE IT IN 5 STEPS", "Step 4 is where AI comes in"),
            H(10, "If you copy and paste the same thing every week, this five-step automation fixes it.", "STOP COPY-PASTING EVERY WEEK", "5 steps, no heavy code"),
            H(18, "Someone fills a form. Watch what happens next, without you touching anything.", "WATCH THIS RUN BY ITSELF", "Built in 5 steps"),
        ],
        beats=[
            B("Example. Your college club collects event sign-ups with a form.", "THE EXAMPLE: CLUB SIGN-UPS",
              {"m": "doc", "title": "Tech fest sign-up form", "lines": ["Name", "Email", "Year", "Why do you want to join?"]}),
            B("Step one. The trigger. A new form response starts the workflow. Tools like n8n or Zapier do this.", "1. THE TRIGGER",
              {"m": "flow", "nodes": ["New form reply", "Workflow starts"], "active": 1}, 1),
            B("Step two. Save it. Add a row to a Google Sheet.", "2. SAVE TO A SHEET",
              {"m": "flow", "nodes": ["New form reply", "Google Sheet row"], "active": 1}, 2),
            B("Step three. Reply. Send a confirmation email with the date and venue.", "3. SEND A CONFIRMATION",
              {"m": "email", "subject": "You're in: Tech fest, Sat 10 AM", "lines": ["Hi Priya, thanks for signing up.", "Venue: Seminar hall B.", "Bring your college ID."]}, 3),
            B("Step four. The AI step. Ask a model to tag each 'why join' answer as beginner, intermediate or advanced.", "4. LET AI SORT THEM",
              {"m": "buckets", "cols": ["Beginner", "Intermediate", "Advanced"], "items": [], "upto": 0}, 4),
            B("Step five. Test with three fake entries, and add an alert if a step fails.", "5. TEST + ALERT",
              {"m": "check", "items": ["Fake entry 1 ✓", "Fake entry 2 ✓", "Failure alert set"], "done": 3}, 5),
            B("Five steps, and it runs every time without you.", "IT RUNS WITHOUT YOU",
              {"m": "flow", "nodes": ["Form", "Sheet", "Email", "AI tag", "Alert"], "active": 4, "tone": "good"}),
            B("Save this and automate your first boring task this week.", "", end("Save the 5 steps")),
        ],
        sources=["n8n workflow automation, n8n.io", "Zapier, zapier.com", "Xplaind lesson: Your first n8n workflow, xplaind.in/stop/first-n8n-workflow"],
    ),
    # 15 ────────────────────────────────────────────────────────────────────────
    dict(
        title="5 ways to catch a wrong AI answer", pillar="PROMPTS", fmt="Numbered listicle", chapters=5,
        hooks=[
            H(3, "Nobody tells you that AI can make up a source that looks completely real. Five ways to catch it.", "AI CAN INVENT SOURCES", "5 ways to catch it"),
            H(11, "Five ways to catch a wrong AI answer. Number four takes ten seconds.", "5 WAYS TO CATCH WRONG ANSWERS", "#4 takes 10 seconds"),
            H(10, "If you use AI for assignments, these five checks will save you.", "USE AI FOR ASSIGNMENTS? CHECK THIS", "5 checks, in order"),
        ],
        beats=[
            B("These are called hallucinations. Confident answers that are simply wrong.", "HALLUCINATIONS",
              {"m": "strike", "text": "Sounds sure = is correct"}),
            B("One. Ask for the source, then open it. If the link or paper doesn't exist, nothing else in that answer is safe.", "1. OPEN THE SOURCE",
              {"m": "check", "items": ["Link opens", "Paper exists", "Says what AI claimed"], "done": 3}, 1),
            B("Two. Check numbers and dates against an official page. Exam dates, fees, rules.", "2. CHECK NUMBERS + DATES",
              {"m": "metrics", "items": [["Exam date", "!"], ["Fee", "!"], ["Rule", "✓"]], "active": -1, "flag": [0, 1]}, 2),
            B("Three. Ask the same question a different way. If the answer changes, be careful.", "3. ASK IT TWICE",
              {"m": "vs", "left": ["Ask 1", "Answer A"], "right": ["Ask 2", "Answer B?"], "win": "left"}, 3),
            B("Four. The ten-second check. Ask: what in your answer are you least sure about? It often tells you.", "4. 'WHAT ARE YOU UNSURE OF?'",
              {"m": "prompt", "label": "10-second check", "text": "Which parts of your answer are you least sure about? List them."}, 4),
            B("Five. For code, run it. For facts, search them. Never submit what you haven't checked.", "5. RUN IT. SEARCH IT.",
              {"m": "terminal", "lines": ["$ python3 answer.py", "  NameError: 'pd' is not defined", "> fix + rerun", "  OK"]}, 5),
            B("Checking AI is now a real skill, and employers notice it.", "CHECKING IS A SKILL",
              {"m": "slam", "text": "CHECK BEFORE YOU SUBMIT"}),
            B("Share this with your class group.", "", end("Share with your class", "share")),
        ],
        sources=["Xplaind lesson: Checking AI answers, xplaind.in/stop/checking-ai-answers"],
    ),
    # 16 ────────────────────────────────────────────────────────────────────────
    dict(
        title="How ChatGPT was trained, in 3 stages", pillar="BASICS", fmt="Explained in 60 seconds", chapters=3,
        hooks=[
            H(24, "This is how a chatbot like ChatGPT is made. Three stages, in 60 seconds.", "HOW CHATGPT WAS MADE", "3 stages, in 60 seconds"),
            H(16, "\"How did ChatGPT learn to talk like that?\" Three stages.", "\"HOW DID IT LEARN TO TALK?\"", "3 stages, in order"),
            H(3, "Nobody tells you that a raw language model doesn't chat at all. Stage three changes that.", "A RAW MODEL CAN'T CHAT", "Stage 3 changes that"),
        ],
        beats=[
            B("Stage one. Pretraining. The model reads a huge amount of text and learns one skill: guess the next word.", "1. PRETRAINING",
              {"m": "stack", "items": ["Books", "Websites", "Code", "Papers", "Forums"], "label": "Training text"}, 1),
            B("After this, it can continue text, but it doesn't follow instructions well. Ask a question and it might just ask another one.", "IT CONTINUES TEXT. THAT'S ALL.",
              {"m": "chat", "msgs": [["out", "What is photosynthesis?"], ["in", "What is respiration? What is digestion?"]], "brand": "Raw model"}),
            B("Stage two. Instruction tuning. People write thousands of good question and answer pairs, and the model learns from them.", "2. LEARN FROM GOOD EXAMPLES",
              {"m": "doc", "title": "Example pair", "lines": ["Q: Explain photosynthesis simply.", "A: Plants use sunlight to turn", "water and CO2 into sugar..."]}, 2),
            B("Stage three. Feedback. People rank several answers from best to worst, and the model is trained toward the ones people prefer.", "3. LEARN FROM RANKINGS",
              {"m": "tiers", "names": ["Answer C", "Answer A", "Answer B"], "active": 2}, 3),
            B("That last stage is called reinforcement learning from human feedback. It's why it sounds helpful and polite.", "RLHF = HELPFUL TONE",
              {"m": "formula", "parts": ["Pretraining", "+", "Examples", "+", "Feedback", "=", "Chatbot"]}),
            B("Save this. It comes up in AI interviews more than you'd think.", "", end("Save for interviews")),
        ],
        sources=["Ouyang et al., Training language models to follow instructions with human feedback (2022), arxiv.org/abs/2203.02155"],
    ),
    # 17 ────────────────────────────────────────────────────────────────────────
    dict(
        title="The resume bullet template", pillar="PROMPTS", fmt="Fill-in template", chapters=4,
        hooks=[
            H(9, "Steal this fill-in template for resume bullets. Then let AI tighten it.", "STEAL THIS RESUME TEMPLATE", "4 blanks. Fill them in."),
            H(13, "This resume bullet gets skipped. This one gets read. Same project.", "SKIPPED vs READ", "The 4-blank template"),
            H(2, "Stop writing 'worked on' in your resume. Use this four-blank template.", "STOP WRITING 'WORKED ON'", "The 4-blank template"),
        ],
        beats=[
            B("Before. Worked on a machine learning project using Python.", "BEFORE",
              {"m": "strike", "text": "Worked on an ML project using Python"}),
            B("Blank one. A strong verb. Built, cut, automated, designed.", "1. A STRONG VERB",
              {"m": "template", "parts": ["Verb", "Built", "What", "", "How", "", "Result", ""], "fill": 1}, 1),
            B("Blank two. What you made, in plain words. A model that predicts canteen food demand.", "2. WHAT YOU MADE",
              {"m": "template", "parts": ["Verb", "Built", "What", "a model predicting canteen food demand", "How", "", "Result", ""], "fill": 2}, 2),
            B("Blank three. How. Using Python and two years of daily sales data.", "3. HOW",
              {"m": "template", "parts": ["Verb", "Built", "What", "a model predicting canteen food demand", "How", "with Python + 2 years of sales data", "Result", ""], "fill": 3}, 3),
            B("Blank four. The result, with a real number. Your number, not a made-up one.", "4. A REAL RESULT",
              {"m": "template", "parts": ["Verb", "Built", "What", "a model predicting canteen food demand", "How", "with Python + 2 years of sales data", "Result", "cut food waste ~18% in a 4-week trial"], "fill": 4, "eg": True}, 4),
            B("Then ask AI: make this under twenty words, keep every fact, add nothing new.", "LET AI TIGHTEN IT",
              {"m": "prompt", "label": "Tighten prompt", "text": "Make this under 20 words. Keep every fact. Add nothing new."}),
            B("Add nothing new matters. Recruiters ask about every number.", "THEY ASK ABOUT EVERY NUMBER",
              {"m": "slam", "text": "NO FAKE NUMBERS"}),
            B("Save this before you update your resume.", "", end("Save the template")),
        ],
        sources=[],
    ),
    # 18 ────────────────────────────────────────────────────────────────────────
    dict(
        title="5 resume fixes before you apply", pillar="CAREER", fmt="Checklist", chapters=5, xplaind="/ai/resume",
        hooks=[
            H(10, "If you're applying to a hundred jobs and hearing nothing, check these five things first.", "100 APPLICATIONS, NO REPLIES?", "5 fixes, 10 minutes"),
            H(11, "Five resume fixes before you hit apply. Number two is the one most freshers miss.", "5 FIXES BEFORE YOU APPLY", "#2 is the one most miss"),
            H(7, "Your resume might be rejected before a person reads it. Five fixes.", "REJECTED BEFORE ANYONE READS IT?", "5 fixes, 10 minutes"),
        ],
        beats=[
            B("Many companies use software called an applicant tracking system to sort resumes first.", "SOFTWARE READS IT FIRST",
              {"m": "funnel", "items": ["All applications", "Software filter", "A person reads"], "active": 1}),
            B("Fix one. A simple, one-column layout. Tables and text boxes can scramble when the software reads them.", "1. ONE COLUMN",
              {"m": "vs", "left": ["Two columns", "can scramble"], "right": ["One column", "reads cleanly"], "win": "right"}, 1),
            B("Fix two, the one most miss. Use the job description's exact words for skills you really have.", "2. USE THEIR EXACT WORDS",
              {"m": "metrics", "items": [["'Python'", "✓"], ["'SQL'", "✓"], ["'LLM APIs'", "!"]], "active": -1, "flag": [2]}, 2),
            B("Fix three. Every project bullet has a result, not just a task.", "3. RESULTS, NOT TASKS",
              {"m": "vs", "left": ["Worked on", "a task"], "right": ["Built + result", "a story"], "win": "right"}, 3),
            B("Fix four. A link to your code that works, with a README a stranger can follow.", "4. A WORKING LINK",
              {"m": "check", "items": ["GitHub link opens", "README explains it", "Runs in 5 minutes"], "done": 3}, 4),
            B("Fix five. Save it as a PDF with your name in the file name. Not resume final final.", "5. NAME THE FILE",
              {"m": "strike", "text": "resume_final_FINAL(2).pdf"}, 5),
            B("Xplaind's resume review matches your resume to a real job description and lists what's missing.", "CHECK IT AGAINST A JOB",
              {"m": "dash", "tiles": [["Match", "72%"], ["Missing skills", "3"], ["Weak bullets", "2"]], "flag": 1, "eg": True}),
            B("Save this, and try the resume review on xplaind.in.", "", end("Resume review: xplaind.in", "visit")),
        ],
        sources=["Xplaind resume review with job match, xplaind.in/ai/resume"],
    ),
    # 19 ────────────────────────────────────────────────────────────────────────
    dict(
        title="AI agents explained: the 4-step loop", pillar="BUILD", fmt="Explained in 60 seconds", chapters=4,
        hooks=[
            H(16, "\"What exactly is an AI agent?\" It's a loop. Four steps.", "\"WHAT IS AN AI AGENT?\"", "It's a 4-step loop"),
            H(22, "An AI agent isn't a smarter chatbot. It's a chatbot with hands. Here's the loop.", "AN AGENT IS A CHATBOT WITH HANDS", "The 4-step loop"),
            H(18, "Watch an agent book a train ticket. Four steps, on repeat.", "WATCH AN AGENT WORK", "The 4-step loop"),
        ],
        beats=[
            B("A chatbot answers. An agent does. It can use tools, like search, a calendar or a booking site.", "CHATBOT ANSWERS. AGENT DOES.",
              {"m": "vs", "left": ["Chatbot", "answers"], "right": ["Agent", "takes actions"], "win": "right"}),
            B("Goal. Book me a train from Chennai to Bengaluru on Friday evening.", "THE GOAL",
              {"m": "phone", "app": "Agent", "msgs": [["out", "Book a train Chennai to Bengaluru, Friday evening."]]}),
            B("Step one. Read the goal and what it knows so far.", "1. READ THE GOAL",
              {"m": "loops", "labels": LOOP, "active": 0}, 1),
            B("Step two. Plan one small step. First, search trains after five PM.", "2. PLAN ONE STEP",
              {"m": "loops", "labels": LOOP, "active": 1}, 2),
            B("Step three. Use a tool. It calls the search, and gets three trains back.", "3. USE A TOOL",
              {"m": "terminal", "lines": ["> search_trains(MAS, SBC, Fri, after=17:00)", "  3 trains found", "> check_seats(train_2)", "  12 seats left"]}, 3),
            B("Step four. Check the result. Is the goal done? If not, loop again.", "4. CHECK, THEN LOOP",
              {"m": "loops", "labels": LOOP, "active": 3}, 4),
            B("Good agents stop and ask a person before anything that costs money.", "ASK BEFORE PAYING",
              {"m": "rules", "items": ["Ask before paying", "Show what it did", "Stop after N tries"], "active": 0}),
            B("Follow to learn how to build one, step by step.", "", end("Follow for the build", "follow")),
        ],
        sources=["Yao et al., ReAct: Synergizing Reasoning and Acting in Language Models (2022), arxiv.org/abs/2210.03629"],
    ),
    # 20 ────────────────────────────────────────────────────────────────────────
    dict(
        title="Learn Python for AI in 30 days", pillar="BUILD", fmt="Week-by-week plan", chapters=4,
        hooks=[
            H(10, "If you want Python for AI and have one hour a day, follow this 30-day plan.", "PYTHON FOR AI: 30 DAYS", "Week 4 is the one that counts"),
            H(20, "You don't need a six-month Python course for AI. You need these four weeks.", "NO 6-MONTH COURSE NEEDED", "4 weeks, 1 hour a day"),
            H(2, "Stop watching Python tutorials. Follow this four-week plan instead.", "STOP WATCHING. START THIS.", "4 weeks, 1 hour a day"),
        ],
        beats=[
            B("One hour a day. Code along, never just watch.", "1 HOUR A DAY. CODE ALONG.",
              {"m": "calendar", "weeks": 4, "mark": "fill"}),
            B("Week one. The basics. Variables, lists, loops, if statements and functions.", "WEEK 1: THE BASICS",
              {"m": "timeline", "steps": [["Week 1", "Basics"], ["Week 2", "Data"], ["Week 3", "Tables"], ["Week 4", "AI"]], "active": 0}, 1),
            B("Week two. Working with data. Dictionaries, reading files, and handling errors.", "WEEK 2: DATA + FILES",
              {"m": "timeline", "steps": [["Week 1", "Basics"], ["Week 2", "Data"], ["Week 3", "Tables"], ["Week 4", "AI"]], "active": 1}, 2),
            B("Week three. Pandas, for tables. Load a CSV of IPL scores and answer five questions about it.", "WEEK 3: PANDAS",
              {"m": "timeline", "steps": [["Week 1", "Basics"], ["Week 2", "Data"], ["Week 3", "Tables"], ["Week 4", "AI"]], "active": 2}, 3),
            B("Week four, the one that counts. Call an AI model from your code, and build one small tool you'd actually use.", "WEEK 4: CALL AN AI MODEL",
              {"m": "timeline", "steps": [["Week 1", "Basics"], ["Week 2", "Data"], ["Week 3", "Tables"], ["Week 4", "AI"]], "active": 3}, 4),
            B("Stuck? Paste the error into an AI assistant and ask why, not just for the fix.", "ASK WHY, NOT JUST FIX",
              {"m": "prompt", "label": "Debug prompt", "text": "Explain why this error happens, then give me a hint to fix it myself."}),
            B("Thirty days won't make you an expert. It will make you someone who can build.", "30 DAYS = YOU CAN BUILD",
              {"m": "slam", "text": "YOU CAN BUILD"}),
            B("Save this and start on Monday.", "", end("Save the plan")),
        ],
        sources=["Xplaind lessons: Python basics, data structures, files and errors, pandas (xplaind.in/library)"],
    ),
    # 21 ────────────────────────────────────────────────────────────────────────
    dict(
        title="Embeddings explained with a map", pillar="BASICS", fmt="Explained in 60 seconds", chapters=3,
        hooks=[
            H(24, "This is how AI knows 'car' and 'vehicle' mean almost the same thing. It's called an embedding.", "HOW AI KNOWS WORDS ARE CLOSE", "Explained with a map"),
            H(16, "\"What are embeddings?\" Here's the simplest answer, with a map.", "\"WHAT ARE EMBEDDINGS?\"", "Explained with a map"),
            H(3, "Nobody tells you that AI search doesn't match words. It measures distance.", "AI SEARCH MEASURES DISTANCE", "Explained with a map"),
        ],
        beats=[
            B("Think of a city map. Every place has coordinates, and close places have close coordinates.", "THINK OF A MAP",
              {"m": "matrix", "x": "East", "y": "North", "dots": [["Koramangala", 0.62, 0.38], ["HSR Layout", 0.68, 0.28], ["Whitefield", 0.92, 0.6], ["Yelahanka", 0.42, 0.92]]}),
            B("Step one. An embedding gives every piece of text coordinates. Not two numbers, but hundreds.", "1. TEXT GETS COORDINATES",
              {"m": "formula", "parts": ["\"cheap flights\"", "→", "[0.21, -0.4 ... ×768]"]}, 1),
            B("Step two. Text with similar meaning lands close together. Cheap flights sits near low-cost air tickets, even with no shared words.", "2. SIMILAR = CLOSE",
              {"m": "matrix", "x": "Meaning", "y": "Meaning", "dots": [["cheap flights", 0.3, 0.7], ["low-cost air tickets", 0.36, 0.64], ["train timings", 0.7, 0.3], ["biryani near me", 0.85, 0.85]]}, 2),
            B("Step three. To search, turn the question into coordinates, and find the nearest text.", "3. SEARCH = NEAREST",
              {"m": "orbit", "core": "Your question", "items": ["Closest chunk", "2nd closest", "3rd closest"]}, 3),
            B("That's how RAG finds the right paragraph, and how apps recommend similar songs.", "POWERS SEARCH + RECOMMENDATIONS",
              {"m": "list", "items": ["RAG search", "Similar songs", "Duplicate questions"], "active": -1}),
            B("Follow for one AI idea, explained simply, every day.", "", end("Follow for daily AI", "follow")),
        ],
        sources=["Mikolov et al., Efficient Estimation of Word Representations in Vector Space (2013), arxiv.org/abs/1301.3781"],
    ),
    # 22 ────────────────────────────────────────────────────────────────────────
    dict(
        title="Which AI assistant for which job", pillar="PROMPTS", fmt="Decision framework", chapters=4,
        hooks=[
            H(17, "ChatGPT, Gemini, Claude, Perplexity. Which one for what? A simple guide.", "WHICH AI FOR WHICH JOB?", "4 jobs, 4 good starts"),
            H(16, "\"Which AI should I use?\" Wrong question. Ask which job you're doing.", "\"WHICH AI SHOULD I USE?\"", "Start from the job"),
            H(2, "Stop using one AI assistant for everything. Match it to the job.", "STOP USING ONE AI FOR ALL", "4 jobs, 4 good starts"),
        ],
        beats=[
            B("The tools change often, so start from the job, not the brand.", "START FROM THE JOB",
              {"m": "orbit", "core": "Your task", "items": ["Research", "Long documents", "Google apps", "Everyday help"]}),
            B("Job one. Research with sources. Perplexity shows the web pages behind each answer, so you can check them.", "1. RESEARCH: SEE SOURCES",
              {"m": "metrics", "items": [["Research", "Perplexity"]], "active": 0}, 1),
            B("Job two. Long documents. Claude is good at reading long reports and keeping their details straight.", "2. LONG DOCS: TRY CLAUDE",
              {"m": "metrics", "items": [["Research", "Perplexity"], ["Long documents", "Claude"]], "active": 1}, 2),
            B("Job three. Work inside Google apps. Gemini connects to Gmail, Docs and Drive.", "3. GOOGLE APPS: GEMINI",
              {"m": "metrics", "items": [["Research", "Perplexity"], ["Long documents", "Claude"], ["Google apps", "Gemini"]], "active": 2}, 3),
            B("Job four. Everyday help, voice and images. ChatGPT is a strong all-rounder.", "4. ALL-ROUNDER: CHATGPT",
              {"m": "metrics", "items": [["Research", "Perplexity"], ["Long documents", "Claude"], ["Google apps", "Gemini"], ["Everyday", "ChatGPT"]], "active": 3}, 4),
            B("Best test: give two of them the same real task from your week, and compare.", "TEST WITH YOUR REAL TASK",
              {"m": "vs", "left": ["Assistant A", "your task"], "right": ["Assistant B", "same task"], "win": "left"}),
            B("Comment which one you use most, and save this guide.", "", end("Save the guide")),
        ],
        sources=["Perplexity, perplexity.ai", "Claude, claude.ai", "Gemini apps help: Gemini in Gmail, Docs and Drive (support.google.com/gemini)", "ChatGPT, chatgpt.com"],
        check="Tool features change often: re-check each line against the product pages the day before posting.",
    ),
    # 23 ────────────────────────────────────────────────────────────────────────
    dict(
        title="Build a chat-with-your-PDF app", pillar="BUILD", fmt="Build it in 5 steps", chapters=5, xplaind="/stop/rag-app",
        hooks=[
            H(18, "Ask your syllabus PDF a question and get the page number back. Here's how to build it, in five steps.", "BUILD: CHAT WITH YOUR PDF", "Step 5 stops wrong answers"),
            H(11, "Five steps to build a chat-with-your-PDF app. Step five is the one tutorials skip.", "CHAT WITH YOUR PDF: 5 STEPS", "Step 5 is the one skipped"),
            H(20, "You don't need a framework to build a chat-with-PDF app. Five steps.", "NO FRAMEWORK NEEDED", "5 steps, start to finish"),
        ],
        beats=[
            B("Step one. Extract the text from the PDF, page by page, and keep the page number.", "1. EXTRACT + KEEP PAGES",
              {"m": "doc", "title": "syllabus.pdf · page 14", "lines": ["Unit 3: Normalisation", "1NF, 2NF, 3NF and BCNF", "with worked examples"]}, 1),
            B("Step two. Split it into chunks of a few hundred words, with a little overlap.", "2. SPLIT INTO CHUNKS",
              {"m": "chunks", "doc": "syllabus.pdf", "n": 6}, 2),
            B("Step three. Turn each chunk into an embedding and save it in a vector store.", "3. EMBED + STORE",
              {"m": "stack", "items": ["Chunk 1 → vector", "Chunk 2 → vector", "Chunk 3 → vector"], "label": "Vector store"}, 3),
            B("Step four. For each question, find the closest chunks and send them to the model.", "4. FIND + SEND",
              {"m": "flow", "nodes": ["What is 3NF?", "Closest 3 chunks", "Model"], "active": 2}, 4),
            B("Step five, the one tutorials skip. Write ten questions with known answers, and test it every time you change something.", "5. A 10-QUESTION TEST",
              {"m": "check", "items": ["Q1 page 14 ✓", "Q2 page 9 ✓", "Q3 wrong page ✗"], "done": 2}, 5),
            B("That test is what turns a demo into a project you can defend in an interview.", "DEMO → DEFENDABLE",
              {"m": "vs", "left": ["Demo", "works once"], "right": ["Tested", "you can defend it"], "win": "right"}),
            B("Xplaind's RAG app lesson walks through every step, with code to run.", "THE FULL LESSON",
              {"m": "stack3d", "layers": ["Extract", "Chunk", "Embed", "Retrieve", "Test"], "active": -1}),
            B("Save this, and open the RAG lesson on xplaind.in.", "", end("RAG lesson: xplaind.in", "visit")),
        ],
        sources=["Xplaind lesson: Build a RAG app, xplaind.in/stop/rag-app",
                 "Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (2020), arxiv.org/abs/2005.11401"],
    ),
    # 24 ────────────────────────────────────────────────────────────────────────
    dict(
        title="Prompting vs RAG vs fine-tuning", pillar="BUILD", fmt="Decision framework", chapters=3,
        hooks=[
            H(17, "Prompting, RAG or fine-tuning? Three questions pick the right one.", "PROMPT vs RAG vs FINE-TUNE", "3 questions decide it"),
            H(2, "Stop fine-tuning models to teach them facts. Use this rule instead.", "STOP FINE-TUNING FOR FACTS", "The 3-question rule"),
            H(16, "\"Should I fine-tune or use RAG?\" Every AI interview asks this. Here's the rule.", "\"FINE-TUNE OR RAG?\"", "The 3-question rule"),
        ],
        beats=[
            B("Always start at the top, because it's the cheapest and fastest to change.", "START WITH THE CHEAPEST",
              {"m": "stack3d", "layers": ["Prompting", "RAG", "Fine-tuning"], "active": 0}),
            B("Question one. Can a better prompt with a few examples fix it? Then stop. Just prompt.", "1. BETTER PROMPT? STOP.",
              {"m": "flow", "nodes": ["Better prompt fixes it?", "Yes", "Prompting"], "active": 2}, 1),
            B("Question two. Does it need facts it doesn't have, like your notes or your company's policies? Use RAG.", "2. NEEDS YOUR FACTS? RAG.",
              {"m": "flow", "nodes": ["Needs your facts?", "Yes", "RAG"], "active": 2}, 2),
            B("Question three. Does it need a fixed style or format, thousands of times, that prompts can't hold? Then consider fine-tuning.", "3. FIXED STYLE AT SCALE?",
              {"m": "flow", "nodes": ["Fixed style at scale?", "Yes", "Fine-tuning"], "active": 2}, 3),
            B("The common mistake: fine-tuning to teach facts. Facts change. Fine-tuning teaches behaviour, RAG brings knowledge.", "BEHAVIOUR vs KNOWLEDGE",
              {"m": "vs", "left": ["Fine-tuning", "behaviour"], "right": ["RAG", "knowledge"], "win": "right"}),
            B("Many real systems use all three together.", "OFTEN, ALL THREE",
              {"m": "stack3d", "layers": ["Prompting", "RAG", "Fine-tuning"], "active": -1}),
            B("Save this for your next system design round.", "", end("Save the rule")),
        ],
        sources=["Xplaind lesson: Prompt, RAG or fine-tune, xplaind.in/stop/prompt-rag-or-finetune",
                 "Chip Huyen, AI Engineering (O'Reilly, 2025), chapters on RAG and fine-tuning"],
    ),
    # 25 ────────────────────────────────────────────────────────────────────────
    dict(
        title="5 AI terms every interview uses", pillar="BASICS", fmt="Numbered listicle", chapters=5,
        hooks=[
            H(11, "Five AI terms you'll hear in every interview. Number four trips up most freshers.", "5 TERMS EVERY INTERVIEW USES", "#4 trips most people up"),
            H(10, "If you have an AI interview this month, learn these five terms tonight.", "AI INTERVIEW? LEARN THESE 5", "One line each"),
            H(14, "Freshers in AI interviews, these five words are where you lose marks.", "WHERE FRESHERS LOSE MARKS", "5 terms, one line each"),
        ],
        beats=[
            B("One. Token. A small piece of text the model reads, about three quarters of an English word on average.", "1. TOKEN",
              {"m": "chunks", "doc": "Unbelievable results", "n": 5}, 1),
            B("Two. Context window. How much text the model can look at in one go. Your chat history plus your question.", "2. CONTEXT WINDOW",
              {"m": "gauge", "label": "Context used", "value": 0.7, "text": "chat + question"}, 2),
            B("Three. Embedding. Text turned into numbers, so similar meanings sit close together.", "3. EMBEDDING",
              {"m": "formula", "parts": ["Text", "→", "Numbers", "→", "Similarity"]}, 3),
            B("Four, the one that trips people up. Temperature. It's not accuracy. It's how random the word choices are. Low for facts, higher for ideas.", "4. TEMPERATURE",
              {"m": "scale", "left": "Low: focused", "right": "High: creative", "tip": 0}, 4),
            B("Five. Hallucination. A confident answer that isn't true.", "5. HALLUCINATION",
              {"m": "strike", "text": "Sounds sure = is true"}, 5),
            B("If you can explain each with one example, you're ahead of most candidates.", "ONE EXAMPLE EACH",
              {"m": "list", "items": ["Token", "Context window", "Embedding", "Temperature", "Hallucination"], "active": -1}),
            B("Save this and revise it before your interview.", "", end("Save the 5 terms")),
        ],
        sources=["OpenAI Help Center, What are tokens and how to count them (help.openai.com)"],
    ),
    # 26 ────────────────────────────────────────────────────────────────────────
    dict(
        title="Learn any topic in 20 minutes with AI", pillar="PROMPTS", fmt="Step-by-step", chapters=4,
        hooks=[
            H(5, "Understanding a new topic used to take me a whole evening. Now it's twenty minutes, in four steps.", "ANY TOPIC IN 20 MINUTES", "4 steps with AI"),
            H(9, "Steal this four-step method to learn any topic with AI.", "STEAL THIS LEARNING METHOD", "4 steps, 20 minutes"),
            H(10, "If you have an exam tomorrow and one topic makes no sense, do these four steps.", "EXAM TOMORROW? DO THIS.", "4 steps, 20 minutes"),
        ],
        beats=[
            B("Example topic. Gradient descent.", "EXAMPLE: GRADIENT DESCENT",
              {"m": "curve", "label": "Walking downhill to the lowest error", "down": True}),
            B("Step one, five minutes. Explain gradient descent like I'm twelve, with one everyday example.", "1. EXPLAIN LIKE I'M 12",
              {"m": "prompt", "label": "Step 1 · Simple first", "text": "Explain gradient descent like I'm 12, with one everyday example."}, 1),
            B("Step two, five minutes. Now explain it at exam level, and list the three things students usually get wrong.", "2. NOW AT EXAM LEVEL",
              {"m": "prompt", "label": "Step 2 · Exam level", "text": "Now explain it at exam level, and list the 3 things students usually get wrong."}, 2),
            B("Step three, five minutes. Close the chat. Write your own explanation in five lines, from memory.", "3. WRITE IT FROM MEMORY",
              {"m": "doc", "title": "My notes · from memory", "lines": ["Start with random weights.", "Measure the error.", "Step against the slope..."]}, 3),
            B("Step four, five minutes. Paste it back. Ask: what's missing or wrong? Then quiz me with three questions.", "4. CHECK + QUIZ",
              {"m": "chat", "msgs": [["out", "Here's my explanation. What's wrong?"], ["in", "Good. You missed the learning rate: it sets the step size."]], "brand": "Study chat"}, 4),
            B("Step three is the one that makes it stick. Don't skip it.", "DON'T SKIP STEP 3",
              {"m": "slam", "text": "WRITE IT YOURSELF"}),
            B("Save this and try it on your hardest topic tonight.", "", end("Save the method")),
        ],
        sources=["Brown, Roediger and McDaniel, Make It Stick (2014): retrieval practice"],
    ),
    # 27 ────────────────────────────────────────────────────────────────────────
    dict(
        title="Build your portfolio site with AI", pillar="BUILD", fmt="Build it in 5 steps", chapters=5,
        hooks=[
            H(5, "A portfolio website used to take a week. With an AI coding assistant it's an evening. Five steps.", "PORTFOLIO SITE IN AN EVENING", "Step 4 is the one people skip"),
            H(10, "If you have projects but no portfolio site, these five steps fix it tonight.", "PROJECTS BUT NO PORTFOLIO?", "5 steps, one evening"),
            H(20, "You don't need to be a web developer to have a portfolio site. Five steps with AI.", "NO WEB DEV SKILLS NEEDED", "5 steps, one evening"),
        ],
        beats=[
            B("Step one. Write the content first. Your name, one line about you, three projects, and contact links.", "1. CONTENT FIRST",
              {"m": "doc", "title": "content.md", "lines": ["Ananya R. · AI engineer (fresher)", "3 projects, 2 lines each", "GitHub · LinkedIn · Email"]}, 1),
            B("Step two. Ask an AI coding assistant for a simple site from that content. One page, fast, works on phones.", "2. ASK FOR ONE PAGE",
              {"m": "prompt", "label": "Build prompt", "text": "Build a one-page portfolio from content.md. Plain HTML and CSS, fast, mobile first."}, 2),
            B("Step three. Run it on your laptop and fix what looks wrong, one change at a time.", "3. RUN + FIX",
              {"m": "terminal", "lines": ["$ open index.html", "> make project cards stack on mobile", "  updated styles.css"]}, 3),
            B("Step four, the one people skip. Read the code, and ask the assistant to explain any line you don't understand.", "4. READ THE CODE",
              {"m": "chat", "msgs": [["out", "What does this flex-wrap line do?"], ["in", "It lets cards move to the next row on small screens."]], "brand": "Coding assistant"}, 4),
            B("Step five. Put it online. GitHub Pages or Vercel host simple sites at no cost.", "5. PUT IT ONLINE",
              {"m": "flow", "nodes": ["Push to GitHub", "Pages / Vercel", "your-name.github.io"], "active": 2, "tone": "good"}, 5),
            B("If an interviewer asks how you built it, you can answer. That's the point of step four.", "YOU CAN EXPLAIN IT",
              {"m": "slam", "text": "OWN YOUR CODE"}),
            B("Save this and ship yours this weekend.", "", end("Save the 5 steps")),
        ],
        sources=["GitHub Pages, pages.github.com", "Vercel, vercel.com", "Xplaind lesson: Vibe coding with Claude Code, xplaind.in/stop/vibe-coding-with-claude-code"],
        check="Re-check that GitHub Pages and Vercel's hobby plan still host simple sites at no cost before posting.",
    ),
    # 28 ────────────────────────────────────────────────────────────────────────
    dict(
        title="4 AI roles without heavy coding", pillar="CAREER", fmt="Numbered listicle", chapters=4, xplaind="/switch",
        hooks=[
            H(20, "You don't need to be a hardcore coder to work in AI. Four roles that prove it.", "NO HARDCORE CODING NEEDED", "4 AI roles to look at"),
            H(14, "Working in testing, support or operations? These four AI roles are closer than you think.", "IN TESTING OR SUPPORT? WATCH.", "4 AI roles, closer than you think"),
            H(11, "Four AI roles that don't need heavy coding. Number three uses skills you already have.", "4 AI ROLES, LIGHT CODING", "#3 uses skills you have"),
        ],
        beats=[
            B("One. AI product manager. Decides what to build, writes the requirements, and judges if the AI is good enough to ship.", "1. AI PRODUCT MANAGER",
              {"m": "tiers", "names": ["Users", "Requirements", "Ship?"], "active": 2}, 1),
            B("Two. AI automation specialist. Connects tools like forms, email and AI models so work runs on its own.", "2. AI AUTOMATION SPECIALIST",
              {"m": "flow", "nodes": ["Email", "AI model", "Sheet", "Alert"], "active": 3}, 2),
            B("Three. AI quality and evaluation. If you've done testing, you already know how to find where things break. AI needs that badly.", "3. AI QUALITY + EVALUATION",
              {"m": "check", "items": ["Write test questions", "Score the answers", "Report what broke"], "done": 3}, 3),
            B("Four. AI governance and compliance. Makes sure AI is safe, fair and follows the rules.", "4. AI GOVERNANCE",
              {"m": "rules", "items": ["Is it fair?", "Is data safe?", "Is it allowed?"], "active": -1}, 4),
            B("All four still need you to understand how AI works, and a little Python helps. But not years of it.", "UNDERSTAND AI. LIGHT PYTHON.",
              {"m": "scale", "left": "Understanding AI", "right": "Heavy coding", "tip": 0}),
            B("Xplaind's switch page shows which roles fit your current job, and your first month.", "START FROM YOUR JOB",
              {"m": "orbit", "core": "Your job now", "items": ["Testing", "Support", "Operations", "Developer", "Student"]}),
            B("Share this with a friend thinking of switching, and see the switch page on xplaind.in.", "", end("Switch guide: xplaind.in", "visit")),
        ],
        sources=["Xplaind: Switch to AI from your current job, xplaind.in/switch", "Xplaind roadmaps: AI product manager, AI automation specialist, AI governance (xplaind.in/paths)"],
    ),
    # 29 ────────────────────────────────────────────────────────────────────────
    dict(
        title="Will AI take your job? Myth vs fact", pillar="BASICS", fmt="Myth vs fact", chapters=4,
        hooks=[
            H(22, "AI won't take your job. A person who uses AI well might. Four myths and facts.", "AI WON'T TAKE YOUR JOB. BUT...", "4 myths, 4 facts"),
            H(16, "\"Will AI take my job?\" Here's the honest answer, without the panic.", "\"WILL AI TAKE MY JOB?\"", "4 myths, 4 facts"),
            H(3, "Nobody tells you that AI replaces tasks, not whole jobs. Four myths and facts.", "AI REPLACES TASKS, NOT JOBS", "4 myths, 4 facts"),
        ],
        beats=[
            B("Myth one. AI replaces whole jobs. Fact. It usually takes over tasks inside a job, like first drafts or data entry.", "1. JOBS vs TASKS",
              {"m": "buckets", "cols": ["AI drafts", "You decide", "You own"], "items": [], "upto": 0}, 1),
            B("Myth two. Only tech jobs are affected. Fact. Writing, support, finance and design work are changing too.", "2. NOT ONLY TECH",
              {"m": "orbit", "core": "AI tools", "items": ["Writing", "Support", "Finance", "Design", "Code"]}, 2),
            B("Myth three. Experience no longer matters. Fact. Knowing what good looks like is how you catch AI's mistakes.", "3. EXPERIENCE STILL WINS",
              {"m": "vs", "left": ["Myth", "experience is useless"], "right": ["Fact", "you spot the errors"], "win": "right"}, 3),
            B("Myth four. You can wait and see. Fact. The people who learn the tools early help shape how their team uses them.", "4. DON'T WAIT AND SEE",
              {"m": "curve", "label": "Learn early, lead the change"}, 4),
            B("The World Economic Forum's Future of Jobs Report says the same thing: roles change, and skills need updating.", "SKILLS NEED UPDATING",
              {"m": "book", "title": "The Future of Jobs Report 2025", "author": "World Economic Forum"}),
            B("So the question isn't will AI take my job. It's which of my tasks can AI do, and what do I do with the time.", "ASK THE BETTER QUESTION",
              {"m": "slam", "text": "WHICH TASKS?"}),
            B("Share this with someone who's worried about AI.", "", end("Share it", "share")),
        ],
        sources=["World Economic Forum, The Future of Jobs Report 2025 (January 2025), weforum.org/publications/the-future-of-jobs-report-2025"],
    ),
    # 30 ────────────────────────────────────────────────────────────────────────
    dict(
        title="10 AI skills to learn in 2027", pillar="CAREER", fmt="Numbered listicle", chapters=10,
        hooks=[
            H(11, "Ten AI skills to learn in 2027. Number ten is the one nobody puts on a resume.", "10 AI SKILLS FOR 2027", "#10 is never on resumes"),
            H(10, "If you're planning what to learn next year, start with these ten AI skills.", "WHAT TO LEARN IN 2027", "10 skills, in order"),
            H(14, "Students and working professionals, this is the 2027 skills list to save.", "YOUR 2027 AI SKILLS LIST", "10 skills, save it"),
        ],
        beats=[
            B("Save this, because you'll want the list in January.", "SAVE THIS LIST", {"m": "slam", "text": "SAVE THIS", "sub": "10 skills · 60 seconds"}),
            B("One. Prompting. Giving a role, your context, the task and the format, so answers fit you.", "1. PROMPTING", {"m": "list", "items": ["Prompting", "Python", "Checking answers", "Working with data", "Calling AI APIs"], "active": 0}, 1),
            B("Two. Python basics. Enough to read, run and fix the code AI writes for you.", "2. PYTHON", {"m": "list", "items": ["Prompting", "Python", "Checking answers", "Working with data", "Calling AI APIs"], "active": 1}, 2),
            B("Three. Checking AI answers. Opening sources, testing code, and catching confident mistakes.", "3. CHECKING ANSWERS", {"m": "list", "items": ["Prompting", "Python", "Checking answers", "Working with data", "Calling AI APIs"], "active": 2}, 3),
            B("Four. Working with data in tables, in Excel or pandas, because every AI project starts with data.", "4. WORKING WITH DATA", {"m": "list", "items": ["Prompting", "Python", "Checking answers", "Working with data", "Calling AI APIs"], "active": 3}, 4),
            B("Five. Calling AI models from your own code, with the key kept safe.", "5. CALLING AI APIs", {"m": "list", "items": ["Prompting", "Python", "Checking answers", "Working with data", "Calling AI APIs"], "active": 4}, 5),
            B("Six. RAG, making AI answer from your documents.", "6. RAG", {"m": "list", "items": ["RAG", "Automation", "Agents", "Evaluation", "Explaining your work"], "active": 0}, 6),
            B("Seven. Automating workflows, so forms, email and sheets talk to each other.", "7. AUTOMATION", {"m": "list", "items": ["RAG", "Automation", "Agents", "Evaluation", "Explaining your work"], "active": 1}, 7),
            B("Eight. Building simple agents with human approval.", "8. AGENTS", {"m": "list", "items": ["RAG", "Automation", "Agents", "Evaluation", "Explaining your work"], "active": 2}, 8),
            B("Nine. Evaluation. Testing whether an AI system is actually good.", "9. EVALUATION", {"m": "list", "items": ["RAG", "Automation", "Agents", "Evaluation", "Explaining your work"], "active": 3}, 9),
            B("Ten, the one nobody puts on a resume. Explaining your AI work clearly to people who don't code.", "10. EXPLAINING YOUR WORK",
              {"m": "list", "items": ["RAG", "Automation", "Agents", "Evaluation", "Explaining your work"], "active": 4}, 10),
            B("Save this and pick your first skill for January.", "", end("Save the 10")),
        ],
        sources=[],
    ),
]


# Stronger hook options added after the first scoring pass (scored again by plan()).
MORE_HOOKS = {
    1: [H(2, "Stop asking how ChatGPT knows things. It doesn't. It predicts, in 4 steps.", "IT DOESN'T KNOW. IT PREDICTS.", "How it works, in 4 steps")],
    2: [H(9, "Copy these 5 placement prompts before your interviews start.", "COPY THESE 5 PLACEMENT PROMPTS", "#4 is the one nobody uses")],
    11: [H(2, "Stop mixing up AI and ML. 4 circles fix it in 60 seconds.", "STOP MIXING UP AI AND ML", "4 circles, inside each other")],
    13: [H(2, "Stop listing your tech stack. Answer your project question in 4 steps.", "STOP LISTING YOUR TECH STACK", "A 4-step answer, 90 seconds")],
    14: [H(2, "Stop copy-pasting form replies. Build this 5-step automation tonight.", "STOP COPY-PASTING FORM REPLIES", "Step 4 is where AI comes in")],
    15: [H(2, "Never submit an AI answer before these 5 checks.", "5 CHECKS BEFORE YOU SUBMIT", "#4 takes 10 seconds")],
    19: [H(2, "Stop calling it a smart chatbot. An AI agent is a 4-step loop.", "AN AI AGENT IS A LOOP", "4 steps, on repeat")],
    21: [H(2, "Stop searching by keywords. AI search finds meaning, in 3 steps.", "AI SEARCH FINDS MEANING", "Explained with a map")],
    26: [H(10, "Try this before your exam: any topic in 20 minutes, 4 steps.", "ANY TOPIC IN 20 MINUTES", "Don't skip step 3")],
    30: [H(11, "Save these 10 AI skills for 2027. Number 10 is never on resumes.", "10 AI SKILLS FOR 2027", "#10 is never on resumes")],
}

# Third round: options from other formulas, so the season doesn't open with "Stop" every other day.
for _n, _h in {
    1: H(3, "Nobody tells you ChatGPT doesn't look anything up. It predicts, in 4 steps.", "CHATGPT DOESN'T LOOK IT UP", "It predicts. 4 steps."),
    10: H(7, "You study with AI the wrong way, and it's not your fault. 4 rules.", "YOU STUDY WITH AI WRONG", "4 rules that fix it"),
    11: H(16, "\"Is ML the same as AI?\" Not quite. 4 circles show the difference.", "\"IS ML THE SAME AS AI?\"", "4 circles, inside each other"),
    13: H(16, "\"Tell me about your project.\" Don't list your tech stack. Use 4 steps.", "\"TELL ME ABOUT YOUR PROJECT\"", "A 4-step answer, 90 seconds"),
    15: H(11, "5 checks before you trust an AI answer. Number 4 takes 10 seconds.", "5 CHECKS BEFORE YOU TRUST AI", "#4 takes 10 seconds"),
    17: H(9, "Steal this 4-blank resume template. Don't write \"worked on\" again.", "STEAL THIS RESUME TEMPLATE", "4 blanks. Fill them in."),
    19: H(16, "\"What is an AI agent?\" Not a smarter chatbot. A 4-step loop.", "\"WHAT IS AN AI AGENT?\"", "A 4-step loop"),
    21: H(3, "Nobody tells you AI search doesn't match words. It measures distance, in 3 steps.", "AI SEARCH MEASURES DISTANCE", "Explained with a map"),
}.items():
    MORE_HOOKS.setdefault(_n, []).append(_h)

# Beats added after the first timing pass, inserted at the given index (Zaiphr season 2 pattern).
EXTRA = {
    1: [(4, B("Ask the same question twice and you can get a different answer, because there's a little randomness in each pick.", "SAME QUESTION, NEW ANSWER",
              {"m": "chat", "msgs": [["out", "Explain UPI in one line."], ["in", "UPI lets you pay instantly from your bank app."], ["out", "Explain UPI in one line."], ["in", "UPI moves money between banks in seconds."]], "brand": "ChatGPT"}))],
    4: [(5, B("If it fails, read the error slowly. Most first errors are a missing key or a typo in the model name.", "READ THE ERROR SLOWLY",
              {"m": "terminal", "lines": ["$ python3 app.py", "  AuthenticationError: no API key", "> export the key, run again", "  OK"]}))],
    6: [(5, B("You won't need all four every time. But when an answer feels generic, the missing part is usually context.", "GENERIC? ADD CONTEXT",
              {"m": "formula", "parts": ["Role", "+", "Context", "+", "Task", "+", "Format"]})),
        (6, B("One bonus line. End with: ask me questions first if anything is unclear.", "BONUS: 'ASK ME FIRST'",
              {"m": "prompt", "label": "Bonus line", "text": "Before you answer, ask me questions if anything is unclear."}))],
    8: [(4, B("None of these is better than the others. They use different strengths, and people move between them later.", "NO ROLE IS 'BETTER'",
              {"m": "orbit", "core": "AI roles", "items": ["Engineer", "ML engineer", "Product", "Automation", "Governance"]}))],
    9: [(5, B("Interview tip. If they ask why not paste the whole document into the prompt, say: it's slower, costs more, and long prompts can bury the answer.", "WHY NOT PASTE IT ALL?",
              {"m": "metrics", "items": [["Slower", "✗"], ["Costs more", "✗"], ["Buries the answer", "✗"]], "active": -1}))],
    10: [(0, B("Reading a clear AI answer feels like learning. But recognising something isn't the same as recalling it.", "RECOGNISING ISN'T RECALLING",
               {"m": "vs", "left": ["Reading", "feels easy"], "right": ["Recalling", "actually sticks"], "win": "right"})),
         (5, B("Bonus. For practice questions, ask it to check your working, not to do it for you.", "CHECK MY WORK, DON'T DO IT",
               {"m": "prompt", "label": "Check prompt", "text": "Here's my working. Check it step by step. Don't solve it for me."}))],
    11: [(5, B("One line to remember. AI is the goal, machine learning is a method, deep learning is a kind of that method, and generative AI is one thing it can do.", "GOAL, METHOD, KIND, OUTPUT",
               {"m": "formula", "parts": ["AI", "⊃", "ML", "⊃", "DL", "⊃", "GenAI"]}))],
    14: [(6, B("Start with something you do every week. Once it works, it gives that time back every week after.", "START WITH A WEEKLY TASK",
               {"m": "calendar", "weeks": 4, "mark": "weekly"}))],
    15: [(6, B("A simple habit. Keep AI for drafting and explaining, and keep the final check for yourself.", "AI DRAFTS. YOU CHECK.",
               {"m": "buckets", "cols": ["AI drafts", "AI explains", "You check"], "items": [], "upto": 0}))],
    16: [(4, B("Those rankings also train a separate reward model, which scores answers automatically, so the chatbot can practise on far more of them.", "A REWARD MODEL SCORES IT",
               {"m": "gauge", "label": "Reward score", "value": 0.78, "text": "for one answer"}))],
    17: [(5, B("No real number yet? Use scale instead. Used by forty students in my class. Small and true beats big and vague.", "NO NUMBER? USE SCALE",
               {"m": "vs", "left": ["Big + vague", "'huge impact'"], "right": ["Small + true", "'40 classmates'"], "win": "right"})),
         (7, B("Do this for your top three projects, and put the strongest bullet first.", "STRONGEST BULLET FIRST",
               {"m": "list", "items": ["Project 1: best bullet", "Project 2", "Project 3"], "active": 0}))],
    19: [(7, B("Most agent mistakes happen at step four. If it can't tell whether the goal is done, it loops forever or stops too early.", "STEP 4 IS WHERE IT BREAKS",
               {"m": "loops", "labels": LOOP, "active": 3}))],
    20: [(6, B("By day thirty you'll have one small project on GitHub. That's what you show, not a certificate. And if you miss a day, don't restart. Continue tomorrow.", "SHOW A PROJECT, NOT A CERTIFICATE",
               {"m": "check", "items": ["Day 30 project on GitHub", "README written", "Missed days? Just continue"], "done": 3}))],
    21: [(3, B("That's why searching for laptop charger not working can find a page called charging port repair.", "SAME MEANING, NEW WORDS",
               {"m": "flow", "nodes": ["'charger not working'", "near in meaning", "'charging port repair'"], "active": 2})),
         (5, B("The same idea works for images, so a photo search can find a picture from a sentence like dog on a Goa beach.", "WORKS FOR IMAGES TOO",
               {"m": "flow", "nodes": ["'dog on a Goa beach'", "image embeddings", "matching photos"], "active": 2}))],
    22: [(1, B("One rule for every assistant: don't paste private data like Aadhaar numbers or office documents into a personal account.", "NO PRIVATE DATA. ANY TOOL.",
               {"m": "rules", "items": ["No Aadhaar or PAN", "No office documents", "No passwords"], "active": -1})),
         (6, B("No assistant is best at everything, and the rankings change every few months.", "NO TOOL WINS EVERYTHING",
               {"m": "strike", "text": "One AI is best at everything"}))],
    23: [(5, B("Most wrong answers come from bad chunks, not the model. Read the retrieved text before you blame the AI.", "CHECK THE CHUNKS FIRST",
               {"m": "chunks", "doc": "Retrieved for: 'What is 3NF?'", "n": 3}))],
    24: [(5, B("Example. A college help bot needs this year's fee rules. That's RAG. A bot that must always reply in one fixed format for an admin system, thousands of times a day, might need fine-tuning.", "EXAMPLE: A COLLEGE HELP BOT",
               {"m": "metrics", "items": [["This year's fees", "RAG"], ["Fixed reply format", "Fine-tune"], ["Friendlier tone", "Prompt"]], "active": -1}))],
    25: [(5, B("Bonus term. RAG, retrieval augmented generation. Find the right text first, then answer from it. Learn each term with one example, like low temperature for exam answers and high for poster slogans.", "BONUS: RAG",
               {"m": "formula", "parts": ["Retrieve", "+", "Generate", "=", "RAG"]}))],
    26: [(1, B("You need twenty minutes, one AI chat, and a notebook.", "20 MINUTES + A NOTEBOOK",
               {"m": "clock", "label": "4 × 5 minutes"})),
         (6, B("Then repeat step four three days later with new questions. That spaced repeat is what makes it last.", "REPEAT IN 3 DAYS",
               {"m": "calendar", "weeks": 1, "rows": ["Mon", "Tue", "Wed", "Thu", "Fri"], "mark": "fill"}))],
    27: [(6, B("Under each project, add one line: what you built, and one thing you learned building it.", "ONE LINE PER PROJECT",
               {"m": "doc", "title": "Project card", "lines": ["Notes search app (RAG)", "Built: PDF Q&A with page numbers", "Learned: chunking breaks tables"]}))],
}


def score(text):
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3] / ".claude/skills/ig-reel"))
    import hookscore  # noqa: E402

    return round(hookscore.run(text)[1], 1)


def pick(ranked, used, prev):
    """Best hook by score, minus 10 points for each earlier use of its formula and 15 if the previous
    reel used it, so the grid doesn't open thirty reels the same way. Never picks one under 60."""
    def adj(h):
        return h["score"] - 10 * used.get(h["formula"], 0) - (15 if h["formula"] == prev else 0)
    ok = [h for h in ranked if h["score"] >= 60] or ranked
    return max(ok, key=adj)


def plan():
    out, used, prev = [], {}, None
    for i, r in enumerate(REELS, 1):
        r = dict(r, beats=list(r["beats"]), hooks=r["hooks"] + MORE_HOOKS.get(i, []))
        for idx, beat in sorted(EXTRA.get(i, []), key=lambda x: -x[0]):
            r["beats"].insert(idx, beat)
        d = START + datetime.timedelta(days=i - 1)
        ranked = sorted(({**h, "score": score(h["spoken"])} for h in r["hooks"]), key=lambda h: -h["score"])
        best = pick(ranked, used, prev)
        used[best["formula"]] = used.get(best["formula"], 0) + 1
        prev = best["formula"]
        out.append({
            "n": i, "date": d.isoformat(), "weekday": f"{d:%a}",
            "time": "7:30 PM IST" if d.weekday() < 5 else "11:00 AM IST",
            "title": r["title"], "pillar": r["pillar"], "format": r["fmt"], "chapters": r["chapters"],
            "hook": {"spoken": best["spoken"], "onscreen": best["onscreen"], "promise": best["promise"],
                     "formula": FORMULAS[best["formula"]], "score": best["score"]},
            "hook_options": ranked, "beats": r["beats"], "sources": r["sources"],
            "cta": r["beats"][-1]["viz"].get("kind", "save"), "xplaind": r.get("xplaind"), "check": r.get("check"),
        })
    return out


if __name__ == "__main__":
    import json
    import re

    p = plan()
    for r in p:
        words = len(r["hook"]["spoken"].split()) + sum(len(b["vo"].split()) for b in r["beats"])
        long_on = [b["on"] for b in r["beats"] if len(b["on"].split()) > 6] + ([r["hook"]["onscreen"]] if len(r["hook"]["onscreen"].split()) > 6 else [])
        chs = sorted({b.get("ch") for b in r["beats"] if b.get("ch")})
        assert chs == list(range(1, r["chapters"] + 1)), (r["n"], chs)
        assert 7 <= len(r["beats"]) <= 12, (r["n"], len(r["beats"]))
        assert r["beats"][-1]["viz"]["m"] == "end", r["n"]
        text = json.dumps([[(h["spoken"], h["onscreen"], h["promise"]) for h in r["hook_options"]], [(b["vo"], b["on"]) for b in r["beats"]]], ensure_ascii=False)
        assert not re.search("[–—!]", text), f"dash or exclamation in reel {r['n']}"
        print(f'{r["n"]:>2} {r["date"]} {r["pillar"]:<7} {words:>3}w  hook {r["hook"]["score"]:>5} {r["hook"]["formula"]:<26} {r["title"]}'
              + (f"  LONG ON-SCREEN {long_on}" if long_on else ""))
    (pathlib.Path(__file__).parent / "plan.json").write_text(json.dumps({"start": START.isoformat(), "pillars": PILLARS, "reels": p}, ensure_ascii=False, indent=1))
