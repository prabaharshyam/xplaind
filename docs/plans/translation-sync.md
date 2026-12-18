# Translation sync after the English rewrite (CQ-5)

Written 2026-12-04, when the English rewrite (CQ-2 to CQ-4) finished for all 231 lessons. This plan is for whoever does the translations next, most likely a second Claude account with no memory of this work. Read `CLAUDE.md` and `docs/HANDOVER.md` first.

## What needs doing

Every lesson has four translation files: `content/translations/<lang>/<id>.mdx` for `hi` (Hindi, Devanagari), `ta` (Tamil script), `hinglish` (the Hindi wording in English letters) and `tanglish` (the Tamil wording in English letters).

On 4 Dec 2026, per language:

- **104 lessons are stale.** Their English was rewritten in December (103 of them), or a sentence changed (cloud-fundamentals), after the translation was made.
- **24 lessons have no translation yet**: the AI Security path plus the two harness lessons. The list is below.
- **103 lessons are up to date.** These are the pilot and batches 1 and 2, translated and checked on 28 and 29 Nov.

That is 128 lessons and 512 files in all. Do not work from these numbers; ask the repository:

```bash
npm run translations:status -- --lang hi
```

It prints one row per lesson that needs work: `status`, `lang`, `id`, the English file and `base`. The status is `stale` or `missing`. `base` is the commit where that translation was last changed.

A lesson counts as stale only when text that a translation carries has changed in English. Those parts are the title, outcome, answer, why_it_matters, flashcards, exercise, ask, explain_in_interview and the body. Edits to English-only fields (code_task, reviewed_on, sources) do not count. The list shrinks as you commit, so it is also your resume list after a usage-limit stop.

```bash
npm run translations:status -- --check <id> <lang>
```

This checks one file against its English: the code blocks must be identical, and every number in the English body must appear in the translation.

The 24 lessons with no translation:

- agent-tool-security
- ai-powered-attacks
- ai-red-teaming
- ai-security-program
- ai-supply-chain
- ai-threat-modeling
- cloud-security-basics
- cryptography-basics
- data-model-poisoning
- harness-engineering
- how-attacks-work
- identity-and-access
- incident-response-basics
- linux-for-security
- llm-app-threats
- logs-and-siem
- long-running-agent-harnesses
- ml-threat-detection
- model-privacy-attacks
- networking-for-security
- phishing-social-engineering
- security-testing-ci
- threat-detection-attack
- web-app-security

## Order (owner decision, 4 Dec)

1. **Hindi** for all 128 lessons: stale first, then missing.
2. **Tamil** for all 128, in the same order.
3. **Hinglish**, written from the committed Hindi file, not from the English.
4. **Tanglish**, written from the committed Tamil file.

When a language is finished, open a pull request and merge it, then start the next one. The owner asked for this so that each language goes live as soon as it is done.

## How to run a batch

Take 8 lessons from the status list, then:

1. **Translate.** Start one sub-agent per 2 stale lessons, or per 1 missing lesson, with the translator brief below. Give each agent:
   - the language;
   - the lesson ids;
   - the English file paths;
   - for stale lessons, the `base` commit, and this line: "Run `git diff <base> HEAD -- <english file>` to see what changed; if it changes most of the body, translate the whole lesson again from the current English."

   Run the agents in parallel.
2. **Check, Hindi and Tamil only.** Start one sub-agent per 2 lessons with the checker brief below, in fix mode. It compares every field and every section, and fixes what it finds. Skip this step for Hinglish and Tanglish: they are letter-for-letter versions of files that have already been checked.
3. **Gate.** You run these yourself, not a sub-agent. For each file, run `npm run translations:status -- --check <id> <lang>`, then `npm run content:validate` and `npx vitest run src/lib/content/mdx-compile.test.ts`. Fix anything they report, or send the lesson back to a sub-agent.
4. **Commit and push.** Make one commit per batch. Stage only that batch's files with `git add content/translations/<lang>/<id>.mdx`. Use the message `CQ-5: <Language> translations for <id>, <id>, ... match the new English`, with the attribution lines your session asks for. Then push.

Eight lessons per batch keeps a batch inside one 5-hour usage window, with room to spare. If a limit stops the agents mid-batch, throw away that batch's uncommitted files with `git checkout -- content/translations/<lang>/` or rerun those lessons. Committed batches are safe. Wait for the reset, then continue from the status list.

## Translator brief (give this to each translator sub-agent)

> You keep Xplaind lesson translations matching the English. Repo: the current directory. Do not run any git command that changes anything; `git diff` and `git show` are fine. Do not edit `content/stops/`, `docs/` or `CLAUDE.md`.
>
> **Style (owner-approved).** Write everyday spoken language, the way people talk at work: Tamil in spoken style ("பண்ணுது", "-னா"), Hindi in spoken style. Keep English for technical terms, product names, code, numbers and units.
>
> **Hinglish and Tanglish.** Hinglish is the committed Hindi file written in English letters, word for word. Tanglish is the committed Tamil file written in English letters, word for word. Never translate them from the English. Code blocks, numbers, ids and URLs stay exactly as in the English.
>
> **Flow diagrams.** In ```flow blocks you may translate the node text, but keep the arrows and the structure, and never put `|` or `->` inside node text.
>
> **Tables** keep the same rows and columns.
>
> **Front matter.** Keep `id` and `lang`. Translate `title`, `outcome`, `answer`, `why_it_matters`, `flashcards`, `exercise`, `ask` and `explain_in_interview` from the English lesson. Keep the same number of flashcards, exercise questions and `##` sections, in the same order. Set `translated_on` to today's date in Asia/Kolkata, as YYYY-MM-DD. Do not add `reviewed_by`. Quote YAML strings with double quotes, and never leave an unescaped double quote inside one; use single quotes or « » inside the text.
>
> **Missing translations.** Translate the whole lesson. Use an existing translation in the same language, such as `content/translations/<lang>/ai-and-jobs.mdx`, for format and tone.
>
> **Stale translations.** Read the diff you were given and update every part the English changed, so each part says what the new English says: same facts, numbers, examples, code, steps and warnings. If the English was largely rewritten, translate the whole lesson again.
>
> **Known traps:**
> - **"You are done when you can ..."** is a condition. You have finished only once you can do X. Do not turn it into "if you are done, you can ...".
> - **Superlatives stay superlatives.** "Smallest", "highest" and "the most expensive" must not become "small", "high" or "very expensive".
> - **Hedges stay.** Do not drop "often", "usually", "some" or "about", or turn them into certainties.
> - **Comparatives keep their degree.** "Cheaper" is not "even cheaper" and not plain "cheap"; add இன்னும் / ज़्यादा only when the English says "even" or "more".
> - **"As of <date>"** means a price or fact checked on that date, not "until". In Hindi write "के हिसाब से" (ke hisaab se), not "तक" alone.
> - **No tag-like text in prose.** `<name>` or `{x}` breaks the page build; put such text in backticks.
>
> **Before you finish**, run `npm run content:validate 2>&1 | grep -iE "error" | head -20`, then `npx vitest run src/lib/content/mdx-compile.test.ts`, then `npm run translations:status -- --check <id> <lang>` for each of your files, and fix anything reported. Reply briefly: the files you wrote, and anything you were unsure how to say.

## Checker brief, fix mode (Hindi and Tamil only)

> You are a careful bilingual reviewer (English with Hindi or Tamil). Do not run git commands that change anything. For each lesson id you are given:
>
> 1. Read the English `content/stops/<level>/<id>.mdx` and the translation `content/translations/<lang>/<id>.mdx`.
> 2. Compare them field by field and section by section: title, outcome, answer, why_it_matters, each flashcard, each exercise question and answer, ask, explain_in_interview, and every `##` section of the body.
>
> Report a mismatch, and fix it in the translation file, when the translation:
> - leaves out or adds a fact, step, warning, example detail or table row;
> - changes any number, unit, code, command, id or name;
> - says something the English does not mean;
> - keeps old content the English no longer has;
> - weakens or strengthens a superlative, comparative or hedge;
> - reverses "You are done when you can";
> - turns "as of" into "until".
>
> Do not report style preferences. Use the same style rules as the translator: spoken Hindi or Tamil, English for technical terms, code and numbers exactly as in the English, YAML strings in double quotes with no unescaped inner double quotes, and no tag-like text in prose.
>
> Then run `npm run content:validate` and `npx vitest run src/lib/content/mdx-compile.test.ts`, and fix anything reported in your files. Reply with the number of mismatches fixed per lesson and the most serious one.

## When a language is done

1. Run `npm run translations:status -- --lang <lang>`. It should list nothing.
2. Run `npm run check`.
3. Update `docs/HANDOVER.md`: the "Last updated" line, §8, §12 and §13, plus a gotcha in §11 if you learned one the hard way. Also update the CQ-5 row in `docs/PRD.md` and add a short note to `docs/decisions.md`.
4. Open the pull request and merge it.

After all four languages, the owner checks a sample on the preview and decides about `reviewed_by`.

## The prompt to start the job (paste this into the other account)

> Read CLAUDE.md, docs/HANDOVER.md and docs/plans/translation-sync.md, then do the CQ-5 translation job exactly as docs/plans/translation-sync.md says.
>
> Order: Hindi for every lesson that `npm run translations:status -- --lang hi` lists (stale first, then missing), then Tamil, then Hinglish from the committed Hindi, then Tanglish from the committed Tamil.
>
> Work in batches of 8 lessons. For each batch: translator sub-agents with the translator brief; for Hindi and Tamil, checker sub-agents in fix mode with the checker brief; then the gate (`npm run translations:status -- --check <id> <lang>`, `npm run content:validate`, the MDX compile test). Then one commit per batch, `CQ-5: <Language> translations for <ids> match the new English`, and push.
>
> Use the status command as your list of what is left, and re-run it after every batch. When a language's list is empty: run `npm run check`, update docs/HANDOVER.md (Last updated, §8, §12, §13, and §11 if you learned something the hard way), the CQ-5 row in docs/PRD.md and docs/decisions.md. Then open a pull request and merge it, and carry on with the next language without waiting for me.
>
> If a usage limit stops you, nothing committed is lost. When the limit resets, discard the half-done batch's uncommitted files and continue from the status list. If you can schedule a message to yourself, schedule one for the reset time.
>
> Do not change English lessons, check questions or anything outside content/translations/ and the docs named above. Stop and ask me only if a translation would change what the English means and you cannot tell which meaning is right.

To resume after a break in a new session, paste the same prompt; the status command tells the new session where to start.

## Re-sync after GL-1 (18 Dec 2026)

A second round is needed. The 14 Dec commit GL-1, GL-2 (#240) rewrote the English of **152 lessons** (dollar figures, examples, numbers) and left their translations as they were, so `npm run translations:status` lists 608 stale rows (152 lessons in each of four languages). Nothing is missing: all 238 lessons have four translation files, and the 7 lessons added on 18 Dec are current. The owner runs this re-sync from another Claude session (Claude Duet). **Done 18 Dec (GL-1c):** all 230 lessons GL-1 changed were synced, including 78 that the status list missed because PG-8 later touched their files; see HANDOVER section 11.

Use the same order and gates as above: Hindi, Tamil, then Hinglish from the committed Hindi and Tanglish from the committed Tamil; batches of about 8; `translations:status -- --check`, `content:validate` and the MDX compile test per batch; `npm run check` before each commit; one PR per language. For every stale lesson the `base` column gives the commit to diff against: `git diff <base> HEAD -- <english file>` shows what the English changed. If the diff changes most of the body, translate the whole lesson again from the current English.

Rules learned in the CQ-6 batch that the earlier briefs do not state:
- A translation file has no `code_task` key (the schema rejects it).
- `outcome` is at most 300 characters, `answer` at most 200, `explain_in_interview.follow_up_answer` at most 60 words, in every language.
- A YAML plain string containing a colon and a space breaks the file; quote it or reword.
- Copy code blocks from the English with a script; never retype them.
- ```compare tables are translated. `--check` reports "code block N differs" for them, as it does for all existing translations; judge by the Python blocks and numbers.
- Keep flow node text, stage names and arrows as in the English; only titles and takeaways are translated.
- Set `translated_on` to the Asia/Kolkata date.

Style references written in this round: ai-governance-interviews, time-series-forecasting and ranking-recommendation-systems, in all four languages.
