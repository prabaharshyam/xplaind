// FOCUS-2 (2026-11-12): how to use the site, for the AI tutor, which took over X Bot's job of
// helping learners find their way. Interface help, not editorial content: each entry names a page.

export type GuideEntry = { t: string; a: string; h: string };

export const SITE_GUIDE: GuideEntry[] = [
  {
    t: "Where should I start?",
    a: "Pick the job you want on the Roadmaps page and open its roadmap. If you already know some AI, take the 2-minute level check first: it skips what you know and gives you the next five steps.",
    h: "/paths",
  },
  {
    t: "Find my level with the placement test",
    a: "The 2-minute level check (or the full test, about 10 minutes) needs no sign-up and places you on a roadmap so you skip topics you already know.",
    h: "/start",
  },
  {
    t: "How do I mark a topic done, learning or skipped?",
    a: "On a roadmap, tap Mark on a topic card and choose Learning, Done or Skip. You can also do it at the top of every lesson. Tap the active choice again to put it back to to do.",
    h: "/paths",
  },
  {
    t: "Where do I see my progress and streak?",
    a: "Your dashboard shows your streak and what you have finished. It is saved in this browser; sign in to keep it across devices.",
    h: "/dashboard",
  },
  {
    t: "Practice a mock interview out loud",
    a: "The mock interview asks real AI interview questions against the clock. Answer out loud or type, then get a report on what you covered, what you missed and how well you know each concept.",
    h: "/interview/simulator",
  },
  {
    t: "Browse interview questions with model answers",
    a: "The interview question bank has questions by topic and role, each with a short answer, a deeper answer and the lesson to revise.",
    h: "/interview",
  },
  {
    t: "Revise with interview flashcards",
    a: "Practice turns interview questions into flashcards. Questions you miss come back first.",
    h: "/practice",
  },
  {
    t: "Build a portfolio project",
    a: "Every roadmap stage ends in a guided project: step-by-step instructions, hints and a rubric to check your work before you share it.",
    h: "/projects",
  },
  {
    t: "Find the best course for a topic",
    a: "Each lesson names the one course we think teaches it best, with why. The Courses page lists them all. Paid ones show the price and the date we checked it.",
    h: "/resources",
  },
  {
    t: "Earn an AI certification",
    a: "The Certifications page lists AI certifications worth having, what each costs and how to prepare.",
    h: "/certifications",
  },
  {
    t: "Look up an AI word in the glossary",
    a: "The glossary explains every AI term on the site in simple English, with the lessons that use it.",
    h: "/glossary",
  },
  {
    t: "Browse lessons by topic",
    a: "The Library's By topic view groups every lesson by subject, such as RAG, agents, evals or Python, whichever roadmap it belongs to.",
    h: "/library/topics",
  },
  {
    t: "Test yourself on your own book",
    a: "Study from my notes & books turns your PDF, Word file or notes into a timed MCQ test or a deck of flashcards. Choose chapters, difficulty, number of questions and time; the report quotes the page for each answer and says what to reread.",
    h: "/ai/book",
  },
  {
    t: "Use the AI tools",
    a: "The AI tools (the AI tutor, interview feedback, resume review and study from your notes) are part of Pro. A free account includes 5 AI tutor questions a day, three resume reviews, one 2-question AI mock interview and two tries of each other tool; a Pro pass gives a daily allowance.",
    h: "/ai",
  },
  {
    t: "Do I need an account?",
    a: "Anyone can read the quick answer and why it matters on every lesson, preview every roadmap and take the level test. A free account opens the basics lessons in full, videos, courses, project guides and roadmaps, and keeps progress across devices. The intermediate to expert lessons and the AI tools are part of Pro; a free account includes some free tries of them. Learners under 18 can read the lesson previews without an account.",
    h: "/signin",
  },
  {
    t: "Which lessons are free and which are Pro?",
    a: "The basics lessons (Beginner 1 to 3) are free with an account. The intermediate to expert lessons come with a Pro pass, apart from three free ones on the AI System Architect roadmap; without one you still see its quick answer. The Pricing page lists every Pro lesson by role.",
    h: "/pricing",
  },
  {
    t: "How do you choose which courses to recommend?",
    a: "We rank courses on how well they teach the topic, never on commission, and we show every price with the date we checked it.",
    h: "/how-we-rank",
  },
  {
    t: "Read guides and articles",
    a: "The blog has longer guides on careers in AI, how to choose a path and how to prepare for interviews.",
    h: "/blog",
  },
  {
    t: "Change settings or delete my data",
    a: "Settings lets you manage your account and export or delete what is stored.",
    h: "/settings",
  },
  {
    t: "Stay on track each week",
    a: "Stay on track gives you this week's lessons for your hours, a Monday calendar reminder, and, with an account, one progress email every Monday for 13 weeks.",
    h: "/plan",
  },
];

/** One line per page for the tutor's prompt: "path | what it is for". */
export const siteGuideText = (guide: GuideEntry[] = SITE_GUIDE) => guide.map((g) => `${g.h} | ${g.t}`).join("\n");
