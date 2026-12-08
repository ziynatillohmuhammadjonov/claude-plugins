---
name: build
description: "Run the project build and report results. Use this skill when the user asks to build, check build, or types /build. Detects the package manager and framework automatically."
---

# Build Skill

Run the project build, capture errors, and report results.

## Usage

```
/build
```

## Workflow

### 1. Detect the environment

```bash
# Package manager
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

### 2. Run the build

```bash
$PM run build
```

If there is no `build` script in `package.json`, try framework-specific commands:
- Next.js: `npx next build`
- Vite: `npx vite build`
- CRA: `npx react-scripts build`

### 3. Report results

**On success**: report the build output and bundle size if available.

**On failure**: show the full error output. Analyze the errors:
- TypeScript errors → show file, line, and the fix
- Import errors → check if the module exists and the path is correct
- Build config errors → check the config file

Do NOT auto-fix errors unless the user asks. Report them clearly so the user can decide.
