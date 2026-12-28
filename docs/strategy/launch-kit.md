# Launch kit: videos and community posts

Written 2026-12-28 for the site audit's P2. **Drafts for the owner to record, change and post in their own words and from their own account.** Nothing here has been published. Every number comes from the site on that date; check `/llms.txt` for today's before posting. Say you are the founder in every post.

## Five short videos (screen recording and your own voice, 3 to 5 minutes)

Same shape each time: the problem in one line, do the thing on screen, what went wrong, one link.

| # | Title | What to show | Link at the end |
| --- | --- | --- | --- |
| 1 | From production support to AI: what I would learn first | `/switch/application-support`: pick the job, open the best-fit role, show what can be skipped | `/switch` |
| 2 | I failed my own AI mock interview | Take the spoken interview live. Keep the bad answer in. Open the report and answer the follow-up again | `/interview/sample-report` |
| 3 | Is this RAG project good enough to show an employer? | Open a starter kit, then run the repository check on your own project and read the lowest score aloud | `/projects/rag-app-with-test-set` |
| 4 | One AI idea in five languages | One open lesson, switching English, Tamil, Hindi, Tanglish, Hinglish | `/samples` |
| 5 | roadmap.sh or Xplaind? When to use each | The comparison page, starting with when roadmap.sh is the better choice | `/compare/xplaind-vs-roadmap-sh` |

**Script for video 2, the one to record first**

> I built an AI interviewer, so today it interviews me. No edits.
> (Start the interview. Answer the first question normally.)
> That was the answer I would have given in a real interview. Here is the report.
> (Read the score and the first thing it missed.)
> It is right. I named the tool and never said how I would test it. Let me answer that one again.
> (Answer again.)
> That is the whole idea: find the gap here, not in the real room. There is a sample report you can read without signing up. The link is below.

## Community posts

Read each community's rules on the day: many limit self-promotion or give it a weekly thread. Post to one a week, answer every comment, and do not ask anyone to upvote.

**r/developersIndia**

> **Title:** I put 500 AI interview questions with model answers and marking points in one place. What is missing?
>
> I am the founder of Xplaind, so this is my own project. I kept seeing question lists with no way to tell a good answer from an average one, so each question has a short answer to say out loud, the follow-up an interviewer asks next, and what earns marks.
>
> They are free to read: https://xplaind.app/interview
>
> If you have interviewed for an AI role in the last six months, which question did you get that is not there? I will add it.

**r/learnmachinelearning**

> **Title:** What makes a portfolio RAG project look production-ready? My checklist, tell me what you would change
>
> 1. One command runs a test set and prints the results
> 2. Every answer names the document it came from
> 3. Questions the documents cannot answer get a refusal, and a test proves it
> 4. CI runs the tests on every push
> 5. No API key in the repository
>
> I run a learning site (Xplaind, my own project) and this is the bar I set for its RAG capstone. What would you add or drop?

Put the link in a comment only if someone asks.

**LinkedIn**

> Most AI learning plans stop at "finish the course".
>
> Interviews start after that: what did you build, how did you test it, what broke?
>
> So on Xplaind every lesson now ends with how to say it in an interview, and the follow-up question that catches people.
>
> Three full lessons are open, no account needed, in English, Tamil, Hindi, Tanglish and Hinglish: https://xplaind.app/samples
>
> If you are moving into AI from support, testing or operations, what is stopping you right now?

**Show HN**

> **Title:** Show HN: Xplaind – AI role roadmaps with a spoken mock interview
>
> I built this alone. It has 11 roadmaps into AI jobs. Each step has a lesson and links to the best course for it elsewhere, and at the end an AI interviewer asks questions out loud, follows up and scores the answers against a rubric.
>
> You can read these without an account: three full lessons (https://xplaind.app/samples), a sample interview report, and 500 questions with rubrics. The basics lessons and roadmaps are free. The deeper lessons and full interviews are paid.
>
> I would most like feedback on whether the scoring is fair.

Post Show HN only on a day you can answer comments for several hours.

## Messages only the owner can send

**Zaiphr Labs, to correct their case study of Xplaind**

> Hello, thank you for the case study on Xplaind. Some facts in it are out of date and search engines are repeating them. Could you update them?
>
> - Address: https://xplaind.app (xplaind.in now redirects there)
> - Size: 11 roadmaps, 420 lessons
> - Price: passes of ₹399 for 30 days, ₹2,394 for 6 months and ₹4,788 for 12 months, one payment with no auto-renewal. There is no ₹99 plan
>
> Current facts are always at https://xplaind.app/llms.txt. Thank you.

**Learners who gave a testimonial, to ask for proof**

> Thank you again for your words about Xplaind. If you have changed role or cleared an interview since, would you share how? Any of these you are happy to make public: your role before and now, how many months and hours a week it took, your LinkedIn, a project link, and the hardest part of the interview. Say no to any part, and I can remove it whenever you ask.

Put their answers under `proof:` in `content/testimonials/testimonials.yaml`, with their yes in writing.
