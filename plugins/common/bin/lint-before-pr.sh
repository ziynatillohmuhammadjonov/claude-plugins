#!/usr/bin/env bash
# Pre-PR hook: runs the project's linter before gh pr create.
# hooks.json limits it to that command. Exit 2 blocks the command and
# passes stderr to Claude, so it can fix the errors and try again.

set -euo pipefail

has_lint_script() {
  [ -f package.json ] || return 1
  if command -v jq > /dev/null 2>&1; then
    jq -e '.scripts.lint' package.json > /dev/null 2>&1
  else
    node -e 'process.exit(JSON.parse(require("fs").readFileSync("package.json", "utf8")).scripts?.lint ? 0 : 1)' > /dev/null 2>&1
  fi
}

if has_lint_script; then
  LINT_LABEL="lint"
  if [ -f "pnpm-lock.yaml" ]; then
    LINT_CMD=(pnpm run lint)
  elif [ -f "yarn.lock" ]; then
    LINT_CMD=(yarn lint)
  elif [ -f "bun.lockb" ] || [ -f "bun.lock" ]; then
    LINT_CMD=(bun run lint)
  else
    LINT_CMD=(npm run lint)
  fi
elif [ -x node_modules/.bin/eslint ]; then
  # Only linters installed in the project: a global one would fail in unrelated repos
  LINT_LABEL="eslint"
  LINT_CMD=(node_modules/.bin/eslint . --max-warnings 0)
elif [ -x node_modules/.bin/biome ]; then
  LINT_LABEL="biome"
  LINT_CMD=(node_modules/.bin/biome check .)
else
  exit 0
fi

if ! LINT_OUTPUT=$("${LINT_CMD[@]}" 2>&1); then
  {
    echo "❌ $LINT_LABEL failed — fix lint errors before opening a PR:"
    tail -n 100 <<< "$LINT_OUTPUT"
  } >&2
  exit 2
fi

echo "{\"hookSpecificOutput\": {\"hookEventName\": \"PreToolUse\", \"additionalContext\": \"✅ $LINT_LABEL passed\"}}"
