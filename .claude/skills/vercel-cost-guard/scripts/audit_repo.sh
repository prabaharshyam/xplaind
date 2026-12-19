#!/usr/bin/env bash
# vercel-cost-guard: read-only scan of a repository for Vercel cost risks.
# Usage: bash audit_repo.sh [project-dir]
# Prints findings as HIGH / MED / INFO / OK lines. Changes nothing. Findings are leads to confirm, not verdicts.

set -u
ROOT="${1:-.}"
cd "$ROOT" || { echo "Cannot open $ROOT"; exit 2; }

HIGH=0; MED=0
high() { echo "HIGH  $*"; HIGH=$((HIGH + 1)); }
med()  { echo "MED   $*"; MED=$((MED + 1)); }
info() { echo "INFO  $*"; }
ok()   { echo "OK    $*"; }

# Source files only: skip dependencies, build output and git data.
SRC_GLOBS=(--include='*.ts' --include='*.tsx' --include='*.js' --include='*.jsx' --include='*.mjs' --include='*.cjs')
EXCL=(--exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.vercel --exclude-dir=.git --exclude-dir=dist --exclude-dir=build --exclude-dir=out --exclude-dir=coverage)
src_grep() { grep -rnE "${SRC_GLOBS[@]}" "${EXCL[@]}" "$@" . 2>/dev/null; }

echo "vercel-cost-guard audit of $(pwd)"
echo

# 1. Ignored build step
CONFIG=""
[ -f vercel.json ] && CONFIG="vercel.json"
[ -f vercel.ts ] && CONFIG="vercel.ts"
if [ -z "$CONFIG" ]; then
  high "No vercel.json or vercel.ts: every push to every branch will build and store a deployment. Add an ignored build step (checklist 1)."
elif grep -qE '"?ignoreCommand"?' "$CONFIG"; then
  ok "$CONFIG has an ignoreCommand (check it builds previews only for pull requests that changed code)."
else
  high "$CONFIG has no ignoreCommand: every push to every branch builds. Unless it is set in Project Settings → Git → Ignored Build Step, add one (checklist 1)."
fi

# 2. Function region
if [ -n "$CONFIG" ] && grep -qE '"?regions"?' "$CONFIG"; then
  ok "Function region is set in $CONFIG (check it is next to the database)."
else
  info "No function region in config: check Project Settings → Functions → Function Region is next to the database (checklist 10)."
fi

# 3. Crons
if [ -n "$CONFIG" ] && grep -q 'crons' "$CONFIG"; then
  while IFS= read -r sched; do
    minute=$(echo "$sched" | awk '{print $1}')
    if [ "$minute" = "*" ]; then
      high "Cron runs every minute ($sched): about 43,200 runs a month. Run it as rarely as the job allows (checklist 15)."
    elif [[ "$minute" =~ ^\*/([0-9]+)$ ]] && [ "${BASH_REMATCH[1]}" -lt 15 ]; then
      med "Cron runs every ${BASH_REMATCH[1]} minutes ($sched). Could it be hourly or daily? (checklist 15)"
    else
      ok "Cron schedule '$sched'."
    fi
  done < <(grep -oE '"schedule"[[:space:]]*:[[:space:]]*"[^"]+"' "$CONFIG" | sed -E 's/.*"([^"]+)"$/\1/')
fi

# 4. Robots rules
ROBOTS=$(ls app/robots.ts src/app/robots.ts app/robots.js src/app/robots.js public/robots.txt static/robots.txt 2>/dev/null | head -1)
if [ -z "$ROBOTS" ]; then
  med "No robots rules found: every crawler may fetch every page, and private paths may be crawled. Add robots rules (checklist 7)."
elif grep -qi 'GoogleOther' "$ROBOTS"; then
  ok "$ROBOTS names GoogleOther (check search and AI answer crawlers stay allowed)."
else
  info "$ROBOTS does not mention GoogleOther or SEO-tool crawlers; consider turning away crawlers that send no visitors (checklist 7)."
fi

# 5. Forced dynamic rendering and very short revalidation
DYN=$(src_grep "dynamic[[:space:]]*=[[:space:]]*['\"]force-dynamic['\"]" | wc -l | tr -d ' ')
[ "$DYN" -gt 0 ] && med "$DYN file(s) force dynamic rendering (force-dynamic): every visit renders and bills compute. Keep it to personal pages (checklist 11)."
REV0=$(src_grep "revalidate[[:space:]]*=[[:space:]]*0\b|revalidate:[[:space:]]*0\b" | wc -l | tr -d ' ')
[ "$REV0" -gt 0 ] && med "$REV0 place(s) set revalidate to 0 (render every request) (checklist 11)."
SHORT=$(src_grep "revalidate[[:space:]]*[=:][[:space:]]*([1-9]|[1-5][0-9])\b" | wc -l | tr -d ' ')
[ "$SHORT" -gt 0 ] && info "$SHORT place(s) revalidate in under a minute: constant ISR writes on busy pages. Minutes or on-demand revalidation are usually enough (checklist 11)."

# 6. Long function durations
LONG=$(src_grep "maxDuration[[:space:]]*[=:][[:space:]]*([6-9][0-9]|[1-9][0-9]{2,})" | wc -l | tr -d ' ')
[ "$LONG" -gt 0 ] && med "$LONG route(s) allow 60 s or more (maxDuration). Cap each route to what it needs and add fetch timeouts (checklist 12)."
[ -n "$CONFIG" ] && grep -qE '"maxDuration"[[:space:]]*:[[:space:]]*([6-9][0-9]|[1-9][0-9]{2,})' "$CONFIG" && med "$CONFIG sets maxDuration of 60 s or more (checklist 12)."

# 7. Images
NEXTCFG=$(ls next.config.ts next.config.mjs next.config.js 2>/dev/null | head -1)
if [ -n "$NEXTCFG" ]; then
  if grep -qE "hostname:[[:space:]]*['\"]\*\*['\"]" "$NEXTCFG"; then
    high "$NEXTCFG lets the image optimizer fetch from any host (hostname '**'): anyone can spend your image quota. Restrict to exact hosts and paths (checklist 13)."
  elif grep -q 'remotePatterns' "$NEXTCFG" && ! grep -q 'pathname' "$NEXTCFG"; then
    med "$NEXTCFG image remotePatterns have no pathname: on shared hosts anyone's images can be optimized at your cost (checklist 13)."
  fi
  grep -q 'minimumCacheTTL' "$NEXTCFG" || info "No images.minimumCacheTTL in $NEXTCFG; a longer cache means fewer re-transformations (checklist 13)."
fi

# 8. Large files served from public/
if [ -d public ]; then
  BIG=$(find public -type f -size +5M 2>/dev/null)
  if [ -n "$BIG" ]; then
    while IFS= read -r f; do med "Large file in public/: $f ($(du -h "$f" | cut -f1)). Every download is Fast Data Transfer; serve media from storage or compress it (checklist 13, 19)."; done <<< "$BIG"
  fi
fi

# 9. Middleware / proxy matcher
MW=$(ls middleware.ts middleware.js src/middleware.ts src/middleware.js proxy.ts src/proxy.ts 2>/dev/null | head -1)
if [ -n "$MW" ]; then
  if grep -q 'matcher' "$MW"; then
    grep -qE '_next/static|\\\.' "$MW" && ok "$MW has a matcher that skips static files." || info "$MW has a matcher; check it excludes _next/static, _next/image and files with extensions (checklist 14)."
  else
    med "$MW has no matcher: it runs on every request, including static files (checklist 14)."
  fi
fi

# 10. AI calls without a cap or kill switch
AI=$(src_grep "from ['\"](openai|@anthropic-ai/sdk|ai|@ai-sdk/[a-z-]+|@google/genai|groq-sdk|cohere-ai)['\"]" | wc -l | tr -d ' ')
if [ "$AI" -gt 0 ]; then
  if src_grep "KILL_SWITCH|SPEND_CAP|MONTHLY_CAP|spendCap|monthlyCap|budget" -i >/dev/null; then
    ok "AI SDK imports found ($AI) and something that looks like a spend cap or kill switch (check it is enforced server-side)."
  else
    high "AI SDK imports found ($AI) but no spend cap or kill switch: add a monthly cap, per-user limits and an off switch, and a hard limit in the provider console (other-services.md)."
  fi
  src_grep "NEXT_PUBLIC_[A-Z_]*(OPENAI|ANTHROPIC|GEMINI|GROQ|AI)[A-Z_]*KEY" >/dev/null && high "An AI API key looks exposed to the browser (NEXT_PUBLIC_…KEY). Call models from the server only."
fi

# 11. Paid telemetry
src_grep "@vercel/speed-insights" >/dev/null && info "Speed Insights is installed: billed per data point beyond the included amount; sample or limit pages on busy sites (checklist 16)."
src_grep "metric\(|@vercel/functions.*metric" >/dev/null && info "Custom metrics may be in use: each call is a billed event; keep them out of hot loops (checklist 16)."

# 12. CI workflows
if [ -d .github/workflows ]; then
  for wf in .github/workflows/*.y*ml; do
    [ -f "$wf" ] || continue
    grep -q 'cancel-in-progress' "$wf" || info "$wf: no 'concurrency: cancel-in-progress', so superseded runs keep using minutes (other-services.md, CI)."
    grep -qE 'schedule:' "$wf" && info "$wf runs on a schedule; keep it rare."
  done
fi

echo
echo "Summary: $HIGH high, $MED medium. Also check the account settings no file can show:"
echo "  deployment retention, Spend Management budget, build machine, on-demand concurrent builds,"
echo "  deployment protection, firewall rules (references/vercel-checklist.md, items 2 to 5, 8 and 9)."
