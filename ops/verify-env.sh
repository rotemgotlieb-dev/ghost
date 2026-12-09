#!/usr/bin/env bash
# Verifies that Step 0 + Step 1 env vars are present in .env.local.
# Run after `vercel env pull .env.local`. Exits 0 with summary; 1 if required vars missing.
#
# Note: checks for KEY presence, not value. Vercel `env pull` masks sensitive vars
# (renders them as empty strings) on non-development scopes by design. The presence
# of the key in the pulled file is the signal that the var is configured upstream.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ ! -f .env.local ]]; then
  echo "missing .env.local. Run: vercel env pull .env.local --environment=production"
  exit 1
fi

required_now=(
  DATABASE_URL
  DATABASE_URL_UNPOOLED
  BLOB_STORE_ID
  NEXTAUTH_URL
  FIGMA_TOKEN_ENC_KEY_V1
  AUTH_SECRET
)

deferred=(
  # Step 3 (Auth.js OAuth + Redis lock)
  UPSTASH_REDIS_REST_URL
  UPSTASH_REDIS_REST_TOKEN
  AUTH_FIGMA_ID
  AUTH_FIGMA_SECRET
  # Step 1 polish (observability)
  NEXT_PUBLIC_POSTHOG_KEY
  NEXT_PUBLIC_POSTHOG_HOST
  NEXT_PUBLIC_SENTRY_DSN
  SENTRY_ORG
  SENTRY_PROJECT
  SENTRY_AUTH_TOKEN
  # Step 4 (AI Fix Flow)
  ANTHROPIC_API_KEY
)

has_key() {
  grep -qE "^${1}=" .env.local
}

missing_required=()
for v in "${required_now[@]}"; do
  if ! has_key "$v"; then missing_required+=("$v"); fi
done

missing_deferred=()
for v in "${deferred[@]}"; do
  if ! has_key "$v"; then missing_deferred+=("$v"); fi
done

echo "Required (Step 0/1): $(( ${#required_now[@]} - ${#missing_required[@]} )) / ${#required_now[@]} present"
if (( ${#missing_required[@]} > 0 )); then
  echo "  missing required:"
  for v in "${missing_required[@]}"; do echo "    - $v"; done
fi

echo "Deferred (Step 3/4): $(( ${#deferred[@]} - ${#missing_deferred[@]} )) / ${#deferred[@]} present (OK to be missing until then)"

if (( ${#missing_required[@]} > 0 )); then
  exit 1
fi
echo "Step 0 + Step 1 env baseline OK."
