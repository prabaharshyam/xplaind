"""
Xplaind season 1 captions: one per reel, the reel carries the hook, the first line survives the
"... more" cut, one ask, the reel's list repeated in text so the save is useful later, search
phrases written into the body, at most five hashtags. Run through ig-human before use.

    python3 marketing/reels/s1/post.py      # lints every caption with ig-caption/caption.py

Four hashtags each: under the five-tag cap, so the lint does not warn about sitting at the limit.
"""
TAGS = {
    "BASICS": "#LearnAI #AIExplained #ArtificialIntelligence #Xplaind",
    "PROMPTS": "#PromptEngineering #ChatGPTPrompts #AITools #Xplaind",
    "CAREER": "#AICareer #AIJobs #PlacementPrep #Xplaind",
    "BUILD": "#BuildWithAI #PythonForAI #AIProjects #Xplaind",
}

# n: (caption body, "search phrase 1,search phrase 2", pillar[, custom hashtags])
CAPTIONS = {
    1: ("""Follow for one AI idea, explained simply, every day.

How ChatGPT works, in 4 steps:
1. Your message is cut into tokens (words or parts of words)
2. Each token becomes a list of numbers
3. The model scores every possible next token
4. It picks one, adds it, and repeats, hundreds of times

That's why ChatGPT can sound sure and still be wrong: it writes what is likely, not what is checked. Use it to draft and explain, and check the facts that matter. The percentages on screen are example numbers.

Tomorrow: 5 prompts for placement season.""",
        "how ChatGPT works,ChatGPT", "BASICS"),
    2: ("""Save this for placement season.

5 ChatGPT prompts for placement preparation, word for word:
1. Job decoder: "List the 5 skills this role tests most, and how each one is tested in interviews."
2. Project explainer: "Explain my project to a non-technical HR in 3 sentences: the problem, what I built, the result."
3. Mock interviewer: "Ask me one interview question at a time for this role. Wait for my answer, then score it out of 10."
4. Weak spot finder: "Based on my answers so far, what are my 3 weakest topics, and what should I revise first?"
5. HR round: "Give me 3 honest ways to answer 'Why should we hire you?' using only my real experience."

Paste your real resume and the real job description every time. A generic prompt gives a generic answer.""",
        "placement preparation,ChatGPT prompts", "PROMPTS", "#PlacementPrep #ChatGPTPrompts #InterviewTips #Xplaind"),
    3: ("""The full 6-stage AI engineer roadmap, with a lesson for every step, is at xplaind.in (link in bio).

How to become an AI engineer from zero, in order:
1. Python basics (4 to 6 weeks)
2. Data and statistics: pandas, averages, honest charts
3. Machine learning: how models learn and how to test them
4. LLMs and prompting: tokens, prompts, calling a model from code
5. RAG and agents: answering from documents, using tools
6. Two or three real projects, then interview practice

Most people jump straight to stage 5 and feel it later. Follow this AI roadmap in order.""",
        "AI engineer roadmap,AI roadmap", "CAREER", "#AIRoadmap #AIEngineer #LearnAI #Xplaind"),
    4: ("""Save this and build it this weekend.

Your first AI app in Python, in 5 steps:
1. Install Python and make a project folder
2. Get an API key from a model provider (one key per project, set a spending limit)
3. Install the provider's Python library with pip
4. Keep the key in an environment variable, never in your code. That's how keys leak on GitHub.
5. Send a message, print the reply

If it fails, read the error slowly: most first errors are a missing key or a typo in the model name. Then change one thing at a time: the prompt, the model, then chat memory. This is how every LLM API project starts.""",
        "Python,LLM API", "BUILD"),
    5: ("""Share this with a friend who's starting out in AI.

5 AI myths, 5 facts:
1. "You need a maths PhD." School maths and clear thinking get you started.
2. "AI tools mean no coding." People who get hired can read and fix what AI writes.
3. "Certificates get you shortlisted." Projects you can explain do.
4. "It's too late to start." Most AI engineering tools today are only a few years old.
5. "AI is always right." It predicts likely words, so it can be confidently wrong.

If you're learning AI as a fresher, number 3 is the one to fix first.""",
        "learning AI,fresher", "BASICS", "#LearnAI #AIMyths #Freshers #Xplaind"),
    6: ("""Save this and use it on your next prompt.

The 4-part prompt formula:
1. Role: "You are a patient teacher for first-year B.Tech students."
2. Context: "I know Python basics, and my exam is in two weeks."
3. Task: "Explain machine learning using a Swiggy delivery-time example."
4. Format: "Five bullet points, then three quiz questions with answers at the end."

Bonus line: "Before you answer, ask me questions if anything is unclear."

When an answer feels generic, the missing part is usually context. This works in ChatGPT, Gemini, Claude or any assistant. Prompt engineering is mostly being specific.""",
        "prompt engineering,prompt formula", "PROMPTS"),
    7: ("""Save this list so you don't lose it.

7 places to learn AI properly, at no cost:
1. Elements of AI (University of Helsinki): the big picture, no code
2. Machine Learning Crash Course (Google)
3. Kaggle Learn: Python, pandas and ML in your browser
4. 3Blue1Brown's neural network videos
5. Practical Deep Learning for Coders (fast.ai)
6. Neural Networks: Zero to Hero (Andrej Karpathy): build a small GPT from scratch
7. The Hugging Face LLM Course

Don't start all seven. Pick one, finish it, then the next. All were open at no cost when we checked on 4 Dec 2026; check the course page before you enrol. Free AI courses are only useful if you finish them.""",
        "free AI courses,learn AI", "CAREER", "#FreeAICourses #LearnAI #MachineLearning #Xplaind"),
    8: ("""Take the 2-minute level check at xplaind.in (link in bio) once you know which AI roles fit you.

Which AI role fits you? Four questions:
1. Love writing code for hours? AI engineer or ML engineer
2. Love talking to users and deciding what to build? AI product manager
3. Love fixing slow, boring processes? AI automation specialist
4. Care about rules, risk and fairness? AI governance and compliance

More than one yes is normal. Pick the one you'd happily practise on a Sunday. None of these AI jobs is better than the others, and people move between them later. Then find your level and start from there.""",
        "AI jobs,AI roles", "CAREER", "#AICareer #AIJobs #CareerInAI #Xplaind"),
    9: ("""Save this for your next AI interview.

RAG explained in 60 seconds. RAG means retrieval augmented generation: find the right text first, then answer from it.
1. Split your documents into small chunks
2. When a question comes in, search for the chunks closest in meaning
3. Give those chunks to the model and ask it to answer only from them, with the source

Interview tip: if they ask why not paste the whole document into the prompt, say it's slower, costs more, and long prompts can bury the answer.

The idea comes from Lewis et al., 2020. Most "chat with your documents" AI apps work this way.""",
        "RAG,retrieval augmented generation", "BASICS", "#RAG #GenerativeAI #AIExplained #Xplaind"),
    10: ("""Share this with the friend who studies the night before the exam.

Study tips for when you study with AI, 4 rules so you don't fool yourself:
1. Try first: 5 minutes on your own before you ask AI anything
2. Ask for hints, not answers: "Give me one hint, not the solution."
3. Explain it back: "Point out what I got wrong or missed."
4. Quiz yourself later: ask for 5 questions and answer them 3 days from now

Bonus: "Here's my working. Check it step by step. Don't solve it for me."

Reading a clear AI answer feels like learning, but recognising isn't recalling. The effort is what makes it stick; researchers call it retrieval practice (Make It Stick, Brown, Roediger and McDaniel).""",
        "study with AI,study tips", "PROMPTS", "#StudyWithAI #StudyTips #StudentsOfIndia #Xplaind"),
    11: ("""Save this, and send it to someone who mixes them up.

AI vs machine learning vs deep learning vs generative AI, as 4 circles inside each other:
1. AI: any computer doing a task that needs some intelligence, even a rule-based chess program
2. Machine learning: learns patterns from examples instead of rules (a spam filter)
3. Deep learning: machine learning with many-layered neural networks (face unlock)
4. Generative AI: deep learning that creates new text, images or audio (ChatGPT)

Every generative AI tool is machine learning, but not all machine learning is generative. One line to remember: AI is the goal, ML is a method, deep learning is a kind of that method, GenAI is one thing it can do.""",
        "AI vs machine learning,deep learning", "BASICS", "#ArtificialIntelligence #MachineLearning #DeepLearning #Xplaind"),
    12: ("""Save this list of AI project ideas for your next build.

6 AI projects that get freshers noticed:
1. Chat with your college notes, with page numbers in every answer
2. A resume vs job description matcher that lists missing skills
3. A UPI SMS expense sorter
4. A prediction model (delivery time, house prices) with an honest test score
5. An agent that does one real task, with a person approving each step
6. A tool for one real person you know: a shop owner, a teacher, your hostel

For each one, write a short README: the problem, how it works, what you'd improve. These AI project ideas beat another movie recommender because you can explain the choices.""",
        "AI project ideas,AI projects", "CAREER", "#AIProjects #FresherJobs #MachineLearningProjects #Xplaind"),
    13: ("""Practise this answer with the AI mock interview at xplaind.in (link in bio).

"Tell me about your project" is one of the most common interview questions. Answer it in 4 steps:
1. The problem, in one sentence
2. What you built, and why you chose that approach
3. The hard part, and how you fixed it
4. The result, honestly, with real numbers

Keep it under 90 seconds, then stop and let them ask. The hard part is what interviewers remember, because it shows how you think. Say it out loud before the interview, not just in your head. The example numbers on screen are illustrative.""",
        "interview questions,tell me about your project", "CAREER", "#InterviewTips #PlacementPrep #MockInterview #Xplaind"),
    14: ("""Save this and automate your first boring task this week.

Your first automation, in 5 steps (example: club sign-ups):
1. Trigger: a new form response starts the workflow (n8n or Zapier, without much code)
2. Save it: add a row to a Google Sheet
3. Reply: send a confirmation email with date and venue
4. The AI step: tag each "why join" answer as beginner, intermediate or advanced
5. Test with three fake entries and add a failure alert

Start with something you do every week. Once it works, it gives that time back every week after. This is what workflow automation with AI looks like at small scale.""",
        "workflow automation,n8n", "BUILD", "#Automation #NoCode #n8n #Xplaind"),
    15: ("""Share this with your class group.

5 ways to catch AI hallucinations, the wrong answers that sound sure:
1. Ask for the source, then open it. If it doesn't exist, nothing in that answer is safe.
2. Check numbers and dates against an official page
3. Ask the same question a different way
4. The 10-second check: "Which parts of your answer are you least sure about?"
5. For code, run it. For facts, search them.

Keep AI for drafting and explaining, and keep the final check for yourself. Checking AI answers is a real skill now, and employers notice it.""",
        "AI hallucinations,AI answers", "PROMPTS", "#AIHallucination #ChatGPTTips #StudyWithAI #Xplaind"),
    16: ("""Save this. It comes up in AI interviews more than you'd think.

How ChatGPT was trained, in 3 stages:
1. Pretraining: read a huge amount of text and learn one skill, guessing the next word
2. Instruction tuning: learn from thousands of good question and answer pairs written by people
3. Feedback: people rank answers, a reward model learns their preferences, and the chatbot is trained toward them

Stage 3 is reinforcement learning from human feedback (RLHF). It's why the chatbot sounds helpful and polite, and why a raw language model doesn't chat at all. Source: Ouyang et al., 2022 (the InstructGPT paper).""",
        "how ChatGPT was trained,RLHF", "BASICS", "#LLM #ChatGPT #AIExplained #Xplaind"),
    17: ("""Save this before you update your resume.

One of the most useful resume tips: the 4-blank resume bullet template.
1. A strong verb: built, cut, automated, designed
2. What you made, in plain words
3. How: the tools and data
4. The result, with a real number

Example: "Built a model predicting canteen food demand with Python and 2 years of sales data, cutting food waste about 18% in a 4-week trial." (example numbers; use yours)

No real number yet? Use scale: "used by 40 classmates". Then ask AI: "Make this under 20 words. Keep every fact. Add nothing new." Recruiters ask about every number, so never let AI invent one.""",
        "resume tips,resume bullet", "PROMPTS", "#ResumeTips #FresherResume #ChatGPTPrompts #Xplaind"),
    18: ("""Check your resume against a real job at xplaind.in (link in bio).

5 ATS resume fixes before you apply:
1. A simple one-column layout. Tables and text boxes can scramble in applicant tracking systems.
2. Use the job description's exact words for skills you really have
3. Every project bullet has a result, not just a task
4. A working GitHub link with a README a stranger can follow
5. A PDF named with your name, not resume_final_FINAL(2)

Many companies run resumes through software before a person reads them, so these resume tips matter. Xplaind's resume review matches your resume to a job description and lists what's missing. Numbers on screen are an example.""",
        "resume tips,ATS resume", "CAREER", "#ResumeTips #ATS #JobSearchIndia #Xplaind"),
    19: ("""Follow for part 2: building an AI agent yourself, step by step.

What is an AI agent? A chatbot answers; an agent takes actions using tools. It runs a loop:
1. Read the goal and what it knows so far
2. Plan one small step
3. Use a tool (search, calendar, booking site)
4. Check the result. Done? If not, loop again.

Example: "Book a train from Chennai to Bengaluru on Friday evening." Most agent mistakes happen at step 4: if it can't tell the goal is done, it loops forever or stops too early. Good AI agents ask a person before anything that costs money. The loop is described in the ReAct paper (Yao et al., 2022).""",
        "AI agent,AI agents", "BUILD", "#AIAgents #AgenticAI #BuildWithAI #Xplaind"),
    20: ("""Save this and start on Monday.

Learn Python for AI in 30 days, one hour a day:
Week 1: basics (variables, lists, loops, if, functions)
Week 2: data (dictionaries, reading files, handling errors)
Week 3: pandas (load a CSV of IPL scores and answer five questions)
Week 4: call an AI model from your code and build one small tool you'd use

Code along, never just watch. Stuck? Ask AI why the error happens, not just for the fix. By day 30 you'll have one small project on GitHub, and that's what you show, not a certificate. Missed a day? Don't restart. Continue tomorrow.""",
        "learn Python,Python for AI", "BUILD", "#LearnPython #PythonForAI #CodingForBeginners #Xplaind"),
    21: ("""Follow for one AI idea, explained simply, every day.

Embeddings explained with a map:
1. An embedding gives every piece of text coordinates (hundreds of numbers, not two)
2. Text with similar meaning lands close together, even with no shared words
3. To search, turn the question into coordinates and find the nearest text

That's why "laptop charger not working" can find a page called "charging port repair". The same idea powers RAG search, similar-song recommendations and photo search from a sentence. Embeddings are how AI search finds meaning instead of matching keywords.""",
        "embeddings,AI search", "BASICS", "#Embeddings #AIExplained #VectorSearch #Xplaind"),
    22: ("""Save this guide to 4 AI tools: ChatGPT vs Gemini vs Claude vs Perplexity.

Which AI assistant for which job (a starting point, not a ranking):
1. Research with sources: Perplexity shows the web pages behind each answer
2. Long documents: Claude handles long reports well
3. Work inside Google apps: Gemini connects to Gmail, Docs and Drive
4. Everyday help, voice and images: ChatGPT is a strong all-rounder

One rule for all of them: don't paste Aadhaar numbers, passwords or office documents into a personal account. No AI tool is best at everything, and features change every few months; checked on 4 Dec 2026. The best test is your own task: give two of them the same real job and compare.""",
        "AI tools,ChatGPT vs Gemini", "PROMPTS", "#AITools #ChatGPT #Gemini #Xplaind"),
    23: ("""The full RAG lesson, with code to run, is at xplaind.in (link in bio).

Build a chat with PDF app in 5 steps:
1. Extract the text page by page, and keep the page number
2. Split it into chunks of a few hundred words, with a little overlap
3. Turn each chunk into an embedding and keep it in a vector store
4. For each question, find the closest chunks and send them to the model
5. Write 10 questions with known answers and test every time you change something

Most wrong answers come from bad chunks, not the model, so read the retrieved text before you blame the AI. Step 5 is what turns a demo into a RAG project you can defend in an interview.""",
        "chat with PDF,RAG project", "BUILD", "#RAG #AIProjects #Python #Xplaind"),
    24: ("""Save this for your next AI system design round: 3 questions decide it.

Prompting vs RAG vs fine-tuning (or fine-tuning vs RAG, as interviews ask it): the 3-question rule. Start with the cheapest:
1. Can a better prompt with a few examples fix it? Then just prompt.
2. Does it need facts it doesn't have (your notes, your policies)? Use RAG.
3. Does it need a fixed style or format, thousands of times, that prompts can't hold? Consider fine-tuning.

The common mistake is fine-tuning to teach facts. Facts change. Fine-tuning teaches behaviour; RAG brings knowledge. Many real systems use all three. A good read on this: AI Engineering by Chip Huyen.""",
        "fine-tuning vs RAG,fine-tuning", "BUILD", "#FineTuning #RAG #LLM #Xplaind"),
    25: ("""Save this and revise it before your AI interview.

5 AI terms every interview uses, one line each:
1. Token: a piece of text the model reads, about three quarters of an English word on average
2. Context window: how much text the model can look at in one go
3. Embedding: text turned into numbers, so similar meanings sit close
4. Temperature: not accuracy, but how random the word choices are. Low for facts, higher for ideas.
5. Hallucination: a confident answer that isn't true

Bonus: RAG, find the right text first, then answer from it. If you can explain each with one example, you're ahead in AI interview questions.""",
        "AI interview questions,AI terms", "BASICS", "#AIInterview #LLM #AIExplained #Xplaind"),
    26: ("""Save this and try it on your hardest topic tonight.

Exam preparation with AI: learn any topic in 20 minutes (example: gradient descent):
1. 5 min: "Explain it like I'm 12, with one everyday example."
2. 5 min: "Now explain it at exam level, and list the 3 things students usually get wrong."
3. 5 min: close the chat and write your own 5-line explanation from memory
4. 5 min: paste it back. "What's missing or wrong? Then quiz me with 3 questions."

Repeat step 4 three days later with new questions. Step 3 is the one that makes it stick, so don't skip it. This is one of the most useful ways to study with AI before an exam.""",
        "study with AI,exam preparation", "PROMPTS", "#StudyWithAI #ExamPrep #StudyTips #Xplaind"),
    27: ("""Save this and ship your portfolio this weekend.

Build a portfolio website with AI, in 5 steps:
1. Write the content first: name, one line about you, three projects, contact links
2. Ask an AI coding assistant for one simple, fast, mobile-first page from that content
3. Run it on your laptop and fix one thing at a time
4. Read the code, and ask the assistant to explain any line you don't understand
5. Put it online with GitHub Pages or Vercel (both host simple sites at no cost; checked 4 Dec 2026)

Under each project, add one line: what you built and one thing you learned. If an interviewer asks how you built it, step 4 means you can answer.""",
        "portfolio website,AI coding assistant", "BUILD", "#Portfolio #WebDevelopment #BuildWithAI #Xplaind"),
    28: ("""See which of these 4 AI roles fits your current job at xplaind.in (link in bio).

A career switch to AI doesn't always need heavy coding. 4 roles:
1. AI product manager: decides what to build and when the AI is good enough to ship
2. AI automation specialist: connects forms, email and AI models so work runs on its own
3. AI quality and evaluation: if you've done software testing, you already know how to find where things break
4. AI governance and compliance: makes sure AI is safe, fair and allowed

All four need you to understand how AI works, and a little Python helps, but not years of it. The switch page shows your first month too.""",
        "career switch to AI,AI roles", "CAREER", "#CareerSwitch #AIJobs #NonTechToTech #Xplaind"),
    29: ("""Share this with someone who's worried about AI.

Will AI take your job? 4 myths and facts about AI jobs:
1. Myth: AI replaces whole jobs. Fact: it usually takes over tasks inside a job, like first drafts or data entry.
2. Myth: only tech jobs are affected. Fact: writing, support, finance and design are changing too.
3. Myth: experience no longer matters. Fact: knowing what good looks like is how you catch AI's mistakes.
4. Myth: you can wait and see. Fact: people who learn the tools early help shape how their team uses them.

The World Economic Forum's Future of Jobs Report 2025 points the same way: roles change and skills need updating. Better question than "will AI take my job": which of my tasks can AI do, and what do I do with the time?""",
        "AI jobs,future of jobs", "BASICS", "#FutureOfWork #AIJobs #Upskilling #Xplaind"),
    30: ("""Save this list and pick your first skill for January.

10 AI skills to learn in 2027 (AI skills 2027 list):
1. Prompting with role, context, task and format
2. Python basics
3. Checking AI answers
4. Working with data in tables
5. Calling AI models from code
6. RAG: making AI answer from your documents
7. Automating workflows
8. Simple agents with human approval
9. Evaluation: testing whether an AI system is actually good
10. Explaining your AI work clearly to people who don't code

Number 10 is the one nobody puts on a resume, and it's the one that gets you through interviews. Pick one AI skill a month and you'll have most of this list by December.""",
        "AI skills,AI skills 2027", "CAREER", "#AISkills #LearnAI #Upskilling #Xplaind"),
}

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
