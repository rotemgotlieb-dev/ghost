#!/usr/bin/env bash
# Pre-deploy 8-gate. Run before tagging a release and pushing to production.
# Fail-fast: first failing gate aborts the script with non-zero exit.
set -euo pipefail

cd "$(dirname "$0")/.."

C_GREEN='\033[0;32m'
C_RED='\033[0;31m'
C_BLUE='\033[0;34m'
C_RESET='\033[0m'

gate() {
  local n=$1
  local title=$2
  local cmd=$3
  echo ""
  echo -e "${C_BLUE}[gate $n/8] $title${C_RESET}"
  echo "  $ $cmd"
  if bash -c "$cmd"; then
    echo -e "  ${C_GREEN}✓ pass${C_RESET}"
  else
    echo -e "  ${C_RED}✗ fail · aborting${C_RESET}"
    exit 1
  fi
}

START_TS=$(date +%s)

gate 1 "format check"      "pnpm format:check"
gate 2 "lint"              "pnpm lint"
gate 3 "typecheck"         "pnpm typecheck"
gate 4 "unit tests"        "pnpm test:unit"
gate 5 "production build"  "pnpm build"
gate 6 "e2e tests"         "pnpm test:e2e"
gate 7 "no suppressions"   'set +e; matches=$(grep -rnE "(eslint-disable|@ts-expect-error|@ts-ignore|@ts-nocheck)" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.vercel . | grep -v ".d.ts" || true); if [ -n "$matches" ]; then echo "$matches"; exit 1; fi'
gate 8 "no banned words"   'set +e; banned=$(grep -rniE "\b(leverage|ensure|passionate|seamless|intuitive|robust|holistic)\b" --include="*.ts" --include="*.tsx" --include="*.md" --include="*.mdx" --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.vercel --exclude-dir=scripts . | grep -v "pre-deploy.sh" | grep -v "lib/types.ts" || true); if [ -n "$banned" ]; then echo "$banned"; exit 1; fi'

END_TS=$(date +%s)
ELAPSED=$((END_TS - START_TS))

echo ""
echo -e "${C_GREEN}=========================================${C_RESET}"
echo -e "${C_GREEN}  all 8 gates passed in ${ELAPSED}s${C_RESET}"
echo -e "${C_GREEN}=========================================${C_RESET}"
