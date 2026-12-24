// The site's own pages in search: every page the menus name, and the ones people look for by a word that is in no lesson
// title ("price", "refund", "contact").
import { MENU_ITEMS, PRO_LINK } from "@/lib/nav";
import type { SearchItem } from "./search";

const page = (t: string, h: string, s: string): SearchItem => ({ k: "page", t, h, s });

export const PAGE_ITEMS: SearchItem[] = [
  ...MENU_ITEMS.map((i) => page(i.label, i.href, i.note)),
  page(PRO_LINK.label, PRO_LINK.href, "Pro plans, price, cost and what each pass includes"),
  page("Learn AI without coding", "/blog/learn-ai-without-coding", "Start with no coding, code or programming background"),
  page("Learn Python from zero", "/stop/python-setup", "Python basics for beginners: five free short lessons, no coding background"),
  page("AI for students and freshers", "/switch/student", "Fresher, fresh graduate, college student, first job in AI, no experience"),
  page("Level test", "/start", "Check your level and see where to begin"),
  page("Daily interview drill", "/interview/drill", "One question a day, out loud"),
  page("Sample interview report", "/interview/sample-report", "What you get after an AI mock interview"),
  page("Learner stories", "/stories", "Reviews and testimonials from learners"),
  page("Blog", "/blog", "Guides on learning AI and getting hired"),
  page("About Xplaind", "/about", "Who runs Xplaind and why"),
  page("Contact", "/contact", "Email, phone, help and support"),
  page("Refunds and cancellation", "/refunds", "Refund policy for a Pro pass"),
  page("Terms", "/terms", "Terms of use"),
  page("Privacy", "/privacy", "What we store and how to delete it"),
];
