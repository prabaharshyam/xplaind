# Website content audit and rewrite (29 Dec 2026)

Requirements CR-1 (copy) and CR-2 (search). The audit covered the 2,159 addresses in the sitemap, crawled on a local production build, and about 50 live pages read one by one. Scores are Claude's judgement, not a measurement.

## Strategy

- **Who:** people with a job who want to move into AI (about 70%), then students and freshers (30%). Learners everywhere; India keeps rupee prices.
- **What hurts:** they don't know which AI role fits them, what to learn first, whether they need to code, or whether they can speak about it in an interview.
- **Positioning:** the route from the job you have to an AI interview you are ready for. Courses teach topics; Xplaind gives the order, the check and the practice.
- **Main promise:** see the AI roles that fit you, learn each topic in order in simple English, and practise the interview out loud.
- **Voice:** calm, short, specific. Say the problem, how it helps, what changes for the learner, then the next step. No promises of a job.
- **Main goal of the site:** a visitor picks a role and opens a roadmap (then an account). Second goal: the first mock interview, which leads to a pass.

## What is different (public pages, December 2026)

| Others | What they do well | What Xplaind can say honestly |
| --- | --- | --- |
| roadmap.sh | Well-known role maps | Every topic also has its own lesson, a check and interview practice |
| DeepLearning.AI, Coursera | Strong single courses | Tells you which one to take and when |
| ProjectPro, Educative and other AI mock interviews | Interview practice | The interview sits beside the lessons for the same role |
| RemNote, YouLearn, Quizlet and other notes tools | Flashcards from a PDF | Page and exact words behind each answer, the file stays on your device, and a retest on what you missed |

The full teardown of nine competitors is in [competitor-teardown.md](competitor-teardown.md). No single feature is unique. The combination is: from any job, in order, in five languages, up to a spoken interview.

## What changed

| Where | Before | Problem | Now |
| --- | --- | --- | --- |
| Mock interview page | Server HTML held only "Loading the mock interview" | Search engines saw a page with no heading and no words | The whole setup page is in the HTML, with a guide and questions for new visitors |
| Notes tool, title | Study from my notes & books | A tool name, not a benefit | Turn your notes into tests and flashcards (the name stays above it) |
| Notes tool, line | Upload a PDF, Word or PowerPoint file. Ask it questions... | Lists functions | Rereading feels like studying, but a test shows what you really know... |
| Notes tool, privacy chip | Never uploaded | Not true: passages do go to the AI | Only the passages it needs go to the AI |
| Notes tool, sign-up card | Spoke only of the tutor, resume and interview | A visitor never learned they could try this tool | Sign up, then open your first file, with what a free account includes |
| Home | Notes tool not mentioned | A strong feature nobody could find | A short section: Stop rereading your notes. Test yourself. |
| Home 01 | Start from where you are today | Says nothing about what you get | See which AI roles fit the work you do now |
| Home 03 | A step-by-step roadmap for each of the 11 hottest AI roles of 2027 | Repeated the label above it | Random tutorials leave gaps. A roadmap doesn't. |
| Home, hero | Nothing about signing up | A doubt before the first tap | See your roles and first month without signing up. |
| Home, questions | "What is Xplaind?" was sixth, folded away | First question of any new visitor and of AI answers | First. The five shown now go: what is it, can I do it, do I have time, what does it cost, will it work |
| Projects | Guided projects | Generic | Build AI projects you can explain in an interview |
| Practice cards | Practice | Generic | Practise until you can say the answer out loud |
| Prep plan | Interview prep | Generic | Your interview prep, day by day |
| Projects, search title | Build a Portfolio That Gets Hired | Promises a result | Build a Portfolio, Step by Step |
| Resume review | Get your resume shortlisted for AI jobs | Promises a result (PS-5) | Find what to fix in your resume before you apply (changed later the same day, on the owner's word) |
| About, founder letter | Most of it is free to learn | 74 of 420 lessons are free | The basics are free to learn |
| Search data and llms.txt | "Built in India", "to help India learn AI faster", salaries in India only | The site is for learners everywhere (GL-1) | Says so; salaries in the US, the UK and India |

## Search terms by page

No search-volume tool was available, so these come from the page's purpose and from who ranks today, not from volumes.

| Page | Main term | Also | The visitor wants |
| --- | --- | --- | --- |
| / | learn AI online | AI career path, switch to AI | A place to start |
| /switch | switch to AI career | AI career change, AI jobs without coding | To know if they can |
| /switch/testing and the other five | software tester to AI | the same for each field | An answer for their own job |
| /paths, /roadmap/... | AI engineer roadmap | generative AI roadmap, MLOps roadmap | The order to learn in |
| /interview/simulator | AI mock interview | AI interview practice | To practise now |
| /interview/for/... | AI engineer interview questions | by role | Questions with answers |
| /ai/book | turn notes into flashcards | AI study tool for PDF, PDF to quiz | To study a file now |
| /ai/resume | AI resume review | resume check for AI jobs | To fix a resume |
| /projects | AI projects for beginners | AI portfolio projects | Something to build |
| /jobs | AI engineer salary | by country | A number |

"AI Mock Interview" and "AI Interview Questions" are kept on separate pages so they don't compete.

## Search health, before and after

| Check, over 2,159 addresses | Before | After |
| --- | --- | --- |
| Pages with no heading in the server's HTML | 1 | 0 |
| Pages that share a title with another page | 240 | 0 |
| Descriptions cut off mid-sentence | 2,013 | 1,052 |
| Descriptions over 160 characters | 1 | 0 |
| Titles shortened with "…" | 598 | 622 |
| Pages with breadcrumb data | 420 | 2,039 |
| Pages with no structured data | 1,688 | 90 |
| Pages under 150 words | 34 | 33 |
| Broken addresses, missing canonicals, images without alt text | 0 | 0 |

Shortened titles went up by 24 because translated titles now name their language. Most descriptions still cut are lessons and questions whose first sentence is longer than the limit.

Titles of long lessons and interview questions are still shortened: the full words stay in the page heading, and search engines shorten them anyway.

## Scores

| Area | Out of | Before | After | Why it is not higher |
| --- | --- | --- | --- | --- |
| Customer psychology and messaging | 20 | 12 | 16 | The pass offer still comes before the visitor has seen any value |
| Copywriting | 15 | 10 | 13 | Role and lesson pages were not rewritten one by one |
| Conversion | 15 | 9 | 12 | No test with real visitors yet |
| Positioning | 10 | 7 | 8 | The difference is a combination, which takes longer to explain than one feature |
| Search | 15 | 9 | 12 | Long titles, a few pages that need JavaScript, few links from other sites (not measured) |
| AI answers | 10 | 6 | 8 | Little about Xplaind on other sites for AI tools to quote (not measured) |
| Trust | 10 | 6 | 7 | Testimonials have no photo, company or dated result |
| Clarity and small text | 5 | 3 | 4 | Some app screens still use tool names as titles |
| **Total** | **100** | **62** | **80** | |

## Recommended, not done

1. **Move the pass offer** on the home page below "Every lesson, the way you would explain it to a friend". It follows the hero today by the owner's decision (PAY-22).
2. **Ask early learners** for a photo, a company name and one dated result. Nothing else would add as much trust.
3. **SoftwareApplication data:** Google shows a rich result only with real ratings or reviews. Add it once there are some.
4. **"Shortlisted" elsewhere:** the resume page's search title ("Get Shortlisted") and its line in the menu ("Fixes that get you shortlisted") still promise a result. The page headline was changed on 29 Dec.
5. **India's market figures** on the home page speak to one country. Show world figures to visitors elsewhere, once sourced.
6. **Test one change at a time** and judge by signed-up visitors, not clicks.
