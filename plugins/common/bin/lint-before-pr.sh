#!/usr/bin/env bash
# Pre-PR hook: runs frontend linter before gh pr create
# Receives JSON on stdin from Claude Code's PreToolUse event

set -euo pipefail

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command // ""')

# Only run when the command is creating a PR
if ! echo "$COMMAND" | grep -qE 'gh\s+pr\s+create'; then
  exit 0
fi

LINT_CMD=""
LINT_LABEL=""

if [ -f "package.json" ]; then
  if jq -e '.scripts.lint' package.json > /dev/null 2>&1; then
    if [ -f "pnpm-lock.yaml" ]; then
      LINT_CMD="pnpm run lint"
    elif [ -f "yarn.lock" ]; then
      LINT_CMD="yarn lint"
    elif [ -f "bun.lockb" ] || [ -f "bun.lock" ]; then
      LINT_CMD="bun run lint"
    else
      LINT_CMD="npm run lint"
    fi
    LINT_LABEL="lint"
  fi
fi

if [ -z "$LINT_CMD" ]; then
  # No lint script found — check for common linter binaries
  if command -v eslint > /dev/null 2>&1; then
    LINT_CMD="npx eslint . --max-warnings 0"
    LINT_LABEL="eslint"
  elif command -v biome > /dev/null 2>&1; then
    LINT_CMD="npx biome check ."
    LINT_LABEL="biome"
  else
    exit 0
  fi
fi

LINT_OUTPUT=$($LINT_CMD 2>&1) || {
  EXIT_CODE=$?
  echo "{\"continue\": false, \"stopReason\": \"❌ $LINT_LABEL failed — fix lint errors before opening a PR:\\n${LINT_OUTPUT}\"}"
  exit 0
}

echo "{\"hookSpecificOutput\": {\"hookEventName\": \"PreToolUse\", \"additionalContext\": \"✅ $LINT_LABEL passed\"}}"
