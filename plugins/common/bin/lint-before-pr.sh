#!/usr/bin/env bash
# Pre-PR hook: runs the project's linters (JS and PHP) before gh pr create.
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

PASSED=()
NOTE=""

run_lint() {
  local label=$1 output
  shift
  if ! output=$("$@" 2>&1 < /dev/null); then
    {
      echo "❌ $label failed — fix the errors before opening a PR:"
      tail -n 100 <<< "$output"
    } >&2
    exit 2
  fi
  PASSED+=("$label")
}

if has_lint_script; then
  if [ -f "pnpm-lock.yaml" ]; then
    run_lint lint pnpm run lint
  elif [ -f "yarn.lock" ]; then
    run_lint lint yarn lint
  elif [ -f "bun.lockb" ] || [ -f "bun.lock" ]; then
    run_lint lint bun run lint
  else
    run_lint lint npm run lint
  fi
elif [ -x node_modules/.bin/eslint ]; then
  # Only linters installed in the project: a global one would fail in unrelated repos
  run_lint eslint node_modules/.bin/eslint . --max-warnings 0
elif [ -x node_modules/.bin/biome ]; then
  run_lint biome node_modules/.bin/biome check .
fi

# Sets PHP_RUN to the prefix that runs PHP: empty on the host, or a running compose service
find_php() {
  PHP_RUN=()
  command -v php > /dev/null 2>&1 && return 0
  command -v docker > /dev/null 2>&1 || return 1
  # The container has the main folder mounted, it cannot see the code of a worktree
  [ "$(git rev-parse --path-format=absolute --git-dir 2> /dev/null)" = "$(git rev-parse --path-format=absolute --git-common-dir 2> /dev/null)" ] || return 1
  local service
  for service in $(docker compose ps --services --status running 2> /dev/null < /dev/null); do
    if docker compose exec -T "$service" sh -c 'command -v php && { [ -f vendor/bin/pint ] || [ -f vendor/bin/phpstan ]; }' > /dev/null 2>&1 < /dev/null; then
      PHP_RUN=(docker compose exec -T "$service")
      return 0
    fi
  done
  return 1
}

if [ -f composer.json ] && { [ -f vendor/bin/pint ] || [ -f vendor/bin/phpstan ]; }; then
  if find_php; then
    # ${a[@]+...}: bash 3.2 on macOS treats an empty array as unset
    if [ -f vendor/bin/pint ]; then
      run_lint pint ${PHP_RUN[@]+"${PHP_RUN[@]}"} vendor/bin/pint --test
    fi
    # Without a config file PHPStan does not know what to analyse
    if [ -f vendor/bin/phpstan ] && { [ -f phpstan.neon ] || [ -f phpstan.neon.dist ] || [ -f phpstan.dist.neon ]; }; then
      run_lint phpstan ${PHP_RUN[@]+"${PHP_RUN[@]}"} vendor/bin/phpstan analyse --no-progress --memory-limit=1G
    fi
  else
    NOTE="⚠️ PHP linters were skipped: no PHP on this machine or in a running compose service. Tell the user."
  fi
fi

CONTEXT=""
[ ${#PASSED[@]} -eq 0 ] || CONTEXT="✅ passed: ${PASSED[*]}"
[ -z "$NOTE" ] || CONTEXT="${CONTEXT:+$CONTEXT. }$NOTE"
[ -n "$CONTEXT" ] || exit 0
echo "{\"hookSpecificOutput\": {\"hookEventName\": \"PreToolUse\", \"additionalContext\": \"$CONTEXT\"}}"
