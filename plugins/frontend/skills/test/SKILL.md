---
name: test
description: "Run the project test suite and report results. Use this skill when the user asks to run tests, check tests, or types /test. Supports Vitest, Jest, and Playwright."
---

# Test Skill

Run the test suite, capture results, and report failures.

## Usage

```
/test [file or pattern]
```

- No argument: runs the full test suite
- With argument: runs only matching tests (e.g. `/test auth` runs tests matching "auth")

## Workflow

### 1. Detect the test runner

```bash
# Check package.json for test runner
if grep -q '"vitest"' package.json 2>/dev/null; then
  RUNNER="vitest"
elif grep -q '"jest"' package.json 2>/dev/null; then
  RUNNER="jest"
elif grep -q '"playwright"' package.json 2>/dev/null; then
  RUNNER="playwright"
fi
```

### 2. Detect the package manager

```bash
if [ -f "pnpm-lock.yaml" ]; then
  PM="pnpm"
elif [ -f "yarn.lock" ]; then
  PM="yarn"
elif [ -f "bun.lockb" ] || [ -f "bun.lock" ]; then
  PM="bun"
else
  PM="npm"
fi
```

### 3. Run tests

If a `test` script exists in `package.json`:
```bash
$PM run test -- --run   # --run for vitest to exit after running
```

If a file or pattern argument is given:
```bash
$PM run test -- --run $PATTERN
```

For Playwright:
```bash
npx playwright test $PATTERN
```

### 4. Report results

Show:
- Total tests, passed, failed, skipped
- For each failure: test name, file, expected vs actual, and the relevant code

Do NOT auto-fix failing tests unless the user asks.
