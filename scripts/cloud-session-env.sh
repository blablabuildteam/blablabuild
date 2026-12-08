#!/usr/bin/env bash
# Runs at the start of every Claude Code session (SessionStart hook in .claude/settings.json).
# In a cloud session it pulls the project's Vercel variables for all three environments:
#   .env.local             Development values, plus any key that only exists in Preview or
#                          Production (Production wins over Preview), so `npm run dev` has everything
#   .env.preview.local     Preview values, as Vercel has them
#   .env.production.local  Production values, as Vercel has them (Next.js loads it for build/start)
# The cloud environment only needs one variable: VERCEL_TOKEN. On your own computer it does nothing.
set -uo pipefail

[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/..}" || exit 0

if [ -z "${VERCEL_TOKEN:-}" ]; then
  echo "cloud-session-env: VERCEL_TOKEN is not set on this cloud environment, so no .env files were created." >&2
  exit 0
fi

# Not secrets: they only say which Vercel project to read (same as .vercel/project.json locally).
export VERCEL_ORG_ID="team_3W05DEPqsu5hqUaQ1U8Etdmr"
export VERCEL_PROJECT_ID="prj_1jiH1QFFdR3DDO5ZRqr8yTmTB2Zc"

pull() { # $1 = Vercel environment, $2 = output file
  npx --yes vercel@latest env pull "$2" --environment="$1" --yes --token "$VERCEL_TOKEN" >/dev/null 2>&1
}

count() { grep -cE '^[A-Z_][A-Z0-9_]*=' "$1" 2>/dev/null || echo 0; }

if ! pull development .env.local; then
  echo "cloud-session-env: could not pull variables from Vercel. Check VERCEL_TOKEN and that the environment's network access allows vercel.com and api.vercel.com." >&2
  exit 0
fi
pull preview .env.preview.local || echo "cloud-session-env: could not pull Preview variables." >&2
pull production .env.production.local || echo "cloud-session-env: could not pull Production variables." >&2

# Add keys that Development lacks, taking Production first, then Preview.
# Skip empty values and Vercel's own build variables.
added=0
for f in .env.production.local .env.preview.local; do
  [ -f "$f" ] || continue
  while IFS= read -r line; do
    key="${line%%=*}"
    case "$key" in VERCEL_*|TURBO_*|NX_*) continue ;; esac
    [ -z "${line#*=}" ] || [ "${line#*=}" = '""' ] && continue
    grep -qE "^${key}=" .env.local || { printf '%s\n' "$line" >> .env.local; added=$((added + 1)); }
  done < <(grep -E '^[A-Z_][A-Z0-9_]*=' "$f")
done

echo "cloud-session-env: wrote .env.local ($(count .env.local) variables, $added from Preview/Production), .env.preview.local ($(count .env.preview.local)), .env.production.local ($(count .env.production.local))."
exit 0
